# Summary

[封面与导览](index.md)

# 卷首

- [范围与目标](preface.md)
- [范围声明与使用方法](preface-scope.md)
- [学习目标（K / S / A）](preface-objectives.md)
- [符号与缩略语表](preface-notation.md)
- [全书知识地图](preface-map.md)

# 学前准备

- [入学诊断自测](entry-test.md)
- [先修工具箱：数学、张量与自动微分](prerequisite.md)
- [工程工具箱：环境、调试与实验管理](toolbox.md)

# 数学与原理主线（Foundations）

- [数学主线一 · 最大似然与统一概率框架](foundations/mle-unified.md)
- [数学主线二 · 经典机器学习与统计学习桥接](foundations/classical-ml-bridge.md)
- [数学主线三 · 强化学习、最优控制与具身世界模型](foundations/control-embodied-bridge.md)

# 正文 · 九讲

- [九讲导览](lectures/overview.md)

# 第一讲 · 深度学习导论

- [第 1 讲导览](lectures/lec01/overview.md)
  - [1.1 从神经元到感知机](lectures/lec01/sec11.md)
  - [1.2 多层感知机与通用逼近](lectures/lec01/sec12.md)
  - [1.3 激活函数：非线性从哪来](lectures/lec01/sec13.md)
  - [1.4 损失函数：把任务翻译成优化目标](lectures/lec01/sec14.md)
  - [1.5 梯度下降与反向传播](lectures/lec01/sec15.md)
  - [1.6 优化器：从 SGD 到 AdamW](lectures/lec01/sec16.md)
  - [1.7 泛化、正则化与归一化](lectures/lec01/sec17.md)
- [本讲总结](lectures/lec01/summary.md)
- [勘误与补注](lectures/lec01/errata.md)
- [习题集](lectures/lec01/exercises.md)
- [学习目标自检表](lectures/lec01/checklist.md)
- [闭卷回忆卡](lectures/lec01/recall-cards.md)
- [综合自测卷](lectures/lec01/mock-exam.md)

# 第二讲 · 深度序列建模

- [第 2 讲导览](lectures/lec02/overview.md)
  - [2.1 为什么需要序列模型](lectures/lec02/sec21.md)
  - [2.2 RNN：沿时间展开的权值共享与 BPTT](lectures/lec02/sec22.md)
  - [2.3 门控：LSTM 与 GRU](lectures/lec02/sec23.md)
  - [2.4 注意力机制：从压缩瓶颈到查询—键—值](lectures/lec02/sec24.md)
  - [2.5 Transformer：把注意力堆成主干](lectures/lec02/sec25.md)
  - [2.6 位置编码、长序列与高效注意力](lectures/lec02/sec26.md)
  - [2.7 现代序列架构：状态空间、混合专家与线性注意力](lectures/lec02/sec27.md)
  - [2.8 应用导读：Lab 1 的音乐生成](lectures/lec02/sec28.md)
- [本讲总结](lectures/lec02/summary.md)
- [勘误与补注](lectures/lec02/errata.md)
- [习题集](lectures/lec02/exercises.md)
- [学习目标自检表](lectures/lec02/checklist.md)
- [闭卷回忆卡](lectures/lec02/recall-cards.md)
- [综合自测卷](lectures/lec02/mock-exam.md)

# 第三讲 · 深度计算机视觉

- [第 3 讲导览](lectures/lec03/overview.md)
  - [3.1 为什么是卷积：归纳偏置的力量](lectures/lec03/sec31.md)
  - [3.2 卷积运算：从单通道到多通道](lectures/lec03/sec32.md)
  - [3.3 池化、下采样与归一化层](lectures/lec03/sec33.md)
  - [3.4 经典骨干演进：AlexNet → VGG → ResNet](lectures/lec03/sec34.md)
  - [3.5 现代视觉架构：ViT 与混合设计](lectures/lec03/sec35.md)
  - [3.6 迁移学习与自监督预训练](lectures/lec03/sec36.md)
  - [3.7 检测、分割与视觉基础模型](lectures/lec03/sec37.md)
  - [3.8 多模态视觉：对齐、生成与编辑](lectures/lec03/sec38.md)
  - [3.9 伦理与安全：视觉模型的暗面](lectures/lec03/sec39.md)
  - [3.10 应用导读：Lab 2 人脸检测系统](lectures/lec03/sec310.md)
- [本讲总结](lectures/lec03/summary.md)
- [勘误与补注](lectures/lec03/errata.md)
- [习题集](lectures/lec03/exercises.md)
- [学习目标自检表](lectures/lec03/checklist.md)
- [闭卷回忆卡](lectures/lec03/recall-cards.md)
- [综合自测卷](lectures/lec03/mock-exam.md)

# 第四讲 · 深度生成建模

- [第 4 讲导览](lectures/lec04/overview.md)
  - [4.1 生成建模要做什么](lectures/lec04/sec41.md)
  - [4.2 自编码器：压缩，不是生成](lectures/lec04/sec42.md)
  - [4.3 变分自编码器：把潜空间变成可采样的空间](lectures/lec04/sec43.md)
  - [4.4 生成对抗网络：用博弈换锐利](lectures/lec04/sec44.md)
  - [4.5 扩散模型：把生成拆成多步去噪](lectures/lec04/sec45.md)
  - [4.6 潜空间扩散与整流流](lectures/lec04/sec46.md)
  - [4.7 离散与自回归生成：VQ 家族与视觉自回归](lectures/lec04/sec47.md)
  - [4.8 应用谱系与取舍](lectures/lec04/sec48.md)
- [本讲总结](lectures/lec04/summary.md)
- [勘误与补注](lectures/lec04/errata.md)
- [习题集](lectures/lec04/exercises.md)
- [学习目标自检表](lectures/lec04/checklist.md)
- [闭卷回忆卡](lectures/lec04/recall-cards.md)
- [综合自测卷](lectures/lec04/mock-exam.md)

# 第五讲 · 深度强化学习

- [第 5 讲导览](lectures/lec05/overview.md)
  - [5.1 为什么需要强化学习](lectures/lec05/sec51.md)
  - [5.2 马尔可夫决策过程与值函数](lectures/lec05/sec52.md)
  - [5.3 值方法：Q-learning 与 DQN](lectures/lec05/sec53.md)
  - [5.4 策略梯度与 REINFORCE](lectures/lec05/sec54.md)
  - [5.5 Actor–Critic 与 PPO](lectures/lec05/sec55.md)
  - [5.6 离线 RL、RLHF 与偏好优化](lectures/lec05/sec56.md)
  - [5.7 训练循环示例与调试](lectures/lec05/sec57.md)
- [本讲总结](lectures/lec05/summary.md)
- [勘误与补注](lectures/lec05/errata.md)
- [习题集](lectures/lec05/exercises.md)
- [学习目标自检表](lectures/lec05/checklist.md)
- [闭卷回忆卡](lectures/lec05/recall-cards.md)
- [综合自测卷](lectures/lec05/mock-exam.md)

# 第六讲 · 新前沿

- [第 6 讲导览](lectures/lec06/overview.md)
  - [6.1 大语言模型：从自监督预训练到对齐](lectures/lec06/sec61.md)
  - [6.2 缩放律与「能力涌现」](lectures/lec06/sec62.md)
  - [6.3 提示、思维链与推理模型](lectures/lec06/sec63.md)
  - [6.4 多模态模型：让模型看图听声](lectures/lec06/sec64.md)
  - [6.5 具身智能与视觉—语言—动作模型](lectures/lec06/sec65.md)
  - [6.6 智能体与世界模型](lectures/lec06/sec66.md)
  - [6.7 评估、不确定性与可信部署](lectures/lec06/sec67.md)
- [本讲总结](lectures/lec06/summary.md)
- [勘误与补注](lectures/lec06/errata.md)
- [习题集](lectures/lec06/exercises.md)
- [学习目标自检表](lectures/lec06/checklist.md)
- [闭卷回忆卡](lectures/lec06/recall-cards.md)
- [综合自测卷](lectures/lec06/mock-exam.md)

# 第七讲 · AI 的三条法则

- [第 7 讲导览](lectures/lec07/overview.md)
  - [7.1 为什么技术人必须主动管后果](lectures/lec07/sec71.md)
  - [7.2 法则一 · 可控与对齐](lectures/lec07/sec72.md)
  - [7.3 法则二 · 可解释与可信](lectures/lec07/sec73.md)
  - [7.4 法则三 · 公平与责任](lectures/lec07/sec74.md)
  - [7.5 风险分析框架：系统地列出后果](lectures/lec07/sec75.md)
  - [7.6 把安全当成设计约束](lectures/lec07/sec76.md)
- [本讲总结](lectures/lec07/summary.md)
- [勘误与补注](lectures/lec07/errata.md)
- [习题集](lectures/lec07/exercises.md)
- [学习目标自检表](lectures/lec07/checklist.md)
- [闭卷回忆卡](lectures/lec07/recall-cards.md)
- [综合自测卷](lectures/lec07/mock-exam.md)

# 第八讲 · AI for Science

- [第 8 讲导览](lectures/lec08/overview.md)
  - [8.1 为什么科学适合深度学习](lectures/lec08/sec81.md)
  - [8.2 蛋白质与分子结构预测](lectures/lec08/sec82.md)
  - [8.3 分子与材料设计](lectures/lec08/sec83.md)
  - [8.4 偏微分方程与仿真加速](lectures/lec08/sec84.md)
  - [8.5 气候与地球科学](lectures/lec08/sec85.md)
  - [8.6 科学发现的范式：拟合与理解](lectures/lec08/sec86.md)
- [本讲总结](lectures/lec08/summary.md)
- [勘误与补注](lectures/lec08/errata.md)
- [习题集](lectures/lec08/exercises.md)
- [学习目标自检表](lectures/lec08/checklist.md)
- [闭卷回忆卡](lectures/lec08/recall-cards.md)
- [综合自测卷](lectures/lec08/mock-exam.md)

# 第九讲 · 大规模并行训练的秘诀

- [第 9 讲导览](lectures/lec09/overview.md)
  - [9.1 问题设定：超过单卡容量](lectures/lec09/sec91.md)
  - [9.2 数据并行：从 DP 到 FSDP](lectures/lec09/sec92.md)
  - [9.3 张量并行：把一层切开](lectures/lec09/sec93.md)
  - [9.4 流水线并行：把网络切成段](lectures/lec09/sec94.md)
  - [9.5 显存优化：混合精度、重计算与分片](lectures/lec09/sec95.md)
  - [9.6 通信、容错与工程实践](lectures/lec09/sec96.md)
  - [9.7 动手：为 Lab 3 选一套并行策略](lectures/lec09/sec97.md)
- [本讲总结](lectures/lec09/summary.md)
- [勘误与补注](lectures/lec09/errata.md)
- [习题集](lectures/lec09/exercises.md)
- [学习目标自检表](lectures/lec09/checklist.md)
- [闭卷回忆卡](lectures/lec09/recall-cards.md)
- [综合自测卷](lectures/lec09/mock-exam.md)

# 实验 · 交互数学实验室、科研验证与三个 Lab

- [交互式数学实验室（12 个离线实验）](labs/interactive-labs.md)
- [科研验证实验室（Research Labs）](labs/research-labs.md)
- [Lab 1 · 深度学习入门与音乐生成](labs/lab1.md)
- [Lab 2 · 人脸分类与算法去偏](labs/lab2.md)
- [Lab 3 · 微调一个大语言模型](labs/lab3.md)

# 复习与查阅

- [一页速览 · 公式与结论卡](review/formula-cards.md)
- [易混对照卡](review/contrast-cards.md)
- [术语索引（中英对照）](review/glossary.md)
- [最小必读路径](review/study-paths.md)
- [速查背记卡：最小可背诵单元](memory-sheet.md)
- [延伸阅读地图：课程、论文与开源项目](reading.md)

# 特训 · 面试与自测

- [面试与答辩竞技场](training/arena.md)
- [综合自测卷 · 100 分制](training/exam-sprint.md)

# 习题与项目

- [练习与项目总览](exercises/overview.md)
- [期末项目提案指南](exercises/project.md)
- [课程文档问答与只读智能体项目](exercises/agent-project.md)

# 附录 · 拓展与联系

- [附录 A · 从九讲到研究选题](appendix/roadmap.md)
- [附录 B · 开源项目与工具地图](appendix/resources.md)
- [附录 C · 补充推导与实现细节](appendix/derivations.md)
- [附录 D · 显存与 LoRA 参数计算器](appendix/calculators.md)
