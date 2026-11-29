# 数学主线三 · 从强化学习、最大熵控制到 MPC 与具身世界模型

传统深度学习课程往往把强化学习讲到 DQN / PPO 就画上句号，把机器人与具身智能塞进最后一讲的「前沿浏览」。但如果你面向机器人控制、连续动作生成与物理智能研究，**强化学习、最优控制（LQR / MPC / MPPI）、模仿学习（Diffusion Policy / VLA）与世界模型**本质上是在不同信息假设下求解同一个序贯决策问题。

本章整合 Sutton & Barto《Reinforcement Learning》、UC Berkeley CS285 与 MIT《Underactuated Robotics》《Robotic Manipulation》的核心主线，把第 5 讲的 MDP/RL 与第 6 讲的 6.5（具身 VLA）/ 6.6（世界模型）焊成一条连贯的数学主干。

<div class="layer-filter-bar" data-layer-switcher aria-label="按学习层次筛选本章内容"></div>

<div class="layer-badge" data-layer="1"><span class="lb-num">01</span><span>直觉与问题 · 决策、控制与具身智能的统一视角</span></div>

## 同样是选动作 $a_t$，五条路线分别假设你知道什么？ {#sec-f3-1}

面向物理系统的序贯决策目标一致：在状态转移 $s_{t+1}\sim P(\cdot\mid s_t,a_t)$（或连续动力学 $\dot{\boldsymbol x}=f(\boldsymbol x,\boldsymbol u)$）下，选取动作序列使长期累积回报最大（或控制代价最小）。不同方法之间的分界线非常干净——**取决于你是否知道动力学模型 $P$、是否拥有专家示范 $\mathcal D_{\text{expert}}$，以及是在线规划还是离线摊销成策略网络**：

| 方法路线 | 需要动力学 $P$ / 仿真器？ | 需要专家示范？ | 核心计算在什么时候做？ | 典型代表与适用边界 |
|:--|:--|:--|:--|:--|
| **最优控制 / MPC / MPPI** | **是**（解析模型或快速前向仿真） | 否 | **测试时在线滚动优化** | LQR、iLQR、MPPI；模型准时极稳健，视觉高维状态难建模 |
| **无模型强化学习（PPO / SAC）** | 否（只需环境交互采样） | 否 | **训练时摊销进策略 $\pi_\theta$** | 连续控制、灵巧手、足式机器人 Sim-to-Real；样本效率低 |
| **模仿学习（BC / Diffusion Policy）** | 否 | **是** | **训练时拟合 $\pi_\theta(a\mid s)$** | 真实机械臂操作、VLA；省去奖励设计，受分布偏移制约 |
| **世界模型 + 规划 / 想象训练** | **学一个近似模型 $\hat P_\psi$** | 可选 | **先学动力学，再在内部滚动规划** | Dreamer、TD-MPC2、视频世界模型；核心瓶颈是**多步误差累积** |

<div class="layer-badge" data-layer="2"><span class="lb-num">02</span><span>数学建构 · 最大熵 RL（SAC）、最优控制（MPC/MPPI）与复合误差界</span></div>

## 1. 最大熵强化学习与 Soft Actor-Critic（SAC） {#sec-f3-2}

标准强化学习最大化 $\mathbb E[\sum_t \gamma^t r(s_t,a_t)]$，其最优策略总是**确定性**的。这在连续机器人控制里带来两个实际麻烦：一是探索脆弱、容易过早锁死在次优局部解；二是现实物理扰动（摩擦变化、物体偏移）下，确定性策略缺乏多路径容错能力。

**最大熵强化学习（MaxEnt RL）**在每一步奖励上显式加上策略的香农熵 $\mathcal H(\pi(\cdot\mid s_t))=-\mathbb E_{a\sim\pi}[\log\pi(a\mid s_t)]$：

$$J_{\mathrm{MaxEnt}}(\pi)=\sum_{t=0}^{\infty}\mathbb E_{(s_t,a_t)\sim\rho_\pi}\!\Bigl[\gamma^t\bigl(r(s_t,a_t)+\alpha\,\mathcal H\bigl(\pi(\cdot\mid s_t)\bigr)\bigr)\Bigr],$$

其中温度系数 $\alpha>0$ 控制「拿高分」与「保持随机多样性」的权衡。

::: thm[core,theorem,l2] 定理 F3.1 · 软贝尔曼算子与玻尔兹曼最优策略（CS285 / Haarnoja 等, 2018） {#thm-f3-1}
定义**软状态值函数** $V_{\mathrm{soft}}(s)=\mathbb E_{a\sim\pi}[Q(s,a)-\alpha\log\pi(a\mid s)]$ 与**软贝尔曼备份**：

$$Q(s,a)=r(s,a)+\gamma\,\mathbb E_{s'\sim P(\cdot\mid s,a)}\bigl[V_{\mathrm{soft}}(s')\bigr].$$

在给定 $Q(s,\cdot)$ 时，最大化 $V_{\mathrm{soft}}(s)$ 的唯一最优随机策略是指数族（玻尔兹曼）分布：

$$\pi^\star(a\mid s)=\frac{\exp\bigl(Q(s,a)/\alpha\bigr)}{Z(s)},\qquad V_{\mathrm{soft}}^\star(s)=\alpha\log\sum_a\exp\bigl(Q(s,a)/\alpha\bigr)=\alpha\operatorname{LogSumExp}_a\bigl(Q(s,a)/\alpha\bigr).$$

当 $\alpha\to 0^+$ 时，$\alpha\operatorname{LogSumExp}_a(Q/\alpha)\to\max_a Q(s,a)$，软贝尔曼最优方程严格退化为第 5 讲的标准硬极大贝尔曼最优方程。
:::

::: proof[skip,l2] 推导（KL 散度非负性一步证毕）
记归一化分布 $\tilde\pi(a\mid s)=\frac{1}{Z(s)}\exp(Q(s,a)/\alpha)$，其中 $Z(s)=\sum_a \exp(Q(s,a)/\alpha)$（连续动作换为积分）。将 $Q(s,a)=\alpha\log\tilde\pi(a\mid s)+\alpha\log Z(s)$ 代入软值函数：

$$\mathbb E_{a\sim\pi}\bigl[Q(s,a)-\alpha\log\pi(a\mid s)\bigr]
=\alpha\log Z(s)-\alpha\,D_{\mathrm{KL}}\bigl(\pi(\cdot\mid s)\,\|\,\tilde\pi(\cdot\mid s)\bigr).$$

因为 $D_{\mathrm{KL}}\ge 0$，上界 $\alpha\log Z(s)$ 在且仅在 $\pi=\tilde\pi$ 时取到。在连续动作空间中无法闭式求 $Z(s)$，**SAC（Soft Actor-Critic）**因此直接最小化参数化高斯策略与目标能量分布之间的反向 KL 散度：

$$\mathcal L_{\mathrm{SAC}}(\theta)=\mathbb E_{s\sim\mathcal D,\ \epsilon\sim\mathcal N(0,I)}\!\Bigl[\alpha\log\pi_\theta\bigl(f_\theta(\epsilon;s)\mid s\bigr)-Q_\psi\bigl(s,\,f_\theta(\epsilon;s)\bigr)\Bigr],$$

配合双 Q 网络取最小抑制高估（与 TD3 同源）以及自动温度调节，成为连续机器人控制最经典的离线策略（off-policy）基准算法。$\blacksquare$
:::

## 2. 最优控制、MPC 与采样控制（MPPI） {#sec-f3-3}

在 MIT《Underactuated Robotics》的视角下，当你拥有一个可计算的动力学模型 $\boldsymbol x_{t+1}=f(\boldsymbol x_t,\boldsymbol u_t)$ 与阶段代价 $\ell(\boldsymbol x_t,\boldsymbol u_t)$，不必把整个状态空间都背进神经网络——你可以在当前状态 $\boldsymbol x_t$ 处**在线求解未来 $H$ 步的有限时域最优控制问题**：

$$\min_{\boldsymbol u_{t:t+H-1}}\ \sum_{k=0}^{H-1}\ell(\boldsymbol x_{t+k},\boldsymbol u_{t+k})+\ell_f(\boldsymbol x_{t+H}),\qquad\text{s.t. }\boldsymbol x_{t+k+1}=f(\boldsymbol x_{t+k},\boldsymbol u_{t+k}).$$

只执行第一步动作 $\boldsymbol u_t^\star$，下一控制周期拿到真实传感器观测 $\boldsymbol x_{t+1}$ 后**重新求解整个时域**——这就是**模型预测控制（Model Predictive Control, MPC）**。

当动力学不可微（如带硬碰撞接触的刚体仿真、学习到的神经世界模型）或代价非凸时，基于梯度的 iLQR/SQP 容易卡住。此时最实用的无梯度采样控制器是 **MPPI（Model Predictive Path Integral）**：

::: def[core,l2] 定义 F3.1 · 采样路径积分控制（MPPI） {#def-f3-1}
在当前名义控制序列 $\bar{\boldsymbol u}_{0:H-1}$ 周围并行采样 $K$ 条高斯扰动控制序列 $\boldsymbol u^{(k)}=\bar{\boldsymbol u}+\boldsymbol\varepsilon^{(k)}$，前向滚动动力学模型算出各轨迹总代价 $S^{(k)}=\sum_{t=0}^{H-1}\ell(\boldsymbol x_t^{(k)},\boldsymbol u_t^{(k)})+\ell_f(\boldsymbol x_H^{(k)})$。用玻尔兹曼权重加权平均更新控制：

$$w_k=\frac{\exp\bigl(-(S^{(k)}-S_{\min})/\lambda\bigr)}{\sum_{j=1}^{K}\exp\bigl(-(S^{(j)}-S_{\min})/\lambda\bigr)},\qquad
\boldsymbol u_t^{\text{new}}=\bar{\boldsymbol u}_t+\sum_{k=1}^{K}w_k\,\boldsymbol\varepsilon_t^{(k)}.$$
:::

注意这里出现的结构呼应：MPPI 的指数加权公式 $\propto\exp(-S/\lambda)$ 与定理 F3.1 的最大熵最优策略 $\propto\exp(Q/\alpha)$ 背后是**完全相同的自由能 / KL 控制对偶原理**！并行滚动 $K=1024$ 条轨迹天然契合 GPU 批处理（如 MuJoCo MJX / Isaac Lab）。

## 3. 模仿学习分布偏移、扩散策略与世界模型复合误差 {#sec-f3-4}

::: thm[core,theorem,l2] 定理 F3.2 · 行为克隆的 $O(H^2)$ 复合误差与世界模型指数发散界 {#thm-f3-2}
1. **行为克隆（Ross & Bagnell, 2010）**：设策略在专家状态分布上每步犯错概率 $\le\epsilon$，单步最大代价为 1。一旦犯错就可能偏离专家数据覆盖的区域（**协变量偏移 / Covariate Shift**），此后策略进入未见状态，最坏情况下剩余步数全部出错，从而 $H$ 步期望累积误差上界从监督学习的 $O(H\epsilon)$ 恶化为 **$O(H^2\epsilon)$**。
2. **世界模型多步滚动误差**：设真实动力学与学得世界模型 $\hat f$ 满足单步预测误差上界 $\lVert \hat f(s,a)-f(s,a)\rVert\le\epsilon_m$，且模型关于状态满足 $L_f$-Lipschitz 连续（$L_f>1$ 常见于不稳定动力学如倒立摆、双足行走）。则开环预测第 $h$ 步的状态误差最坏按等比级数放大：

$$e_h\le \epsilon_m\sum_{j=0}^{h-1}L_f^j=\epsilon_m\frac{L_f^h-1}{L_f-1}\qquad (L_f\neq 1).$$
:::

::: proof[skip,l2] 推导（一步三角不等式递推）
记 $e_h=\lVert\hat s_h-s_h\rVert$，初始 $e_0=0$。对同一步动作 $a_{h-1}$：

$$e_h=\lVert\hat f(\hat s_{h-1},a_{h-1})-f(s_{h-1},a_{h-1})\rVert
\le \underbrace{\lVert\hat f(\hat s_{h-1},a_{h-1})-\hat f(s_{h-1},a_{h-1})\rVert}_{\le L_f e_{h-1}}
+\underbrace{\lVert\hat f(s_{h-1},a_{h-1})-f(s_{h-1},a_{h-1})\rVert}_{\le \epsilon_m}.$$

展开递推 $e_h\le L_f e_{h-1}+\epsilon_m$ 即得闭式几何和。$\blacksquare$
:::

::: intuition[main,engineering,l2] 两条界直接决定具身智能的四大工程设计
1. **为什么 Diffusion Policy / Flow Matching 取代 MSE 回归动作？** 专家演示绕障碍物时可能一半向左、一半向右；高斯 MLE（MSE）预测两者的平均——直直撞上障碍物。条件扩散或流匹配（[4.5–4.6 节](../lectures/lec04/sec45.md)）能对多模态条件分布 $p_\theta(a_{t:t+H}\mid o_t)$ 直接采样，每次选出一条连贯模式。
2. **为什么必须「动作分块（Action Chunking）+ 闭环重规划」？** 单步预测受模型推理延迟拖累且易抖动；纯开环执行很长的块则会撞上 $O(H^2)$ 误差墙。每次预测 $H$ 步动作但只执行前 $k<H$ 步就重新观测（类似 MPC 滚动时域），同时压住延迟与复合误差（见 [6.5 节例 6.5.1](../lectures/lec06/sec65.md#ex-6.5.1)）。
3. **为什么世界模型规划时域不能拉太长？** 若 $L_f=1.25$、单步误差 $\epsilon_m=0.02$，预测 1 步误差仅 $0.02$，预测 20 步最坏误差就放大到 $0.02\times(1.25^{20}-1)/0.25\approx 6.86$（放大 340 倍！）。因此 MBPO、TD-MPC2 等有效算法普遍采用**短时域想象（$h=1\sim5$ 步）+ 终端值函数 $Q(s_h,a_h)$ 截断**。
4. **Sim-to-Real 的核心不是画质逼真，而是动力学与观测分布覆盖**：域随机化（摩擦、质量、执行器延迟、相机外参扰动）本质上是在训练时扩大状态—动力学分布的支集，防止真机部署落入协变量偏移区。
:::

<div class="layer-badge" data-layer="3"><span class="lb-num">03</span><span>交互实验 · MPPI 采样轨迹规划与世界模型多步误差累积</span></div>

在下面两个交互实验中：第一张实验室让你亲手在 GridWorld 中切换**标准硬贝尔曼迭代**与**最大熵软贝尔曼迭代（SAC 原理）**；第二张实验室让你调节 MPPI 采样条数、温度 $\lambda$、动作分块长度 $H$ 和世界模型单步误差 $\epsilon_m$，实时看到多步误差如何把规划轨迹推偏到障碍物上。

<div class="math-lab" data-lab="rl-bellman" data-layer="3"></div>

<div class="math-lab" data-lab="mpc-worldmodel" data-layer="3"></div>

<div class="layer-badge" data-layer="4"><span class="lb-num">04</span><span>最小实现 · 25 行代码验证软贝尔曼最优性与世界模型误差上界</span></div>

```python
import numpy as np

# 1) 验证定理 F3.1：软贝尔曼值函数 V_soft(π*) == α * logsumexp(Q / α)
Q = np.array([1.2, 2.5, 0.4, 2.1])
alpha = 0.5
logits = Q / alpha
m = logits.max()
v_lse = alpha * (m + np.log(np.sum(np.exp(logits - m))))
pi_star = np.exp(logits - m); pi_star /= pi_star.sum()
v_pi = np.sum(pi_star * (Q - alpha * np.log(pi_star)))
assert np.isclose(v_lse, v_pi, atol=1e-12)

# 2) 验证定理 F3.2：L_f = 1.25, eps = 0.02 时 20 步最坏误差界
L_f, eps_m, H = 1.25, 0.02, 20
err = 0.0
for _ in range(H):
    err = L_f * err + eps_m
closed = eps_m * (L_f ** H - 1.0) / (L_f - 1.0)
assert np.isclose(err, closed, atol=1e-12)
print(f"V_soft*={v_lse:.6f}, 20 步最坏状态误差上界={closed:.4f} (放大 {closed/eps_m:.1f}x)")
```

<div class="layer-badge" data-layer="5"><span class="lb-num">05</span><span>科研拓展 · 具身智能与世界模型的开放问题</span></div>

::: research[main,hypothesis,l5] 延伸至科研验证实验室 · RLab 6
视频生成模型能否直接作为机器人的物理世界模型？动作分块 $H$ 越长、模型越大就一定提升真机成功率吗？前往 [科研验证实验室 · RLab 6](../labs/research-labs.md#rlab-6) 设计剥离硬件延迟、控制频率与闭环重规划混杂的对照消融方案。
:::

**本节小结**：标准 RL、最大熵控制（SAC）、路径积分采样控制（MPPI）、行为克隆与世界模型不是彼此割裂的学科分支，而是围绕「动力学是否已知」「分布是否多峰」「多步误差如何截断」做出的系统权衡。结合 [第 5 讲](../lectures/lec05/overview.md) 与 [6.5–6.6 节](../lectures/lec06/sec65.md)，即可形成完整的机器人与具身智能算法主干。
