# 数学主线一 · 从最大似然到生成与决策的统一概率框架

如果按技术发展史来学，线性回归、逻辑回归、大语言模型、变分自编码器（VAE）、扩散模型、行为克隆和最大熵强化学习像是七套互不相干的算法，各自带着一套损失函数和推导套路。把它们摆回同一个概率坐标系下，你会发现背后是同一条数学主线：**先设定条件概率模型 $p_\theta(y\mid x)$，再最大化观测数据的对数似然（或它的变分下界 / 熵正则扩展）**。

这一章融合 CS229、Murphy《Probabilistic Machine Learning》、Bishop《PRML》与周志华《机器学习》的概率推断视角，把分散在全书九讲里的目标函数串成一条逻辑链。学完之后，遇到新任务不再去背「应该用什么 loss」，而是现场推出它对应的概率假设与边界条件。

<div class="layer-filter-bar" data-layer-switcher aria-label="按学习层次筛选本章内容"></div>

<div class="layer-badge" data-layer="1"><span class="lb-num">01</span><span>直觉与问题 · 七种技术共享同一张数学底图</span></div>

## 为什么「选损失函数」本质上是在「做概率假设」 {#sec-f1-1}

拿到一组观测数据 $\mathcal D=\{(x_i,y_i)\}_{i=1}^{N}$，你想找参数 $\theta$ 让模型尽可能解释这组数据。在独立同分布假设下，参数 $\theta$ 生成整份数据集的联合概率（即**似然**）是各样本条件概率的乘积：

$$L(\theta)=\prod_{i=1}^{N} p_\theta(y_i\mid x_i).$$

直接优化乘积有两个麻烦：连乘在数值上很快下溢到 `0.0`，求导也要反复用乘积法则。因为 $\log$ 严格单调递增，最大化 $L(\theta)$ 与最小化平均**负对数似然（NLL）**得到完全相同的最优解：

$$\theta_{\mathrm{MLE}}=\arg\max_{\theta}\sum_{i=1}^{N}\log p_\theta(y_i\mid x_i)=\arg\min_{\theta}\left(-\frac1N\sum_{i=1}^{N}\log p_\theta(y_i\mid x_i)\right).$$

这条式子一旦固定下来，**不同模型之间的差别，只剩「你对 $p_\theta(\cdot)$ 选了哪种分布族，以及分布里有没有不可观测的隐变量」**。

| 技术领域 | 概率模型 $p_\theta(\cdot)$ | 对数似然化简后的训练目标 | 全书落点 |
|:--|:--|:--|:--|
| 线性回归 / 实值回归 | 高斯分布 $\mathcal N\bigl(f_\theta(x),\sigma^2\bigr)$ | 均方误差（MSE） | [1.4 节](../lectures/lec01/sec14.md) |
| 鲁棒回归（抗离群点） | 拉普拉斯分布 $\mathrm{Laplace}\bigl(f_\theta(x),b\bigr)$ | 平均绝对误差（MAE / L1） | [1.4 节](../lectures/lec01/sec14.md) |
| 二分类 / 逻辑回归 | 伯努利分布 $\mathrm{Bernoulli}\bigl(\sigma(z_\theta)\bigr)$ | 二元交叉熵（BCE） | [1.4 节](../lectures/lec01/sec14.md) |
| 多分类神经网络 | 类别分布 $\mathrm{Categorical}\bigl(\operatorname{softmax}(\boldsymbol z_\theta)\bigr)$ | 多类交叉熵（CE） | [1.4 节](../lectures/lec01/sec14.md) |
| 大语言模型（LLM） | 链式分解 $\prod_{t=1}^{T} p_\theta(x_t\mid x_{<t})$ | 下一 token 交叉熵（自回归 MLE） | [2.8 节](../lectures/lec02/sec28.md)、[6.1 节](../lectures/lec06/sec61.md) |
| 变分自编码器（VAE） | 含隐变量边缘似然 $\int p_\theta(x\mid z)p(z)\mathrm dz$ | 变分下界（ELBO = 重建 − KL） | [4.3 节](../lectures/lec04/sec43.md) |
| 扩散模型（Diffusion） | 多步潜变量 / 噪声扰动分数 $\nabla_x\log p_t(x)$ | 加权变分下界 / 去噪分数匹配 | [4.5 节](../lectures/lec04/sec45.md) |
| 行为克隆 / 模仿学习 | 专家条件动作分布 $\pi_\theta(a\mid s)$ | 专家轨迹负对数似然（或动作扩散） | [6.5 节](../lectures/lec06/sec65.md)、[主线三](control-embodied-bridge.md) |
| 最大熵强化学习（SAC） | 轨迹最优概率 $\propto \exp\bigl(\sum r/\alpha\bigr)$ | 期望回报 + 策略熵（反向 KL 推断） | [主线三](control-embodied-bridge.md)、[5.5 节](../lectures/lec05/sec55.md) |

<div class="layer-badge" data-layer="2"><span class="lb-num">02</span><span>数学建构 · 从 MLE 到 MAP、KL、EM 与 ELBO 的完整链条</span></div>

## 从分布假设推出经典损失与 KL 散度 {#sec-f1-2}

::: thm[core,theorem,l2] 定理 F1.1 · 最大似然与最小化经验 KL 散度等价 {#thm-f1-1}
设数据经验分布为 $p_{\text{data}}(y\mid x)$，模型分布为 $p_\theta(y\mid x)$。两者间的条件 KL 散度满足

$$D_{\mathrm{KL}}\bigl(p_{\text{data}}\,\|\,p_\theta\bigr)
=\mathbb E_{p_{\text{data}}}\!\left[\log p_{\text{data}}(y\mid x)\right]
-\mathbb E_{p_{\text{data}}}\!\left[\log p_\theta(y\mid x)\right]
=-H(p_{\text{data}})+H(p_{\text{data}},p_\theta).$$

因为第一项 $-H(p_{\text{data}})$ 与参数 $\theta$ 无关，**最大化对数似然、最小化交叉熵、最小化前向 KL 散度 $D_{\mathrm{KL}}(p_{\text{data}}\,\|\,p_\theta)$ 三者具有完全相同的最优参数集合**。
:::

::: proof[skip,l2] 推导（三条最常用特例）
1. **高斯分布 → MSE**：设 $y\mid x\sim\mathcal N\bigl(f_\theta(x),\sigma^2\bigr)$，方差 $\sigma^2>0$ 固定。单个样本的负对数似然为
   $$-\log p_\theta(y\mid x)=\frac{(y-f_\theta(x))^2}{2\sigma^2}+\frac12\log(2\pi\sigma^2).$$
   去掉与 $\theta$ 无关的常数项并乘以正数 $2\sigma^2$，最小化 NLL 等价于最小化均方误差 $\frac1N\sum_i(y_i-f_\theta(x_i))^2$。**隐含假设**：观测噪声对称且方差恒定（同方差）；一旦数据出现重尾离群点，高斯尾部的二次惩罚会被单个异常点拉偏，此时改用拉普拉斯噪声 $-\log p\propto |y-f_\theta(x)|$ 即得抗离群的 L1 损失。
2. **伯努利 / 类别分布 → 交叉熵**：设 $y\in\{0,1\}$、$p_\theta(y=1\mid x)=\hat p=\sigma(z)$，则 $p_\theta(y\mid x)=\hat p^y(1-\hat p)^{1-y}$，取负对数立刻得二元交叉熵 $-[y\log\hat p+(1-y)\log(1-\hat p)]$。对互斥 $C$ 类同理得 $-\sum_c y_c\log\hat p_c$。
3. **自回归链式分解 → 语言模型**：对词元序列 $\boldsymbol x=(x_1,\dots,x_T)$，由概率乘法公式（无任何独立性近似）
   $$\log p_\theta(\boldsymbol x)=\sum_{t=1}^{T}\log p_\theta(x_t\mid x_1,\dots,x_{t-1}).$$
   因此大语言模型预训练的「预测下一个 token 的交叉熵」，就是序列联合分布的精确最大似然估计。$\blacksquare$
:::

::: ex[main,l2] 例 F1.1 · 为什么一个离群点就能毁掉高斯 MLE，却毁不掉拉普拉斯 MLE {#ex-f1-1}
有 5 个目标观测值 $\{1.0,\ 1.1,\ 0.9,\ 1.0,\ 20.0\}$（最后一个是传感器尖峰噪声），用常数模型 $\hat y=\mu$ 拟合。分别求高斯 MLE（最小化平方误差）与拉普拉斯 MLE（最小化绝对误差）的最优 $\mu^\star$。

::: proof 解
- **高斯 MLE**：对 $\sum_{i=1}^5(\mu-y_i)^2$ 求导置零，解为**样本均值**：
  $$\mu^\star_{\mathrm{Gauss}}=\frac{1.0+1.1+0.9+1.0+20.0}{5}=4.80.$$
  正常点全在 $1.0$ 附近，预测却被单个离群点拖到 $4.80$。
- **拉普拉斯 MLE**：对 $\sum_{i=1}^5|\mu-y_i|$ 求次梯度含零点，解为**样本中位数**（排序 $\{0.9,1.0,1.0,1.1,20.0\}$ 的第 3 个数）：
  $$\mu^\star_{\mathrm{Laplace}}=1.00.$$
  即使把 $20.0$ 改成 $2000.0$，中位数依然纹丝不动。这说明选 MSE 还是 MAE 不是拍脑袋的「经验技巧」，而是你在对噪声尾部形状做统计假设。$\blacksquare$
:::
:::

## 引入参数先验：从 MLE 到 MAP 与正则化 {#sec-f1-3}

当样本量 $N$ 相对参数维度 $P$ 较小时，纯最大似然容易把训练噪声背下来（过拟合）。贝叶斯视角给参数本身赋予先验分布 $p(\theta)$，由贝叶斯定理得到后验：

$$p(\theta\mid\mathcal D)=\frac{p(\mathcal D\mid\theta)\,p(\theta)}{p(\mathcal D)}\propto p(\mathcal D\mid\theta)\,p(\theta).$$

**最大后验估计（MAP）**取后验密度最大的点：

$$\theta_{\mathrm{MAP}}=\arg\min_{\theta}\Bigl[-\sum_{i=1}^{N}\log p_\theta(y_i\mid x_i)-\log p(\theta)\Bigr].$$

::: thm[core,theorem,l2] 定理 F1.2 · 先验分布与经典正则项的精确对应 {#thm-f1-2}
- **各向同性高斯先验** $\theta\sim\mathcal N(\boldsymbol 0,\tau^2 I)$：$-\log p(\theta)=\frac{1}{2\tau^2}\lVert\theta\rVert_2^2+\text{const}$，对应 **L2 正则 / 岭回归（Ridge）**，正则系数 $\lambda=\sigma^2/\tau^2$（回归情形）或 $\lambda=1/(2\tau^2)$（对数似然尺度）。
- **各向同性拉普拉斯先验** $p(\theta_j)\propto\exp(-|\theta_j|/b)$：$-\log p(\theta)=\frac{1}{b}\lVert\theta\rVert_1+\text{const}$，对应 **L1 正则 / Lasso**，在原点尖峰处诱导参数稀疏性。
:::

注意一条重要界限：MAP 仍然只输出一个**点估计** $\theta_{\mathrm{MAP}}$，扔掉了后验分布的宽度信息（不确定性）。真正的贝叶斯预测应对后验积分 $p(y\mid x,\mathcal D)=\int p(y\mid x,\theta)p(\theta\mid\mathcal D)\mathrm d\theta$，当模型深度增加时该积分不可解析计算，由此引出蒙特卡洛 Dropout、深度集成与变分推断。

## 引入隐变量：从 EM 算法到 ELBO 与深度生成模型 {#sec-f1-4}

现实世界的数据往往由不可直接观测的潜因 $z$ 生成（例如聚类簇编号、图像姿态与材质、物理系统隐状态）。此时边缘对数似然包含对 $z$ 的求和或积分：

$$\log p_\theta(x)=\log\int p_\theta(x,z)\,\mathrm dz.$$

因为 $\log$ 在积分外面，无法直接逐项求导，也不能简单分解。**EM 算法（CS229、PRML、李航《统计学习方法》第 9 章）与变分自编码器（[4.3 节](../lectures/lec04/sec43.md)）用的是完全同一个恒等式**。

::: thm[core,theorem,l2] 定理 F1.3 · 变分下界（ELBO）与 EM / VAE 的统一分解 {#thm-f1-3}
对任意支集覆盖后验的辅助分布 $q(z)$，边缘对数似然恒有精确分解：

$$\log p_\theta(x)=\underbrace{\mathbb E_{z\sim q(z)}\!\left[\log\frac{p_\theta(x,z)}{q(z)}\right]}_{\mathcal L_{\mathrm{ELBO}}(q,\theta)}+D_{\mathrm{KL}}\bigl(q(z)\,\|\,p_\theta(z\mid x)\bigr).$$

由于 $D_{\mathrm{KL}}\ge 0$，恒有 $\log p_\theta(x)\ge\mathcal L_{\mathrm{ELBO}}(q,\theta)$，且等号当且仅当 $q(z)=p_\theta(z\mid x)$ 时成立。
:::

::: proof[skip,l2] 推导（两行代数，无需死记 Jensen 方向）
对任意 $q(z)$（满足 $\int q(z)\mathrm dz=1$）：

$$\log p_\theta(x)=\int q(z)\log p_\theta(x)\,\mathrm dz
=\int q(z)\log\frac{p_\theta(x,z)}{p_\theta(z\mid x)}\,\mathrm dz
=\int q(z)\log\frac{p_\theta(x,z)}{q(z)}\,\mathrm dz+\int q(z)\log\frac{q(z)}{p_\theta(z\mid x)}\,\mathrm dz.$$

第一项即 $\mathcal L_{\mathrm{ELBO}}(q,\theta)$，第二项正是 $D_{\mathrm{KL}}(q(z)\,\|\,p_\theta(z\mid x))\ge 0$。$\blacksquare$
:::

同一条恒等式派生出两代核心算法：

- **经典 EM 算法（如高斯混合模型 GMM）**：当真实后验 $p_\theta(z\mid x)$ 可以闭式算出来时，**E 步**直接令 $q^{(t)}(z)=p_{\theta^{(t)}}(z\mid x)$，把 KL 间隙清零，让下界在当前点紧贴真实似然；**M 步**固定 $q^{(t)}$ 最大化 $\mathcal L_{\mathrm{ELBO}}(q^{(t)},\theta)$ 更新 $\theta$，从而保证 $\log p_\theta(x)$ 单调不降。
- **摊销变分推断（VAE）**：深度解码器 $p_\theta(x\mid z)$ 非线性，真实后验不可解析求解。于是用编码器神经网络 $q_\phi(z\mid x)$ 去近似后验，把 ELBO 改写成 $\mathbb E_{q_\phi}[\log p_\theta(x\mid z)] - D_{\mathrm{KL}}(q_\phi(z\mid x)\,\|\,p(z))$，对 $(\theta,\phi)$ 联合做随机梯度上升（[4.3 节](../lectures/lec04/sec43.md)）。
- **扩散模型与分数匹配**：把单步潜变量 $z$ 扩成马尔可夫加噪链 $x_1,\dots,x_T$，多步 ELBO 化简为各时间步噪声预测的加权均方误差，等价于在多噪声尺度上估计分数函数 $\nabla_x\log p_t(x)$（[4.5 节](../lectures/lec04/sec45.md)）。

## 为什么这套框架还能覆盖决策与控制 {#sec-f1-5}

在模仿学习（行为克隆）里，专家轨迹给出 $(s_t,a_t)$，拟合策略 $\pi_\theta(a\mid s)$ 的负对数似然就是条件动作分布的最大似然估计；当专家动作是多峰的（如绕障碍可左可右），高斯 MLE 会平均出撞墙的中间动作，所以现代机器人策略（Diffusion Policy，[6.5 节](../lectures/lec06/sec65.md)）把条件动作分布换成扩散/流匹配模型。在最大熵强化学习（SAC）里，引入二元「最优性变量」$\mathcal O_t$ 满足 $p(\mathcal O_t=1\mid s_t,a_t)\propto\exp(r(s_t,a_t)/\alpha)$，对最优轨迹后验做变分推断，得到的目标恰好是「期望累积回报 + $\alpha$ 倍策略熵」（详见 [数学主线三](control-embodied-bridge.md)）。

<div class="layer-badge" data-layer="3"><span class="lb-num">03</span><span>交互实验 · 切换概率分布假设，直观看离群点与似然曲线</span></div>

下面的离线实验让你直接切换 **高斯（MSE）**、**拉普拉斯（MAE）** 与 **伯努利（BCE）** 三种条件分布假设，拖动离群点坐标，实时观察负对数似然曲线谷底如何移动。

<div class="math-lab" data-lab="mle-loss" data-layer="3"></div>

<div class="layer-badge" data-layer="4"><span class="lb-num">04</span><span>最小实现 · 30 行代码验证高斯/拉普拉斯 MLE 与 MAP 岭回归</span></div>

```python
import numpy as np

# 1) 验证例 F1.1：高斯 MLE = 均值，拉普拉斯 MLE = 中位数
y = np.array([1.0, 1.1, 0.9, 1.0, 20.0])
mu_gauss = y.mean()
mu_laplace = np.median(y)
assert np.isclose(mu_gauss, 4.8) and np.isclose(mu_laplace, 1.0)

# 2) 验证定理 F1.2：高斯先验 MAP <=> 岭回归闭式解 (X^T X + lambda I)^{-1} X^T y
rng = np.random.default_rng(7)
X = rng.normal(size=(30, 5))
w_true = np.array([1.5, -2.0, 0.5, 0.0, 0.8])
t = X @ w_true + rng.normal(scale=0.5, size=30)
sigma2, tau2 = 0.25, 1.0
lam = sigma2 / tau2
w_map = np.linalg.solve(X.T @ X + lam * np.eye(5), X.T @ t)
# 验证一阶最优化条件：∇_w [ (1/(2σ²))||Xw-t||² + (1/(2τ²))||w||² ] == 0
grad_map = (X.T @ (X @ w_map - t)) / sigma2 + w_map / tau2
assert np.max(np.abs(grad_map)) < 1e-12
```

<div class="layer-badge" data-layer="5"><span class="lb-num">05</span><span>科研拓展 · 前向 KL vs 反向 KL 与模型错配的边界</span></div>

::: think[skip,theorem,l5] 前向 KL 覆盖模式，反向 KL 锁住单峰
最小化前向 KL $D_{\mathrm{KL}}(p_{\text{data}}\,\|\,p_\theta)$（即 MLE）时，只要数据分布 $p_{\text{data}}(x)>0$ 而模型给 $p_\theta(x)\to 0$，惩罚就会冲向 $+\infty$；因此 MLE 倾向于**均值覆盖（mean-seeking / mode-covering）**，宁可把概率铺得宽而模糊，也不敢漏掉任何数据峰（这也是单峰高斯 VAE 图像发糊和行为克隆平均双峰动作的数学根源）。相反，最小化反向 KL $D_{\mathrm{KL}}(q_\phi\,\|\,p)$ 时，只要 $p(x)\approx 0$ 处 $q_\phi(x)>0$ 就受重罚，因此倾向于**锁峰（mode-seeking）**——最大熵强化学习、蒸馏与变分推断都必须清楚自己用的是哪一侧的 KL。
:::

**本节小结**：从线性回归到扩散模型与最大熵控制，核心变化从来不是重新发明损失函数，而是改变条件概率分布族 $p_\theta(\cdot)$、引入参数先验（MAP）或引入隐变量与变分下界（EM / ELBO）。下一章把经典机器学习中最具跨代价值的统计与优化思想接入这套主线。
