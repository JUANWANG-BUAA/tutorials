# 交互式数学实验室（12 个离线可运行实验）

传统教材受限于静态插图，只能把参数固定在一组数值上展示结论。本页把全书十二个最核心的数学机制做成**完全离线、零第三方依赖的浏览器交互实验**（同样已分别嵌入各对应正文章节的「03 交互实验」层），拖动滑块即可实时观察规律、边界条件与失效模式。

> 全部计算在本地浏览器完成，不发送网络请求；支持亮色与暗色主题自动适配。

## 模块 I · 学习的数学基础

### 实验 1 · 最大似然估计与损失函数统一（高斯 / 拉普拉斯 / 伯努利） {#lab-mle-loss}
对应正文：[数学主线一 · 最大似然统一框架](../foundations/mle-unified.md)、[1.4 损失函数](../lectures/lec01/sec14.md)。

<div class="math-lab" data-lab="mle-loss"></div>

### 实验 2 · 梯度下降：学习率、条件数与特征缩放轨迹 {#lab-gd-contour}
对应正文：[1.5 梯度下降与反向传播](../lectures/lec01/sec15.md)、[1.6 优化器](../lectures/lec01/sec16.md)。

<div class="math-lab" data-lab="gd-contour"></div>

### 实验 3 · 可展开计算图与 VJP 反向传播（含死亡 ReLU） {#lab-comp-graph}
对应正文：[1.5 梯度下降与反向传播](../lectures/lec01/sec15.md)。

<div class="math-lab" data-lab="comp-graph"></div>

## 模块 II · 神经网络与表征学习

### 实验 4 · ReLU 分段线性函数逼近正弦曲线 {#lab-relu-approx}
对应正文：[1.2 多层感知机与通用逼近](../lectures/lec01/sec12.md)。验证精确表示式 $f(x)=b+ax+\sum_{i=1}^{m-1} c_i\max(0, x-t_i)$ 如何用有限个折点逼近连续函数。

<div class="math-lab" data-lab="relu-approx"></div>

### 实验 5 · 激活函数、初始化与深层梯度消失/爆炸 {#lab-vanishing-grad}
对应正文：[1.3 激活函数](../lectures/lec01/sec13.md)。

<div class="math-lab" data-lab="vanishing-grad"></div>

### 实验 6 · 偏差—方差、样本量、噪声与 L2 正则化 {#lab-generalization}
对应正文：[数学主线二 · 经典机器学习桥接](../foundations/classical-ml-bridge.md)、[1.7 泛化与正则化](../lectures/lec01/sec17.md)。

<div class="math-lab" data-lab="generalization"></div>

## 模块 III · 现代神经网络架构

### 实验 7 · 卷积核、步长、膨胀与感受野递推 {#lab-conv-rf}
对应正文：[3.2 卷积运算](../lectures/lec03/sec32.md)。

<div class="math-lab" data-lab="conv-rf"></div>

### 实验 8 · Attention：修改 Q、K、V、$\sqrt{d_k}$ 缩放与因果掩码 {#lab-attention}
对应正文：[2.4 注意力机制](../lectures/lec02/sec24.md)。

<div class="math-lab" data-lab="attention"></div>

## 模块 IV · 概率建模与生成智能

### 实验 9 · VAE 二维潜空间探索与 $\beta$-ELBO 权衡 {#lab-vae-latent}
对应正文：[4.3 变分自编码器](../lectures/lec04/sec43.md)。

<div class="math-lab" data-lab="vae-latent"></div>

### 实验 10 · Diffusion 去噪 vs Flow Matching 速度场粒子演化 {#lab-diffusion-flow}
对应正文：[4.5 扩散模型](../lectures/lec04/sec45.md)、[4.6 潜空间扩散与整流流](../lectures/lec04/sec46.md)。

<div class="math-lab" data-lab="diffusion-flow"></div>

## 模块 V & VI · 决策、强化学习、最优控制与世界模型

### 实验 11 · 强化学习硬/软 Bellman 迭代与策略演化（GridWorld） {#lab-rl-bellman}
对应正文：[5.2 MDP 与值函数](../lectures/lec05/sec52.md)、[数学主线三 · 控制与具身桥接](../foundations/control-embodied-bridge.md)。

<div class="math-lab" data-lab="rl-bellman"></div>

### 实验 12 · MPPI 采样控制轨迹与世界模型多步误差累积 {#lab-mpc-worldmodel}
对应正文：[数学主线三 · 控制与具身桥接](../foundations/control-embodied-bridge.md)、[6.5 具身智能](../lectures/lec06/sec65.md)、[6.6 世界模型](../lectures/lec06/sec66.md)。

<div class="math-lab" data-lab="mpc-worldmodel"></div>
