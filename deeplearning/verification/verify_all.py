#!/usr/bin/env python3
"""Self-contained numerical & structural verification suite for the upgraded
`deeplearning/` tutorial.

Verifies every mathematical claim, numerical example, code assertion, and
counterexample across:
  - src/lectures/lec01/sec15.md (Example 1.5.1, NumPy vs PyTorch autograd + gradcheck)
  - src/lectures/lec01/sec12.md & theme/js/math-labs.js (ReLU piecewise-linear sin(x))
  - src/foundations/mle-unified.md (Example F1.1, Theorems F1.2 & F1.3)
  - src/foundations/classical-ml-bridge.md (PCA reconstruction MSE == discarded eigenvalues, Ridge PD for N < d)
  - src/foundations/control-embodied-bridge.md (Theorems F3.1 & F3.2, 5x5 GridWorld Bellman contraction)
  - src/labs/research-labs.md (RLab 1 EGRP counterexample, RLab 2 attention attribution counterexample)
  - knowledge/concepts.json & tools/check_knowledge_graph.py (JSON schema, DAG, section links)

Run directly:
    python3 deeplearning/verification/verify_all.py
"""

from __future__ import annotations

import importlib.util
import io
import json
import math
import unittest
from contextlib import redirect_stdout
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
CONCEPTS_PATH = ROOT / "knowledge" / "concepts.json"
KG_VALIDATOR_PATH = ROOT / "tools" / "check_knowledge_graph.py"


def _np_forward_backward(X, y, W1, b1, W2, b2):
    """Exact two-layer ReLU MLP forward + backward from sec15.md section 1.5.5."""
    N = len(y)
    z1 = X @ W1 + b1                            # (N, H)
    a1 = np.maximum(0.0, z1)                    # ReLU
    z2 = a1 @ W2 + b2                           # (N, C)
    z2s = z2 - z2.max(axis=1, keepdims=True)    # numerical stability
    p = np.exp(z2s)
    p /= p.sum(axis=1, keepdims=True)
    L = -np.log(p[np.arange(N), y]).mean()      # batch-mean cross entropy
    d2 = p.copy()
    d2[np.arange(N), y] -= 1.0
    d2 /= N
    gW2, gb2 = a1.T @ d2, d2.sum(axis=0)
    dz1 = (d2 @ W2.T) * (z1 > 0)
    gW1, gb1 = X.T @ dz1, dz1.sum(axis=0)
    return L, p, gW1, gb1, gW2, gb2


class DeepLearningTutorialVerification(unittest.TestCase):
    """End-to-end verification of tutorial math, code, and counterexamples."""

    def test_sec15_example_1_5_1(self) -> None:
        """Verify Example 1.5.1 in sec15.md (forward, backward, central & forward diff)."""
        x = np.array([[1.0, 2.0]], dtype=np.float64)
        y = np.array([[1.0]], dtype=np.float64)
        W1 = np.array([[0.5, -0.5], [1.0, 0.5]], dtype=np.float64)
        b1 = np.zeros((1, 2), dtype=np.float64)
        W2 = np.array([[1.0], [-1.0]], dtype=np.float64)
        b2 = np.array([[0.5]], dtype=np.float64)

        def forward_loss(w1, b_1, w2, b_2):
            z1 = x @ w1 + b_1
            a1 = np.tanh(z1)
            yhat = a1 @ w2 + b_2
            loss = 0.5 * float(((yhat - y) ** 2).item())
            return z1, a1, yhat, loss

        z1, a1, yhat, L0 = forward_loss(W1, b1, W2, b2)

        # Forward checks against Example 1.5.1
        np.testing.assert_allclose(z1, [[2.5, 0.5]], atol=1e-14)
        self.assertAlmostEqual(float(yhat.item()), 1.0244974600001815, places=6)
        self.assertAlmostEqual(L0, 3.00055e-4, delta=1e-9)

        # Analytical backward (Theorem 1.5.3)
        delta2 = yhat - y                                    # (1, 1)
        gW2 = a1.T @ delta2                                  # (2, 1)
        da1 = delta2 @ W2.T                                  # (1, 2)
        delta1 = da1 * (1.0 - a1 ** 2)                       # (1, 2)
        gW1 = x.T @ delta1                                   # (2, 2)

        # Confirm BOTH entries of gW2 are positive and match exact values
        self.assertGreater(gW2[0, 0], 0.0)
        self.assertGreater(gW2[1, 0], 0.0)
        np.testing.assert_allclose(
            gW2.ravel(),
            np.array([0.02416923, 0.01132055], dtype=np.float64),
            atol=1e-8,
        )
        np.testing.assert_allclose(
            gW1,
            np.array([[6.5138e-4, -1.9266e-2], [1.3028e-3, -3.8532e-2]]),
            rtol=1e-3,
        )

        # Cross-check with PyTorch autograd
        W1_t = torch.tensor(W1, dtype=torch.float64, requires_grad=True)
        W2_t = torch.tensor(W2, dtype=torch.float64, requires_grad=True)
        x_t = torch.tensor(x, dtype=torch.float64)
        y_t = torch.tensor(y, dtype=torch.float64)
        loss_t = 0.5 * ((torch.tanh(x_t @ W1_t) @ W2_t + 0.5) - y_t).pow(2).sum()
        loss_t.backward()
        np.testing.assert_allclose(gW2, W2_t.grad.numpy(), atol=1e-15)
        np.testing.assert_allclose(gW1, W1_t.grad.numpy(), atol=1e-15)

        # Central difference (h = 1e-5) on W2[0, 0]
        h_central = 1e-5
        W2_plus = W2.copy(); W2_plus[0, 0] += h_central
        W2_minus = W2.copy(); W2_minus[0, 0] -= h_central
        L_plus = forward_loss(W1, b1, W2_plus, b2)[3]
        L_minus = forward_loss(W1, b1, W2_minus, b2)[3]
        central_diff = (L_plus - L_minus) / (2.0 * h_central)
        self.assertLess(abs(central_diff - gW2[0, 0]), 1e-9)

        # Forward difference (h = 1e-3) on W2[0, 0] matches ~0.024656
        h_fwd = 1e-3
        W2_fwd = W2.copy(); W2_fwd[0, 0] += h_fwd
        L_fwd = forward_loss(W1, b1, W2_fwd, b2)[3]
        forward_diff = (L_fwd - L0) / h_fwd
        self.assertAlmostEqual(forward_diff, 0.024656, delta=1e-6)

        print(
            f"[test_sec15_example_1_5_1] yhat={yhat.item():.6f}, L0={L0:.8e}, "
            f"gW2={gW2.ravel().tolist()}, central_err={abs(central_diff - gW2[0, 0]):.2e}, "
            f"fwd_diff(1e-3)={forward_diff:.6f}"
        )

    def test_sec15_numpy_vs_pytorch_grad_assertions(self) -> None:
        """Verify sec15.md section 1.5.5: 2001 steps NumPy MLP, PyTorch diff < 1e-12, gradcheck."""
        rng = np.random.default_rng(0)
        N, D, H, C = 64, 2, 32, 2
        X = rng.normal(0.0, 1.0, (N, D))
        y = (X[:, 0] * X[:, 1] > 0).astype(int)
        W1 = rng.normal(0.0, np.sqrt(2.0 / D), (D, H))
        b1 = np.zeros(H, dtype=np.float64)
        W2 = rng.normal(0.0, np.sqrt(2.0 / H), (H, C))
        b2 = np.zeros(C, dtype=np.float64)
        eta = 0.5

        checkpoints = {}
        for step in range(2001):
            L, p, gW1, gb1, gW2, gb2 = _np_forward_backward(X, y, W1, b1, W2, b2)
            if step in (0, 500, 2000):
                checkpoints[step] = (float(L), float((p.argmax(1) == y).mean()))
            W1 -= eta * gW1
            b1 -= eta * gb1
            W2 -= eta * gW2
            b2 -= eta * gb2

        # Verify training converged cleanly (matches sec15.md method-1.5.2)
        self.assertLess(checkpoints[2000][0], 0.02)
        self.assertEqual(checkpoints[2000][1], 1.0)

        # Evaluate NumPy and PyTorch at the EXACT SAME weights
        L_np, _, gW1_np, gb1_np, gW2_np, gb2_np = _np_forward_backward(
            X, y, W1, b1, W2, b2
        )

        net = torch.nn.Sequential(
            torch.nn.Linear(D, H),
            torch.nn.ReLU(),
            torch.nn.Linear(H, C),
        ).double()
        with torch.no_grad():
            net[0].weight.copy_(torch.tensor(W1.T, dtype=torch.float64))
            net[0].bias.copy_(torch.tensor(b1, dtype=torch.float64))
            net[2].weight.copy_(torch.tensor(W2.T, dtype=torch.float64))
            net[2].bias.copy_(torch.tensor(b2, dtype=torch.float64))

        Xt = torch.tensor(X, dtype=torch.float64)
        yt = torch.tensor(y, dtype=torch.long)
        loss = torch.nn.functional.cross_entropy(net(Xt), yt)
        net.zero_grad()
        loss.backward()

        diffs = {
            "loss": abs(float(L_np) - loss.item()),
            "gW1": float(np.max(np.abs(gW1_np.T - net[0].weight.grad.numpy()))),
            "gb1": float(np.max(np.abs(gb1_np - net[0].bias.grad.numpy()))),
            "gW2": float(np.max(np.abs(gW2_np.T - net[2].weight.grad.numpy()))),
            "gb2": float(np.max(np.abs(gb2_np - net[2].bias.grad.numpy()))),
        }
        for name, err in diffs.items():
            self.assertLess(err, 1e-12, f"{name} mismatch: {err}")

        # Verify torch.autograd.gradcheck
        gc_ok = torch.autograd.gradcheck(
            lambda w1, b_1, w2, b_2: torch.nn.functional.cross_entropy(
                torch.nn.functional.relu(Xt @ w1.T + b_1) @ w2.T + b_2, yt
            ),
            (net[0].weight, net[0].bias, net[2].weight, net[2].bias),
            eps=1e-6,
            atol=1e-8,
        )
        self.assertTrue(gc_ok)

        print(
            f"[test_sec15_numpy_vs_pytorch] checkpoints={checkpoints}, "
            + "max_abs_errs: "
            + ", ".join(f"{k}={v:.2e}" for k, v in diffs.items())
            + f", gradcheck={gc_ok}"
        )

    def test_sec12_relu_piecewise_linear_sin(self) -> None:
        """Verify ReLU piecewise-linear interpolation of sin(x) on [0, 2*pi] for m=2,4,12,24."""
        lo, hi = 0.0, 2.0 * np.pi
        grid_x = np.linspace(lo, hi, 4097)
        target_y = np.sin(grid_x)

        ms = [2, 4, 12, 24]
        mses: dict[int, float] = {}

        for m in ms:
            knots_x = np.linspace(lo, hi, m + 1)
            knots_y = np.sin(knots_x)
            slopes = np.diff(knots_y) / np.diff(knots_x)
            c = np.diff(slopes)           # length m - 1, at interior knots knots_x[1:-1]
            a = slopes[0]
            b = knots_y[0] - a * lo

            def relu_pwl(x_arr: np.ndarray) -> np.ndarray:
                x_arr = np.asarray(x_arr, dtype=np.float64)
                out = b + a * x_arr
                for ci, ti in zip(c, knots_x[1:-1]):
                    out = out + ci * np.maximum(0.0, x_arr - ti)
                return out

            # 1) Exact interpolation at all knots
            knot_preds = relu_pwl(knots_x)
            np.testing.assert_allclose(knot_preds, knots_y, atol=1e-12)

            # 2) Exact equivalence to piecewise linear segments (np.interp)
            grid_preds = relu_pwl(grid_x)
            seg_preds = np.interp(grid_x, knots_x, knots_y)
            np.testing.assert_allclose(grid_preds, seg_preds, atol=1e-12)

            mse = float(np.mean((target_y - grid_preds) ** 2))
            mses[m] = mse

        # 3) Monotonically decreasing MSE as m grows
        for m_prev, m_next in zip(ms[:-1], ms[1:]):
            self.assertGreater(mses[m_prev], mses[m_next])

        # 4) Check m=4 MSE against exact analytical integral 5/6 - 8/pi^2 (~0.022764)
        #    (4097-point uniform grid including endpoints gives 0.02275831)
        exact_integral_m4 = 5.0 / 6.0 - 8.0 / (np.pi ** 2)
        self.assertAlmostEqual(mses[4], exact_integral_m4, delta=1e-5)
        self.assertAlmostEqual(mses[4], 0.02275831, delta=1e-7)

        print(
            "[test_sec12_relu_piecewise_linear_sin] MSEs: "
            + ", ".join(f"m={m}: {mses[m]:.6f}" for m in ms)
        )

    def test_foundations_mle_and_map(self) -> None:
        """Verify mle-unified.md Example F1.1, Theorem F1.2 (MAP==Ridge), Theorem F1.3 (ELBO+KL)."""
        # Example F1.1: Gaussian MLE = mean (4.8) vs Laplace MLE = median (1.0)
        y = np.array([1.0, 1.1, 0.9, 1.0, 20.0], dtype=np.float64)
        mu_gauss = float(np.mean(y))
        mu_laplace = float(np.median(y))
        self.assertAlmostEqual(mu_gauss, 4.8, places=12)
        self.assertAlmostEqual(mu_laplace, 1.0, places=12)

        # Verify optimality numerically against nearby candidates
        grid = np.linspace(0.0, 20.0, 4001)
        sse = np.sum((grid[:, None] - y[None, :]) ** 2, axis=1)
        sae = np.sum(np.abs(grid[:, None] - y[None, :]), axis=1)
        self.assertLessEqual(float(np.sum((mu_gauss - y) ** 2)), float(sse.min()) + 1e-12)
        self.assertLessEqual(float(np.sum(np.abs(mu_laplace - y))), float(sae.min()) + 1e-12)

        # Theorem F1.2: MAP Gaussian prior == Ridge regression first-order optimality < 1e-12
        rng = np.random.default_rng(7)
        X = rng.normal(size=(30, 5))
        w_true = np.array([1.5, -2.0, 0.5, 0.0, 0.8], dtype=np.float64)
        t = X @ w_true + rng.normal(scale=0.5, size=30)
        sigma2, tau2 = 0.25, 1.0
        lam = sigma2 / tau2
        w_map = np.linalg.solve(X.T @ X + lam * np.eye(5), X.T @ t)
        grad_map = (X.T @ (X @ w_map - t)) / sigma2 + w_map / tau2
        grad_norm = float(np.max(np.abs(grad_map)))
        self.assertLess(grad_norm, 1e-12)

        # Theorem F1.3: ELBO + KL == exact log marginal likelihood on discrete 2-state latent model
        # Joint p(x, z) for fixed observed x and latent z in {0, 1}
        p_z = np.array([0.35, 0.65], dtype=np.float64)
        p_x_given_z = np.array([0.80, 0.25], dtype=np.float64)
        p_xz = p_z * p_x_given_z
        p_x = float(np.sum(p_xz))
        log_p_x = math.log(p_x)
        p_z_given_x = p_xz / p_x

        max_elbo_kl_err = 0.0
        for q0 in [0.1, 0.3, 0.5, float(p_z_given_x[0]), 0.9]:
            q = np.array([q0, 1.0 - q0], dtype=np.float64)
            elbo = float(np.sum(q * np.log(p_xz / q)))
            kl = float(np.sum(q * np.log(q / p_z_given_x)))
            self.assertGreaterEqual(kl, -1e-15)
            self.assertLessEqual(elbo, log_p_x + 1e-15)
            max_elbo_kl_err = max(max_elbo_kl_err, abs((elbo + kl) - log_p_x))

        self.assertLess(max_elbo_kl_err, 1e-14)
        # Tightness at true posterior q == p(z|x)
        elbo_tight = float(np.sum(p_z_given_x * np.log(p_xz / p_z_given_x)))
        self.assertAlmostEqual(elbo_tight, log_p_x, delta=1e-14)

        print(
            f"[test_foundations_mle_and_map] mu_gauss={mu_gauss:.2f}, mu_laplace={mu_laplace:.2f}, "
            f"map_grad_max={grad_norm:.2e}, max_|ELBO+KL-logp|={max_elbo_kl_err:.2e}"
        )

    def test_foundations_classical_ml_pca_ridge(self) -> None:
        """Verify classical-ml-bridge.md PCA reconstruction MSE & Ridge PD when N < d."""
        rng = np.random.default_rng(42)

        # 1) 2D example from classical-ml-bridge.md
        raw = rng.normal(size=(200, 2)) @ np.array([[2.0, 1.8], [0.0, 0.3]])
        X = raw - raw.mean(axis=0, keepdims=True)
        Sigma = (X.T @ X) / len(X)
        eigvals, eigvecs = np.linalg.eigh(Sigma)
        idx = np.argsort(eigvals)[::-1]
        eigvals, eigvecs = eigvals[idx], eigvecs[:, idx]
        u1 = eigvecs[:, :1]
        X_hat = (X @ u1) @ u1.T
        recon_mse_2d = float(np.mean(np.sum((X - X_hat) ** 2, axis=1)))
        self.assertAlmostEqual(recon_mse_2d, float(eigvals[1]), delta=1e-12)

        # 2) General multi-dimensional case: d=6, k=2
        X6 = rng.normal(size=(150, 6)) @ rng.normal(size=(6, 6))
        X6 -= X6.mean(axis=0, keepdims=True)
        Sigma6 = (X6.T @ X6) / len(X6)
        ev6, evec6 = np.linalg.eigh(Sigma6)
        idx6 = np.argsort(ev6)[::-1]
        ev6, evec6 = ev6[idx6], evec6[:, idx6]
        k = 2
        Uk = evec6[:, :k]
        X6_hat = (X6 @ Uk) @ Uk.T
        recon_mse_6d = float(np.mean(np.sum((X6 - X6_hat) ** 2, axis=1)))
        discarded_sum = float(np.sum(ev6[k:]))
        proj_var = float(np.trace(Uk.T @ Sigma6 @ Uk))
        self.assertLess(abs(recon_mse_6d - discarded_sum), 1e-12)
        self.assertLess(abs(proj_var - float(np.sum(ev6[:k]))), 1e-12)

        # 3) Ridge strict positive definiteness when N < d (singular X^T X)
        N_small, d_large = 10, 25
        X_under = rng.normal(size=(N_small, d_large))
        gram = X_under.T @ X_under
        gram_eigs = np.linalg.eigvalsh(gram)
        # Rank <= N_small < d_large -> at least d_large - N_small zero eigenvalues
        self.assertLess(float(gram_eigs[0]), 1e-12)
        self.assertEqual(np.linalg.matrix_rank(gram), N_small)

        lam = 0.25
        ridge_mat = gram + lam * np.eye(d_large)
        ridge_eigs = np.linalg.eigvalsh(ridge_mat)
        self.assertGreaterEqual(float(ridge_eigs[0]), lam - 1e-12)
        # Cholesky succeeds iff strictly positive definite
        L_chol = np.linalg.cholesky(ridge_mat)
        self.assertEqual(L_chol.shape, (d_large, d_large))

        print(
            f"[test_foundations_classical_ml_pca_ridge] 2D_pca_err={abs(recon_mse_2d - eigvals[1]):.2e}, "
            f"6D_pca_err={abs(recon_mse_6d - discarded_sum):.2e}, "
            f"min_eig(X^TX)={gram_eigs[0]:.2e}, min_eig(X^TX+lam*I)={ridge_eigs[0]:.4f}"
        )

    def test_foundations_control_maxent_and_compounding(self) -> None:
        """Verify control-embodied-bridge.md Theorems F3.1, F3.2 & 5x5 GridWorld Bellman contraction."""
        # 1) Theorem F3.1: V_soft(pi*) == alpha * logsumexp(Q / alpha), and -> max(Q) as alpha -> 1e-4
        Q = np.array([1.2, 2.5, 0.4, 2.1], dtype=np.float64)
        alpha = 0.5
        logits = Q / alpha
        m = logits.max()
        v_lse = float(alpha * (m + np.log(np.sum(np.exp(logits - m)))))
        pi_star = np.exp(logits - m)
        pi_star /= pi_star.sum()
        v_pi = float(np.sum(pi_star * (Q - alpha * np.log(pi_star))))
        self.assertLess(abs(v_lse - v_pi), 1e-12)

        # Verify pi_star strictly beats a non-optimal uniform policy
        pi_unif = np.full_like(Q, 1.0 / len(Q))
        v_unif = float(np.sum(pi_unif * (Q - alpha * np.log(pi_unif))))
        self.assertGreater(v_lse, v_unif)

        # Limit alpha -> 1e-4 approaches max(Q)
        alpha_small = 1e-4
        logits_s = Q / alpha_small
        ms = logits_s.max()
        v_lse_small = float(alpha_small * (ms + np.log(np.sum(np.exp(logits_s - ms)))))
        self.assertLess(abs(v_lse_small - float(Q.max())), 1e-4)

        # 2) Theorem F3.2: World-model compounding error bound (L_f=1.25, eps=0.02, H=20)
        L_f, eps_m, H = 1.25, 0.02, 20
        err = 0.0
        for _ in range(H):
            err = L_f * err + eps_m
        closed = eps_m * (L_f ** H - 1.0) / (L_f - 1.0)
        self.assertLess(abs(err - closed), 1e-12)
        self.assertAlmostEqual(closed, 6.858893903907228, places=12)
        self.assertAlmostEqual(closed, 6.86, delta=0.005)

        # 3) Bellman contraction on the 5x5 GridWorld (exact setup from theme/js/math-labs.js)
        walls = {6, 11, 18}
        goal, hazard = 4, 8
        active = [i for i in range(25) if i not in walls and i not in (goal, hazard)]
        moves = [(-1, 0), (0, 1), (1, 0), (0, -1)]
        gamma = 0.9

        def transition(i: int, dr: int, dc: int) -> int:
            r, c = divmod(i, 5)
            nr, nc = r + dr, c + dc
            j = 5 * nr + nc
            return j if (0 <= nr < 5 and 0 <= nc < 5 and j not in walls) else i

        def bellman_operator(V: np.ndarray, mode: str, temp: float = 0.8) -> np.ndarray:
            V_next = np.zeros(25, dtype=np.float64)
            for i in active:
                qs = []
                for dr, dc in moves:
                    j = transition(i, dr, dc)
                    if j == goal:
                        qs.append(10.0)
                    elif j == hazard:
                        qs.append(-10.0)
                    else:
                        qs.append(-0.2 + gamma * V[j])
                q_arr = np.array(qs, dtype=np.float64)
                if mode == "hard":
                    V_next[i] = float(np.max(q_arr))
                else:
                    q_max = float(np.max(q_arr))
                    V_next[i] = q_max + temp * math.log(
                        float(np.sum(np.exp((q_arr - q_max) / temp)))
                    )
            return V_next

        rng = np.random.default_rng(123)
        for mode in ("hard", "soft"):
            # Verify gamma-contraction on random pairs of value functions
            for _ in range(10):
                V1 = rng.uniform(-10.0, 10.0, size=25)
                V2 = rng.uniform(-10.0, 10.0, size=25)
                for s in walls | {goal, hazard}:
                    V1[s] = V2[s] = 0.0
                lhs = float(np.max(np.abs(bellman_operator(V1, mode) - bellman_operator(V2, mode))))
                rhs = gamma * float(np.max(np.abs(V1 - V2)))
                self.assertLessEqual(lhs, rhs + 1e-12)

            # Verify fixed-point convergence from two different initializations
            Va = np.zeros(25, dtype=np.float64)
            Vb = rng.uniform(-5.0, 5.0, size=25)
            for s in walls | {goal, hazard}:
                Vb[s] = 0.0
            for _ in range(250):
                Va = bellman_operator(Va, mode)
                Vb = bellman_operator(Vb, mode)
            residual = float(np.max(np.abs(bellman_operator(Va, mode) - Va)))
            self.assertLess(residual, 1e-10)
            self.assertLess(float(np.max(np.abs(Va - Vb))), 1e-9)

        print(
            f"[test_foundations_control_maxent_and_compounding] V_soft*={v_lse:.6f}, "
            f"V_soft(1e-4)={v_lse_small:.6f}, compounding_H20={closed:.4f}, "
            f"5x5 GridWorld hard & soft Bellman contraction verified"
        )

    def test_research_lab_1_egrp_counterexample(self) -> None:
        """Verify labs/research-labs.md RLab 1 EGRP divergence counterexample on 1D quadratic."""
        L = 1.0
        eta = 1.8
        theta0 = 1.0
        steps = 20

        # 1) Vanilla SGD converges geometrically: theta_{t+1} = (1 - eta * L) * theta_t
        theta_sgd = theta0
        for _ in range(steps):
            g = L * theta_sgd
            theta_sgd = theta_sgd - eta * g
        self.assertAlmostEqual(abs(theta_sgd), (0.8 ** steps) * abs(theta0), places=12)
        self.assertLess(abs(theta_sgd), 0.02)

        # 2) EGRP (alpha=0.5, tau=0.5) pushes effective step size > 2/L and diverges
        alpha, tau, beta, eps = 0.5, 0.5, 0.9, 1e-12
        theta_egrp = theta0
        s = 0.0
        first_eta_eff = None
        for t in range(1, steps + 1):
            g = L * theta_egrp
            s = beta * s + (1.0 - beta) * (g ** 2)
            # Bias-corrected EMA so step 1 has sqrt(s_hat_1) == |g_1| => gamma_1 == exp(-tau)
            s_hat = s / (1.0 - beta ** t)
            gamma_t = math.exp(-tau * abs(g) / math.sqrt(s_hat + eps))
            eta_eff = eta * (1.0 + alpha * gamma_t)
            if t == 1:
                first_eta_eff = eta_eff
            theta_egrp = theta_egrp - eta_eff * g

        self.assertIsNotNone(first_eta_eff)
        self.assertGreater(first_eta_eff, 2.0 / L)
        self.assertAlmostEqual(first_eta_eff, 1.8 * (1.0 + 0.5 * math.exp(-0.5)), places=6)
        self.assertGreater(abs(theta_egrp), abs(theta0))

        print(
            f"[test_research_lab_1_egrp_counterexample] |theta_20|(SGD)={abs(theta_sgd):.6f}, "
            f"eta_eff_1(EGRP)={first_eta_eff:.4f} > 2/L, |theta_20|(EGRP)={abs(theta_egrp):.4f} > |theta_0|"
        )

    def test_research_lab_2_attention_attribution_counterexample(self) -> None:
        """Verify labs/research-labs.md RLab 2 attention weight vs causal contribution counterexample."""
        alpha = np.array([0.82, 0.08, 0.10], dtype=np.float64)
        self.assertAlmostEqual(float(alpha.sum()), 1.0, places=12)

        V = np.array(
            [
                [0.01, 0.0],   # token 1: highest attention weight 0.82, tiny value norm
                [10.0, 0.0],   # token 2: small attention weight 0.08, large value norm
                [0.0, 0.0],    # token 3
            ],
            dtype=np.float64,
        )
        o_full = alpha @ V
        full_norm = float(np.linalg.norm(o_full))

        # Remove token 1 (erase its value contribution alpha[0] * V[0])
        o_no_1 = o_full - alpha[0] * V[0]
        change_no_1 = abs(full_norm - float(np.linalg.norm(o_no_1))) / full_norm
        rel_diff_no_1 = float(np.linalg.norm(o_full - o_no_1)) / full_norm

        # Remove token 2 (erase its value contribution alpha[1] * V[1])
        o_no_2 = o_full - alpha[1] * V[1]
        change_no_2 = abs(full_norm - float(np.linalg.norm(o_no_2))) / full_norm
        rel_diff_no_2 = float(np.linalg.norm(o_full - o_no_2)) / full_norm

        self.assertGreater(change_no_2, 0.98)
        self.assertGreater(rel_diff_no_2, 0.98)
        self.assertLess(change_no_1, 0.02)
        self.assertLess(rel_diff_no_1, 0.02)

        print(
            f"[test_research_lab_2_attention] ||o||={full_norm:.4f}, "
            f"remove_tok1(alpha=0.82)={change_no_1:.2%}, "
            f"remove_tok2(alpha=0.08)={change_no_2:.2%}"
        )

    def test_knowledge_graph_validator(self) -> None:
        """Verify knowledge/concepts.json validity, strict DAG, and check_knowledge_graph.py."""
        self.assertTrue(CONCEPTS_PATH.exists(), f"Missing {CONCEPTS_PATH}")
        data = json.loads(CONCEPTS_PATH.read_text(encoding="utf-8"))
        self.assertIn("modules", data)
        self.assertIn("concepts", data)
        self.assertGreater(len(data["modules"]), 0)
        self.assertGreater(len(data["concepts"]), 0)

        # Independent Kahn topological sort check for strict DAG
        by_id = {c["id"]: c for c in data["concepts"]}
        self.assertEqual(len(by_id), len(data["concepts"]), "Duplicate concept IDs found")
        in_deg = {cid: 0 for cid in by_id}
        adj: dict[str, list[str]] = {cid: [] for cid in by_id}
        for cid, c in by_id.items():
            for pre in c.get("prerequisites", []):
                self.assertIn(pre, by_id, f"{cid}: unknown prerequisite {pre}")
                adj[pre].append(cid)
                in_deg[cid] += 1
        queue = [cid for cid, d in in_deg.items() if d == 0]
        visited = 0
        while queue:
            cur = queue.pop()
            visited += 1
            for nxt in adj[cur]:
                in_deg[nxt] -= 1
                if in_deg[nxt] == 0:
                    queue.append(nxt)
        self.assertEqual(visited, len(by_id), "Prerequisite graph contains a cycle")

        # Run deeplearning/tools/check_knowledge_graph.py
        self.assertTrue(KG_VALIDATOR_PATH.exists(), f"Missing {KG_VALIDATOR_PATH}")
        spec = importlib.util.spec_from_file_location("check_knowledge_graph", KG_VALIDATOR_PATH)
        self.assertIsNotNone(spec)
        module = importlib.util.module_from_spec(spec)
        assert spec.loader is not None
        spec.loader.exec_module(module)
        buf = io.StringIO()
        with redirect_stdout(buf):
            rc = module.main()
        self.assertEqual(rc, 0, f"check_knowledge_graph failed: {buf.getvalue()}")

        print(f"[test_knowledge_graph_validator] {buf.getvalue().strip()}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
