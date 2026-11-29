# 最小必读路径与多路线学习视图

本页提供两套选路方式：先按**个人目标与研究方向**从四条长期路线里确定重点模块，再按**当前可用时间**选择对应的速通或实操预算。

## 按方向选择四条研究导向路线（八大模块映射）

点击下方标签可高亮对应方向的重点模块并直接进入各章节；无脚本环境下可直接对照紧随其后的路线表。

<div class="route-switcher" data-route-switcher data-base="../"></div>

| 路线 | 重点模块（I–VIII） | 建议推进顺序 | 必做实验与验证 |
|:--|:--|:--|:--|
| **机器人与具身智能（推荐主线）** | I、II、IV、V、VI、VIII | [主线一](../foundations/mle-unified.md) → [1.4–1.7](../lectures/lec01/sec14.md) → [4.5–4.6](../lectures/lec04/sec45.md) → [第 5 讲](../lectures/lec05/overview.md) → [主线三](../foundations/control-embodied-bridge.md) → [6.5–6.6](../lectures/lec06/sec65.md) | Bellman / MPC 交互实验、[RLab 5–6](../labs/research-labs.md) |
| **快速建立深度学习认知** | I、II、III、IV | [1.1–1.5](../lectures/lec01/sec11.md)（只开 01–03 层）→ [2.4–2.5](../lectures/lec02/sec24.md) → [3.1–3.5](../lectures/lec03/sec31.md) → [4.3–4.6](../lectures/lec04/sec43.md) | [交互式数学实验室](../labs/interactive-labs.md)前 9 个实验 |
| **数学与算法研究** | I、II、III、IV、V、VIII | [主线一](../foundations/mle-unified.md) → [主线二](../foundations/classical-ml-bridge.md) → [1.5 完整五层](../lectures/lec01/sec15.md) → [第 4–5 讲](../lectures/lec04/overview.md) → [科研实验室](../labs/research-labs.md) | 6 个 Research Labs + 本地运行 `verify_all.py` |
| **AI 系统与底层计算** | I、II、III、VII、VIII | [1.2 & 1.5](../lectures/lec01/sec12.md) → [2.5–2.7](../lectures/lec02/sec25.md) → [第 9 讲](../lectures/lec09/overview.md) → [附录 D 计算器](../appendix/calculators.md) → [Lab 3](../labs/lab3.md) | 显存账本验证、Lab 3 LoRA 四格实验 |

---

## 按可用时间选择五条预算路径

下面按可用时间与学习目的列出五条预算路线，每条只列必读页，其余可以跳过。读完后，要检查自己能否讲清所学内容。

## 路线 1 · 我有 2 小时（考前 / 面试前速通）

1. [公式与结论卡](formula-cards.md)（25 min）——逐条默写九讲核心公式，卡住的记下来；
2. 每讲的**「10 分钟复习版」**（九讲页首的 `method` 盒子，≈90 min）——只看必记结论表与「最该记住的判断」；
3. 每讲页末的**陷阱框**（10 min）——错题高发区。

**目标**：不看正文能说出每讲的一句话主线 + 3–5 个必记结论 + 一个陷阱。

## 路线 2 · 我有 1 天（系统复习）

按讲次顺序，每讲用「导览 → 复习版 → 直觉框 → 例题 → 陷阱」的顺序过一遍，**跳过所有证明框**。卡壳处回对应小节补推导。最后做[综合自测卷](../training/exam-sprint.md)的前三部分。

**目标**：面对任何一讲中的任一公式，都能说出它解决的问题、符号含义以及与上一讲的关系。

## 路线 3 · 我要做课程项目

- **理论准备**：[第 1 讲全部](../lectures/lec01/overview.md)（理解基本范式）、[2.4–2.5](../lectures/lec02/sec24.md)（注意力）、[9.5–9.6](../lectures/lec09/sec95.md)（训练可行性）。
- **按方向加读**：生成/多模态加读[第 4 讲](../lectures/lec04/overview.md)与 [3.8](../lectures/lec03/sec38.md)；机器人/决策加读[第 5](../lectures/lec05/overview.md)、[6.5](../lectures/lec06/sec65.md)；视觉加读[第 3 讲](../lectures/lec03/overview.md)；科学计算加读[第 8 讲](../lectures/lec08/overview.md)。
- **动手**：至少完成 [Lab 1](../labs/lab1.md) 与 [Lab 3](../labs/lab3.md)，实际尝试提案中的技术路线。
- **工程底子**：[工程工具箱](../toolbox.md)（显存账、排查树、实验管理）。
- **写作**：[项目提案指南](../exercises/project.md)的七要素结构。

**目标**：写出「动机 / 相关工作 / 方法 / 数据 / 评价 / 里程碑 / 风险」七段齐全、每段落到具体技术选择的提案。

## 路线 4 · 我只有 30 分钟（面试 / 汇报前）

1. [知识地图的「各讲一句话」表](../preface-map.md)（5 min）；
2. [速查背记卡](../memory-sheet.md)（10 min）——「最小可背诵单元」扫一遍；
3. [易混对照卡](contrast-cards.md)挑自己方向的 3–5 张（10 min）；
4. 抽 5 道[竞技场第一轮](../training/arena.md)的 60 秒题，开口讲（5 min）。

**目标**：能按「一个范式、四条支线、规模与责任」讲清整个知识脉络，并在自己方向上展开细节。

## 路线 5 · 我要上手做工程（新增）

如果读完就要动手做工程，可以按下面的顺序练习：

| 阶段 | 做什么 | 读什么 |
|:--|:--|:--|
| 第 1 天 | 跑通一个最小训练：单隐层网络在手写数据上过拟合 | [1.1–1.5](../lectures/lec01/overview.md)、[工程工具箱](../toolbox.md)第一节 |
| 第 2–3 天 | 复现一个经典视觉任务（迁移学习）与一个序列任务（字符级生成） | [3.6](../lectures/lec03/sec36.md)、[2.2](../lectures/lec02/sec22.md)、[Lab 1](../labs/lab1.md) |
| 第 4–5 天 | 微调一个开源模型（LoRA），建立评测与实验记录习惯 | [9.5](../lectures/lec09/sec95.md)、[Lab 3](../labs/lab3.md) |
| 第 6–7 天 | 做一次生成/对齐/RL 的小实验（选其一） | [第 4 讲](../lectures/lec04/overview.md)或[5.6](../lectures/lec05/sec56.md) |
| 之后 | 按需深挖：长序列、并行训练、AI for Science | [2.6](../lectures/lec02/sec26.md)、[第 9 讲](../lectures/lec09/overview.md)、[第 8 讲](../lectures/lec08/overview.md) |

**目标**：能独立完成「数据 → 训练 → 评测 → 记录」的全过程，并说清每一步的判据。

## 按掌握情况调整路线：先交出结果，再决定是否前进

上面的时间安排只作预算。遇到卡点时，用下面三个小任务定位缺口，避免一边看答案一边误以为自己已经会做。
先遮住解答独立算，再对照「通过证据」；未通过就只补对应一段，并换参数重做。

| 关口 | 通过证据 | 结果不符时回哪里 | 通过后进入 |
|:--|:--|:--|:--|
| [共享参数反传](../lectures/lec01/sec15.md#ex-1.5.A) | 能得梯度 6，并说明复制样本时批平均仍为 6、批求和变 12 | [计算图与 VJP](../lectures/lec01/sec15.md#sec-1.5.2)，先画出两条到同一参数的路径 | [RNN 与 BPTT](../lectures/lec02/sec22.md) |
| [因果注意力实算](../lectures/lec02/sec24.md#ex-2.4.A) | 第一行输出为 $(1,2)$；改未来的 $V$ 不影响前两行；可见权重和为 1 | [QKV 语义](../lectures/lec02/sec24.md#def-2.4.4)或[掩码定义](../lectures/lec02/sec24.md#def-2.4.5)，按错误类型选一处 | [Transformer](../lectures/lec02/sec25.md)与 Lab 1 |
| [感受野顺序练习](../lectures/lec03/sec32.md#prop-3.2.4) | 能从 $(r,j)=(1,1)$ 重现两条路线的 $(4,2)$ 与 $(6,2)$，解释差别 | [例题五阶段表](../lectures/lec03/sec32.md#ex-3.2.3)，逐层用旧跳距更新感受野 | [池化与下采样](../lectures/lec03/sec33.md)，再读视觉骨干 |

若最终数字对、解释说不出，把它记为「待巩固」；隔天不看笔记重做同类题。
项目路线还应把这些判断落实为实验：共享参数核对数值梯度，因果注意力改动未来输入，视觉骨干逐层打印形状。
数学例题通过与完整项目跑通，是两个不同的里程碑。

## 三条「必读中的必读」

无论走哪条路线，这三处不能省：

| 页 | 为什么 |
|:--|:--|
| [第 1 讲](../lectures/lec01/overview.md) | 后续八讲都是它的实例；不理解范式，其余都是死记 |
| [公式与结论卡](formula-cards.md) | 全书公式集中在这一页，复习时可据此梳理 |
| [各讲陷阱框](../lectures/overview.md) | 陷阱框是「出题人视角」，错题与踩坑几乎都在那里 |

## 一张表：把路径与产出对上

| 目的 | 主路径 | 产出物 | 自检方式 |
|:--|:--|:--|:--|
| 应试/面试 | 路线 1 → 4 | 能口头讲清的结论表 | [竞技场](../training/arena.md)段位 ≥ 黄金 |
| 系统复习 | 路线 2 | 一份自己的公式卡 | [综合自测卷](../training/exam-sprint.md) ≥ 75 |
| 课程项目 | 路线 3 | 七要素提案 + 两个 Lab | 提案通过答辩五问 |
| 工程落地 | 路线 5 | 可复现实验仓库 | [工具箱](../toolbox.md)检查清单全打勾 |
