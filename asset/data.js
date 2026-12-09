window.RAG_DATA = {
  docTitle: "RAG 技术速览.md",
  sentences: [
    { id: "s1",  text: "RAG 全称 Retrieval-Augmented Generation，即检索增强生成，让大模型在回答前先查资料。", x: 50, y: 10, cluster: "intro" },
    { id: "s2",  text: "它最早由 Meta（Facebook AI）在 2020 年的论文中提出。", x: 41, y: 16, cluster: "intro" },
    { id: "s3",  text: "RAG 的核心流程分为三步：检索（Retrieve）、增强（Augment）、生成（Generate）。", x: 76, y: 14, cluster: "flow" },
    { id: "s4",  text: "第一步检索：把用户问题转换成向量，在知识库中找出语义最相似的文档片段。", x: 86, y: 24, cluster: "flow" },
    { id: "s5",  text: "第二步增强：把检索到的片段拼进提示词，作为上下文一起交给大模型。", x: 78, y: 32, cluster: "flow" },
    { id: "s6",  text: "第三步生成：模型基于上下文作答，并可以逐句标注引用来源。", x: 88, y: 40, cluster: "flow" },
    { id: "s7",  text: "在检索之前，文档需要先分块（Chunking），常见块大小为 256 到 1024 个 token。", x: 14, y: 30, cluster: "chunk" },
    { id: "s8",  text: "分块太大容易引入噪声，分块太小又会切断上下文，需要按场景权衡。", x: 22, y: 40, cluster: "chunk" },
    { id: "s9",  text: "每个块通过嵌入模型（Embedding Model）转换成高维向量，用来表示语义。", x: 34, y: 58, cluster: "vector" },
    { id: "s10", text: "检索时通常用余弦相似度衡量问题与片段的向量距离。", x: 44, y: 66, cluster: "vector" },
    { id: "s11", text: "向量数据库（如 Milvus、pgvector、Weaviate）负责高效存储和检索这些向量。", x: 30, y: 72, cluster: "vector" },
    { id: "s12", text: "Top-K 指每次返回最相似的 K 个片段；K 太大带来噪声，K 太小可能漏答。", x: 52, y: 54, cluster: "vector" },
    { id: "s13", text: "RAG 能显著减少幻觉，因为每个回答都有检索到的原文作为依据。", x: 62, y: 46, cluster: "effect" },
    { id: "s14", text: "常见进阶方案包括混合检索（BM25 + 向量）、重排序（Rerank）与查询改写。", x: 70, y: 58, cluster: "effect" },
    { id: "s15", text: "RAG 与微调（Fine-tuning）互补：微调改模型，RAG 改知识。", x: 56, y: 82, cluster: "effect" },
    { id: "s16", text: "面试中常问：RAG 和长上下文（Long Context）如何选择？答案是成本与实时性的权衡。", x: 70, y: 76, cluster: "effect" },
    { id: "s17", text: "业界常说的三件套是：提示词工程、RAG 与微调，三者解决不同层面的问题。", x: 28, y: 18, cluster: "intro" },
    { id: "s18", text: "句子级切分保证语义完整，但块大小不一；固定窗口切分简单可控，却可能截断句子。", x: 9, y: 48, cluster: "chunk" },
    { id: "s19", text: "合理的重叠（Overlap）能让跨越边界的语义不丢失，常见重叠为块大小的 10% 到 20%。", x: 20, y: 52, cluster: "chunk" },
    { id: "s20", text: "嵌入模型的选择直接决定检索质量，中文场景常选 BGE、M3E 等开源模型。", x: 40, y: 44, cluster: "vector" },
    { id: "s21", text: "为加速检索，向量数据库通常使用 HNSW 等近似最近邻（ANN）索引。", x: 26, y: 64, cluster: "vector" },
    { id: "s22", text: "RAG 的评估关注召回率、上下文相关性，以及最终答案的忠实度。", x: 82, y: 52, cluster: "effect" },
    { id: "s23", text: "Agentic RAG 让模型自主决定何时检索、检索几次，适合多跳复杂问题。", x: 58, y: 70, cluster: "effect" },
    { id: "s24", text: "检索到片段后，常把原文和来源编号一起放进提示词，约束模型只依据上下文回答。", x: 94, y: 32, cluster: "flow" }
  ],
  clusters: {
    intro:  { label: "背景",   color: "#9AA8FF" },
    flow:   { label: "核心流程", color: "#34E4B0" },
    chunk:  { label: "分块",   color: "#FFB454" },
    vector: { label: "向量检索", color: "#6C8CFF" },
    effect: { label: "效果与进阶", color: "#FF7AB6" }
  },
  presetQuestions: [
    {
      q: "RAG 的核心流程分哪几步？",
      weights: { s3: 1.0, s4: 0.85, s5: 0.82, s6: 0.8, s1: 0.35, s2: 0.08 },
      answer: "RAG 的核心流程分为三步：① 检索（Retrieve）——把问题转成向量，找到最相似的文档片段；② 增强（Augment）——把片段拼进提示词作为上下文；③ 生成（Generate）——模型基于上下文作答并标注引用来源。"
    },
    {
      q: "分块大小应该怎么选？",
      weights: { s7: 0.95, s8: 1.0, s12: 0.25 },
      answer: "常见块大小为 256 到 1024 个 token。块太大容易引入噪声，块太小又会切断上下文，需要按具体场景权衡。"
    },
    {
      q: "RAG 为什么能减少幻觉？",
      weights: { s13: 1.0, s5: 0.3, s6: 0.25 },
      answer: "因为每个回答都有检索到的原文作为依据，模型不需要凭空编造，从而显著减少幻觉。"
    },
    {
      q: "向量数据库有哪些？Top-K 怎么定？",
      weights: { s11: 1.0, s12: 0.9, s10: 0.35 },
      answer: "常见向量数据库有 Milvus、pgvector、Weaviate 等。Top-K 表示每次返回最相似的 K 个片段：K 太大带来噪声，K 太小可能漏答，通常从 3~5 开始调优。"
    },
    {
      q: "RAG、微调、长上下文怎么选？",
      weights: { s15: 0.95, s16: 1.0, s14: 0.3 },
      answer: "三者互补：微调改变模型本身，RAG 改变模型可访问的知识；与长上下文相比，RAG 在成本与实时性上更有优势。选择时按「知识更新频率、成本、实时性」权衡。"
    }
  ],
  keywordMap: [
    { kw: ["检索", "流程", "步骤", "三步", "retrieve", "流程分"], sids: ["s3", "s4", "s5", "s6"] },
    { kw: ["分块", "chunk", "切分", "大小", "重叠"], sids: ["s7", "s8"] },
    { kw: ["嵌入", "向量", "embedding", "相似", "余弦"], sids: ["s9", "s10"] },
    { kw: ["数据库", "milvus", "pgvector", "weaviate", "存储"], sids: ["s11"] },
    { kw: ["top", "topk", "k值", "召回"], sids: ["s12"] },
    { kw: ["幻觉", "编造", "准确", "可信"], sids: ["s13"] },
    { kw: ["进阶", "rerank", "重排", "混合", "改写", "bm25"], sids: ["s14"] },
    { kw: ["微调", "fine", "长上下文", "long", "对比", "区别"], sids: ["s15", "s16"] },
    { kw: ["是什么", "全称", "历史", "谁提出", "介绍", "起源"], sids: ["s1", "s2"] },
    { kw: ["三件套", "提示词", "prompt"], sids: ["s17"] },
    { kw: ["重叠", "overlap", "边界", "截断"], sids: ["s18", "s19"] },
    { kw: ["bge", "m3e", "嵌入模型", "选型", "模型选择"], sids: ["s20"] },
    { kw: ["索引", "hnsw", "ann", "加速", "性能"], sids: ["s21"] },
    { kw: ["评估", "指标", "召回率", "忠实度", "评测"], sids: ["s22"] },
    { kw: ["agentic", "多跳", "自主", "智能体", "agent"], sids: ["s23"] }
  ],
  systemPrompt: "你是一个严谨的知识库问答助手。请仅依据下面的上下文回答问题，并用 [编号] 标注引用来源；如果上下文不足以回答，请直接说明。",
  stopwords: ["的", "了", "是", "在", "和", "与", "或", "有", "为", "把", "被", "对", "等", "从", "就", "都", "而", "及", "中", "上", "下", "什么", "怎么", "如何", "为什么", "哪些", "哪个", "一下", "可以", "需要", "应该", "一个", "一种"]
};
