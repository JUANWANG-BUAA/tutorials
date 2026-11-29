# 深度学习导论 · 2026-11 对照记录

这次对照的是公开课页和实验仓库，不是把九讲改成另一门课。九讲加三个实验的骨架保留。第 1–5 讲的推导没有重写。

## 课表结论

核查日期：2026-11-06。页面：

- <https://introtodeeplearning.com/2026/index.html>
- <https://introtodeeplearning.com/2025/index.html>
- <https://introtodeeplearning.com/2024/index.html>
- 实验仓库 <https://github.com/MITDeepLearning/introtodeeplearning>（2025 年起课表所链；`aamini/introtodeeplearning` 是旧路径）

2026 年公开课表仍是九讲，标题与本书一致：导论、深度序列建模、深度计算机视觉、深度生成建模、深度强化学习、New Frontiers、The Three Laws of AI、AI for Science、Secrets to Massively Parallel Training。三个实验仍是音乐生成、Facial Detection Systems、Fine-Tune an LLM, You Must!。2026 年 FAQ 写明按 P/D/F、以项目提案完成为 3 学分的评分依据。

2025 年春季是十讲。第 1–6 讲同名；第 7–8 讲是 Large Language Models (I)/(II)；第 9 讲 AI in the Wild；第 10 讲 AI for Biology。这些没有另开讲次：语言模型在第 6 讲，生物与材料在第 8 讲，部署与公平在第 7 讲。

2026 年幻灯片（`/2026/slides/6S191_MIT_DeepLearning_L6.pdf` 至 `L9.pdf`）核对结果：

| 讲 | 幻灯片上能核实的内容 | 本书的处理 |
|:--|:--|:--|
| 6 | 标题 *Deep Learning Limitations and New Frontiers*（Ava Amini，2026-01-07）。抽查页含 Zhang 等 ICLR 2017 的随机标签图、输入梯度对抗样本、扩散正反向（脚注 Sohl-Dickstein ICML 2015、Ho NeurIPS 2020）、下一个 token 的交叉熵 | 6.2 之后仍是拓展，不是逐页翻译。见第 6 讲勘误 |
| 7 | Douglas Blank，*The Three Laws of AI*，2026-01-09。阿西莫夫定律写不成 `if`；操作版是停机、留痕、测试集、反复评测、公开结果 | 新增 [7.6.6](src/lectures/lec07/sec76.md)。不把客座编号替换成 7.2–7.4 的三条法则。工具沙箱仍归《Agent 系统工程》 |
| 8 | Chris Bishop，*AI for Science*。仿真器相对模拟器；化学精度 / 速度 / 通用性；Skala 标为 arXiv:2506.14665；并点名 Aurora、MatterGen、AI2BMD | 新增 [8.1.7](src/lectures/lec08/sec81.md)。作废「课程从未单列本讲」 |
| 9 | Mathias Lechner，*Massively Parallel Training*。议程是 ZeRO、FSDP、Megatron 与 LFM2。FSDP 页使用 `FULL_SHARD` / `SHARD_GRAD_OP` / `NO_SHARD`。激活重计算图上的 8 GB、2 GB、4 倍、约 30% 是示意图 | 损失下降不等于能力变强，能力仍在第 6 讲。示意图上的倍数不写入账本 |

幻灯片第 6、9 讲大量是图片，没有可抽取的全文。上表只覆盖读得见图注的页面，不把未读页说成「全片只有这些」。

## 改了什么

- **课表对照**写进范围声明、九讲导览、延伸阅读和封面题记（题记日期改为 2026-11）。
- **AlphaGeometry** 不再使用 arXiv:2401.04088。该编号的标题是 *Mixtral of Experts*（已向 arXiv 核对）。现引 Trinh 等，*Nature* 625:476–482，文章页 `s41586-023-06747-5`。期刊摘要中的 25/30 与 10/30 只作为论文自己的测试集结果。
- **PGD** 从 arXiv:1706.07334 改为 1706.06083。前者标题是 *Transfer results for Frobenius extensions*。
- **Skala**：预印本标题 *Accurate and scalable exchange-correlation with deep learning*（Luise 等，arXiv:2506.14665）。摘要报告 GMTKN55 误差 $2.8\ \mathrm{kcal/mol}$。不把它写成已经达到讲义上的 $1\ \mathrm{kcal/mol}$ 化学精度。
- **Lab 1**：标明官方仓库同时有 PyTorch 与 TensorFlow 2 / Keras 即时执行两套笔记本，任务是 ABC 字符 RNN。示例去掉 `Variable` 时代的写法，并写明 `zero_grad` 在 `backward` 之前。
- **Lab 2**：改成官方笔记本的实际任务（人脸 / 非人脸、`BCEWithLogitsLoss`、四档准确率、DB-VAE 重采样）。框和 mAP 留在第 3 讲 3.10，并标明不是 2026 年作业的必做。
- **Lab 3**：对齐 2026 年笔记本里能直接读到的接口：LFM2-1.2B 作为例子、LoRA 打在注意力和 SwiGLU 投影上、Lion、显式 `cross_entropy` 与 `ignore_index=-100`、`generate(..., do_sample=True)`。不把 Lion 的学习率说成 AdamW 的默认值。
- 第 7 讲不再写成「永远是 AI Bias 与 AI Safety 两次课」。

## 故意没做的事

- 没有把第 6 讲收成 2026 年幻灯片的限度巡礼。幻灯片的语言模型一半只有下一个 token；缩放律、评测污染和测试时计算仍然是本教程的拓展，并已标明。
- 没有为 MatterGen、AI2BMD 补论文编号。幻灯片只点了名。
- 没有复述客座讲义里那则用药新闻的具体内容，只保留「长对话可以让单轮拒答失效」这一实验设计。
- 第 1–5 讲的公式没有因课表未改名而重写。部分旧页仍可能出现 `aamini/introtodeeplearning`，现行入口以范围声明为准。
- Shumailov 等模型塌缩一文的 arXiv 号、π0 的编号、激活字节系数 34/18/2，维持原文的「需核实」，没有补成确定数字。

## 第二遍：入口变缓，小规模推导写完

第 1–5 讲原来的定理和形状表留着。第一遍读不下去，是因为收敛定理、Lipschitz 下降、ELBO 和策略梯度都出现在手算之前。这一遍在原页前面加了「先跟几个数」的入口，没有新开讲，也没有把后半讲的前沿再加厚。

| 位置 | 给初学的入口 | 给细读的推导 |
|:--|:--|:--|
| [1.1 例 1.1.0](src/lectures/lec01/sec11.md) | 直线 $\hat y=wx+b$ 的一次更新；说明「一步拟合完」只对这一个点成立 | 感知机收敛定理仍在后面，第一遍可跳 |
| [1.4 例 1.4.0](src/lectures/lec01/sec14.md) | 两个类别上手算 softmax，再把 $1/\hat p$ 与 softmax 导数约掉 | 定理 1.4.2 仍是 $C$ 类的同一段代数 |
| [1.5 开场](src/lectures/lec01/sec15.md) | 两个标量、$w_1,w_2$、ReLU，链式法则走到一次更新，并核对损失下降 | 矩阵递推仍在 1.5.3；凸优化那一节标明可跳 |
| [2.4 例 2.4.0](src/lectures/lec02/sec24.md) | 三个值、三个分数，先做成和为 1 的加权平均 | $QK^{\mathsf T}/\sqrt{d_k}$ 是这行外面的写法 |
| [2.5 例 2.5.0](src/lectures/lec02/sec25.md) | 两个头 = 两次加权平均再拼接 | $W^O$ 与参数量不随头数变化的证明仍在定理 2.5.1 |
| [3.1 例 3.1.0](src/lectures/lec03/sec31.md) | 长度 4 的信号、长度 2 的核，两个权重服务三个输出 | 224² 图像的参数量对照留在原例 |
| [4.3 例 4.3.0](src/lectures/lec04/sec43.md) | 两个离散潜变量上的 $\log\mathbb E$ 与 $\mathbb E\log$ | 高斯 ELBO、重参数化、闭式 KL 没有改写成另一套模型 |
| [5.4 例 5.4.0](src/lectures/lec05/sec54.md) | 两个动作的赌博机，正回报抬高刚采样的 logit | 轨迹上的策略梯度定理仍从 5.4.3 开始 |

每讲习题 B 组加了一道闭卷手算（B7），数字与正文例题不同，答案写在折叠块里。第 1 讲导览加了先修 / 目标 / 学完标准，并写明第一遍必做哪两道手算。

仍旧薄、这一遍故意不加的部分：第 6–9 讲的系统清单（缩放律常数、并行字节账、科学模型名单）已经长过入门所需；再加产品名或未复核的论文编号会变成另一门课。第 1.6 的 Adam 偏差修正、第 2.2 的 BPTT 连乘、第 3.4 的残差梯度，正文里已有完整推导，没有再平行写一套。

## 仍开放

- 2026 年网上首播是否与 1 月现场幻灯片逐页相同，以当周放出的 PDF 为准。本书对照的是 2026-11 仍挂在 `/2026/slides/` 上的文件。
- FSDP2 的字段名继续以所用 PyTorch 版本文档为准。2026 年客座讲的是最初的 `FSDP` 策略枚举。
- DB-VAE 的损失分支以官方笔记本正文为准。本书只写重参数化、训练分布上的重采样，以及不能在测试集上估计重采样分布。

## 第三遍：算例、实验与反馈入口

- 在第二讲补充双头注意力、长上下文账本与选择性状态递推的手算，在第四讲补充扩散信噪比和流匹配轨迹的计算，在第九讲补充分片通信与激活预算。正文原有定义、推导和例题保留。
- 将第二、四讲中部分结论先行或套话较重的段落改为问题—机制—边界的叙述。九讲各增加五个带反例和修正方法的陷阱案例；[范围声明](src/preface-scope.md)增加勘误反馈的具体路径和材料要求。
- [Lab 3](src/labs/lab3.md) 增加可测量的显存决策表、对照实验、采集口径和不依赖 GPU 的账本检查脚本；[项目指南](src/exercises/project.md#frontier-small-study)增加可运行的 CPU 组相对优势实验及真实模型扩展方案。CPU 实验不是语言模型训练，任何实验结果都应以读者实际运行的日志为准。
- [附录 D](src/appendix/calculators.md)新增离线 Adam / ZeRO 显存与 LoRA 参数计算器；[延伸阅读](src/reading.md)收录两段带合成旁白的本地手算短片。
- 更正了 ZeRO-2 梯度归约与完整一步通信混为一谈的问题，跨本讲正文、练习、回忆卡和总结统一记账口径。新增算例和预算都是有明示假设的教学构造，不是实测集群或模型成绩。

## 第四遍：机制检验与实战对照

- [2.4 注意力](src/lectures/lec02/sec24.md)补充不同权重得到同一输出的算例、分数对输出的偏导和干预边界，区分注意力可视化与因果解释；修正全屏蔽行的前向与反向数值处理。
- [第一讲习题](src/lectures/lec01/exercises.md)修正层形状验收、学习率与裁剪检查，以及随机标签和预处理泄漏的错误判据。正确与错误数据流程都保留，不能仅凭一次分数判断是否泄漏。
- [Lab 1](src/labs/lab1.md)增加真实 ABC 语料上的 5-gram、GRU 和 Transformer 有限上下文对照；[Lab 2](src/labs/lab2.md)增加配对预测、共同阈值、分组误差与簇 bootstrap；[Lab 3](src/labs/lab3.md)以 rank 和 $\alpha/r$ 的四格实验区分两项干预。每项都写明数据、预算、负结果和推断限制。
- [智能体扩展项目](src/exercises/agent-project.md)比较词法检索、无检索回答、单次检索和原生工具调用，要求记录实际观察、引用、安全失败与成本；本地词法基线不冒充模型调用。这是本书扩展，不属于 MIT 官方 Lab。
- 工具接口曾用真实官方 ABC 文件做小预算流程检查，并用合成预测检查 Lab 2 分母和配对统计；这不是完整训练或研究结论。Lab 3 的四格真实微调及面部数据训练仍须读者在有相应依赖、数据和硬件的环境中运行。
- 本地 Ollama 的 Qwen3 1.7B 在明确要求检索的单题中产生过一次真实 `lookup` 调用、收到源文观察并给出最终回复；回复还加入了源文未充分支持的细节，说明调用成功不等于回答通过人工证据审查。Qwen3 0.6B 在开发集四题均直接弃答，没有调用工具；这只是小规模流程观察，不是模型排名。

## 第五遍：向「机器智能基础（研究导向版）」升级与第二轮严谨性审计

本轮在不破坏 MIT 6.S191 九讲与三个 Lab 原有 URL 和锚点的前提下，完成五项结构性升级与第二轮数学严谨性审计：

1. **语料隔离与结构化知识图谱**：
   - 将受版权保护的原版中文教材 PDF 移出发布目录至 `.gitignore` 忽略的本地 `_sources/deeplearning/`，并建立 S/A 分层参考目录。
   - 新增 `deeplearning/knowledge/concepts.json`（覆盖八大模块 I–VIII、29 个核心概念节点、严格有向无环前置依赖及小节/实验映射）和 `deeplearning/tools/check_knowledge_graph.py` 自动校验脚本。
2. **三条统一数学原理主线（Foundations）**：
   - 新增 [最大似然与统一概率框架](src/foundations/mle-unified.md)（统一 MSE / MAE / BCE / 交叉熵 / LLM / VAE-ELBO / 扩散 / 模仿学习 / 最大熵 RL，推导 MAP 与 L2/L1、EM 与 ELBO 的等价性）。
   - 新增 [经典机器学习与统计学习桥接](src/foundations/classical-ml-bridge.md)（整合偏差—方差分解、学习曲线与上限分析、岭回归正定性、SVM 对偶与核方法到注意力的联系、PCA 与线性自编码器）。
   - 新增 [强化学习、最优控制与具身世界模型](src/foundations/control-embodied-bridge.md)（推导最大熵 RL / Soft Bellman / SAC、MPC 与 MPPI 路径积分采样控制、行为克隆 $O(H^2\epsilon)$ 与世界模型 $L_f^h$ 指数级误差累积、Diffusion Policy 与 Sim-to-Real）。
3. **五层学习结构与四类认识论标签**：
   - 升级 `deeplearning/tools/mathbook.py` 与样式表，支持 `::: research` 科研验证盒子、`[priority,epistemic,layer]` 语法（`数学定理 / 实验结论 / 工程经验 / 研究假设` 徽章与 `01`–`05` 层级切换），重构 [1.5 梯度下降与反向传播](src/lectures/lec01/sec15.md) 为五层可切换阅读结构。
   - 封面、知识地图与学习路径页新增八大模块映射与四条研究导向路线切换器（机器人与具身智能 / 快速认知 / 数学与算法研究 / AI 系统与底层计算）。
4. **12 个离线交互数学实验与 6 个科研验证实验室（Research Labs）**：
   - 新增零外部依赖的 `deeplearning/theme/js/math-labs.js` 与 `math-labs.css`，提供 12 个离线交互数学实验，汇总于 [交互式数学实验室](src/labs/interactive-labs.md) 并分别嵌入第 1–6 讲及三条主线对应小节。
   - 新增 [科研验证实验室](src/labs/research-labs.md)，包含 6 个面向 AI 时代研究假设的六步审查案例（指数梯度重加权优化器 EGRP 反例、注意力权重归因反例、预处理泄漏与多超参赢家诅咒、扩散/流匹配 NFE 与 CFG 混淆、RL 3-seed 偏差、具身大块长开环与闭环重规划权衡）。
5. **第二轮数学与代码严谨性审计修正（全部经 Python 实跑验证）**：
   - **1.5 开篇**：明确 $O(P)\to O(1)$ 指**前向等效次数**的数量级变化，单步总计算复杂度仍为 $O(T_{\text{fwd}})$（约 2–3 倍前向代价），不是常数时间。
   - **1.5.3**：统一批平均与批求和记号，将 $1/B$ 因子统一归入输出层灵敏度 $\boldsymbol\delta^{(L)}=\partial\mathcal L/\partial\boldsymbol Z^{(L)}$，消除前后定义冲突。
   - **1.5.4**：修正「降到单精度」的文字矛盾，改为「升到双精度（`float64`）」。
   - **1.5.5**：NumPy 手写反传与 PyTorch 自动微分改为在**完全相同的训练后权重**上直接比对，加入逐参数 `assert err < 1e-12` 误差断言（实测最大误差约 $1.55\times 10^{-17}$）及 `torch.autograd.gradcheck`。
   - **1.5 例 1.5.1（审计新发现）**：修正 $\partial\mathcal L/\partial W^{(2)}_2$ 符号错误（因 $a^{(1)}_2 = +0.46212 > 0$，梯度应为 $+0.01132$ 而非 $-0.01132$），并修正中心差分扰动损失值（$\mathcal L_+ = 3.00297\times 10^{-4}$、$\mathcal L_- = 2.99813\times 10^{-4}$）。
   - **第 2 讲 LSTM 细胞状态梯度**：在 [第 2 讲导览](src/lectures/lec02/overview.md) 及总结、习题、自测卷、回忆卡、勘误中统一写明 $\left.\partial\boldsymbol c_t/\partial\boldsymbol c_{t-1}\right|_{\text{direct}}=\operatorname{diag}(\boldsymbol f_t)$ 是**直接状态传递路径偏导**（固定门控与候选态），并非包含经 $\boldsymbol h_{t-1}$ 间接路径的完整总导数。
   - 新增可一键复跑的 `deeplearning/verification/verify_all.py`（9 项 `unittest` 数值断言，覆写核验上述所有算例、梯度断言、ReLU 分段误差、MLE/MAP/ELBO、PCA/Ridge、Soft-Bellman 压缩映射、世界模型误差界与 Research Labs 反例）。
