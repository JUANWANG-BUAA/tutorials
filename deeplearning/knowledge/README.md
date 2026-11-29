# `deeplearning/knowledge` · 结构化知识图谱（四层架构第 2 层）

本目录将「原始语料（`_sources/deeplearning/`，不公开）」与「教学呈现（`deeplearning/src/`）」彻底解耦：

1. **原始语料层（`_sources/deeplearning/`）**：受版权保护的经典教材与讲义，本地隔离。
2. **结构化知识层（`deeplearning/knowledge/concepts.json`）**：按数学原理而非历史年表组织的概念节点，记录前置依赖（`prerequisites`）、语料来源（`sources`）、关联概念（`related`）、课程落点（`sections`）、交互实验（`interactive_lab`）、命题性质（`epistemic_class`）与验证要求（`verification`）。
3. **教学主线与路由层（`deeplearning/src/`）**：保留 MIT 6.S191 九讲与三实验兼容链接的同时，提供八大模块主线（I–VIII）与四条研究/学习路线。
4. **验证与实验层（`deeplearning/verification/` + `deeplearning/theme/js/math-labs.js`）**：每个核心知识节点对应可执行的 Python 数值复算或浏览器离线交互数学实验。

校验依赖图无环且全部课程路径有效：

```bash
python3 deeplearning/tools/check_knowledge_graph.py
```
