<div align="center">

# RAG Playground

**把 RAG 拆开给你看 —— 零依赖、可交互的检索增强生成图解演示**

分块 / 嵌入 / 检索 / 生成，四步亲手调参，看向量空间如何决定每一次回答。

**[在线体验](https://hyx-hyx.github.io/rag-playground/)** · **[GitHub 仓库](https://github.com/hyx-hyx/rag-playground)** · **[English](README.en.md)**

</div>

<p align="center">
  <img src="docs/demo.gif" alt="一键演示：分块 → 嵌入 → 检索 → 生成" width="880" />
  <br />
  <sub>↑ 一键演示全流程：分块 → 嵌入 → 检索 → 生成（约 16 秒）</sub>
</p>

> 大多数 RAG 教程只告诉你「先检索再生成」。
> 这个项目让你**拖动滑块、输入问题、点开节点**，亲眼看到分块如何切断句子、向量如何聚簇、Top-K 如何决定模型能看见什么。

## 它演示了什么

| 步骤 | 你会看到 | 可以动手 |
| --- | --- | --- |
| 01 分块 Chunking | 文档被滑动窗口切开的真实样子，切痕用红色标出 | 调块大小 / 重叠比例，观察「完整块」数量变化 |
| 02 嵌入 Embedding | 每个块落进 2D 语义空间，相近的块聚在一起 | 悬停节点看块内容，点击图例理解簇 |
| 03 检索 Retrieval | 问题向量与 Top-K 块连线，无关块淡出 | 换问题、调 K 值，实时重新排序 |
| 04 生成 Generation | 拼接后的 Prompt + 带引用编号的模型回答 | 一键生成，看答案如何引用片段编号 |

<p align="center">
  <img src="docs/step1-chunking.png" alt="分块" width="420" />
  <img src="docs/step2-embedding.png" alt="嵌入" width="420" />
</p>
<p align="center">
  <img src="docs/step3-retrieval.png" alt="检索" width="420" />
  <img src="docs/step4-generation.png" alt="生成" width="420" />
</p>

## 快速开始

```bash
# 方式一：直接双击打开
index.html

# 方式二：本地静态服务（推荐）
npx serve .
# 或
python -m http.server 8080
```

没有任何构建步骤、没有 npm 依赖、没有后端。三个文件即可运行：

```
rag-playground/
├── index.html        # 页面结构
├── asset/
│   ├── data.js       # 语料、向量坐标、预置问题（可换成你自己的数据）
│   ├── app.js        # 分块 / 检索 / 渲染全部逻辑（约 500 行）
│   └── style.css     # 深色设计系统
└── docs/             # 截图
```

## 为什么值得一看

- **0 依赖**：不用装包，clone 下来就能跑，也方便你改。
- **真实机制**：中文 2-gram 余弦相似度 + 关键词增强，检索是算出来的，不是写死的。
- **面试友好**：每个参数背后都是面试高频问题——块太大引入噪声、K 值权衡、RAG 与微调的区别。
- **可当模板**：`data.js` 换成你的领域语料，就是一个垂直场景的检索演示。

## 适合谁

- 想搞懂 RAG 原理但不想读长文的工程师
- 准备大模型面试、需要一个「能讲给别人听」的具象模型
- 想快速给团队/客户演示检索增强是什么的产品与售前

## Roadmap

- [ ] 一键演示的录屏 GIF（首屏自动播放）
- [ ] 支持导入自己的 TXT / Markdown 文档
- [ ] 接入真实 Embedding API（可选，默认仍离线）
- [ ] 深浅色主题切换
- [ ] 英文版界面

## License

MIT

---

如果这个项目帮你把 RAG 讲明白了，点个 Star 就是最好的支持 ⭐
