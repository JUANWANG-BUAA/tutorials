# 数学主线二 · 经典机器学习与统计学习核心思想桥接

引入周志华《机器学习》（西瓜书）、李航《统计学习方法》与吴恩达 CS229 讲义，目的不是把传统机器学习教科书完整搬进深度学习教程，也不是手写 SMO 或背诵关联规则，而是**提取跨越技术世代的底层思想**：为什么模型在训练集上完美却在测试集上崩溃？特征缩放、正规方程与梯度下降在什么尺度下各自占优？支持向量机的最大间隔与核映射，和现代 Transformer 的注意力有什么结构联系？PCA 最小化的误差与线性回归有何本质不同？

本章按研究价值排序，把经典统计学习中最硬核的四个模块——**泛化诊断与误差分析、凸优化与线性模型几何、最大间隔与核方法、PCA 与低秩表征**——桥接到深度神经网络与现代智能系统。

<div class="layer-filter-bar" data-layer-switcher aria-label="按学习层次筛选本章内容"></div>

<div class="layer-badge" data-layer="1"><span class="lb-num">01</span><span>直觉与问题 · 为什么学了深度学习仍需要经典统计学习骨架？</span></div>

## 经典学习理论给现代 AI 留下的四条不变量 {#sec-f2-1}

神经网络改变了函数族（从线性、核函数、树模型换成深层复合可微电路），但没有改变学习的四条底层约束：

1. **经验风险 ≠ 泛化风险**（周志华第 2 章、李航第 1 章）：训练损失降到 0 不说明学到了规律。判断改进方向（加数据、换特征、调正则还是换容量）要靠偏差—方差诊断、学习曲线与交叉验证，而不是凭感觉瞎试（吴恩达讲义第 10–11 章）。
2. **条件数决定一阶优化速度**（Boyd《Convex Optimization》、CS229）：正规方程一次给出闭式解但代价 $O(n^3)$；梯度下降代价随特征维线性增长，但步长受 Hessian 最大特征值限制、收敛速度受条件数 $\kappa$ 控制——特征缩放与现代归一化层解决的是同一个几何病态问题。
3. **对偶与核映射把「高维特征」转成「样本间相似度」**（西瓜书第 6 章、李航第 7 章）：SVM 用核函数 $k(\boldsymbol x,\boldsymbol x')=\langle\phi(\boldsymbol x),\phi(\boldsymbol x')\rangle$ 绕开显式高维特征展开；而现代 Softmax 注意力本质上是一种**数据自适应的归一化核平滑器**。
4. **表示压缩最小化重建误差，不自动等于任务最优**（CS229 第 14 章、西瓜书第 10 章）：PCA 找的是正交投影误差最小的低维子空间，它不看标签 $y$；把它错当正则化手段直接降维，往往会扔掉方差小但判别力极强的方向。

<div class="layer-badge" data-layer="2"><span class="lb-num">02</span><span>数学建构 · 四大经典思想的严格表述与现代映射</span></div>

## 1. 偏差—方差分解、学习曲线与类偏斜评估 {#sec-f2-2}

::: thm[core,theorem,l2] 定理 F2.1 · 平方损失下的偏差—方差分解（西瓜书 2.5 节） {#thm-f2-1}
设真实数据满足 $y=f(\boldsymbol x)+\varepsilon$，噪声 $\mathbb E[\varepsilon]=0$、$\operatorname{Var}(\varepsilon)=\sigma^2$。在训练集 $\mathcal D$ 上学得预测器 $\hat f_{\mathcal D}(\boldsymbol x)$，记其跨训练集的期望预测为 $\bar f(\boldsymbol x)=\mathbb E_{\mathcal D}[\hat f_{\mathcal D}(\boldsymbol x)]$。则在测试点 $\boldsymbol x$ 处的期望泛化平方误差精确分解为三项：

$$\mathbb E_{\mathcal D,\varepsilon}\!\Bigl[\bigl(\hat f_{\mathcal D}(\boldsymbol x)-y\bigr)^2\Bigr]
=\underbrace{\bigl(\bar f(\boldsymbol x)-f(\boldsymbol x)\bigr)^2}_{\text{偏差}^2\ (\mathrm{Bias}^2)}
+\underbrace{\mathbb E_{\mathcal D}\!\Bigl[\bigl(\hat f_{\mathcal D}(\boldsymbol x)-\bar f(\boldsymbol x)\bigr)^2\Bigr]}_{\text{方差}\ (\mathrm{Variance})}
+\underbrace{\sigma^2}_{\text{不可约噪声}}.$$
:::

::: proof[skip,l2] 推导（加减 $\bar f(\boldsymbol x)$ 与 $f(\boldsymbol x)$）
因为测试噪声 $\varepsilon$ 与训练集 $\mathcal D$ 独立且零均值，交叉项 $\mathbb E[(\hat f_{\mathcal D}-f)\varepsilon]=0$，故

$$\mathbb E\bigl[(\hat f_{\mathcal D}-y)^2\bigr]=\mathbb E\bigl[(\hat f_{\mathcal D}-f)^2\bigr]+\sigma^2.$$

在第一项内加减 $\bar f(\boldsymbol x)$：

$$\mathbb E\bigl[(\hat f_{\mathcal D}-\bar f+\bar f-f)^2\bigr]
=\mathbb E\bigl[(\hat f_{\mathcal D}-\bar f)^2\bigr]+(\bar f-f)^2+2(\bar f-f)\underbrace{\mathbb E[\hat f_{\mathcal D}-\bar f]}_{=0}.$$

即得三项精确分解。$\blacksquare$
:::

::: method[main,engineering,l2] 吴恩达机器学习诊断决策表：别凭感觉花六个月收集数据 {#method-f2-1}
当验证集误差 $J_{\mathrm{cv}}$ 过高时，先画**学习曲线**（$J_{\mathrm{train}}$ 与 $J_{\mathrm{cv}}$ 随样本数 $N$ 的变化）并做**误差分析**（在验证集上人工抽查错例分布，绝不在测试集上做），再决定下一步：

| 诊断信号 | 根因定位 | 有效动作 | 无效/浪费时间的动作 |
|:--|:--|:--|:--|
| $J_{\mathrm{train}}$ 高，且 $J_{\mathrm{cv}}\approx J_{\mathrm{train}}$，样本量增大后两者趋平 | **高偏差（欠拟合）** | 增大模型容量、增加有效特征、减小正则系数 $\lambda$ | 盲目收集更多同类训练样本 |
| $J_{\mathrm{train}}$ 很低，但 $J_{\mathrm{cv}}\gg J_{\mathrm{train}}$，样本量增大后间隙收窄 | **高方差（过拟合）** | 获取更多样本、增大正则系数 $\lambda$ / Dropout / 数据增强、精简冗余特征 | 继续堆更深更宽的网络 |
| 类别极度偏斜（如正例仅占 $0.5\%$） | **准确率失真**（全猜负例准确率达 $99.5\%$） | 改用查准率 $P=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FP}}$、查全率 $R=\frac{\mathrm{TP}}{\mathrm{TP}+\mathrm{FN}}$、$F_1=\frac{2PR}{P+R}$ 与 PR 曲线 | 只看总体分类准确率 |
| 多模块流水线（如检测→切分→识别） | **瓶颈未知** | **上限分析（Ceiling Analysis）**：依次将单模块输出替换为真值，量测全系统增益最大的环节 | 凭直觉优化已经接近上限的模块 |
:::

> **现代深度网络的补充边界（[实验结论]）**：经典 U 形偏差—方差曲线假设特征数与容量按传统方式同步增长。现代过参数化深度网络在插值阈值（$P\approx N$）之后可能出现**双下降（double descent）**：过参数化配合隐式正则（SGD 最小范数偏好、权重衰减、早停）仍可获得良好泛化，但这并未推翻定理 F2.1 的恒等式本身——只是「参数总数 $P$」不再是衡量有效复杂度的单调标尺（详见 [1.7 节](../lectures/lec01/sec17.md)）。

## 2. 线性模型、正规方程与广义线性模型 {#sec-f2-3}

对于线性回归设计矩阵 $X\in\mathbb R^{N\times d}$ 与目标向量 $\boldsymbol y\in\mathbb R^N$，最小化带 L2 正则的平方误差 $J(\theta)=\frac{1}{2}\lVert X\theta-\boldsymbol y\rVert_2^2+\frac{\lambda}{2}\lVert\theta\rVert_2^2$ 满足一阶最优性条件（正规方程）：

$$\bigl(X^{\mathrm T}X+\lambda I\bigr)\theta^\star=X^{\mathrm T}\boldsymbol y.$$

- **可逆性与正则化**：无正则（$\lambda=0$）时，一旦存在共线性特征（如同时给房屋的平方米和平方英尺）或样本数 $N<d$，$X^{\mathrm T}X$ 奇异不可逆。加入任意 $\lambda>0$ 后，$X^{\mathrm T}X+\lambda I$ 的所有特征值均 $\ge\lambda>0$，**严格正定必然可逆**——从线性代数角度看，L2 正则把病态矩阵的最小特征值抬离了零点。
- **为什么大模型不用正规方程？** 构造并求逆 $d\times d$ 矩阵的复杂度为 $O(d^3)$（且需要显存存 $d\times d$ 矩阵）：$d=10^3$ 时毫秒级，$d=10^9$ 时完全不可行；而一阶梯度下降每步只需 $O(Bd)$ 算力。同时，非线性模型（逻辑回归、神经网络）根本没有闭式正规方程。

## 3. 支持向量机：最大间隔、对偶与核映射 → 注意力 {#sec-f2-4}

学 SVM 的核心目的，不是手写 SMO 二次规划求解器，而是掌握三条会反复出现的数学工具：**几何间隔、拉格朗日对偶、核技巧**。

::: thm[core,theorem,l2] 定理 F2.2 · 硬/软间隔 SVM 与对偶表示（西瓜书 6.2 节、李航第 7 章） {#thm-f2-2}
设二分类标签 $y_i\in\{-1,+1\}$，超平面 $\boldsymbol w^{\mathrm T}\boldsymbol x+b=0$。样本到超平面的几何距离为 $\frac{|\boldsymbol w^{\mathrm T}\boldsymbol x_i+b|}{\lVert\boldsymbol w\rVert_2}$。在固定函数间隔 $y_i(\boldsymbol w^{\mathrm T}\boldsymbol x_i+b)\ge 1$ 的尺度约定下，**最大化几何间隔 $\frac{2}{\lVert\boldsymbol w\rVert_2}$ 等价于最小化 $\frac12\lVert\boldsymbol w\rVert_2^2$**。

引入松弛变量 $\xi_i\ge 0$ 与惩罚 $C>0$ 后，软间隔 SVM 等价于最小化**合页损失（Hinge Loss）+ L2 正则**：

$$\min_{\boldsymbol w,b}\ \frac12\lVert\boldsymbol w\rVert_2^2+C\sum_{i=1}^{N}\max\bigl(0,\,1-y_i(\boldsymbol w^{\mathrm T}\boldsymbol x_i+b)\bigr).$$

通过拉格朗日对偶与 KKT 条件，最优法向量必可写成训练样本的线性组合 $\boldsymbol w^\star=\sum_{i=1}^{N}\alpha_i^\star y_i\boldsymbol x_i$，且只有位于间隔边界上或违背间隔的样本满足 $\alpha_i^\star>0$（称为**支持向量**）。预测函数只依赖样本间内积：

$$f(\boldsymbol x)=\sum_{i\in\mathrm{SV}}\alpha_i^\star y_i\,\underbrace{k(\boldsymbol x_i,\boldsymbol x)}_{\langle\phi(\boldsymbol x_i),\,\phi(\boldsymbol x)\rangle}+b^\star.$$
:::

::: intuition[main,l2] 从核技巧到 Transformer 注意力的结构同源
把核回归（Nadaraya–Watson 核平滑）写成 $\hat y(\boldsymbol q)=\sum_i \frac{k(\boldsymbol q,\boldsymbol k_i)}{\sum_j k(\boldsymbol q,\boldsymbol k_j)}\boldsymbol v_i$，再取指数核 $k(\boldsymbol q,\boldsymbol k)=\exp(\boldsymbol q^{\mathrm T}\boldsymbol k/\sqrt{d_k})$——你得到的**一字不差就是缩放点积注意力**（[2.4 节](../lectures/lec02/sec24.md)）！差别在于：经典 SVM / 核回归用的是手工选定的固定核（如高斯 RBF 核），而 Transformer 用可学习的投影矩阵 $W_Q,W_K,W_V$ 在每一层动态学习数据相关的核空间。
:::

## 4. 主成分分析（PCA）：投影误差 vs 预测误差 {#sec-f2-5}

设中心化后的数据矩阵 $X\in\mathbb R^{N\times d}$，协方差矩阵 $\Sigma=\frac{1}{N}X^{\mathrm T}X$。希望找一组 $k$ 个标准正交基 $U_k\in\mathbb R^{d\times k}$（$U_k^{\mathrm T}U_k=I_k$），把样本压缩为 $\boldsymbol z_i=U_k^{\mathrm T}\boldsymbol x_i\in\mathbb R^k$ 再重建 $\hat{\boldsymbol x}_i=U_k\boldsymbol z_i$。

::: thm[core,theorem,l2] 定理 F2.3 · PCA 的两种等价视角（CS229 第 14 章、MML 第 10 章） {#thm-f2-3}
以下两个优化问题具有完全相同的最优子空间（由 $\Sigma$ 的前 $k$ 个最大特征值对应的特征向量张成，等价于 $X$ 的前 $k$ 个右奇异向量）：
1. **最小正交重建误差**：$\min_{U_k^{\mathrm T}U_k=I_k}\ \frac1N\sum_{i=1}^{N}\lVert\boldsymbol x_i-U_k U_k^{\mathrm T}\boldsymbol x_i\rVert_2^2$；
2. **最大投影方差**：$\max_{U_k^{\mathrm T}U_k=I_k}\ \operatorname{tr}\bigl(U_k^{\mathrm T}\Sigma U_k\bigr)$。

保留方差比例为 $\frac{\sum_{j=1}^{k}\lambda_j}{\sum_{j=1}^{d}\lambda_j}$，其中 $\lambda_1\ge\cdots\ge\lambda_d\ge 0$ 为 $\Sigma$ 的特征值。
:::

**必须分清的经典陷阱**：
- **PCA ≠ 线性回归**：线性回归最小化沿纵轴 $y$ 方向的垂直预测误差，需要标签 $y$；PCA 最小化点到子空间的**正交投影距离**，完全无监督，把所有坐标同等对待。
- **线性自编码器 = PCA 子空间**：一个不含非线性激活的瓶颈自编码器（[4.2 节](../lectures/lec04/sec42.md)）在 MSE 损失下的最优解，其隐藏层张成的子空间严格等于 PCA 主子空间；引入非线性编码/解码器才把线性子空间推广到弯曲流形。
- **严防数据泄漏**：PCA 的均值、方差与投影矩阵 $U_k$ 只能从**训练集**估计，再原样应用到验证集和测试集（[吴恩达讲义 14.7 节]）。

<div class="layer-badge" data-layer="3"><span class="lb-num">03</span><span>交互实验 · 多项式阶数、样本量、噪声与 L2 正则化（偏差—方差实验室）</span></div>

下面实验把定理 F2.1 与岭回归结合在一起：拖动多项式阶数 $d$、样本量 $N$、噪声 $\sigma$ 和正则强度 $\log_{10}\lambda$，直接观察欠拟合（高偏差）、过拟合（高方差）与合适 L2 正则对验证误差的反转作用。

<div class="math-lab" data-lab="generalization" data-layer="3"></div>

<div class="layer-badge" data-layer="4"><span class="lb-num">04</span><span>最小实现 · 数值验证 PCA 投影误差与方差恒等式</span></div>

```python
import numpy as np

rng = np.random.default_rng(42)
# 构造二维强相关数据：主轴方差大，正交轴方差小
raw = rng.normal(size=(200, 2)) @ np.array([[2.0, 1.8], [0.0, 0.3]])
X = raw - raw.mean(axis=0, keepdims=True)
Sigma = (X.T @ X) / len(X)
eigvals, eigvecs = np.linalg.eigh(Sigma)
idx = np.argsort(eigvals)[::-1]
eigvals, eigvecs = eigvals[idx], eigvecs[:, idx]

# 取 k=1 主成分：验证 最小重建误差 == 丢弃的特征值之和
u1 = eigvecs[:, :1]
X_hat = (X @ u1) @ u1.T
recon_mse = np.mean(np.sum((X - X_hat) ** 2, axis=1))
assert np.isclose(recon_mse, eigvals[1], atol=1e-12)
print(f"保留方差比: {eigvals[0] / eigvals.sum():.4f}, 重建误差: {recon_mse:.6f} == λ2: {eigvals[1]:.6f}")
```

<div class="layer-badge" data-layer="5"><span class="lb-num">05</span><span>科研拓展 · 集成学习的方差削减与深度集成的不确定性估计</span></div>

::: think[skip,empirical,l5] Bagging / 随机森林如何变成深度集成（Deep Ensembles）
周志华《机器学习》第 8 章指出，Bagging 通过对多个低偏差、高方差基学习器取平均来压低方差（若 $M$ 个基模型方差均为 $\sigma^2$、两两相关系数为 $\rho$，平均预测方差为 $\rho\sigma^2+\frac{1-\rho}{M}\sigma^2$）。现代深度学习里的 **Deep Ensembles**（Lakshminarayanan 等，2017）用不同随机种子独立训练 $M=5$ 个同构网络，利用非凸损失地形的多模态局部解降低模型间相关性 $\rho$，至今仍是分布外（OOD）不确定性校准最稳健的强基线之一。
:::

**本节小结**：偏差—方差分解告诉你该修容量还是加数据，学习曲线与上限分析防止盲目投入，正则化同时具备 MAP 贝叶斯解释与抬升最小特征值的线性代数解释，核映射把 SVM 与注意力连成同一谱系，PCA 给出表征压缩的线性基准。下一章把这套数学工具推进到序列决策、最优控制与物理世界。
