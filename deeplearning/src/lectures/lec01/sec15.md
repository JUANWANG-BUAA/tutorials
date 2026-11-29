# 1.5 梯度下降与反向传播

[1.4 节](sec14.md)把任务翻译成了一个标量损失 $\mathcal L(\theta)$。剩下的问题是纯计算问题：如何得到 $\nabla_\theta\mathcal L$，并沿着它的反方向移动参数。

先做一个量级上的判断。一个中等规模的网络有 $P=10^6\sim10^8$ 个参数。如果按导数定义逐个参数做有限差分「扰动—重算损失」，每更新一步就需要 $O(P)$ 次前向传播（总计算量 $O(P\cdot T_{\text{fwd}})$），在真实训练里完全不可行。反向传播通过复用中间结果，把求**全部参数梯度**所需的**前向等效次数**从 $O(P)$ 降到 $O(1)$——具体来说，一次前向加一次反向，总计算量约为单次前向的 $2\sim3$ 倍（即 $O(T_{\text{fwd}})$，并非与网络规模无关的常数时间 $O(1)$）。这一跨越，才是深度学习得以规模化训练的计算前提。

本节按**五个学习层次**组织，你可以用下方的阅读层切换条控制每次进入大脑的信息量：第一遍建议只看 **01 直觉与问题 + 02 数学建构（跳过可跳证明）+ 03 交互实验**，写代码时再看 **04 最小实现**，做研究时再展开 **05 科研拓展**。

<div class="layer-filter-bar" data-layer-switcher aria-label="按学习层次筛选本节内容"></div>

::: note[main,l1] 先修与读法
第一遍只需要一元链式法则。下面的开场手算不使用矩阵。1.5.1 的 Lipschitz 与强凸保证标有「数学定理 · 第一遍可跳」：神经网络的损失通常不凸，那条定理给出的是「光滑凸问题上步长为什么有上限」，不是「深度网络一定这样收敛」。
:::

<div class="layer-badge" data-layer="1"><span class="lb-num">01</span><span>直觉与问题 · 为什么需要反向传播？先用两个数走通链式法则</span></div>

## 开场：两个标量参数的反向传播 {#sec-1.5.0}

矩阵形式的递推在 [1.5.3](#sec-1.5.3)。在那之前，先用两个数把「误差从输出走回每一个参数」做完。模型是

$$z=w_1 x,\qquad a=\mathrm{ReLU}(z),\qquad \hat y=w_2 a,\qquad \mathcal L=\frac12(\hat y-y)^2 .$$

ReLU 在 $z>0$ 时导数为 1，在 $z<0$ 时导数为 0。取 $x=2$、$y=1$、$w_1=0.5$、$w_2=1.5$。

::: ex[main,l1] 例 1.5.0 · 把链式法则走成一次更新 {#ex-1.5.0}
(1) 算出 $\hat y$ 与 $\mathcal L$；(2) 写出 $\partial\mathcal L/\partial w_2$ 与 $\partial\mathcal L/\partial w_1$，并在每一步旁注形状（这里全是标量）；(3) 用 $\eta=0.1$ 更新一次，再算新的损失。

::: proof 解
**(1) 前向。** $z=0.5\cdot 2=1>0$，所以 $a=1$。$\hat y=1.5\cdot 1=1.5$。残差 $0.5$，

$$\mathcal L=\frac12(0.5)^2=0.125 .$$

**(2) 从损失往回乘。** 损失对预测的导数是残差本身：

$$\frac{\partial\mathcal L}{\partial\hat y}=\hat y-y=0.5 .$$

$w_2$ 只出现在 $\hat y=w_2 a$ 里，所以

$$\frac{\partial\mathcal L}{\partial w_2}=\frac{\partial\mathcal L}{\partial\hat y}\cdot a=0.5\cdot 1=0.5 .$$

同一份 $\partial\mathcal L/\partial\hat y$ 还要继续往左走，先变成对 $a$ 的导数，再穿过 ReLU，再乘上 $x$：

$$\frac{\partial\mathcal L}{\partial a}=0.5\cdot w_2=0.75,\qquad
\frac{\partial\mathcal L}{\partial z}=0.75\cdot 1=0.75,\qquad
\frac{\partial\mathcal L}{\partial w_1}=0.75\cdot x=1.5 .$$

四个量都是标量，和 $w_1,w_2,\mathcal L$ 同形。若 $z<0$，ReLU 的导数为 0，$\partial\mathcal L/\partial w_1$ 就是 0：上游误差传不到 $w_1$。这就是后面「死亡 ReLU」在单个数上的样子。

**(3) 更新。**

$$w_1\leftarrow 0.5-0.1\cdot 1.5=0.35,\qquad w_2\leftarrow 1.5-0.1\cdot 0.5=1.45 .$$

新的前向：$z=0.7$，$a=0.7$，$\hat y=1.015$，$\mathcal L=\frac12(0.015)^2=1.125\times 10^{-4}$。损失从 $0.125$ 降到大约 $10^{-4}$。这是**这一个样本、这一次步长**上的算术，不是对训练曲线的统计。$\blacksquare$
:::
:::

::: method[main,l1] 默写点 · 1.5
反向传播在这个例子里只有一条规则：每个参数的梯度 $=$「损失对它下游那个量的导数」乘「那个量对它的局部导数」。局部导数在乘法里就是另一个因子（$a$ 或 $x$），在 ReLU 里就是 0 或 1。层数变多时，只是把这条规则沿计算图多走几步，把中间结果存下来复用。
:::

<div class="layer-badge" data-layer="2"><span class="lb-num">02</span><span>数学建构 · 从梯度下降收敛条件到 VJP 与矩阵反向传播</span></div>

## 1.5.1 梯度下降与随机梯度下降

::: def[core,l2] 定义 1.5.1 · 梯度下降（gradient descent） {#def-1.5.1}
设损失 $\mathcal L(\theta)$ 关于参数 $\theta\in\mathbb R^{P}$ 可微。**全批梯度下降（batch gradient descent）**的更新为

$$\theta_{t+1}=\theta_t-\eta\,\nabla_\theta\mathcal L(\theta_t),$$

其中 $\eta\gt0$ 为**学习率**（learning rate）。**随机梯度下降（stochastic gradient descent, SGD）**用一个小批量 $\mathcal B\subset\{1,\dots,N\}$（$|\mathcal B|=B$）上的平均梯度代替全批梯度：

$$\theta_{t+1}=\theta_t-\eta\,\widehat{\boldsymbol g}_t,\qquad \widehat{\boldsymbol g}_t=\frac1B\sum_{i\in\mathcal B}\nabla_\theta\mathcal L_i(\theta_t),\qquad \mathbb E_{\mathcal B}\bigl[\widehat{\boldsymbol g}_t\bigr]=\nabla_\theta\mathcal L(\theta_t).$$
:::

::: intuition[main,empirical,l2] 梯度下降低头走：为什么小批量反而常用
梯度下降只用损失的一阶信息，把参数朝局部最陡下降方向移动一小步。学习率控制步长：过大就会越过谷底、来回震荡，过小则更新缓慢，近乎停在原地（[1.6 节](sec16.md)会给出判据）。

小批量在实践里取代全批，有三层原因：① **代价**：一批 $B$ 个样本的梯度估计把每步的代价从「扫全数据集」降到 $O(B)$，同样算力下能做多得多的参数更新；② **噪声效应**：小批量梯度是真实梯度的无偏估计、带方差，经验上适当尺度的噪声常帮助跳出尖锐局部解；③ **硬件友好**：批内样本的运算天然映射到 GPU 并行矩阵乘法。注意第 ② 条是**实验经验归纳**，不是普遍定理——噪声过大同样会把参数推出稳定区域，取决于噪声尺度与学习率、批大小的搭配。
:::

::: thm[skip,theorem,l2] 定理 1.5.1 · 梯度下降在光滑凸问题上的下降保证 {#thm-1.5.1}
设 $\mathcal L$ 可微、梯度 $\beta$-Lipschitz 连续（即 $\lVert\nabla\mathcal L(\theta)-\nabla\mathcal L(\theta')\rVert\le\beta\lVert\theta-\theta'\rVert$），则取步长 $\eta\le 1/\beta$ 时

$$\mathcal L(\theta_{t+1})\le\mathcal L(\theta_t)-\frac{\eta}{2}\bigl\lVert\nabla\mathcal L(\theta_t)\bigr\rVert^2 .$$

若进一步假设 $\mathcal L$ 是 $\mu$-强凸、$\theta^\star$ 为最优点，则函数值误差满足

$$\mathcal L(\theta_t)-\mathcal L(\theta^\star)\le(1-\eta\mu)^t[\mathcal L(\theta_0)-\mathcal L(\theta^\star)].$$

若只假设凸且最优点存在，标准保证是**函数值误差**为 $O(1/t)$，即达到函数值误差 $\varepsilon$ 需 $O(1/\varepsilon)$ 步（常数依赖曲率与初始距离）。函数值误差、梯度范数与参数距离是不同的验收量，引用收敛速率时必须指明是哪一个。
:::

::: proof[skip,l2] 推导（下降引理的来源）
对 $\mathcal L(\theta_{t+1})$ 在 $\theta_t$ 处作一阶泰勒展开并利用 Lipschitz 条件控制余项：

$$\mathcal L(\theta_{t+1})\le\mathcal L(\theta_t)+\nabla\mathcal L(\theta_t)^{\mathrm T}(\theta_{t+1}-\theta_t)+\frac{\beta}{2}\lVert\theta_{t+1}-\theta_t\rVert^2 .$$

代入 $\theta_{t+1}-\theta_t=-\eta\nabla\mathcal L(\theta_t)$：

$$\mathcal L(\theta_{t+1})\le\mathcal L(\theta_t)-\eta\lVert\nabla\mathcal L\rVert^2+\frac{\beta\eta^2}{2}\lVert\nabla\mathcal L\rVert^2=\mathcal L(\theta_t)-\eta\Bigl(1-\frac{\beta\eta}{2}\Bigr)\lVert\nabla\mathcal L\rVert^2 .$$

当 $\eta\le1/\beta$ 时 $\eta(1-\beta\eta/2)\ge \eta/2$，即得所述下降量。几何收敛速率来自强凸性给出的 $\lVert\nabla\mathcal L\rVert^2\ge 2\mu(\mathcal L-\mathcal L^\star)$。$\blacksquare$
:::

::: intuition[main,engineering,l2] 这条定理的三个工程含义
① **步长有硬上限**：对二次型 $\frac12 \theta^{\mathrm T} H \theta$，最大曲率 $\beta=\lambda_{\max}(H)$，收敛的严格上界是 $\eta < 2/\lambda_{\max}$，而最慢收敛方向由 $\lambda_{\min}$ 决定，条件数 $\kappa = \lambda_{\max}/\lambda_{\min}$ 越大，等高线越狭长、收敛越慢——这就是经典机器学习中**特征缩放**（吴恩达讲义第 4.3 节）与深度学习中**归一化层、良好初始化**能显著拉大可用学习率的共同数学原因。② **下降保证是局部的**：对非凸损失，$\beta$-光滑只保证单步下降并趋近驻点，不保证全局最优。③ **强凸才给指数速率**：深度学习损失通常非凸，因此这条定理的作用是给出判据与直觉，不能当作深度网络的收敛证明。
:::

## 1.5.2 计算图、雅可比与 VJP {#sec-1.5.2}

反向传播在现代框架里被实现为「自动微分」，它的核心数据结构是**计算图**。

::: def[core,l2] 定义 1.5.2 · 计算图与雅可比 {#def-1.5.2}
**计算图（computational graph）**是把计算表示成有向无环图：节点是中间量（张量），边是基本运算。设某运算 $f$ 把输入 $\boldsymbol u\in\mathbb R^{n}$ 映射为输出 $\boldsymbol v\in\mathbb R^{m}$，则其**雅可比矩阵（Jacobian）**为

$$J=\frac{\partial\boldsymbol v}{\partial\boldsymbol u}\in\mathbb R^{m\times n},\qquad J_{kj}=\frac{\partial v_k}{\partial u_j}.$$

反向传播要做的是：已知「损失对 $f$ 输出的梯度」$\bar{\boldsymbol v}=\partial\mathcal L/\partial\boldsymbol v\in\mathbb R^{m}$，求「损失对 $f$ 输入的梯度」$\bar{\boldsymbol u}=\partial\mathcal L/\partial\boldsymbol u\in\mathbb R^{n}$。这个乘积

$$\bar{\boldsymbol u}=J^{\mathrm T}\bar{\boldsymbol v}\qquad\text{（即 }\bar u_j=\sum_{k}\bar v_k\frac{\partial v_k}{\partial u_j}\text{）}$$

称为**向量-雅可比积（vector-Jacobian product, VJP）**。反向传播就是**沿计算图逆序执行一串 VJP**。
:::

::: intuition[main,l2] 为什么是 VJP，而不是把雅可比算出来
对一层 $d_{\text{in}}\to d_{\text{out}}$ 的线性层，雅可比是 $d_{\text{out}}\times d_{\text{in}}$ 的矩阵（$d=1000$ 时有 $10^6$ 个元素）。但反向传播只需要它与具体向量 $\bar{\boldsymbol v}$ 的乘积，不需要显式构造 $J$。这个乘积可用一次矩阵乘法在 $O(d_{\text{in}}d_{\text{out}})$ 内算完。自动微分因而直接计算向量与雅可比的乘积，避免了构造完整雅可比的开销。
:::

::: thm[core,theorem,l2] 定理 1.5.2 · 前向模式 vs 反向模式 {#thm-1.5.2}
设计算图从输入到输出包含 $n$ 个输入变量与 $m$ 个输出变量，单次前向计算全部基本运算的总代价记为 $T_{\text{fwd}}$：

- **前向模式（forward mode, JVP）**：从输入侧向输出侧累积导数 $\dot{\boldsymbol v}=J\dot{\boldsymbol u}$，一次传播给出**一个输入方向**的导数。求完整雅可比需 $n$ 次传播，总代价 $O(n\cdot T_{\text{fwd}})$。
- **反向模式（reverse mode, VJP）**：从输出侧向输入侧累积 $\bar{\boldsymbol u}=J^{\mathrm T}\bar{\boldsymbol v}$，一次传播给出**一个输出方向**的导数。求完整雅可比需 $m$ 次传播，总代价 $O(m\cdot T_{\text{fwd}})$（按 Baur–Strassen 定理，标量输出的常数因子通常不超过单次前向的 $3\sim5$ 倍）。

**结论（选择依据）**：输入多、输出少（$n\gg m$，如「上亿参数 → 一个标量损失」，$m=1$）用**反向模式**；输入少、输出多（$n\ll m$，如少数参数敏感度分析或隐式方程求解）用**前向模式**。深度学习训练一律用反向模式。
:::

::: proof[skip,l2] 推导（代价的数量级来源）
以复合函数 $y=f_3(f_2(f_1(x)))$ 为例，链式法则给出 $\frac{\mathrm dy}{\mathrm dx}=f_3'f_2'f_1'$。

**前向模式**：定义 $\dot v^{(l)}=\frac{\partial v^{(l)}}{\partial x}$（针对一个输入方向），逐步按 $\dot v^{(l)}=J_l\dot v^{(l-1)}$ 传播。每次传播代价 $O(T_{\text{fwd}})$，对 $n$ 个输入方向需 $n$ 次，故总代价 $O(n\cdot T_{\text{fwd}})$。

**反向模式**：定义 $\bar v^{(l)}=\frac{\partial y}{\partial v^{(l)}}$，从输出端反向按 $\bar v^{(l-1)}=J_l^{\mathrm T}\bar v^{(l)}$ 传播。每次传播代价同样是 $O(T_{\text{fwd}})$，对 $m$ 个输出方向需 $m$ 次，故总代价 $O(m\cdot T_{\text{fwd}})$。

深度学习中 $n=P$（参数量可达 $10^8$ 以上）、$m=1$（标量损失），因此反向模式只需**一次反向传播**（$O(1)$ 次前向等效开销，总算力 $O(T_{\text{fwd}})$）即可拿到全部梯度，而前向模式需要 $P$ 次。$\blacksquare$
:::

## 1.5.3 反向传播的完整推导 {#sec-1.5.3}

现在把上面的机制落到 $L$ 层 MLP 上，批大小为 $B$。先统一批归约的符号约定：设标量总损失 $\mathcal L$ 可以取**批平均** $\mathcal L_{\text{mean}}=\frac1B\sum_{i=1}^{B}\mathcal L_i$，也可以取**批求和** $\mathcal L_{\text{sum}}=\sum_{i=1}^{B}\mathcal L_i$。

::: def[core,l2] 定义 1.5.3 · 误差信号（error signal）与统一批约定 {#def-1.5.3}
对已选定的标量损失 $\mathcal L$（批平均或批求和均可，只要全文同一处推导前后一致），第 $l$ 层的**误差信号**统一定义为 $\mathcal L$ 对该层预激活矩阵的梯度：

$$\boldsymbol\delta^{(l)}\triangleq\frac{\partial\mathcal L}{\partial\boldsymbol Z^{(l)}}\in\mathbb R^{B\times d_l},\qquad \text{即 }\delta^{(l)}_{ij}=\frac{\partial\mathcal L}{\partial Z^{(l)}_{ij}}.$$
:::

**这一定义的便利之处**：批平均引入的系数 $\frac1B$ 在**输出层** $\boldsymbol\delta^{(L)}=\partial\mathcal L/\partial\boldsymbol Z^{(L)}$ 就已经吸收完毕（若用 $\mathcal L_{\text{mean}}$，则每行自动带 $\frac1B$；若用 $\mathcal L_{\text{sum}}$，则不带 $\frac1B$）。因此，下面定理 1.5.3 的三条矩阵递推式在**批平均和批求和两种约定下形式完全一致**，不需要在中间层或参数梯度处再额外除以 $B$。代码里常见 bug「损失用了 `.mean()`，反向又多除一次 $B$」正是混淆了这一点。

::: thm[core,theorem,l2] 定理 1.5.3 · 反向传播递推（MLP） {#thm-1.5.3}
设各层 $\boldsymbol Z^{(l)}=\boldsymbol A^{(l-1)}W^{(l)}+\mathbf 1\boldsymbol b^{(l)\mathrm T}$、$\boldsymbol A^{(l)}=\phi(\boldsymbol Z^{(l)})$，$\odot$ 为逐元素积。无论 $\mathcal L$ 取批平均还是批求和，只要 $\boldsymbol\delta^{(l)}=\partial\mathcal L/\partial\boldsymbol Z^{(l)}$ 按定义 1.5.3 一致计算，均有：

$$\boldsymbol\delta^{(L)}=\frac{\partial\mathcal L}{\partial\boldsymbol A^{(L)}}\odot\phi'\bigl(\boldsymbol Z^{(L)}\bigr)\qquad\text{（输出层）},$$

$$\boldsymbol\delta^{(l)}=\Bigl(\boldsymbol\delta^{(l+1)}W^{(l+1)\mathrm T}\Bigr)\odot\phi'\bigl(\boldsymbol Z^{(l)}\bigr)\qquad(l=L-1,\dots,1)\ \text{（逐层回传）},$$

$$\frac{\partial\mathcal L}{\partial W^{(l)}}=\boldsymbol A^{(l-1)\mathrm T}\boldsymbol\delta^{(l)}\in\mathbb R^{d_{l-1}\times d_l},\qquad \frac{\partial\mathcal L}{\partial\boldsymbol b^{(l)}}=\sum_{i=1}^{B}\boldsymbol\delta^{(l)}_{i,:}\in\mathbb R^{d_l}\ \text{（沿批维求和）}.$$
:::

::: proof[skip,l2] 推导（逐层用链式法则，含形状核对）
**前提**：已知 $\dfrac{\partial\mathcal L}{\partial\boldsymbol A^{(L)}}$（若 $\mathcal L$ 为批平均交叉熵配合 softmax，则 $\boldsymbol\delta^{(L)}=\frac1B(\hat{\boldsymbol Y}-\boldsymbol Y)$；若为批求和，则为 $\hat{\boldsymbol Y}-\boldsymbol Y$，见 [定理 1.4.2](sec14.md#thm-1.4.2)）。

**第 1 步：输出层。** $\boldsymbol A^{(L)}=\phi(\boldsymbol Z^{(L)})$ 是逐元素运算，其雅可比为对角矩阵 $\partial A^{(L)}_{ij}/\partial Z^{(L)}_{ij}=\phi'(Z^{(L)}_{ij})$（非对角为零）。VJP 因此退化为逐元素乘法：

$$\boldsymbol\delta^{(L)}=\frac{\partial\mathcal L}{\partial\boldsymbol Z^{(L)}}=\frac{\partial\mathcal L}{\partial\boldsymbol A^{(L)}}\odot\phi'\bigl(\boldsymbol Z^{(L)}\bigr).$$

形状：$B\times d_L$ 与 $B\times d_L$ 的逐元素积，仍是 $B\times d_L$。

**第 2 步：回传一层（从 $\boldsymbol Z^{(l+1)}$ 到 $\boldsymbol Z^{(l)}$）。** 依赖链为 $\boldsymbol Z^{(l)}\to\boldsymbol A^{(l)}\to\boldsymbol Z^{(l+1)}$。先求对激活的梯度。由 $\boldsymbol Z^{(l+1)}=\boldsymbol A^{(l)}W^{(l+1)}+\mathbf 1\boldsymbol b^{(l+1)\mathrm T}$，视 $\boldsymbol Z^{(l+1)}$ 关于 $\boldsymbol A^{(l)}$ 为线性映射，其 VJP 给出

$$\frac{\partial\mathcal L}{\partial\boldsymbol A^{(l)}}=\boldsymbol\delta^{(l+1)}W^{(l+1)\mathrm T}.$$

形状核对：$(B\times d_{l+1})\times(d_{l+1}\times d_l)=B\times d_l$，正确。再穿过激活：$\boldsymbol\delta^{(l)}=\dfrac{\partial\mathcal L}{\partial\boldsymbol A^{(l)}}\odot\phi'(\boldsymbol Z^{(l)})$，即得递推式。

**第 3 步：参数梯度。** 由 $Z^{(l)}_{ij}=\sum_k A^{(l-1)}_{ik}W^{(l)}_{kj}+b^{(l)}_j$，有 $\dfrac{\partial Z^{(l)}_{ij}}{\partial W^{(l)}_{kj}}=A^{(l-1)}_{ik}$，于是

$$\frac{\partial\mathcal L}{\partial W^{(l)}_{kj}}=\sum_{i,j'}\frac{\partial\mathcal L}{\partial Z^{(l)}_{ij'}}\frac{\partial Z^{(l)}_{ij'}}{\partial W^{(l)}_{kj}}=\sum_{i}\delta^{(l)}_{ij}A^{(l-1)}_{ik}=\bigl(\boldsymbol A^{(l-1)\mathrm T}\boldsymbol\delta^{(l)}\bigr)_{kj}.$$

形状核对：$(d_{l-1}\times B)\times(B\times d_l)=d_{l-1}\times d_l$，与 $W^{(l)}$ 同形。对偏置同理：$\partial Z^{(l)}_{ij}/\partial b^{(l)}_j=1$，故 $\partial\mathcal L/\partial b^{(l)}_j=\sum_{i=1}^B\delta^{(l)}_{ij}$，形状 $d_l$（**无论批平均还是批求和，这里都是对 $\boldsymbol\delta^{(l)}$ 沿批维求和**——批平均的 $1/B$ 已经在 $\boldsymbol\delta^{(l)}$ 内部）。$\blacksquare$
:::

::: intuition[main,l2] 一条误差信号，两个用途
递推式里最该记住的是：$\boldsymbol\delta^{(l)}$ **只依赖** $\boldsymbol\delta^{(l+1)}$。同一份误差信号被本层用于两件事——① 乘以 $W^{(l+1)\mathrm T}$ 继续往上游传，② 与 $\boldsymbol A^{(l-1)\mathrm T}$ 相乘算出本层参数梯度。**共享中间结果是复杂度从指数降到线性的关键**，与动态规划（记忆化子问题解）同构。反向传播不是「新数学」，它是**链式法则 + 记忆化**。
:::

::: ex[main,l2] 例 1.5.1 · 手推两层网络的一个参数梯度 {#ex-1.5.1}
一个两层网络：$d_0=2$，$d_1=2$（tanh），$d_2=1$（线性输出），批大小 $B=1$。输入 $\boldsymbol x=(1.0,\,2.0)$，真值 $y=1.0$，损失用 $\mathcal L=\frac12(\hat y-y)^2$（单样本、系数 $\frac12$）。

取 $W^{(1)}=\begin{pmatrix}0.5 & -0.5\\ 1.0 & 0.5\end{pmatrix}$，$\boldsymbol b^{(1)}=\boldsymbol 0$，$W^{(2)}=\begin{pmatrix}1.0\\ -1.0\end{pmatrix}$，$b^{(2)}=0.5$。

(1) 前向算出 $\hat y$ 与损失；(2) 算 $\delta^{(2)}$；(3) 回传到第 1 层得 $\delta^{(1)}$；(4) 给出 $\partial\mathcal L/\partial W^{(1)}$ 与 $\partial\mathcal L/\partial W^{(2)}$；(5) 用**中心差分**核对 $\partial\mathcal L/\partial W^{(2)}_1$（把该权重扰动 $\pm10^{-5}$ 重算损失）。

::: proof 解
**(1) 前向。** $\boldsymbol z^{(1)}=\boldsymbol x W^{(1)}=(1\cdot0.5+2\cdot1.0,\ 1\cdot(-0.5)+2\cdot0.5)=(2.5,\ 0.5)$。

$\boldsymbol a^{(1)}=\tanh(\boldsymbol z^{(1)})=(\tanh 2.5,\ \tanh 0.5)=(0.98661,\ 0.46212)$。

$\boldsymbol z^{(2)}=\boldsymbol a^{(1)}W^{(2)}+b^{(2)}=0.98661\times1.0+0.46212\times(-1.0)+0.5=1.02450$（精确值 $1.024497$）。

$\mathcal L=\frac12(1.024497-1)^2=3.00055\times10^{-4}$。

**(2) 输出层。** $\dfrac{\partial\mathcal L}{\partial\hat y}=\hat y-y=0.02450$；输出层为恒等，$\phi'=1$，故 $\delta^{(2)}=0.02450$（形状 $1\times1$）。

**(3) 回传。** $\dfrac{\partial\mathcal L}{\partial\boldsymbol a^{(1)}}=\delta^{(2)}W^{(2)\mathrm T}=0.02450\times(1.0,\,-1.0)=(0.02450,\,-0.02450)$。

$\tanh'=1-\tanh^2$：$\phi'(z_1)=1-0.98661^2=0.02659$，$\phi'(z_2)=1-0.46212^2=0.78645$。

$\boldsymbol\delta^{(1)}=(0.02450\times0.02659,\ -0.02450\times0.78645)=(6.514\times10^{-4},\ -1.927\times10^{-2})$。

**(4) 参数梯度。** 注意 $\boldsymbol a^{(1)}$ 的两个分量**都是正数**，因此

$$\frac{\partial\mathcal L}{\partial W^{(2)}}=\boldsymbol a^{(1)\mathrm T}\delta^{(2)}=\begin{pmatrix}0.98661\\ 0.46212\end{pmatrix}\times0.024497=\begin{pmatrix}0.02417\\ 0.01132\end{pmatrix}$$

（一列，形状 $2\times1$，与 $W^{(2)}$ 一致；第二项为正，因为提高 $W^{(2)}_2$ 会增大 $\hat y$，进而扩大正残差 $\hat y-y>0$）。

$$\frac{\partial\mathcal L}{\partial W^{(1)}}=\boldsymbol x^{\mathrm T}\boldsymbol\delta^{(1)}=\begin{pmatrix}1.0\\ 2.0\end{pmatrix}\bigl(6.514\times10^{-4},\ -1.927\times10^{-2}\bigr)=\begin{pmatrix}6.514\times10^{-4} & -1.927\times10^{-2}\\ 1.303\times10^{-3} & -3.853\times10^{-2}\end{pmatrix}.$$

**(5) 数值核对（中心差分，$h=10^{-5}$）。** 只扰动 $W^{(2)}_1$：

$$W^{(2)}_1=1.0+10^{-5}\ \Rightarrow\ \mathcal L_+=3.00297\times10^{-4},\qquad W^{(2)}_1=1.0-10^{-5}\ \Rightarrow\ \mathcal L_-=2.99813\times10^{-4},$$

$$\frac{\mathcal L_+-\mathcal L_-}{2h}=\frac{(3.002967-2.998133)\times10^{-4}}{2\times10^{-5}}\approx0.024169,\qquad\text{解析值 }a^{(1)}_1\delta^{(2)}=0.986614\times0.024497=0.024169 .$$

两者在双精度下吻合。若改用步长 $h=10^{-3}$ 的**前向差分**，得到 $0.024656$，相对解析值偏差约 $2\%$——偏差来自一阶截断余项 $\frac12\mathcal L'' h$，与实现是否正确无关。这也是 [1.5.4](#sec-1.5.4) 必须用中心差分的原因。

**读出一个重要现象**：$\boldsymbol\delta^{(1)}$ 的第一个分量比第二个小约 30 倍（$6.51\times10^{-4}$ 对 $1.93\times10^{-2}$），因为它乘上了 $\tanh$ 在 $z_1=2.5$ 处的导数 $0.0266$（只有最大值 $1$ 的 $2.7\%$）。这就是 [1.3.3](sec13.md) 梯度消失的数值形态。$\blacksquare$
:::
:::

::: ex[main,l2] 例 1.5.A · 同一个参数走两条路径，梯度为什么要相加 {#ex-1.5.A}
设 $a=wx_1$、$b=wx_2$、$\hat y=a+b$，$\mathcal L=\frac12(\hat y-y)^2$。
取 $x_1=1,x_2=2,y=1,w=1$。先求 $\partial\mathcal L/\partial w$，再用学习率 $0.1$ 更新一次。

::: proof 解
前向得到 $a=1,b=2,\hat y=3,\mathcal L=2$，输出的上游梯度为 $\hat y-y=2$。
沿 $a$ 路径回到 $w$ 的贡献是 $2x_1=2$，沿 $b$ 路径的贡献是 $2x_2=4$，所以

$$\frac{\partial\mathcal L}{\partial w}=2+4=6,\qquad w_{\mathrm{new}}=1-0.1\times6=0.4.$$

回代得 $\hat y_{\mathrm{new}}=1.2$、$\mathcal L_{\mathrm{new}}=0.02$。
独立验算可先合并函数：$\mathcal L(w)=\frac12(3w-1)^2$，导数 $3(3w-1)$ 在 $w=1$ 同样为 6。

**共享一次参数，不代表只算一次使用。** 反传在每个分叉汇合处把贡献相加；
第 2 讲 RNN 跨时间共享权重、第 3 讲卷积跨位置共享卷积核，都会沿用这条规则。
:::
:::

::: think[main,l2] 迁移练习 · 共享求和与批平均是两件事
若把上例的单个样本复制成两个完全相同的样本，损失分别采用「批平均」与「批求和」，梯度各是多少？

::: sol 核对与回读
批平均梯度仍为 $(6+6)/2=6$；批求和梯度为 12。
单样本内部的两条共享路径始终要相加；是否再除以批大小，取决于损失的定义。
若得到 3，说明把共享的两次使用误当作需要平均；若批平均得到 12，回读 [SGD 的定义](#def-1.5.1)。
两种归约都能解释后，再用本节中心差分检验手推梯度，随后进入 [RNN 的权值共享](../lec02/sec22.md)。
:::
:::

<div class="layer-badge" data-layer="3"><span class="lb-num">03</span><span>交互实验 · 改变步长、条件数与计算图输入，观察失败边界</span></div>

## 交互实验：梯度下降轨迹与可展开计算图 {#sec-1.5-labs}

把定理 1.5.1 的 $\eta\le 1/\beta$ 与例 1.5.0 的计算图放进两个离线实验里动手调参：第一个实验把条件数 $\kappa$ 拉大，观察「特征未缩放时为什么沿陡壁震荡、一旦超过 $\eta=2/\kappa$ 立刻发散」；第二个实验把 $w_1$ 拖成负数，观察 ReLU 门关闭后梯度如何瞬间归零。

<div class="math-lab" data-lab="gd-contour" data-layer="3"></div>

<div class="math-lab" data-lab="comp-graph" data-layer="3"></div>

<div class="layer-badge" data-layer="4"><span class="lb-num">04</span><span>最小实现 · 梯度检查与 NumPy / PyTorch 逐位断言</span></div>

## 1.5.4 梯度检查：把解析梯度与数值梯度对齐 {#sec-1.5.4}

公式推对了不代表实现写对了。**梯度检查（gradient check）**用有限差分近似数值梯度，与解析（或自动微分）梯度比对，是把「实现错误」从「超参不对」里区分出来的标准手段。

::: def[core,l4] 定义 1.5.4 · 中心差分与相对误差 {#def-1.5.4}
**中心差分（central difference）**给出数值梯度

$$\frac{\partial\mathcal L}{\partial\theta_j}\approx\frac{\mathcal L(\theta_j+h)-\mathcal L(\theta_j-h)}{2h},$$

其截断误差为 $O(h^2)$（前向差分为 $O(h)$，但只需一次额外前向）。**相对误差**判据为

$$\text{rel\_err}=\frac{\bigl\lvert g^{\text{num}}_j-g^{\text{ana}}_j\bigr\rvert}{\max\bigl(1,\lvert g^{\text{num}}_j\rvert,\lvert g^{\text{ana}}_j\rvert\bigr)} .$$

工程经验阈值：$h=10^{-5}\sim10^{-6}$、**双精度（`float64`）**下，$\text{rel\_err}\lt10^{-7}$ 认为实现正确，$10^{-5}$ 量级可疑，$10^{-3}$ 及以上基本可以确定有 bug。
:::

::: method[main,engineering,l4] 梯度检查的标准流程与四类坑 {#method-1.5.1}
**流程**（顺序很重要）：

1. **升到双精度再检查**：把模型、数据、损失全部转成 `float64`（`torch.float64`）。单精度 `float32` 只有约 7 位有效十进制数字，做 $(L(\theta+h)-L(\theta-h))/(2h)$ 时相近大数相减的舍入噪声本身就在 $10^{-4}$ 量级，无法分辨真假 bug。
2. **用极小的规模**：$B\le4$、每层宽度 $\le16$、层数 $\le3$。梯度检查需要 $O(P)$ 次前向，规模一大就跑不完。
3. **先检查损失值**：把实现和参考实现在**同一输入、同一组权重**上的损失打印出来。损失不一致时检查梯度没有意义。
4. **单步独立检查**：`param.grad = None` 后做**一次**前向 + 一次反向（不要多步累加），然后与 `torch.autograd.gradcheck` 或手写中心差分对比。
5. **逐参数看相对误差而不是只看最大值**：随机抽若干参数打印 `(索引, 解析值, 数值值, rel_err)`；错误集中在某几个参数上，通常是形状广播或转置错误。
6. **检查通过后再切回 `float32`/混合精度、加大规模、打开正则项**：带 L2 正则时必须把正则项也计入差分用的损失函数。

**四类坑**：

| 坑 | 症状 | 处置 |
|:--|:--|:--|
| 在 ReLU/kink 点上检查 | 少数参数的 rel_err 忽大忽小、无规律 | 换 `Sigmoid`/`Tanh` 做检查，或扰动样本直到所有预激活离零点有距离 |
| float32 下检查 | 所有参数 rel_err 都在 $10^{-4}$ 量级 | 升到 `float64`；必要时把 $h$ 调到 $10^{-5}\sim10^{-6}$ |
| 忘记除以批大小或除了两次 | 所有梯度恰好差 $B$ 倍或 $1/B$ 倍 | 确认损失是否有 `.mean()`，并确保 $\boldsymbol\delta^{(L)}$ 只除一次 $B$ |
| 在 `no_grad` 或推理模式下检查 | 解析梯度为 `None` | 确认 `requires_grad_(True)` 且没有 `torch.no_grad()` 包裹 |
:::

## 1.5.5 代码：手写反传、自动微分与误差断言 {#sec-1.5.5}

下面代码在**完全相同的权重**上同时运行纯 NumPy 手写反传与 PyTorch 自动微分，并对全部四个参数张量做显式最大绝对误差断言（`atol=1e-12`），最后再用中心差分与 `torch.autograd.gradcheck` 复核。

```python
import numpy as np
import torch

def np_forward_backward(X, y, W1, b1, W2, b2):
    """两层 ReLU MLP 的前向与手写反向（定理 1.5.3，批平均约定）。"""
    N = len(y)
    z1 = X @ W1 + b1                            # (N, H)
    a1 = np.maximum(0.0, z1)                    # ReLU
    z2 = a1 @ W2 + b2                           # (N, C)
    z2s = z2 - z2.max(axis=1, keepdims=True)    # 数值稳定：先减行最大
    p = np.exp(z2s)
    p /= p.sum(axis=1, keepdims=True)
    L = -np.log(p[np.arange(N), y]).mean()      # 批平均交叉熵
    # 反向：批平均的 1/N 一次性吸收进 d2，后续递推式与批求和形式完全相同
    d2 = p.copy()
    d2[np.arange(N), y] -= 1.0
    d2 /= N
    gW2, gb2 = a1.T @ d2, d2.sum(axis=0)
    dz1 = (d2 @ W2.T) * (z1 > 0)
    gW1, gb1 = X.T @ dz1, dz1.sum(axis=0)
    return L, p, gW1, gb1, gW2, gb2

# ============ ① 纯 numpy 手写训练（float64） ============
rng = np.random.default_rng(0)
N, D, H, C = 64, 2, 32, 2
X = rng.normal(0, 1, (N, D))
y = (X[:, 0] * X[:, 1] > 0).astype(int)         # XOR 型标签：线性不可分
W1, b1 = rng.normal(0, np.sqrt(2 / D), (D, H)), np.zeros(H)
W2, b2 = rng.normal(0, np.sqrt(2 / H), (H, C)), np.zeros(C)
eta = 0.5

for step in range(2001):
    L, p, gW1, gb1, gW2, gb2 = np_forward_backward(X, y, W1, b1, W2, b2)
    if step % 500 == 0:
        print(f"[numpy] step {step:4d} loss {L:.4f} acc {(p.argmax(1) == y).mean():.2%}")
    W1 -= eta * gW1; b1 -= eta * gb1; W2 -= eta * gW2; b2 -= eta * gb2

# ============ ② 同一组权重下：NumPy 手写梯度 vs PyTorch 自动微分误差断言 ============
L_np, _, gW1_np, gb1_np, gW2_np, gb2_np = np_forward_backward(X, y, W1, b1, W2, b2)

net = torch.nn.Sequential(
    torch.nn.Linear(D, H), torch.nn.ReLU(), torch.nn.Linear(H, C)
).double()
with torch.no_grad():
    net[0].weight.copy_(torch.tensor(W1.T)); net[0].bias.copy_(torch.tensor(b1))
    net[2].weight.copy_(torch.tensor(W2.T)); net[2].bias.copy_(torch.tensor(b2))

Xt, yt = torch.tensor(X), torch.tensor(y)
loss = torch.nn.functional.cross_entropy(net(Xt), yt)
net.zero_grad()
loss.backward()

# 显式误差断言：PyTorch 存的是 W^T（输出×输入），比对前转置对齐
diffs = {
    "loss": abs(L_np - loss.item()),
    "gW1": float(np.max(np.abs(gW1_np.T - net[0].weight.grad.numpy()))),
    "gb1": float(np.max(np.abs(gb1_np   - net[0].bias.grad.numpy()))),
    "gW2": float(np.max(np.abs(gW2_np.T - net[2].weight.grad.numpy()))),
    "gb2": float(np.max(np.abs(gb2_np   - net[2].bias.grad.numpy()))),
}
print("NumPy vs PyTorch 最大绝对误差:", {k: f"{v:.2e}" for k, v in diffs.items()})
for name, err in diffs.items():
    assert err < 1e-12, f"{name} 梯度不一致: {err}"

# ============ ③ 中心差分梯度检查 + torch.autograd.gradcheck ============
def check_grad(model, x, y, h=1e-6, n_check=8):
    model.zero_grad()
    torch.nn.functional.cross_entropy(model(x), y).backward()
    worst = 0.0
    with torch.no_grad():
        for p in model.parameters():
            idx = [tuple(torch.randint(0, s, (1,)).item() for s in p.shape) for _ in range(n_check)]
            for i in idx:
                orig = p[i].item()
                p[i] = orig + h; lp = torch.nn.functional.cross_entropy(model(x), y).item()
                p[i] = orig - h; lm = torch.nn.functional.cross_entropy(model(x), y).item()
                p[i] = orig
                num = (lp - lm) / (2 * h)
                ana = p.grad[i].item()
                worst = max(worst, abs(num - ana) / max(1.0, abs(num), abs(ana)))
    return worst

print("中心差分 max rel_err =", f"{check_grad(net, Xt, yt):.2e}")
assert torch.autograd.gradcheck(
    lambda w1, b1, w2, b2: torch.nn.functional.cross_entropy(
        torch.nn.functional.relu(Xt @ w1.T + b1) @ w2.T + b2, yt),
    (net[0].weight, net[0].bias, net[2].weight, net[2].bias),
    eps=1e-6, atol=1e-8)
```

::: method[main,empirical,l4] 这段代码的实测输出与自查判据 {#method-1.5.2}
本段代码已在本仓库验证脚本 `deeplearning/verification/verify_all.py` 中实际执行（NumPy 2.x + PyTorch 2.x、双精度、种子 0）：

- **第一部分（NumPy 训练）**：step 0 时 `loss = 1.0920`、`acc = 43.75%`；step 500 时 `loss = 0.0205`、`acc = 100.00%`；step 2000 时 `loss = 0.0080`。
- **第二部分（NumPy vs PyTorch 逐参数断言）**：`loss`、`gW1`、`gb1`、`gW2`、`gb2` 五项最大绝对误差均在 $10^{-17}$ 量级（远小于 $10^{-12}$ 断言阈值）。注意不要拿训练循环最后一步更新**之前**的 `gW1` 去比对更新**之后**的 `net`，必须像上面那样在**同一组权重**上各算一次。
- **第三部分（梯度检查）**：双精度中心差分 `max rel_err < 1e-9`，且 `torch.autograd.gradcheck` 返回 `True`。
:::

## 1.5.6 陷阱与勘误

::: errata[core,l4] 本节七个高频错误
1. **把「前向等效次数 $O(1)$」误读成「总复杂度 $O(1)$」**：反向传播一次拿到全部梯度，总计算量仍是 $O(T_{\text{fwd}})$（随层数、宽度、批大小线性增长，通常为单次前向的 $2\sim3$ 倍），只是不再乘上参数量 $P$。
2. **梯度累积**。PyTorch 的 `.grad` 默认**累加**：忘记 `zero_grad()` 会让梯度跨步叠加，表现为有效学习率被放大 $k$ 倍。
3. **损失里对批求了两次平均**。若损失已 `.mean()` 过，又在反向里手动除以 $B$，梯度整体偏小 $B$ 倍；按定义 1.5.3，只要 $\boldsymbol\delta^{(L)}$ 带一次 $1/B$，后面全部公式保持不变。
4. **把 $\partial\mathcal L/\partial\boldsymbol b=\boldsymbol\delta$ 写成不求和**。批量下的偏置梯度必须沿批维求和（定理 1.5.3），因为同一个偏置被批内所有样本共享。
5. **在 `float32` 下做梯度检查**。单精度差分噪声在 $10^{-4}$ 量级，必须**升到双精度 `float64`** 再检查。
6. **在 ReLU 折点上做梯度检查**。折点处不可微，中心差分与解析值必然不符。
7. **显存不够就只想着减小批大小**。激活显存是主因，更有效的是激活重计算或混合精度；减小批大小会改变有效学习率，需要同步调整（[1.6.7](sec16.md)）。
:::

::: method[main,l4] 即时自测 · 1.5
**Q1** 说出「反向模式自动微分」相对「前向模式」的适用条件，并准确表述它的计算量级（为什么不能说总复杂度是 $O(1)$）。

**Q2** 写出 $\boldsymbol\delta^{(l)}$ 的递推式，并指出它在每层被用于哪两件事。

**Q3** 如果损失从「批求和」改成「批平均」，定理 1.5.3 的公式哪些变了、哪些没变？

**Q4** 你在自己写的算子上做梯度检查，发现 rel_err ≈ 1e-3，且参数中只有一部分明显不一致。你会先检查哪三件事？

::: sol 参考要点
**Q1** 反向模式适合「输入多、输出少」（$n\gg m$），总代价 $O(m\cdot T_{\text{fwd}})$；前向模式适合 $n\ll m$，总代价 $O(n\cdot T_{\text{fwd}})$。深度学习里 $n=P$、$m=1$，所以反向模式只需 $O(1)$ 次前向等效开销（总算力 $O(T_{\text{fwd}})$，约 $2\sim3$ 倍单次前向），而非与网络规模无关的 $O(1)$ 常数时间。

**Q2** $\boldsymbol\delta^{(l)}=\bigl(\boldsymbol\delta^{(l+1)}W^{(l+1)\mathrm T}\bigr)\odot\phi'(\boldsymbol Z^{(l)})$，输出层用 $\boldsymbol\delta^{(L)}=\frac{\partial\mathcal L}{\partial\boldsymbol A^{(L)}}\odot\phi'(\boldsymbol Z^{(L)})$。两件事：① 乘 $W^{(l+1)\mathrm T}$ 继续往上游回传；② 乘 $\boldsymbol A^{(l-1)\mathrm T}$ 得到本层权重梯度。

**Q3** 只有输出层误差信号 $\boldsymbol\delta^{(L)}=\partial\mathcal L/\partial\boldsymbol Z^{(L)}$ 多了一个常数因子 $1/B$；后续逐层回传式、权重梯度 $\boldsymbol A^{(l-1)\mathrm T}\boldsymbol\delta^{(l)}$ 以及偏置梯度 $\sum_i\boldsymbol\delta^{(l)}_{i,:}$ 的矩阵形式**全部不变**。

**Q4** ① **是否已升到 `float64`**（`float32` 差分噪声就在 $10^{-4}$ 量级）；② **损失值是否与参考实现在同权重下一致**；③ **是否存在广播或权重转置约定错误**（局部参数对不上是最典型的转置/广播信号）。
:::
:::

<div class="layer-badge" data-layer="5"><span class="lb-num">05</span><span>科研拓展 · 反向模式的内存下界、显存换算力与开放问题</span></div>

::: think[skip,engineering,l5] 内存换速度：反向模式真正的系统瓶颈
反向模式只需 $O(1)$ 次前向等效计算就拿到全部梯度，代价是**必须保存前向的中间激活**以参与反向 VJP。对 $L$ 层网络，激活显存为 $O(L\cdot B\cdot d)$ 量级——这是训练显存远大于推理显存的主因。

系统与算法上的三条缓解路径：① **激活重计算（activation checkpointing）**——按 Griewank & Walther 的二项式检查点理论，只保留 $O(\sqrt L)$ 个检查点即可把显存降到 $O(\sqrt L)$，代价只多一次前向；② **混合精度**（BF16/FP16 存激活，见 [第 9 讲](../lec09/overview.md)）；③ **算子融合**（如 FlashAttention 避免把 $T\times T$ 注意力矩阵写回高带宽显存）。相反，当输入维很小而显存受限时（如隐式神经微分或低维参数敏感度），前向模式 JVP 无需存激活，反而更有优势。
:::

::: research[main,hypothesis,l5] Research Lab 预告 · 审查一个「新梯度下降变体」假说
学完本节与下一节 [1.6 优化器](sec16.md) 后，不要停留在「复现 SGD / AdamW」。请前往 [科研验证实验室 · RLab 1](../../labs/research-labs.md#rlab-1) 审查一条由 AI 生成的研究假设——「自适应梯度指数重加权能否真正加速非凸优化」——你将亲手检验它是不是经典动量/RMSProp 的等价改写、构造 1D/2D 反例、剥离学习率混杂，并写出足以证伪该假设的实验判据。
:::

::: note[skip,l5] 延伸阅读
- Rumelhart, Hinton & Williams, *Learning Representations by Back-Propagating Errors*（1986，Nature）——反向传播用于多层网络的奠基性论文。
- Baydin, Pearlmutter, Radul & Siskind, *Automatic Differentiation in Machine Learning: a Survey*（2018，JMLR；arXiv:1502.05767）——前向/反向模式、VJP/JVP 与代价分析的权威综述。
- Griewank & Walther, *Evaluating Derivatives: Principles and Techniques of Algorithmic Differentiation*（2008，SIAM）——自动微分与检查点内存下界的系统专著。
- Boyd & Vandenberghe, *Convex Optimization*（2004，Cambridge）——第 9 章无约束光滑凸优化与条件数分析。
:::

**本节小结**：反向传播沿计算图逆序执行 VJP，把求全部梯度的前向等效次数从 $O(P)$ 降到 $O(1)$（总计算量 $O(T_{\text{fwd}})$，约 $2\sim3$ 倍单次前向）；统一定义 $\boldsymbol\delta^{(l)}=\partial\mathcal L/\partial\boldsymbol Z^{(l)}$ 后，批平均与批求和共享同一套矩阵递推式；升到双精度 `float64` 做中心差分与逐参数断言，是把实现 bug 与超参问题彻底剥离的标准手段。下一节讨论拿到梯度后，如何用动量与自适应尺度穿越高条件数峡谷。
