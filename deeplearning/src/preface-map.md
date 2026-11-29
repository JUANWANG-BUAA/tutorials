# 全书知识地图

这张图是全书的全局导航：一方面用**八大原理模块（I–VIII）**把数学原理、神经网络、控制与系统连成一体，另一方面完整保留 **MIT 6.S191 九讲**的章节对应，帮助你决定从哪一页开始。

## 按研究目标切换八大模块（I–VIII）

<div class="route-switcher" data-route-switcher data-base=""></div>

| 模块 | 主题 | 统一问题 | 对应主线与九讲入口 | 交互与科研实验 |
|:--|:--|:--|:--|:--|
| **I** | 学习的数学基础 | 如何把任务写成可微的概率与优化目标？ | [最大似然主线](foundations/mle-unified.md)、[1.4–1.6](lectures/lec01/sec14.md) | 损失对照、梯度等高线、计算图、[RLab 1](labs/research-labs.md) |
| **II** | 神经网络与表征学习 | 网络如何逼近函数并控制泛化误差？ | [经典 ML 桥接](foundations/classical-ml-bridge.md)、[1.1–1.3、1.7](lectures/lec01/sec12.md) | ReLU 逼近、梯度消失、偏差方差、[RLab 3](labs/research-labs.md) |
| **III** | 现代神经网络架构 | 如何把序列、空间与选择性先验写进架构？ | [第 2 讲](lectures/lec02/overview.md)、[第 3 讲](lectures/lec03/overview.md) | 卷积感受野、Attention QKV、[RLab 2](labs/research-labs.md) |
| **IV** | 概率建模与生成智能 | 如何从拟合均值走向采样复杂高维分布？ | [最大似然主线](foundations/mle-unified.md)、[第 4 讲](lectures/lec04/overview.md) | VAE 潜空间、扩散 vs 流匹配、[RLab 4](labs/research-labs.md) |
| **V** | 决策、强化学习与控制 | 如何在环境反馈与约束下规划最优策略？ | [第 5 讲](lectures/lec05/overview.md)、[控制与具身桥接](foundations/control-embodied-bridge.md) | Bellman 网格、[RLab 5](labs/research-labs.md) |
| **VI** | 具身智能与世界模型 | 智能体如何在物理世界闭环控制与泛化？ | [控制与具身桥接](foundations/control-embodied-bridge.md)、[6.5–6.6](lectures/lec06/sec65.md) | MPC/MPPI 与世界模型、[RLab 6](labs/research-labs.md) |
| **VII** | 智能计算系统 | 模型超出单卡后如何切分显存与通信？ | [第 9 讲](lectures/lec09/overview.md)、[附录 D 计算器](appendix/calculators.md) | 显存与 LoRA 账本、Lab 3 |
| **VIII** | 智能研究方法论 | 如何独立审查假设、消融实验与科学边界？ | [科研实验室](labs/research-labs.md)、[6.7](lectures/lec06/sec67.md)、[第 7–8 讲](lectures/lec07/overview.md) | 6 个完整 Research Labs |

## 一条贯通全书的数学主线：最大似然与概率推断

学习时不要把各讲当成彼此孤立的算法清单。七类核心技术共享同一个出发点——在给定假设下最大化对数似然（或带熵/先验正则的变分下界），详细推导见[数学主线一 · 最大似然与统一概率框架](foundations/mle-unified.md)：

| 技术 | 共同数学机制 | 对应章节 |
|:--|:--|:--|
| 线性回归 / MSE | 高斯噪声假设下的最大似然 | [主线一](foundations/mle-unified.md)、[1.4](lectures/lec01/sec14.md) |
| 分类网络 / 交叉熵 | 分类分布下的最大似然 | [主线一](foundations/mle-unified.md)、[1.4](lectures/lec01/sec14.md) |
| 大语言模型（LLM） | 自回归条件概率链式分解的 MLE | [2.5](lectures/lec02/sec25.md)、[6.1](lectures/lec06/sec61.md) |
| VAE | 近似最大化边缘对数似然（ELBO） | [主线一](foundations/mle-unified.md)、[4.3](lectures/lec04/sec43.md) |
| 扩散模型与流匹配 | 变分下界 / 分数估计 / 概率流 ODE | [4.5–4.6](lectures/lec04/sec45.md) |
| 模仿学习（BC / Diffusion Policy） | 条件动作分布的最大似然或去噪建模 | [主线三](foundations/control-embodied-bridge.md)、[6.5](lectures/lec06/sec65.md) |
| 最大熵强化学习（SAC） | 熵正则化回报最大化与概率控制推断 | [主线三](foundations/control-embodied-bridge.md)、[第 5 讲](lectures/lec05/overview.md) |

## 一张图：九讲骨架（一个范式，四条支线，三个收束）

```text
                  ┌──────────────────────────────────────────────────┐
                  │  第 1 讲 · 深度学习导论（范式）                    │
                  │  结构 → 损失 → 梯度下降 → 反向传播                 │
                  └───────────────┬──────────────────────────────────┘
                                  │  这个范式套到不同数据上……
        ┌──────────────┬──────────┼──────────┬──────────────────────┐
        ▼              ▼          ▼          ▼                      ▼
   ┌─────────┐   ┌─────────┐ ┌─────────┐ ┌─────────┐          ┌──────────┐
   │ 第 2 讲  │   │ 第 3 讲  │ │ 第 4 讲  │ │ 第 5 讲  │          │ 第 6 讲   │
   │ 序列     │   │ 视觉     │ │ 生成     │ │ 决策     │          │ 新前沿    │
   │ 注意力   │   │ 卷积     │ │ 扩散/流  │ │ RL/偏好  │          │ 大模型    │
   └────┬────┘   └────┬────┘ └────┬────┘ └────┬────┘          └─────┬────┘
        │             │           │           │                    │
        └─────────────┴─────┬─────┴───────────┘                    │
                            │  四条支线共享同一套训练语言            │
                            ▼                                       ▼
                  ┌───────────────────┐              ┌───────────────────────┐
                  │ 第 9 讲 · 规模     │              │ 第 7 讲 · 价值/责任    │
                  │ 切分与通信         │              │ 可控·可信·公平         │
                  └─────────┬─────────┘              └──────────┬────────────┘
                            │                                    │
                            └────────────┬───────────────────────┘
                                         ▼
                              ┌───────────────────────┐
                              │ 第 8 讲 · 应用：科学   │
                              │ 拟合 vs 理解           │
                              └───────────────────────┘
```

**读法**：先用第 1 讲建立训练神经网络的基础，再沿第 2–5 讲学习不同任务：第 2 讲处理变长有序数据，第 3 讲利用图像的空间局部性，第 4 讲从预测转向采样，第 5 讲从有标签的监督转向与环境交互的试错。第 6–9 讲不引入新范式，而是进一步讨论模型的**规模**（[6](lectures/lec06/overview.md)、[9](lectures/lec09/overview.md)）、**价值**（[7](lectures/lec07/overview.md)）与**应用**（[8](lectures/lec08/overview.md)）。

## 各讲一句话与本讲回答的问题

| 讲 | 一句话 | 回答的问题 |
|:--|:--|:--|
| [1](lectures/lec01/overview.md) | 一切网络都是「结构 + 损失 + 梯度下降」 | 神经网络到底在优化什么？ |
| [2](lectures/lec02/overview.md) | 用注意力直接建模任意位置的依赖 | 怎么处理长短不一的序列？ |
| [3](lectures/lec03/overview.md) | 用卷积的局部性与权值共享压缩图像任务 | 为什么 CNN 在图像上这么强？ViT 又凭什么反超？ |
| [4](lectures/lec04/overview.md) | 学会数据分布，就能采样出新样本 | 模型怎么「创造」而不只是「判断」？ |
| [5](lectures/lec05/overview.md) | 用回报信号在试错中学习策略 | 没有标签时怎么学？偏好怎么变成训练信号？ |
| [6](lectures/lec06/overview.md) | 规模带来能力，也带来新的对齐问题 | 大模型为什么「会了」？它到底会不会（评测）？ |
| [7](lectures/lec07/overview.md) | 让系统可控、可解释、可信赖 | 技术人为什么要管后果，怎么管？ |
| [8](lectures/lec08/overview.md) | 把科学试错变成可微分的推断 | AI 怎么加速科学发现？它的边界在哪？ |
| [9](lectures/lec09/overview.md) | 模型放不下时，切分与通信是核心 | 怎么在有限显存里训大模型？ |

## 三张「跨讲表」：概念在哪里被复用

### 1. 必背概念的首次出现与复用点

| 概念 | 首次系统出现 | 后续复用 |
|:--|:--|:--|
| **反向传播** | [1.5](lectures/lec01/sec15.md) | 第 2–9 讲所有目标函数都靠它求梯度 |
| **张量形状推演** | [1.1](lectures/lec01/sec11.md) | 每一讲的形状表；排错第一技能 |
| **注意力** | [2.4](lectures/lec02/sec24.md) | Transformer（2.5）、ViT（[3.5](lectures/lec03/sec35.md)）、LLM（[6.1](lectures/lec06/sec61.md)）、VLA（[6.5](lectures/lec06/sec65.md)） |
| **重参数化** | [4.3](lectures/lec04/sec43.md) | VAE、扩散（4.5）、流匹配（4.6）、扩散策略（6.5） |
| **重要性采样与变分下界** | [4.3](lectures/lec04/sec43.md) | 扩散的 ELBO（[附录 C.7](appendix/derivations.md)）、DPO（[5.6](lectures/lec05/sec56.md)） |
| **KL 约束与正则化** | [4.3](lectures/lec04/sec43.md) | PPO（5.5）、DPO（5.6）、SAE 稀疏惩罚（[7.3](lectures/lec07/sec73.md)） |
| **显存账（$16N$）** | [9.1](lectures/lec09/sec91.md) | 每个训练决策的前置计算；[工具箱](toolbox.md) |
| **评测效度** | [6.7](lectures/lec06/sec67.md) | 第 7 讲的审计与第 8 讲的科学验证 |

### 2. 三个「反复出现的判断」

1. **「代价换什么」**：$O(T^2)$ 换精度（注意力）、步数换质量（扩散）、显存换通信（ZeRO/TP/PP）、能力换风险（更大的模型）。
2. **「先小后大」**：先让模型在单个样本上过拟合，验证训练流程（[工具箱](toolbox.md)），再扩大规模；先用小模型验证方法（[9.7](lectures/lec09/sec97.md)），再上并行。
3. **「并列证据，不站队」**：涌现能力之争（[6.2](lectures/lec06/sec62.md)）、世界模型之辩（[6.6](lectures/lec06/sec66.md)）、PINN 边界（[8.4](lectures/lec08/sec84.md)）都有不同观点。本书呈现证据和判断依据，不替读者站队。

### 3. 与课程产出的对应

| 产出 | 用到哪些讲 | 材料 |
|:--|:--|:--|
| Lab 1（音乐生成） | 1、2 | [Lab 1](labs/lab1.md) |
| Lab 2（人脸检测） | 1、3 | [Lab 2](labs/lab2.md) |
| Lab 3（LLM 微调） | 2、6、9 | [Lab 3](labs/lab3.md) |
| 项目提案 | 全部，重点 1、2、4、9 | [项目指南](exercises/project.md)、[选题路线](appendix/roadmap.md) |
| 面试/答辩 | 全部 | [竞技场](training/arena.md)、[自测卷](training/exam-sprint.md) |

## 四条推荐路线

| 路线 | 顺序 | 适合 |
|:--|:--|:--|
| **通读线** | 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 | 第一次系统学习 |
| **视觉/生成线** | 1 → 3 → 4 →（Lab 2） | 做视觉或生成课题 |
| **序列/大模型线** | 1 → 2 → 6 → 9 →（Lab 1、Lab 3） | 做序列、LLM 或机器人课题 |
| **工程落地线** | [工具箱](toolbox.md) → 1（只补形状与训练） → 3.6 或 2.2 → 9.5 → Lab 3 | 已有编程基础、目标是「跑起来」 |

> 每讲页首都有**「10 分钟复习版」**盒子；时间紧时可先读它，了解本讲的主要内容。
