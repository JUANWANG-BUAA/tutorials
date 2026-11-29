# 范围声明与使用方法

## 内容来源与边界

本教程**覆盖 MIT 6.S191 的九讲主题与三个实验**，整理方式遵循四条纪律：

- **以公开课程内容为骨架**：九讲的顺序、覆盖范围、核心结论与课程一致；三个 Lab 的题目与课程一致（音乐生成、人脸检测、大语言模型微调）。
- **在不越出课程范围的前提下做三类工作**：(1) 补齐讲义省略的推导与中间步骤；(2) 为每个概念补一句白话直觉；(3) 把散落在多页的名词整理成前后衔接的叙述线。
- **明确标注「拓展」**：2023 年之后才成为默认实践的内容（状态空间模型、MoE、流匹配、测试时计算、VLA、机制可解释性、FP8/FSDP2 等）一律标为「拓展」或「前沿」，并给出可核查来源。
- **不编造**：不虚构论文编号、实验数据与库函数签名。凡涉及具体数值（注意力复杂度、参数量、显存账）均给出**可复算的依据**；无法核实处标「需核实」。

> **时效说明**：母本课程更新极快，讲义与录播之间存在版本差异。本教程以「**概念不随时间失效**」为取舍标准：会随版本变化的细节（具体榜单分数、模型版本号、库 API 形状）尽量给**口径与判据**而不是给数字；必须给数字时注明时点。

> **与课程的关系**：本教程是**学习辅助**，不是课程的替代。课程官网、讲义 PDF、实验 Notebook 与录播视频是权威源；本教程补充推导并整理它们之间的联系。原文术语一律保留英文对照（见[符号与缩略语表](preface-notation.md)与[术语索引](review/glossary.md)）。

## 与 2024–2026 公开课表的对应（核查于 2026-11）

本教程的九讲标题对齐的是 **2026 年公开课表**（[introtodeeplearning.com/2026](https://introtodeeplearning.com/2026/index.html)），不是 2025 年春季那一版十讲。现场课与网上首播的日期不同，标题以课表卡片为准：

| 本教程 | 2026 公开课表 | 2025 春季公开课表（结构不同，不另开一讲） |
|:--|:--|:--|
| 第 1–6 讲 | Lecture 1–6：导论、序列、视觉、生成、强化学习、New Frontiers | 同名的 Lecture 1–6 |
| 第 7 讲 | Lecture 7：*The Three Laws of AI*（客座，Douglas Blank；幻灯片日期 2026-01-09） | 无此标题。Lecture 7–8 为 *Large Language Models (I)/(II)* |
| 第 8 讲 | Lecture 8：*AI for Science*（客座，Chris Bishop） | 科学内容在 Lecture 10：*AI for Biology*；Lecture 9 为 *AI in the Wild* |
| 第 9 讲 | Lecture 9：*Secrets to Massively Parallel Training*（客座，Mathias Lechner；幻灯片题为 *Massively Parallel Training*） | 该年课表没有这一讲的标题 |
| 三个 Lab | 音乐生成；Facial Detection Systems；Fine-Tune an LLM, You Must! | 题目相同 |

2026 年 FAQ 写明：作为 3 学分课程，按 **P/D/F**、以**项目提案**完成为评分依据。实验竞赛、奖品与 TEDx 名额属于课程运营，不以本教程为准。

2026 年 Lecture 6 的幻灯片标题是 *Deep Learning Limitations and New Frontiers*（Ava Amini，2026-01-07）。抽查到的页面仍在讲记忆容量、对抗样本、扩散与下一个 token 预测；本教程第 6 讲把其中的语言模型一半展开成可复算的账，并标明哪些是拓展。第 7–9 讲同样比客座幻灯片更长：客座给出问题与案例，正文补机制、判据和失效边界。

实验仓库以 2025 年起课表所链的 [MITDeepLearning/introtodeeplearning](https://github.com/MITDeepLearning/introtodeeplearning) 为准。Lab 1、Lab 2 同时提供 `PT_`（PyTorch）与 `TF_`（TensorFlow 2 + Keras 的即时执行）笔记本；Lab 3 只有一份微调笔记本。更早页面上的 `aamini/introtodeeplearning` 是旧组织路径。

## 本书页面体系（一句话分工）

| 页面 | 你什么时候用它 |
|:--|:--|
| **[数学与原理主线](foundations/mle-unified.md)** | 建立跨讲统一视角：最大似然统一框架、经典机器学习桥接、强化学习与最优控制/具身世界模型 |
| **讲导览**（每讲 overview） | 开始一讲前：看清这一讲要解决什么、有哪些节、先后依赖 |
| **节页**（secNN） | 精读：定义、直觉、推导、例题、交互实验、代码、陷阱、即时自测 |
| **讲末六页** | 学完一讲后：总结（复习骨架）、勘误（对照母本）、习题（A/B/C/D）、自检表、回忆卡、自测卷 |
| **[交互式数学实验室](labs/interactive-labs.md)** | 离线调参观察数学规律：12 个零依赖浏览器实验（也可在对应正文小节直接操作） |
| **[科研验证实验室](labs/research-labs.md)** | 训练独立审稿与证伪能力：6 个面向 AI 时代研究假设的反例、混淆隔离与消融审查案例 |
| **[工程工具箱](toolbox.md)** | 写代码时：环境、形状排查、不收敛排查树、显存账、实验管理 |
| **[复习层](review/study-paths.md)** | 考前/面试前或换学习路线：公式卡、易混对照卡、术语表、速查背记卡、四路线与五时间预算 |
| **[特训层](training/arena.md)** | 输出前：面试竞技场三轮、综合自测卷 |
| **[三个 Lab](labs/lab1.md) + [项目指南](exercises/project.md)** | 动手与产出 |
| **[延伸阅读](reading.md) + [附录 B](appendix/resources.md)** | 查权威分层参考书目（S/A 级语料）、课程、论文与开源项目 |

## 分层权威参考与版权隔离约定

为把课程从「按技术演进罗列模型」升级为「由数学原理派生技术」，本教程的数学建构参考了 S / A 两级权威教材与公开课（完整清单见[延伸阅读 · 分层权威参考书目](reading.md)）：

- **S 级经典数学与原理底座**：周志华《机器学习》、李航《统计学习方法》、Andrew Ng（Stanford CS229 / ML 课程讲义）、Kevin Murphy《Probabilistic Machine Learning》、Sutton & Barto《Reinforcement Learning》、Christopher Bishop《PRML》与《Deep Learning》。
- **A 级前沿与物理智能扩展**：MIT 6.S191、Goodfellow 等《Deep Learning》、Deisenroth 等《Mathematics for Machine Learning》、Boyd《Convex Optimization》、UC Berkeley CS285、MIT Underactuated Robotics 与 Robotic Manipulation、Cover & Thomas《Elements of Information Theory》、Stanford CS336。

**版权与发布隔离**：受版权保护的原书 PDF 文件仅作本地学习与校核参考，隔离存放在 `.gitignore` 忽略的私有目录中，**不纳入公开 Git 仓库，也不随静态网站发布**。公开页面全部为原创推导、原创数值算例、原创交互实验代码与规范出处引用。

## 命题分级标签与五层学习结构

全书内容沿用原有三层优先级（必读 / 主体 / 可跳），并在新建与重构章节引入两套细粒度标记：

- **五层学习结构**：`01 直觉与问题` → `02 数学建构` → `03 交互实验` → `04 最小实现` → `05 科研拓展`，可用页首切换条按当前阶段筛选显示，先看懂核心再展开推导与科研审查。
- **四类命题认识论标签**：`数学定理`（严格假设与证明）、`实验结论`（给定数据/种子/预算的实测）、`工程经验`（有效范围与反例边界）、`研究假设`（待证伪命题）。读者一眼就能区分哪些结论可以拿来严格推演，哪些只在某些工程条件下成立。

## 怎么用这本书

1. **预习**：读某讲页首的「10 分钟复习版」；缺什么先用[先修工具箱](prerequisite.md)补什么。
2. **精读**：顺着节页走，遇到折叠的「推导」先跳过，遇到「直觉」一定要读。
3. **动手**：读完对应讲次后做配套 Lab；Lab 里的「排错清单」列出训练不收敛时最可能的五个原因。
4. **复习**：只看[公式速查卡](review/formula-cards.md)、[速查背记卡](memory-sheet.md)与每讲的「必记结论」表；考前按[最小必读路径](review/study-paths.md)走一遍。
5. **自检**：做每讲的[自检表](lectures/lec01/checklist.md)与[综合自测卷](training/exam-sprint.md)，把「以为会」的地方暴露出来。
6. **产出**：课程唯一计分产出是**项目提案**，写作方法见[项目提案指南](exercises/project.md)；答辩训练见[竞技场](training/arena.md)。

### 链接与阅读辅助

正文中的书内链接可以直接打开。用鼠标悬停或键盘聚焦部分链接时，会显示目标页面的原文摘录；按 `Esc` 关闭预览，点击链接仍会跳转。触屏上直接点链接即可。

在同一标签页普通点击正文中的书内页面或页内锚点，或从术语卡片打开定义后，目标页面会出现「返回阅读位置」，可回到跳转前的位置；连续跳转也可以逐次返回。该功能只在当前标签页的会话存储可用时生效，不记录带检索参数的地址或新标签页操作；浏览器原有的前进、后退仍可使用。

部分术语带有虚线：悬停、键盘聚焦或触屏点击可查看释义，再用卡片里的「看定义」打开正文。术语数据在完整构建时生成；仅运行 `mdbook serve` 的预览不包含这项功能，不影响正文阅读。

## 记号约定

- 向量用粗体小写 $\boldsymbol{x}$，矩阵用大写 $A$，标量用斜体 $x$；张量沿用框架习惯（如 $B\times T\times C$ 表示批 × 序列长 × 通道数）。
- 损失一律记 $\mathcal L$，参数记 $\theta$，学习率记 $\eta$，梯度记 $\nabla_\theta\mathcal L$。
- 第 $l$ 层的权记 $W^{(l)}$、偏置记 $\boldsymbol b^{(l)}$、激活记 $\boldsymbol h^{(l)}$ 或 $\boldsymbol a^{(l)}$。
- 上下标遵循「先层后元素」：$W^{(l)}_{ij}$ 表示第 $l$ 层权矩阵的第 $(i,j)$ 元。
- **形状记号**：$\boldsymbol X\in\mathbb R^{B\times n}$ 表示「批优先」的张量；批维统一写在第 0 位，且在前向过程中保持不变。
- **复杂度记号**：$T$ 为序列长度、$L$ 为层数、$d$ 为模型维度（$d_{\text{model}}$）、$d_k$ 为单头键维度（$d/h$）、$N$ 为参数量、$B$ 为批大小。
- **显存记账**：一律以字节为单位写清口径（例如「混合精度 + Adam 系」的静态开销 $\approx16N$ 字节）。

## 勘误反馈：页面入口与提交材料

发现公式、代码、链接或课程对应关系有疑问时，可先查该讲的“勘误与补注”，例如[第 1 讲勘误页](lectures/lec01/errata.md)。已有记录也可能仍待核实；反馈时请区分“可复现的错误”和“需要进一步核对的疑问”。

本书 `book.toml` 配置的仓库是 `JUANWANG-BUAA/tutorials`，教材位于其中的 `deeplearning/` 目录。可用以下两条路径反馈：

- **提交 issue**：登录 GitHub 后打开[新建勘误 issue](https://github.com/JUANWANG-BUAA/tutorials/issues/new)，在标题中注明“deeplearning + 讲次/页面 + 问题摘要”；提交前可在[现有 issues](https://github.com/JUANWANG-BUAA/tutorials/issues)中查找相同问题。
- **提交具体修改**：使用页面右上角“编辑此页”，进入对应源文件的 GitHub 编辑页。以本页为例，入口为[编辑范围说明](https://github.com/JUANWANG-BUAA/tutorials/edit/main/deeplearning/src/preface-scope.md)。没有直接写入权限时，可按 GitHub 的界面提示通过 fork/分支提出 pull request；这不是直接修改已发布页面。

为让其他读者能定位和复算，请在 issue 或 pull request 中提供：

1. **页面**：浏览器地址及源文件路径，例如 `deeplearning/src/lectures/lec01/sec14.md`。
2. **位置**：小节号、例题/定理编号或标题，附原句、公式或代码片段；有锚点时给出带锚点的页面链接。
3. **复现或推导**：说明预期结果与实际结果。公式问题写出假设和中间步骤；代码问题给出最小输入、运行命令、完整错误信息或实际输出；来源问题给出原文链接及页码/版本。不要只写“答案不对”。
4. **版本**：本地阅读请给出所用 commit SHA；在线阅读请给出访问日期、页面地址，以及能确认的源码 commit。若无法确认发布页对应的提交，请明确写“发布版本未知”，不要猜。代码问题另列 Python、框架、相关依赖版本及硬件/精度等影响复现的条件。

例如，反馈一条交叉熵计算疑问时，应同时贴出 logits、标签、是否先做 softmax、损失的 reduction 设置及逐步计算，而不只给最终小数。公开提交前请移除访问令牌、个人信息和未获授权的数据。

以上是读者主动提交反馈的入口，不表示页面会自动收集阅读记录，也不承诺有人受理或在特定时间完成修订。是否提交成功，以 GitHub 返回的 issue 或 pull request 页面为准。
