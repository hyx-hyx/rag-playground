(function () {
  "use strict";

  var D = window.RAG_DATA;
  var senById = {};
  D.sentences.forEach(function (s) { senById[s.id] = s; });

  var state = {
    step: 1,
    chunkSize: 120,
    overlap: 20,
    topK: 3,
    query: D.presetQuestions[0].q,
    presetIndex: 0,
    chunks: [],
    results: [],
    totalChars: 0,
    playing: false,
    typer: null
  };

  var W = 1000, H = 600, PX = 64, PY = 48;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function mapX(x) { return PX + (x / 100) * (W - 2 * PX); }
  function mapY(y) { return PY + (y / 100) * (H - 2 * PY); }

  function jitter(id, salt) {
    var v = Math.sin(id * 127.1 + salt * 311.7) * 43758.5453;
    return (v - Math.floor(v) - 0.5) * 2.6;
  }

  function bigrams(text) {
    var clean = String(text).toLowerCase().replace(/[\s，。：；、（）()【】\[\]·:,.?!！？"“”‘’—\-…%·]/g, "");
    var out = [];
    for (var i = 0; i < clean.length - 1; i++) out.push(clean.slice(i, i + 2));
    return out;
  }

  function cosineSim(a, b) {
    var A = bigrams(a), B = bigrams(b);
    if (!A.length || !B.length) return 0;
    var fa = {}, fb = {}, k;
    A.forEach(function (x) { fa[x] = (fa[x] || 0) + 1; });
    B.forEach(function (x) { fb[x] = (fb[x] || 0) + 1; });
    var dot = 0, na = 0, nb = 0;
    for (k in fa) { na += fa[k] * fa[k]; if (fb[k]) dot += fa[k] * fb[k]; }
    for (k in fb) nb += fb[k] * fb[k];
    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
  }

  function buildChunks() {
    var full = D.sentences.map(function (s) { return s.text; }).join("");
    var charSid = [];
    var spans = [];
    var pos = 0;
    D.sentences.forEach(function (s) {
      spans.push({ id: s.id, start: pos, end: pos + s.text.length });
      for (var i = 0; i < s.text.length; i++) charSid.push(s.id);
      pos += s.text.length;
    });
    state.totalChars = full.length;

    var size = state.chunkSize;
    var ov = Math.round(size * state.overlap / 100);
    var stepLen = Math.max(24, size - ov);
    var chunks = [];
    var start = 0, idx = 0;

    while (start < full.length && idx < 400) {
      var end = Math.min(start + size, full.length);
      var counts = {};
      for (var i = start; i < end; i++) {
        counts[charSid[i]] = (counts[charSid[i]] || 0) + 1;
      }
      var sx = 0, sy = 0, total = 0, mainSid = null, mainCount = 0;
      for (var sid in counts) {
        var sen = senById[sid];
        sx += sen.x * counts[sid];
        sy += sen.y * counts[sid];
        total += counts[sid];
        if (counts[sid] > mainCount) { mainCount = counts[sid]; mainSid = sid; }
      }
      var headCutLen = 0, tailCutLen = 0;
      if (start > 0) {
        var sp1 = spans.filter(function (p) { return start > p.start && start < p.end; })[0];
        if (sp1) headCutLen = sp1.end - start;
      }
      if (end < full.length) {
        var sp2 = spans.filter(function (p) { return end > p.start && end < p.end; })[0];
        if (sp2) tailCutLen = end - sp2.start;
      }
      var cut = headCutLen > 0 || tailCutLen > 0;
      chunks.push({
        id: idx,
        start: start,
        end: end,
        text: full.slice(start, end),
        x: sx / total,
        y: sy / total,
        cluster: senById[mainSid].cluster,
        sids: Object.keys(counts),
        cut: cut,
        headCutLen: headCutLen,
        tailCutLen: tailCutLen
      });
      if (end >= full.length) break;
      start += stepLen;
      idx++;
    }

    state.chunks = chunks;
    if (state.results.length) {
      state.results = scoreAll(state.query);
    }
  }

  function scoreAll(question) {
    var preset = D.presetQuestions.filter(function (p) { return p.q === question.trim(); })[0];
    var raw;

    if (preset) {
      raw = state.chunks.map(function (c) {
        var ws = c.sids.map(function (sid) { return preset.weights[sid] || 0; })
          .sort(function (a, b) { return b - a; }).slice(0, 2);
        return ws.length ? ws.reduce(function (a, b) { return a + b; }, 0) / ws.length : 0;
      });
    } else {
      var boost = {};
      var qLower = question.toLowerCase();
      D.keywordMap.forEach(function (entry) {
        var hit = entry.kw.some(function (k) { return qLower.indexOf(k.toLowerCase()) !== -1; });
        if (hit) {
          entry.sids.forEach(function (sid) {
            boost[sid] = Math.max(boost[sid] || 0, 0.88);
          });
        }
      });
      raw = state.chunks.map(function (c) {
        var senScores = c.sids.map(function (sid) {
          var sim = cosineSim(question, senById[sid].text);
          return Math.max(sim, boost[sid] || 0);
        }).sort(function (a, b) { return b - a; }).slice(0, 2);
        return senScores.reduce(function (a, b) { return a + b; }, 0) / senScores.length;
      });
    }

    var max = Math.max.apply(null, raw.concat([0.0001]));
    return state.chunks.map(function (c, i) {
      return Object.assign({}, c, { score: Math.min(1, raw[i] / max) });
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function renderChunks() {
    var list = $("#chunkList");
    var chunks = state.chunks;
    var sum = chunks.reduce(function (a, c) { return a + c.text.length; }, 0);
    $("#chunkCount").textContent = chunks.length;
    $("#avgLen").textContent = Math.round(sum / chunks.length);
    $("#totalLen").textContent = state.totalChars;
    var aligned = chunks.filter(function (c) { return !c.cut; }).length;
    if ($("#alignedCount")) $("#alignedCount").textContent = aligned;
    $("#docSource").textContent = D.docTitle + " · " + state.totalChars + " 字";

    list.innerHTML = chunks.map(function (c) {
      var color = D.clusters[c.cluster].color;
      var h = c.headCutLen || 0;
      var t = c.tailCutLen || 0;
      var body = (h ? '<mark class="cut-mark">' + escapeHtml(c.text.slice(0, h)) + "</mark>" : "") +
        escapeHtml(c.text.slice(h, c.text.length - t)) +
        (t ? '<mark class="cut-mark">' + escapeHtml(c.text.slice(c.text.length - t)) + "</mark>" : "");
      return '<div class="chunk-card ' + (c.cut ? "cut" : "") + '">' +
        '<span class="chunk-tag">' +
        '<span class="chunk-dot" style="background:' + color + '"></span>' +
        "CHUNK " + String(c.id + 1).padStart(2, "0") + " · " + c.text.length + "字" +
        (c.cut ? ' <span class="cut-warn">✂ 边界切断</span>' : ' <span class="cut-ok">✓ 完整</span>') +
        "</span>" + body + "</div>";
    }).join("");
  }

  function renderLegend(el, withCounts) {
    el.innerHTML = Object.keys(D.clusters).map(function (k) {
      var v = D.clusters[k];
      var n = state.chunks.filter(function (c) { return c.cluster === k; }).length;
      if (withCounts && n === 0) return "";
      return '<span class="legend-item">' +
        '<span style="width:8px;height:8px;border-radius:50%;background:' + v.color + ';display:inline-block"></span>' +
        v.label + (withCounts ? " · " + n : "") +
        "</span>";
    }).join("");
  }

  function renderVectorSpace(el, opts) {
    opts = opts || {};
    var results = opts.results || null;
    var query = opts.query || null;
    var top = results ? results.slice(0, state.topK) : [];
    var hotSet = {};
    top.forEach(function (c) { hotSet[c.id] = true; });

    var HH = opts.compact ? 430 : H;
    var PPY = opts.compact ? 38 : PY;
    var yMap = function (y) { return PPY + (y / 100) * (HH - 2 * PPY); };

    var svg = '<svg class="vs-svg" viewBox="0 0 ' + W + " " + HH + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="向量空间投影">';

    for (var gx = 10; gx < 100; gx += 20) {
      svg += '<line x1="' + mapX(gx) + '" y1="' + PPY + '" x2="' + mapX(gx) + '" y2="' + (HH - PPY) + '" stroke="rgba(148,163,184,0.06)"/>';
    }
    for (var gy = 10; gy < 100; gy += 20) {
      svg += '<line x1="' + PX + '" y1="' + yMap(gy) + '" x2="' + (W - PX) + '" y2="' + yMap(gy) + '" stroke="rgba(148,163,184,0.06)"/>';
    }

    state.chunks.forEach(function (c) {
      var x = mapX(c.x + jitter(c.id, 1));
      var y = yMap(c.y + jitter(c.id, 2));
      var color = D.clusters[c.cluster].color;
      var dim = results && !hotSet[c.id];
      var hot = !!hotSet[c.id];
      svg += '<g class="vs-point' + (dim ? " dimmed" : "") + (hot ? " hot" : "") + '" style="color:' + color + '" data-cid="' + c.id + '">' +
        '<circle class="core" cx="' + x + '" cy="' + y + '" r="' + (hot ? 9 : 6.5) + '" fill="' + color + '" opacity="0.9"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="13" fill="none" stroke="' + color + '" opacity="0.25"/>' +
        '<text class="point-label" x="' + (x + 11) + '" y="' + (y + 3.5) + '">#' + String(c.id + 1).padStart(2, "0") + "</text>" +
        "<title>CHUNK " + String(c.id + 1).padStart(2, "0") + " · " + D.clusters[c.cluster].label + "\n" + escapeHtml(c.text.slice(0, 90)) + (c.text.length > 90 ? "…" : "") + "</title>" +
        "</g>";
    });

    if (results && query && top.length) {
      var p0 = top[0];
      var qx = mapX(p0.x + jitter(p0.id, 1)) - 40;
      var qy = yMap(p0.y + jitter(p0.id, 2)) - 40;
      top.forEach(function (c) {
        var x = mapX(c.x + jitter(c.id, 1));
        var y = yMap(c.y + jitter(c.id, 2));
        svg += '<line class="link-line" x1="' + qx + '" y1="' + qy + '" x2="' + x + '" y2="' + y + '" stroke="' + D.clusters[c.cluster].color + '" stroke-width="1.5" opacity="0.55"/>';
      });
      svg += '<g class="q-point">' +
        '<circle class="pulse-ring" cx="' + qx + '" cy="' + qy + '" r="6" fill="none" stroke="#FFB454" stroke-width="1.5"/>' +
        '<circle cx="' + qx + '" cy="' + qy + '" r="13" fill="#FFB454"/>' +
        '<text x="' + qx + '" y="' + (qy + 4.5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1a1206">Q</text>' +
        "</g>";
    }

    svg += "</svg>";
    el.innerHTML = svg;

    $$(".vs-point", el).forEach(function (g) {
      g.addEventListener("click", function () {
        var cid = Number(g.getAttribute("data-cid"));
        var c = state.chunks.filter(function (x) { return x.id === cid; })[0];
        if (c) showToast("CHUNK " + String(cid + 1).padStart(2, "0") + " · " + D.clusters[c.cluster].label + " · " + c.text.length + "字\n" + c.text);
      });
    });
  }

  function renderResults() {
    var list = $("#rankList");
    var topK = state.topK;
    var shown = state.results.slice(0, Math.max(topK, Math.min(6, state.results.length)));
    if (!shown.length) {
      list.innerHTML = '<div class="hint">没有找到相关内容，试试换个问法。</div>';
      return;
    }
    list.innerHTML = shown.map(function (c, i) {
      var hot = i < topK;
      return '<div class="rank-item' + (hot ? " hot" : "") + '">' +
        '<span class="rank-no">' + (hot ? "#" + (i + 1) : "—") + "</span>" +
        "<span>" +
        '<span class="rank-text">' + escapeHtml(c.text) + "</span>" +
        '<span class="bar"><i style="width:' + Math.round(c.score * 100) + '%"></i></span>' +
        "</span>" +
        '<span class="rank-score">' + c.score.toFixed(2) + "</span>" +
        "</div>";
    }).join("");
  }

  function runRetrieval(question) {
    state.query = question;
    var all = scoreAll(question);
    state.results = all;
    $("#queryEcho").textContent = question;
    $("#topKEcho").textContent = state.topK;
    renderVectorSpace($("#vsRetrieve"), { results: all, query: question, compact: true });
    renderResults();
    if (all[0] && all[0].score < 0.02) {
      showToast("没有匹配到明显相关的片段，可以换个问法试试。");
    }
  }

  function buildPromptHtml() {
    var top = state.results.slice(0, state.topK);
    var ctx = top.map(function (c, i) {
      return "[" + (i + 1) + "] " + c.text;
    }).join("\n\n");
    return '<span class="p-label">SYSTEM</span><span class="p-sys">' + escapeHtml(D.systemPrompt) + "</span>" +
      '<span class="p-label">CONTEXT · ' + top.length + " snippets</span><span class=\"p-ctx\">" + escapeHtml(ctx) + "</span>" +
      '<span class="p-label">QUESTION</span><span class="p-q">' + escapeHtml(state.query) + "</span>";
  }

  function extractiveAnswer() {
    var candidates = [];
    state.results.slice(0, state.topK).forEach(function (c) {
      c.sids.forEach(function (sid) {
        candidates.push({ text: senById[sid].text, sim: cosineSim(state.query, senById[sid].text) });
      });
    });
    candidates.sort(function (a, b) { return b.sim - a.sim; });
    var picked = [];
    var seen = {};
    candidates.forEach(function (c) {
      if (picked.length >= 2 || c.sim <= 0.02 || seen[c.text]) return;
      seen[c.text] = true;
      picked.push(c.text);
    });
    if (!picked.length) {
      return "根据检索到的上下文，暂时无法给出确定答案。建议换一种问法，或补充更具体的关键词。";
    }
    return "根据知识库：" + picked.join(" ");
  }

  function generateAnswer() {
    if (!state.results.length) {
      runRetrieval(state.query || D.presetQuestions[0].q);
    }
    var top = state.results.slice(0, state.topK);
    var preset = D.presetQuestions.filter(function (p) { return p.q === state.query.trim(); })[0];
    var answerText = preset ? preset.answer : extractiveAnswer();
    var sources = top.map(function (c) { return "#" + String(c.id + 1).padStart(2, "0"); }).join(" · ");

    var box = $("#answerBox");
    box.innerHTML = "";
    var textEl = document.createElement("div");
    textEl.className = "cursor-blink";
    box.appendChild(textEl);

    var citeEl = document.createElement("div");
    citeEl.style.cssText = "margin-top:14px;padding-top:10px;border-top:1px dashed rgba(148,163,184,0.18);font-size:12px;color:#5c6b82;font-family:var(--mono)";
    citeEl.textContent = "依据片段 " + sources + " · 引用 [1]~[" + top.length + "] 对应 Prompt 中的上下文编号";

    var i = 0;
    clearInterval(state.typer);
    state.typer = setInterval(function () {
      i += 2;
      textEl.textContent = answerText.slice(0, i);
      if (i >= answerText.length) {
        clearInterval(state.typer);
        textEl.classList.remove("cursor-blink");
        textEl.textContent = answerText;
        box.appendChild(citeEl);
      }
    }, 16);
  }

  var toastTimer;
  function showToast(text) {
    var el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3400);
  }

  function goStep(n) {
    state.step = n;
    $$(".step-tab").forEach(function (t) {
      t.classList.toggle("active", Number(t.getAttribute("data-step")) === n);
    });
    $$(".control-block").forEach(function (b) {
      b.classList.toggle("active", Number(b.getAttribute("data-step")) === n);
    });
    $$(".stage-pane").forEach(function (p) {
      p.classList.toggle("active", Number(p.getAttribute("data-step")) === n);
    });
    if (n === 2) {
      renderVectorSpace($("#vsEmbed"), {});
      renderLegend($("#legendEmbed"), true);
    }
    if (n === 3) {
      if (!state.results.length) runRetrieval(state.query);
      renderVectorSpace($("#vsRetrieve"), { results: state.results, query: state.query, compact: true });
      renderResults();
    }
    if (n === 4) {
      $("#promptBox").innerHTML = buildPromptHtml();
    }
  }

  function resetAnswer() {
    $("#answerBox").innerHTML = '<span class="answer-placeholder">点击左侧「生成答案」，看模型如何基于检索结果作答…</span>';
  }

  function syncAfterChunkChange() {
    if (state.step === 3) {
      runRetrieval(state.query);
    }
    if (state.step === 4) {
      $("#promptBox").innerHTML = buildPromptHtml();
      resetAnswer();
    }
  }

  function renderQuestionChips() {
    var wrap = $("#questionChips");
    wrap.innerHTML = D.presetQuestions.map(function (p, i) {
      return '<button class="chip' + (i === state.presetIndex ? " active" : "") + '" data-i="' + i + '">' + escapeHtml(p.q) + "</button>";
    }).join("");
    $$(".chip", wrap).forEach(function (ch) {
      ch.addEventListener("click", function () {
        state.presetIndex = Number(ch.getAttribute("data-i"));
        $$(".chip", wrap).forEach(function (x) { x.classList.remove("active"); });
        ch.classList.add("active");
        runRetrieval(D.presetQuestions[state.presetIndex].q);
        if (state.step !== 3) goStep(3);
      });
    });
  }

  function clearChipActive() {
    state.presetIndex = -1;
    $$("#questionChips .chip").forEach(function (x) { x.classList.remove("active"); });
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function autoPlay() {
    if (state.playing) return;
    state.playing = true;
    var btn = $("#autoPlay");
    btn.disabled = true;
    btn.textContent = "演示中…";
    $("#workbench").scrollIntoView({ behavior: "smooth", block: "start" });
    await sleep(500);

    goStep(1);
    await sleep(2300);
    goStep(2);
    await sleep(2300);
    goStep(3);
    if (!state.results.length) runRetrieval(state.query);
    await sleep(2500);
    goStep(4);
    $("#promptBox").innerHTML = buildPromptHtml();
    await sleep(500);
    generateAnswer();
    await sleep(2800);

    btn.disabled = false;
    btn.textContent = "▶ 一键演示全流程";
    state.playing = false;
  }

  function init() {
    var statS = document.getElementById("statSentences");
    if (statS && D.sentences) statS.textContent = D.sentences.length;
    renderQuestionChips();
    buildChunks();
    renderChunks();
    runRetrieval(state.query);
    renderLegend($("#legendEmbed"), true);

    $$(".step-tab").forEach(function (t) {
      t.addEventListener("click", function () {
        goStep(Number(t.getAttribute("data-step")));
      });
    });

    $("#chunkSize").addEventListener("input", function (e) {
      state.chunkSize = Number(e.target.value);
      $("#sizeVal").textContent = state.chunkSize;
      buildChunks();
      renderChunks();
      syncAfterChunkChange();
    });

    $("#overlap").addEventListener("input", function (e) {
      state.overlap = Number(e.target.value);
      $("#overlapVal").textContent = state.overlap;
      buildChunks();
      renderChunks();
      syncAfterChunkChange();
    });

    $("#topK").addEventListener("input", function (e) {
      state.topK = Number(e.target.value);
      $("#topKVal").textContent = state.topK;
      $("#topKEcho").textContent = state.topK;
      if (state.results.length) {
        renderVectorSpace($("#vsRetrieve"), { results: state.results, query: state.query, compact: true });
        renderResults();
        if (state.step === 4) {
          $("#promptBox").innerHTML = buildPromptHtml();
          resetAnswer();
        }
      }
    });

    $("#askBtn").addEventListener("click", function () {
      var input = $("#customQuestion");
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      clearChipActive();
      runRetrieval(q);
      input.value = "";
      goStep(3);
    });

    $("#customQuestion").addEventListener("keydown", function (e) {
      if (e.key === "Enter") $("#askBtn").click();
    });

    $("#genBtn").addEventListener("click", generateAnswer);
    $("#regenBtn").addEventListener("click", generateAnswer);
    $("#autoPlay").addEventListener("click", autoPlay);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
