/* Offline mathematical experiments for the deep learning mdBook. */
(function () {
  'use strict';

  const TAU = 2 * Math.PI;
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const mean = (xs) => sum(xs) / xs.length;
  const sq = (x) => x * x;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const grid = (lo, hi, n) => seq(n, i => lo + (hi - lo) * i / (n - 1));
  const curve = (lo, hi, n, f) => grid(lo, hi, n).map(x => [x, f(x)]);
  function fmt(x, digits = 3) {
    if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : 'NaN';
    if (x === 0) return '0';
    if (Math.abs(x) < 10 ** -digits || Math.abs(x) >= 1e5) return x.toExponential(2);
    return String(Number(x.toFixed(digits)));
  }

  // Each experiment owns its seed. Changing a control reuses the same random draws.
  function random(seed) {
    let state = seed >>> 0;
    let spare;
    function uniform() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return (state + 0.5) / 4294967296;
    }
    function normal() {
      if (spare !== undefined) {
        const result = spare;
        spare = undefined;
        return result;
      }
      const radius = Math.sqrt(-2 * Math.log(uniform()));
      const theta = TAU * uniform();
      spare = radius * Math.sin(theta);
      return radius * Math.cos(theta);
    }
    return { uniform, normal };
  }

  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  }
  let serial = 0;
  const uid = () => 'math-labs-' + (++serial);
  function button(label, run, cls) {
    const b = el('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  }

  function mountLayers(hosts) {
    const choices = [
      ['全部五层', []], ['主干速通（01 直觉 + 02 数学）', [1, 2]],
      ['动手验证（03 实验 + 04 实现）', [3, 4]], ['科研深挖（05 科研拓展）', [5]]
    ];
    for (const badge of document.querySelectorAll('main .layer-badge[data-layer]')) {
      const layer = badge.dataset.layer;
      let sib = badge.nextElementSibling;
      while (sib && !sib.matches('.layer-badge[data-layer]')) {
        const skip = sib.matches('[data-layer-switcher], nav, footer, .nav-wrapper, .page-extras, .page-toc') ||
          sib.querySelector('[data-layer-switcher]');
        if (!skip && !sib.hasAttribute('data-layer')) sib.dataset.layer = layer;
        sib = sib.nextElementSibling;
      }
    }
    const bars = [];
    function apply(index) {
      const layers = choices[index][1];
      for (const node of document.querySelectorAll('main [data-layer]')) {
        const protectsBar = node.closest('[data-layer-switcher]') || node.querySelector('[data-layer-switcher]');
        node.classList.toggle('layer-collapsed', !!layers.length && !protectsBar && !layers.includes(Number(node.dataset.layer)));
      }
      for (const buttons of bars) buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      if (repaints.size) {
        const flush = () => repaints.forEach(fn => fn());
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flush);
        else flush();
      }
    }
    for (const host of hosts) {
      host.classList.add('layer-filter-bar');
      const buttons = choices.map(([name], i) => button(name, () => apply(i)));
      bars.push(buttons);
      host.replaceChildren(el('span', 'lf-label', '阅读层次'), ...buttons);
    }
    if (bars.length) apply(0);
  }

  const modules = [
    ['I', '学习的数学基础', [['最大似然', 'foundations/mle-unified'], ['损失函数', 'lectures/lec01/sec14'], ['反向传播', 'lectures/lec01/sec15']]],
    ['II', '神经网络与表征学习', [['经典统计学习', 'foundations/classical-ml-bridge'], ['多层感知机', 'lectures/lec01/sec12'], ['泛化与正则化', 'lectures/lec01/sec17']]],
    ['III', '现代神经网络架构', [['序列建模', 'lectures/lec02/overview'], ['计算机视觉', 'lectures/lec03/overview']]],
    ['IV', '概率建模与生成智能', [['生成建模', 'lectures/lec04/overview'], ['扩散模型', 'lectures/lec04/sec45'], ['潜空间与整流流', 'lectures/lec04/sec46']]],
    ['V', '决策、强化学习与控制', [['强化学习', 'lectures/lec05/overview'], ['最优控制', 'foundations/control-embodied-bridge']]],
    ['VI', '具身智能与世界模型', [['控制与具身智能', 'foundations/control-embodied-bridge'], ['视觉—语言—动作', 'lectures/lec06/sec65'], ['世界模型', 'lectures/lec06/sec66']]],
    ['VII', '智能计算系统', [['并行训练', 'lectures/lec09/overview'], ['显存计算器', 'appendix/calculators']]],
    ['VIII', '智能研究方法论', [['科研实验', 'labs/research-labs'], ['评估与不确定性', 'lectures/lec06/sec67'], ['AI 的三条法则', 'lectures/lec07/overview'], ['科学发现', 'lectures/lec08/sec86']]]
  ];
  const tracks = [
    ['机器人与具身智能（推荐科研线）', [1, 2, 4, 5, 6, 8]],
    ['快速建立深度学习认知', [1, 2, 3, 4]],
    ['数学与算法研究', [1, 2, 3, 4, 5, 8]],
    ['AI 系统与底层计算', [1, 2, 3, 7, 8]]
  ];
  function mountRoutes(host) {
    host.classList.add('route-switcher');
    const tabs = el('div', 'route-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', '学习路线');
    const panel = el('div', 'route-grid');
    panel.id = uid();
    panel.setAttribute('role', 'tabpanel');
    const cards = modules.map(([roman, title, sections]) => {
      const card = el('div', 'route-mod');
      const head = el('div', 'rm-head');
      const priority = el('span', 'rm-prio');
      head.append(el('span', 'rm-id', roman), priority);
      const links = el('div', 'rm-links');
      for (const [label, path] of sections) {
        const a = el('a', '', label);
        a.href = (host.dataset.base || '') + path + '.html';
        links.append(a, ' ');
      }
      card.append(head, el('div', 'rm-title', title), links);
      panel.append(card);
      return { card, priority };
    });
    function select(index) {
      buttons.forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === index));
        b.tabIndex = i === index ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', buttons[index].id);
      cards.forEach(({ card, priority }, i) => {
        const core = tracks[index][1].includes(i + 1);
        card.classList.toggle('prio-core', core);
        card.classList.toggle('prio-opt', !core);
        priority.textContent = core ? '重点学习' : '选修 / 按需';
      });
    }
    const buttons = tracks.map(([name], i) => {
      const b = button(name, () => select(i));
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', panel.id);
      b.id = uid();
      b.addEventListener('keydown', event => {
        const dest = { ArrowLeft: (i + 3) % 4, ArrowRight: (i + 1) % 4, Home: 0, End: 3 }[event.key];
        if (dest === undefined) return;
        event.preventDefault();
        select(dest);
        buttons[dest].focus();
      });
      return b;
    });
    tabs.append(...buttons);
    host.replaceChildren(tabs, panel);
    select(0);
  }

  function palette() {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const dark = /\b(coal|navy|ayu|dark)\b/.test(root.className) || style.colorScheme === 'dark';
    const color = (name, light, night) => style.getPropertyValue(name).trim() || (dark ? night : light);
    return {
      ink: color('--ink', '#29251f', '#ebe6dd'), muted: color('--muted', '#635f58', '#bdb8b1'),
      line: color('--line', '#d5cfc6', '#454a55'), paper: color('--page', '#fcfbf8', '#191c22'),
      accent: color('--accent-strong', '#984e30', '#eeb18f'), blue: color('--def-line', '#3e758e', '#82bbd9'),
      green: color('--method-line', '#377a69', '#81c7a6'), red: color('--err-line', '#af563f', '#ed9e82'),
      gold: color('--think-line', '#967338', '#d8ba78')
    };
  }

  const repaints = new Set();
  const canvasResize = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    for (const { target } of entries) canvasPainters.get(target)?.();
  }) : null;
  const canvasPainters = new WeakMap();
  let colors;
  function canvasStage(lab, label, height = 266) {
    const canvas = el('canvas');
    canvas.setAttribute('aria-label', label);
    canvas.setAttribute('role', 'img');
    canvas.textContent = label;
    canvas.style.boxSizing = 'border-box';
    canvas.style.height = height + 'px';
    lab.stage.append(canvas);
    const ctx = canvas.getContext('2d');
    let paint;
    function redraw() {
      if (!paint || !ctx || !canvas.clientWidth) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (pw !== canvas.width || ph !== canvas.height) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.font = '12px system-ui, sans-serif';
      ctx.lineJoin = ctx.lineCap = 'round';
      paint(ctx, w, h, colors);
      ctx.restore();
    }
    canvasPainters.set(canvas, redraw);
    canvasResize?.observe(canvas);
    repaints.add(redraw);
    return { canvas, draw(fn) { paint = fn; redraw(); } };
  }

  function line(ctx, pts, color, width = 2, dash = []) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function label(ctx, x, y, value, color, align = 'left') {
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  // Coordinates and clipping are shared so an unstable iterate may leave the viewport.
  function axes(ctx, w, h, c, xr, yr, xname, yname, box = [43, 20, w - 56, h - 52]) {
    const [left, top, width, height] = box;
    const X = x => left + width * (x - xr[0]) / (xr[1] - xr[0]);
    const Y = y => top + height * (yr[1] - y) / (yr[1] - yr[0]);
    for (let i = 0; i <= 4; i++) {
      const x = left + width * i / 4, y = top + height * i / 4;
      line(ctx, [[x, top], [x, top + height]], c.line, 1);
      line(ctx, [[left, y], [left + width, y]], c.line, 1);
      label(ctx, x, top + height + 15, fmt(xr[0] + (xr[1] - xr[0]) * i / 4, 2), c.muted, 'center');
      label(ctx, left - 4, y + 4, fmt(yr[1] - (yr[1] - yr[0]) * i / 4, 2), c.muted, 'right');
    }
    label(ctx, left, top - 5, yname, c.ink);
    label(ctx, left + width, top + height + 29, xname, c.ink, 'right');
    return {
      X, Y,
      clip(fn) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, top, width, height);
        ctx.clip();
        fn();
        ctx.restore();
      },
      path(points, color, thickness, dash) {
        line(ctx, points.map(([x, y]) => [X(x), Y(y)]), color, thickness, dash);
      },
      point(p, color, r = 3) { dot(ctx, X(p[0]), Y(p[1]), r, color); }
    };
  }

  function makeLab(host, title, desc, note) {
    host.classList.add('math-lab');
    const head = el('div', 'math-lab-head');
    head.append(el('span', 'math-lab-kicker', '交互数学实验'), el('h3', 'math-lab-title', title));
    const controls = el('div', 'math-lab-controls');
    const stage = el('div', 'math-lab-stage');
    const metrics = el('div', 'math-lab-metrics');
    const foot = el('p', 'math-lab-note', note);
    host.replaceChildren(head, el('p', 'math-lab-desc', desc), controls, stage, metrics, foot);
    const state = Object.create(null);
    const fields = new Map();
    let update = () => {};
    let actions;
    function field(key, title, input, value) {
      const wrap = el('div', 'math-lab-control'), top = el('div', 'math-lab-control-top');
      const caption = el('label', '', title), output = el('span', 'math-lab-val');
      input.id = uid();
      caption.htmlFor = input.id;
      top.append(caption, output);
      wrap.append(top, input);
      controls.append(wrap);
      fields.set(key, { input, output, wrap });
      set(key, value);
      input.addEventListener(input.type === 'range' ? 'input' : 'change', () => {
        const v = input.type === 'checkbox' ? input.checked : input.type === 'range' ? input.valueAsNumber : input.value;
        set(key, v);
        update();
      });
      return input;
    }
    function set(key, value) {
      const { input, output } = fields.get(key);
      state[key] = value;
      if (input.type === 'checkbox') input.checked = value;
      else input.value = value;
      if (input.type === 'range') output.textContent = fmt(value, 5);
    }
    return {
      state, stage, foot, set,
      range(key, title, min, max, step, value) {
        const input = el('input');
        Object.assign(input, { type: 'range', min, max, step });
        return field(key, title, input, value);
      },
      select(key, title, options, value) {
        const input = el('select');
        for (const [id, name] of options) input.add(new Option(name, id));
        return field(key, title, input, value ?? options[0][0]);
      },
      check(key, title, value) {
        const input = el('input');
        input.type = 'checkbox';
        return field(key, title, input, value);
      },
      show(key, visible) { fields.get(key).wrap.style.display = visible ? '' : 'none'; },
      action(name, fn, primary = false) {
        if (!actions) {
          actions = el('div', 'math-lab-actions');
          host.insertBefore(actions, stage);
        }
        const b = button(name, () => { fn(); update(); }, primary ? 'primary' : '');
        actions.append(b);
        return b;
      },
      metrics(entries) {
        metrics.replaceChildren(...entries.map(([name, value]) => {
          const item = el('span', 'math-lab-metric');
          item.append(name + ' ', el('strong', '', value));
          return item;
        }));
      },
      watch(fn) { update = fn; update(); }
    };
  }

  function table(caption, headers, rows) {
    const t = el('table', 'math-lab-matrix');
    t.createCaption().textContent = caption;
    const head = t.createTHead().insertRow();
    for (const name of headers) {
      const th = el('th', '', name);
      th.scope = 'col';
      head.append(th);
    }
    const body = t.createTBody();
    rows.forEach(row => {
      const tr = body.insertRow();
      const th = el('th', '', row[0]);
      th.scope = 'row';
      tr.append(th);
      row.slice(1).forEach(value => { tr.insertCell().textContent = value; });
    });
    return t;
  }

  function reluApprox(host) {
    const lab = makeLab(host, 'ReLU 分段线性函数逼近',
      '用 m 条线段连接目标曲线上的等距节点。增加一枚 ReLU，就可以在一个内节点处改变斜率。',
      '虚线为目标，实线为插值，圆点为节点。MSE 与最大绝对误差在含两端的 4097 个等距点上计算。');
    const targets = {
      sin: [0, TAU, Math.sin], square: [-1, 1, sq],
      mixed: [0, TAU, x => Math.cos(2 * x) + 0.5 * Math.sin(x)]
    };
    lab.select('fn', '目标函数', [['sin', 'sin(x)'], ['square', 'x²'], ['mixed', 'cos(2x) + 0.5sin(x)']]);
    lab.range('m', '线段数 m', 2, 24, 1, 4);
    [2, 4, 12, 24].forEach(m => lab.action(String(m), () => lab.set('m', m)));
    const plot = canvasStage(lab, '目标函数与 ReLU 插值');
    lab.watch(() => {
      const { m, fn } = lab.state, [lo, hi, f] = targets[fn];
      const knots = curve(lo, hi, m + 1, f);
      const slopes = knots.slice(1).map(([x, y], i) => (y - knots[i][1]) / (x - knots[i][0]));
      const changes = slopes.slice(1).map((v, i) => v - slopes[i]);
      const a = slopes[0], b = f(lo) - a * lo;
      const predict = x => b + a * x + sum(changes.map((v, i) => v * Math.max(0, x - knots[i + 1][0])));
      const errors = grid(lo, hi, 4097).map(x => Math.abs(f(x) - predict(x)));
      const target = curve(lo, hi, 401, f);
      const ys = target.map(p => p[1]);
      plot.draw((ctx, w, h, c) => {
        const ax = axes(ctx, w, h, c, [lo, hi], [Math.min(...ys) - 0.12, Math.max(...ys) + 0.12], 'x', 'f(x)');
        ax.path(target, c.blue, 2, [6, 4]);
        ax.path(knots, c.accent, 2.6);
        knots.forEach(p => ax.point(p, c.accent));
      });
      lab.metrics([['MSE', fmt(mean(errors.map(sq)), 6)], ['最大绝对误差', fmt(Math.max(...errors), 5)],
        ['b + a·x', fmt(b) + ' + (' + fmt(a) + ')x'],
        ['斜率增量 cᵢ', changes.slice(0, 5).map(v => fmt(Math.abs(v) < 1e-12 ? 0 : v)).join('，') + (m > 6 ? '，…' : '')]]);
    });
  }

  function gradientDescent(host) {
    const lab = makeLab(host, '梯度下降：学习率、条件数与动量轨迹',
      '从 (2.4, 1.4) 沿二次曲面 f = (w₁² + κw₂²)/2 下降。等高线越扁，两个方向能承受的步长差别越大。',
      '动量从零开始。空心等高线对应相等损失，实线每个拐点是一次更新。图窗固定，发散时轨迹可越出图窗。');
    lab.range('k', '条件数 κ', 1, 40, 1, 15);
    lab.range('eta', '学习率 η', 0.01, 0.25, 0.01, 0.11);
    lab.range('beta', '动量 β', 0, 0.95, 0.01, 0);
    lab.range('steps', '更新步数', 5, 60, 1, 25);
    lab.action('一键特征缩放（κ → 1）', () => lab.set('k', 1));
    const plot = canvasStage(lab, '二次函数等高线与梯度下降轨迹');
    lab.watch(() => {
      const { k, eta, beta, steps } = lab.state;
      let x = 2.4, y = 1.4, vx = 0, vy = 0, oscillates = false;
      const points = [[x, y]];
      for (let n = 0; n < steps; n++) {
        vx = beta * vx - eta * x;
        vy = beta * vy - eta * k * y;
        if (x * (x + vx) < 0 || y * (y + vy) < 0) oscillates = true;
        x += vx;
        y += vy;
        points.push([x, y]);
      }
      const limit = 2 * (1 + beta) / k;
      const status = eta > limit + 1e-12 ? '发散' : oscillates || Math.abs(eta - limit) < 1e-12 ? '震荡' : '收敛';
      plot.draw((ctx, w, h, c) => {
        const yMax = 1.8, xMax = Math.max(2.7, yMax * (w - 56) / (h - 52));
        const ax = axes(ctx, w, h, c, [-xMax, xMax], [-yMax, yMax], 'w₁', 'w₂');
        ax.clip(() => {
          for (const level of [0.1, 0.5, 1, 2, 4, 8, 16, 32, 64]) {
            ax.path(grid(0, TAU, 121).map(t => [Math.sqrt(2 * level) * Math.cos(t), Math.sqrt(2 * level / k) * Math.sin(t)]), c.blue, 1);
          }
          // Once the stiff direction escapes, clip each crossing before sending it to Canvas.
          for (let i = 1; i < points.length; i++) {
            const [x0, y0] = points[i - 1], [x1, y1] = points[i];
            const at = yBound => clamp((yBound - y0) / (y1 - y0), 0, 1);
            const ends = y0 === y1 ? [0, 1] : [at(-yMax), at(yMax)].sort((u, v) => u - v);
            if (ends[0] === ends[1]) continue;
            ax.path(ends.map(t => [x0 + (x1 - x0) * t, clamp(y0 + (y1 - y0) * t, -yMax, yMax)]), c.accent);
          }
          points.filter(p => Math.abs(p[1]) <= yMax).forEach(p => ax.point(p, c.accent, 2));
          ax.point(points[0], c.blue, 4);
          if (Math.abs(y) <= yMax) ax.point([x, y], c.red, 4);
        });
      });
      lab.metrics([['最终损失', fmt((x * x + k * y * y) / 2, 5)], ['轨迹', status],
        ['无动量上界 2/κ', fmt(2 / k, 4)], ['当前稳定条件', '0 < η < ' + fmt(limit, 4)]]);
    });
  }

  function computationGraph(host) {
    const lab = makeLab(host, '可展开计算图与反向传播（VJP）',
      '沿 x → z → a → ŷ → L 计算预测与损失，然后从 L 反向乘每个节点的局部导数。点开节点可查看乘法。',
      '在 z = 0 处取 ReLU 的导数为 0。一步更新同时使用旧参数的两项梯度。');
    const defaults = { x: 2, w1: 0.5, w2: 1.5, y: 1, eta: 0.1 };
    lab.range('x', '输入 x', -3, 3, 0.01, defaults.x);
    lab.range('w1', '权重 w₁', -2, 2, 0.01, defaults.w1);
    lab.range('w2', '权重 w₂', -2, 2, 0.01, defaults.w2);
    lab.range('y', '目标 y', -3, 3, 0.01, defaults.y);
    lab.range('eta', '学习率 η', 0.01, 0.5, 0.01, defaults.eta);
    function pass() {
      const { x, w1, w2, y } = lab.state;
      const z = w1 * x, a = Math.max(0, z), pred = w2 * a, residual = pred - y;
      const da = residual * w2, dz = z > 0 ? da : 0;
      return { z, a, pred, residual, loss: sq(residual) / 2, da, dz, dw1: dz * x, dw2: residual * a };
    }
    lab.action('执行一步梯度下降', () => {
      const { dw1, dw2 } = pass(), { w1, w2, eta } = lab.state;
      lab.set('w1', w1 - eta * dw1);
      lab.set('w2', w2 - eta * dw2);
    }, true);
    lab.action('重置默认值', () => Object.entries(defaults).forEach(([k, v]) => lab.set(k, v)));
    const graph = el('div', 'math-lab-graph');
    lab.stage.append(graph);
    const nodes = [
      ['乘法 z = w₁x', '∂L/∂w₁ = (∂L/∂z) · x'],
      ['激活 a = ReLU(z)', '∂L/∂z = (∂L/∂a) · 𝟙[z > 0]'],
      ['预测 ŷ = w₂a', '∂L/∂a = (∂L/∂ŷ) · w₂，∂L/∂w₂ = (∂L/∂ŷ) · a'],
      ['损失 L = (ŷ − y)²/2', '∂L/∂ŷ = ŷ − y']
    ].map(([name, rule]) => {
      const card = el('div', 'math-lab-node'), detail = el('details');
      const forward = el('div', 'mln-fwd'), backward = el('div', 'mln-bwd');
      detail.append(el('summary', '', '展开局部导数'), rule);
      card.append(el('div', 'mln-name', name), forward, backward, detail);
      graph.append(card);
      return { card, forward, backward };
    });
    lab.watch(() => {
      const v = pass(), dead = v.z <= 0;
      const rows = [
        ['z', v.z, '∂L/∂w₁ = ' + fmt(v.dw1)],
        ['a', v.a, '∂L/∂z = ' + fmt(v.dz)],
        ['ŷ', v.pred, '∂L/∂a = ' + fmt(v.da) + '，∂L/∂w₂ = ' + fmt(v.dw2)],
        ['L', v.loss, '∂L/∂ŷ = ' + fmt(v.residual)]
      ];
      nodes.forEach(({ card, forward, backward }, i) => {
        forward.textContent = rows[i][0] + ' = ' + fmt(rows[i][1], 7);
        backward.textContent = rows[i][2];
        card.classList.toggle('dead', dead && i <= 1);
      });
      lab.metrics([['损失 L', fmt(v.loss, 8)], ['ReLU', dead ? 'Dead-ReLU：z ≤ 0，传回 w₁ 的梯度为 0' : '激活，局部导数为 1']]);
    });
  }

  const sigmoid = x => 1 / (1 + Math.exp(-x));
  function activation(name, x) {
    if (name === 'Sigmoid') {
      const a = sigmoid(x);
      return [a, a * (1 - a)];
    }
    if (name === 'Tanh') {
      const a = Math.tanh(x);
      return [a, 1 - a * a];
    }
    if (name === 'ReLU') return [Math.max(0, x), Number(x > 0)];
    if (name === 'SiLU') {
      const s = sigmoid(x);
      return [x * s, s + x * s * (1 - s)];
    }
    // Tanh approximation to GELU, differentiated through the same approximation.
    const k = Math.sqrt(2 / Math.PI), b = 0.044715;
    const t = Math.tanh(k * (x + b * x ** 3));
    return [0.5 * x * (1 + t), 0.5 * (1 + t + x * (1 - t * t) * k * (1 + 3 * b * x * x))];
  }
  function vanishingGradient(host) {
    const width = 24, trials = 32;
    const lab = makeLab(host, '激活函数与深层网络梯度消失/爆炸',
      '给最后一层一个单位梯度，逐层计算 Wᵀ(φ′ ⊙ g)。纵轴每下降 1 格，平均梯度范数就缩小 10 倍。',
      '固定种子，32 个独立随机网络，每层宽 24，无偏置。Sigmoid、Tanh 用 Xavier，其余用 Kaiming；GELU 取 tanh 近似。');
    lab.select('fn', '激活函数', ['Sigmoid', 'Tanh', 'ReLU', 'GELU', 'SiLU'].map(n => [n, n]));
    lab.range('L', '层数 L', 2, 32, 1, 16);
    lab.range('scale', '初始化标准差倍率', 0.5, 2, 0.05, 1);
    const plot = canvasStage(lab, '各层平均梯度范数的常用对数');
    lab.watch(() => {
      const { fn, L, scale } = lab.state;
      const std = scale * Math.sqrt((['Tanh', 'Sigmoid'].includes(fn) ? 1 : 2) / width);
      const norms = new Float64Array(L);
      for (let trial = 0; trial < trials; trial++) {
        const rng = random(6701 + trial);
        let h = seq(width, rng.normal);
        const layers = [];
        for (let l = 1; l < L; l++) {
          const W = Float64Array.from({ length: width * width }, () => rng.normal() * std);
          const deriv = new Float64Array(width);
          h = seq(width, i => {
            let z = 0;
            for (let j = 0; j < width; j++) z += W[i * width + j] * h[j];
            const [a, d] = activation(fn, z);
            deriv[i] = d;
            return a;
          });
          layers.push({ W, deriv });
        }
        let g = seq(width, rng.normal);
        const norm = Math.hypot(...g);
        g = g.map(x => x / norm);
        norms[L - 1] += 1;
        for (let l = L - 2; l >= 0; l--) {
          const { W, deriv } = layers[l], prev = new Float64Array(width);
          for (let i = 0; i < width; i++) {
            const d = g[i] * deriv[i];
            for (let j = 0; j < width; j++) prev[j] += W[i * width + j] * d;
          }
          g = prev;
          norms[l] += Math.hypot(...g);
        }
      }
      const points = Array.from(norms, (v, i) => [i + 1, Math.log10(Math.max(v / trials, 1e-30))]);
      const logs = points.map(p => p[1]), ratio = norms[0] / norms[L - 1];
      plot.draw((ctx, w, h, c) => {
        const ax = axes(ctx, w, h, c, [1, L], [Math.floor(Math.min(...logs)) - 0.2, Math.ceil(Math.max(...logs)) + 0.2], '层号 ℓ（反传 ←）', 'log₁₀ 平均梯度范数');
        ax.path(points, c.accent);
        points.forEach(p => ax.point(p, c.blue, 2.5));
      });
      lab.metrics([['‖g₁‖ / ‖gʟ‖', fmt(ratio, 4)], ['权重标准差', fmt(std)],
        ['数量级诊断', ratio < 0.1 ? '梯度消失（< 0.1）' : ratio > 10 ? '梯度爆炸（> 10）' : '稳定传播（0.1 至 10）']]);
    });
  }

  function likelihood(host) {
    const lab = makeLab(host, '最大似然估计与损失函数统一',
      '让第五个样本远离其余四个，观察似然最优点怎样移动。再切换到二分类，比较两种损失在同一预测概率下传回的梯度。', '');
    lab.select('model', '分布假设', [['normal', '高斯分布 → MSE'], ['laplace', '拉普拉斯分布 → MAE'], ['binary', '伯努利分布 → BCE']]);
    lab.range('outlier', '第五个样本 y₅', 1, 20, 0.1, 20);
    lab.range('r', '真实正例概率 r', 0.1, 0.9, 0.01, 0.8);
    lab.range('p', '预测正例概率 p', 0.001, 0.999, 0.001, 0.01);
    const plot = canvasStage(lab, '分布的损失曲线和最优点');
    lab.watch(() => {
      const { model, outlier, r, p } = lab.state;
      const binary = model === 'binary';
      lab.show('outlier', !binary);
      lab.show('r', binary);
      lab.show('p', binary);
      if (binary) {
        const bce = q => -r * Math.log(q) - (1 - r) * Math.log1p(-q);
        const brier = q => r * sq(1 - q) + (1 - r) * sq(q);
        const points = curve(0.001, 0.999, 601, bce);
        plot.draw((ctx, w, h, c) => {
          const ax = axes(ctx, w, h, c, [0, 1], [0, 1.06 * Math.max(bce(0.001), bce(0.999))], '预测概率 p', '期望损失');
          ax.path(points, c.accent);
          ax.path(curve(0, 1, 101, brier), c.blue, 2, [5, 3]);
          ax.point([p, bce(p)], c.accent, 4);
          ax.point([p, brier(p)], c.blue, 4);
          ax.path([[r, 0], [r, bce(r)]], c.green, 1, [2, 2]);
        });
        lab.metrics([['最优 p* = r', fmt(r)], ['BCE', fmt(bce(p), 4)], ['Brier', fmt(brier(p), 4)],
          ['|∂BCE/∂logit| (p=' + fmt(p, 3) + ')', fmt(Math.abs(p - r), 5)],
          ['|∂Brier/∂logit| (p=' + fmt(p, 3) + ')', fmt(2 * Math.abs(p - r) * p * (1 - p), 5)]]);
        lab.foot.textContent = '实线为 BCE，虚线为 Brier，圆点对应当前预测。将 p 拖到与 r 相反的一端：Brier 的 logit 梯度含 2p(1−p)，错误而饱和的预测仍会得到很小的更新。';
        return;
      }
      const data = [1, 1.1, 0.9, 1, outlier], gaussian = model === 'normal';
      const best = gaussian ? mean(data) : [...data].sort((a, b) => a - b)[2];
      const nll = mu => mean(data.map(y => gaussian ? sq(y - mu) / 2 + Math.log(TAU) / 2 : Math.abs(y - mu) + Math.LN2));
      const hi = Math.max(2, outlier + 0.5);
      const points = curve(0.4, hi, 301, nll);
      plot.draw((ctx, w, h, c) => {
        const ax = axes(ctx, w, h, c, [0.4, hi], [0, 1.1 * Math.max(nll(0.4), nll(hi))], '位置参数 μ', '平均负对数似然');
        ax.path(points, c.blue);
        ax.path([[best, 0], [best, nll(best)]], c.accent, 1.5, [4, 3]);
        ax.point([best, nll(best)], c.accent, 5);
        data.forEach((x, i) => dot(ctx, ax.X(x), ax.Y(0) - 4 - 6 * i, 3, c.green));
      });
      lab.metrics([['五个样本', data.join('，')], [gaussian ? '均值 μ*' : '中位数 μ*', fmt(best)], ['最小平均 NLL', fmt(nll(best), 4)]]);
      lab.foot.textContent = '底部五个点标出样本，纵向错开以便数清重复值。最优点在曲线最低处。高斯标准差和拉普拉斯尺度均固定为 1。';
    });
  }

  // Legendre recurrence on u = 2x - 1, followed by Cholesky on the ridge normal equations.
  function basis(x, d) {
    const u = 2 * x - 1, p = [1, u];
    for (let k = 2; k <= d; k++) p.push(((2 * k - 1) * u * p[k - 1] - (k - 1) * p[k - 2]) / k);
    return p;
  }
  const inner = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  function ridge(data, d, lambda) {
    const n = d + 1, A = seq(n, () => new Float64Array(n)), b = new Float64Array(n);
    for (const [x, y] of data) {
      const phi = basis(x, d);
      for (let i = 0; i < n; i++) {
        b[i] += phi[i] * y;
        for (let j = 0; j <= i; j++) A[i][j] += phi[i] * phi[j];
      }
    }
    for (let i = 0; i < n; i++) {
      A[i][i] += lambda;
      for (let j = 0; j <= i; j++) {
        let v = A[i][j];
        for (let k = 0; k < j; k++) v -= A[i][k] * A[j][k];
        A[i][j] = i === j ? Math.sqrt(Math.max(v, 1e-15)) : v / A[j][j];
      }
      for (let k = 0; k < i; k++) b[i] -= A[i][k] * b[k];
      b[i] /= A[i][i];
    }
    for (let i = n - 1; i >= 0; i--) {
      for (let k = i + 1; k < n; k++) b[i] -= A[k][i] * b[k];
      b[i] /= A[i][i];
    }
    return b;
  }
  function generalization(host) {
    const lab = makeLab(host, '泛化、样本量、噪声与 L2 正则化（偏差—方差）',
      '用多项式拟合 y = sin(1.5πx) + ε。提高次数后，先比较训练误差和验证误差，再增加正则化看看哪一项先下降。',
      '虚线是真函数，实线是第一组训练数据的拟合。验证集固定 100 个位置与噪声抽样。偏差²和方差用 24 组独立训练集估计，再对这些位置取平均；超过纵轴的拟合会被裁切。');
    lab.range('d', '多项式次数 d', 1, 11, 1, 9);
    lab.range('n', '样本数 N', 8, 60, 1, 14);
    lab.range('sigma', '噪声标准差 σ', 0.05, 0.6, 0.01, 0.25);
    lab.range('logLambda', '正则强度 log₁₀(λ)', -8, 1, 0.25, -8);
    const truth = x => Math.sin(1.5 * Math.PI * x), rng = random(7879);
    const validation = grid(0, 1, 100).map(x => [x, truth(x), rng.normal()]);
    const plot = canvasStage(lab, '训练样本、真函数及岭回归拟合曲线');
    lab.watch(() => {
      const { d, n, sigma, logLambda } = lab.state;
      const valBasis = validation.map(([x]) => basis(x, d));
      const predictions = [];
      let samples, weights;
      for (let trial = 0; trial < 24; trial++) {
        const draw = random(2017 + 97 * trial);
        const data = seq(n, i => {
          const x = (i + draw.uniform()) / n;
          return [x, truth(x) + sigma * draw.normal()];
        });
        const w = ridge(data, d, 10 ** logLambda);
        predictions.push(valBasis.map(phi => inner(w, phi)));
        if (trial === 0) { samples = data; weights = w; }
      }
      const predict = x => inner(weights, basis(x, d));
      const trainMSE = mean(samples.map(([x, y]) => sq(predict(x) - y)));
      let bias = 0, variance = 0, valMSE = 0;
      validation.forEach(([, clean, noise], i) => {
        const ys = predictions.map(p => p[i]), avg = mean(ys);
        variance += mean(ys.map(y => sq(y - avg))) / validation.length;
        bias += sq(avg - clean) / validation.length;
        valMSE += sq(predictions[0][i] - clean - sigma * noise) / validation.length;
      });
      plot.draw((ctx, w, h, c) => {
        const extent = Math.max(1.6, ...samples.map(p => Math.abs(p[1]) + 0.15));
        const ax = axes(ctx, w, h, c, [0, 1], [-extent, extent], 'x', 'y');
        ax.clip(() => {
          ax.path(curve(0, 1, 251, truth), c.blue, 2, [6, 3]);
          ax.path(curve(0, 1, 401, predict), c.accent);
          samples.forEach(p => ax.point(p, c.green, 3.4));
        });
      });
      lab.metrics([['Train MSE', fmt(trainMSE, 5)], ['Val MSE', fmt(valMSE, 5)],
        ['偏差²', fmt(bias, 4)], ['方差', fmt(variance, 4)],
        ['主要误差来源', bias > Math.max(variance, sigma ** 2) ? '偏差（欠拟合）' : variance > sigma ** 2 ? '方差（对采样敏感）' : '观测噪声']]);
    });
  }

  function receptiveField(host) {
    const lab = makeLab(host, '卷积核、步长、膨胀与感受野实验',
      '追踪连续三层一维卷积的第一个输出单元。每个色块是一处真正参与计算的输入，空格可以落在感受野跨度内部。',
      '采用无填充卷积。r 是最左和最右输入之间的跨度（含两端），j 是相邻输出在原输入上的间隔。递推从 r₀ = j₀ = 1 开始。');
    for (let l = 1; l <= 3; l++) {
      const choices = ns => ns.map(n => [String(n), String(n)]);
      lab.select('k' + l, '第 ' + l + ' 层 · 核宽 k', choices([1, 3, 5]), '3');
      lab.select('s' + l, '第 ' + l + ' 层 · 步长 s', choices([1, 2]));
      lab.select('d' + l, '第 ' + l + ' 层 · 膨胀 d', choices([1, 2]));
    }
    const plot = canvasStage(lab, '三层输出单元在原输入上的精确感受野', 180);
    const stats = el('div');
    lab.stage.append(stats);
    lab.watch(() => {
      const layers = [];
      let r = 1, j = 1, footprint = [0];
      for (let l = 1; l <= 3; l++) {
        const k = Number(lab.state['k' + l]), s = Number(lab.state['s' + l]), d = Number(lab.state['d' + l]);
        footprint = [...new Set(seq(k, tap => footprint.map(x => x + tap * d * j)).flat())].sort((a, b) => a - b);
        r += (k - 1) * d * j;
        j *= s;
        layers.push({ k, s, d, r, j, footprint });
      }
      plot.draw((ctx, w, h, c) => {
        const count = Math.max(r + 2, 16), cell = (w - 62) / count;
        label(ctx, 49, 18, '输入位置（从 0 开始）', c.ink);
        layers.forEach((layer, i) => {
          const y = 38 + 43 * i, active = new Set(layer.footprint);
          label(ctx, 6, y + 16, '层 ' + (i + 1), c.ink);
          for (let x = 0; x < count; x++) {
            ctx.fillStyle = active.has(x) ? [c.blue, c.green, c.accent][i] : c.line;
            ctx.fillRect(49 + cell * x, y, Math.max(1, cell - 1.2), 22);
          }
        });
        const tickStep = Math.max(1, Math.ceil(24 / cell));
        for (let i = 0; i < count; i += tickStep) label(ctx, 49 + (i + 0.5) * cell, h - 8, i, c.muted, 'center');
      });
      stats.replaceChildren(table('逐层感受野', ['层', 'k', 's', 'd', '跨度 r', '间隔 j', '命中输入数'],
        layers.map((v, i) => [i + 1, v.k, v.s, v.d, v.r, v.j, v.footprint.length])));
      lab.metrics([['末层跨度', r], ['末层间隔', j], ['跨度内空位', r - footprint.length]]);
    });
  }

  function softmax(xs) {
    const m = Math.max(...xs), exp = xs.map(x => Math.exp(x - m)), total = sum(exp);
    return exp.map(x => x / total);
  }
  function attention(host) {
    const lab = makeLab(host, 'Attention：修改 Q、K、V、缩放与掩码观察权重',
      '改变第三个词元的查询向量，再改一个键或值。键决定它能分到多少权重，值决定它向输出贡献什么。',
      '每行对应一个查询，每列对应一个键。因果掩码在 softmax 前屏蔽未来位置。向量仅显示前两维，其余维度补零，因此改变 dₖ 只改变缩放分母。熵用自然对数计算。');
    const queries = [[1, 0], [0, 1], [1, 1], [-1, 1]];
    const keys = [[1, 0], [0, 1], [1, 1], [-1, 0]];
    const values = [[1, 0], [0, 1], [1, -1], [-1, 1]];
    lab.range('qx', 'T3 查询 qₓ', -3, 3, 0.1, 1);
    lab.range('qy', 'T3 查询 qᵧ', -3, 3, 0.1, 1);
    lab.select('scale', '点积缩放', [['on', '开启 1/sqrt(d_k)'], ['off', '关闭缩放']]);
    lab.range('dk', '键维数 dₖ', 2, 64, 1, 2);
    lab.check('mask', '因果掩码', false);
    const names = ['T1', 'T2', 'T3', 'T4'];
    lab.select('token', '编辑键和值', names.map((name, i) => [String(i), name]));
    const coords = [['kx', keys, 0, '键 kₓ'], ['ky', keys, 1, '键 kᵧ'], ['vx', values, 0, '值 vₓ'], ['vy', values, 1, '值 vᵧ']];
    for (const [id, vectors, axis, name] of coords) lab.range(id, name, -3, 3, 0.1, vectors[0][axis]);
    let editing = 0;
    function render() {
      const { qx, qy, dk, scale, mask, token } = lab.state;
      const t = Number(token);
      for (const [id, vectors, axis] of coords) {
        if (t !== editing) lab.set(id, vectors[t][axis]);
        else vectors[t][axis] = lab.state[id];
      }
      editing = t;
      queries[2] = [qx, qy];
      const raw = queries.map(q => keys.map(k => inner(q, k)));
      const weights = raw.map((row, i) => softmax(row.map((v, j) => mask && j > i ? -Infinity : v / (scale === 'on' ? Math.sqrt(dk) : 1))));
      const rawTable = table('原始点积 QKᵀ（缩放和掩码前）', ['Q ＼ K', ...names],
        raw.map((row, i) => [names[i], ...row.map(x => fmt(x))]));
      const weightTable = table('注意力权重 α（每行之和为 1）', ['Q ＼ K', ...names],
        weights.map((row, i) => [names[i], ...row.map((x, j) => mask && j > i ? '0 · 掩码' : x.toFixed(3))]));
      weights.forEach((row, i) => row.forEach((x, j) => {
        const cell = weightTable.tBodies[0].rows[i].cells[j + 1];
        cell.style.backgroundColor = 'color-mix(in srgb, ' + colors.blue + ' ' + Math.round(50 * x) + '%, ' + colors.paper + ')';
      }));
      lab.stage.replaceChildren(rawTable, weightTable);
      const row = weights[2], out = [0, 1].map(k => sum(row.map((a, j) => a * values[j][k])));
      lab.metrics([['T3 权重熵', fmt(-sum(row.filter(x => x > 0).map(x => x * Math.log(x))), 4) + ' nat'],
        ['T3 输出 Σ αⱼvⱼ', '(' + out.map(x => fmt(x, 4)).join(', ') + ')']]);
    }
    lab.watch(render);
    repaints.add(render);
  }

  function vaeLatent(host) {
    const lab = makeLab(host, 'VAE 二维潜空间探索与 β-ELBO 权衡',
      '在左图选择潜变量 z，右图立即解码出 z₁ sin(t) + z₂ sin(2t)。调大 β，观察四类波形的后验如何靠近标准正态先验。',
      '这是可解析的线性高斯 VAE。虚线圆是先验的等密度线，彩色椭圆是各后验的一倍标准差。右侧虚线对应最近类别的原波形，实线对应所选 z。');
    lab.range('beta', 'KL 权重 β', 0.05, 4, 0.05, 1);
    lab.range('z1', '潜变量 z₁', -2.5, 2.5, 0.01, 1);
    lab.range('z2', '潜变量 z₂', -2.5, 2.5, 0.01, 1);
    const classes = [[-1.8, -1.4], [1.8, -1.4], [-1.8, 1.4], [1.8, 1.4]];
    // In the two Fourier coefficients, p(x|z) = N(z, diag(noiseVar)).
    const noiseVar = [0.55, 0.85];
    const plot = canvasStage(lab, '左侧二维潜空间，右侧为所选位置的解码波形', 265);
    const canvas = plot.canvas;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'crosshair';
    function layout(w, h) {
      const size = Math.min(w * 0.49 - 15, h - 44);
      return { size, left: 13, top: (h - size) / 2, right: w * 0.53 };
    }
    function move(event) {
      const rect = canvas.getBoundingClientRect(), { size, left, top } = layout(canvas.clientWidth, canvas.clientHeight);
      const x = clamp(5 * (event.clientX - rect.left - canvas.clientLeft - left) / size - 2.5, -2.5, 2.5);
      const y = clamp(2.5 - 5 * (event.clientY - rect.top - canvas.clientTop - top) / size, -2.5, 2.5);
      lab.set('z1', Math.round(x * 100) / 100);
      lab.set('z2', Math.round(y * 100) / 100);
      render();
    }
    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.clientX - canvas.getBoundingClientRect().left > canvas.clientWidth * 0.52) return;
      canvas.setPointerCapture(e.pointerId);
      move(e);
    });
    canvas.addEventListener('pointermove', e => { if (canvas.hasPointerCapture(e.pointerId)) move(e); });
    function render() {
      const { beta, z1, z2 } = lab.state, z = [z1, z2];
      // Minimize E_q[-log p(x|z)] + beta KL(q||p) over diagonal Gaussians.
      const vars = noiseVar.map(v => beta * v / (1 + beta * v));
      const mus = classes.map(x => x.map((a, j) => a / (1 + beta * noiseVar[j])));
      const distances = mus.map(mu => dist(z, mu)), id = distances.indexOf(Math.min(...distances));
      const sample = classes[id], mu = mus[id];
      const nll = (center, variance) => 0.5 * sum(center.map((v, j) => Math.log(TAU * noiseVar[j]) + (sq(v - sample[j]) + variance[j]) / noiseVar[j]));
      const kl = 0.5 * sum(mu.map((v, j) => sq(v) + vars[j] - 1 - Math.log(vars[j])));
      const expected = nll(mu, vars);
      plot.draw((ctx, w, h, c) => {
        const { left, top, size, right } = layout(w, h);
        const X = u => left + size * (u + 2.5) / 5, Y = v => top + size * (2.5 - v) / 5;
        const classColors = [c.blue, c.green, c.gold, c.red];
        label(ctx, left, top - 6, '潜空间 z₁ × z₂', c.ink);
        ctx.strokeStyle = c.line;
        ctx.strokeRect(left, top, size, size);
        line(ctx, [[left, Y(0)], [left + size, Y(0)]], c.line, 1);
        line(ctx, [[X(0), top], [X(0), top + size]], c.line, 1);
        ctx.setLineDash([3, 3]);
        for (const r of [1, 2]) {
          ctx.strokeStyle = c.muted;
          ctx.beginPath();
          ctx.arc(X(0), Y(0), r * size / 5, 0, TAU);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        mus.forEach(([u, v], i) => {
          ctx.beginPath();
          ctx.ellipse(X(u), Y(v), size * Math.sqrt(vars[0]) / 5, size * Math.sqrt(vars[1]) / 5, 0, 0, TAU);
          ctx.strokeStyle = classColors[i];
          ctx.lineWidth = i === id ? 2.5 : 1.3;
          ctx.stroke();
          label(ctx, X(u), Y(v) + 4, String(i + 1), classColors[i], 'center');
        });
        dot(ctx, X(z1), Y(z2), 4.5, c.ink);
        const wave = (v, theta) => v[0] * Math.sin(theta) + v[1] * Math.sin(2 * theta);
        const wavePoints = v => grid(0, TAU, 181).map(t => [right + (w - right - 12) * t / TAU, h / 2 - wave(v, t) * (h - 64) / 9]);
        label(ctx, right, top - 6, '解码波形 · 类别 ' + (id + 1), c.ink);
        line(ctx, [[right, h / 2], [w - 12, h / 2]], c.line, 1);
        line(ctx, wavePoints(sample), classColors[id], 1.6, [4, 3]);
        line(ctx, wavePoints(z), c.ink, 2);
        label(ctx, right, h - 9, '0', c.muted);
        label(ctx, w - 12, h - 9, '2π', c.muted, 'right');
      });
      lab.metrics([['z* 重建 NLL', fmt(nll(z, [0, 0]), 4)], ['后验期望重建 NLL', fmt(expected, 4)],
        ['KL(q‖p)', fmt(kl, 4)], ['ELBO', fmt(-expected - kl, 4)], ['β 加权目标（最大化）', fmt(-expected - beta * kl, 4)]]);
    }
    lab.watch(render);
  }

  function transportPaths(method, n, count) {
    const modes = count === 2 ? [[-1.65, 0.4], [1.65, -0.4]] : [[-1.4, -1.4], [-1.4, 1.4], [1.4, -1.4], [1.4, 1.4]];
    const spread = 0.22, dt = 1 / n;
    const paths = seq(180, i => {
      const rng = random(81299 + 104729 * i);
      const start = [rng.normal(), rng.normal()], mode = modes[Math.floor(rng.uniform() * count)];
      const end = mode.map((m, j) => m + spread * start[j]);
      const path = [start];
      for (let k = 0; k < n; k++) {
        const t = k * dt, x = path[k];
        if (method === 'flow') {
          path.push(x.map((v, j) => v + dt * (end[j] - start[j])));
        } else {
          // p_t = mixture N(t m_i, a(t)^2 I). Add g² score/2 to its
          // continuity-equation velocity to obtain an SDE with the same marginals.
          const a = 1 + (spread - 1) * t, g = 0.95 * Math.sqrt(a);
          const resp = softmax(modes.map(m => -sum(x.map((v, j) => sq(v - t * m[j]))) / (2 * a * a)));
          const next = x.map((v, j) => {
            const center = sum(resp.map((weight, q) => weight * modes[q][j]));
            const residual = v - t * center;
            const score = -residual / (a * a);
            const velocity = center + (spread - 1) / a * residual;
            return v + (velocity + 0.5 * g * g * score) * dt + g * Math.sqrt(dt) * rng.normal();
          });
          path.push(next);
        }
      }
      return path;
    });
    return { paths, modes };
  }
  function diffusionFlow(host) {
    const lab = makeLab(host, 'Diffusion 去噪 vs Flow Matching 速度场粒子演化',
      '从同一批高斯粒子出发，拖动时间比较直线输运与随机去噪。目标是等权高斯混合，每个分量的标准差为 0.22。',
      'Flow 使用已知源点—目标点配对的条件直线速度。Diffusion 使用混合密度的解析分数和 Euler–Maruyama 步进。圆环标出目标分量；误差是到最近中心的均方根距离，包含分量自身的宽度。');
    lab.select('method', '输运方法', [['flow', 'Flow Matching 直线 ODE'], ['diffusion', 'Diffusion 弯曲去噪 SDE']]);
    lab.select('modes', '目标混合', [['2', '双峰（2 个分量）'], ['4', '四峰（4 个分量）']]);
    lab.range('steps', '求值步数 NFE', 2, 30, 1, 8);
    lab.range('t', '时间 t', 0, 1, 0.01, 0);
    const plot = canvasStage(lab, '粒子云、样本轨迹与目标高斯中心', 292);
    let frame = null, previous, cache, cacheKey;
    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      play.textContent = '播放';
    }
    function tick(now) {
      if (previous === undefined) previous = now;
      const t = Math.min(1, lab.state.t + Math.min(now - previous, 100) / 4500);
      previous = now;
      lab.set('t', t);
      render();
      if (t < 1 && host.isConnected) frame = requestAnimationFrame(tick);
      else stop();
    }
    const play = lab.action('播放', () => {
      if (frame !== null) { stop(); return; }
      if (lab.state.t >= 1) lab.set('t', 0);
      previous = undefined;
      play.textContent = '暂停';
      frame = requestAnimationFrame(tick);
    }, true);
    lab.action('重置', () => { stop(); lab.set('t', 0); });
    function render() {
      const { method, modes, steps, t } = lab.state;
      const key = [method, modes, steps].join('/');
      if (key !== cacheKey) { cache = transportPaths(method, steps, Number(modes)); cacheKey = key; }
      const index = Math.min(steps - 1, Math.floor(t * steps)), fraction = t * steps - index;
      const cloud = cache.paths.map(path => path[index].map((v, j) => v + fraction * (path[index + 1][j] - v)));
      const error = Math.sqrt(mean(cloud.map(x => sq(Math.min(...cache.modes.map(m => dist(m, x)))))));
      plot.draw((ctx, w, h, c) => {
        const aspect = (w - 56) / (h - 52);
        const ylim = Math.max(3, 3 / aspect), xlim = ylim * aspect;
        const ax = axes(ctx, w, h, c, [-xlim, xlim], [-ylim, ylim], 'x₁', 'x₂');
        ax.clip(() => {
          cache.modes.forEach(m => {
            ax.path(grid(0, TAU, 81).map(a => [m[0] + 0.44 * Math.cos(a), m[1] + 0.44 * Math.sin(a)]), c.red, 2, [4, 2]);
            ax.point(m, c.red, 2);
          });
          cache.paths.slice(0, 8).forEach((p, i) => {
            ctx.globalAlpha = 0.4;
            ax.path(p, c.muted, 1, [3, 3]);
            ctx.globalAlpha = 1;
            ax.path([...p.slice(0, index + 1), cloud[i]], c.blue, 1.6);
          });
          ctx.globalAlpha = 0.75;
          cloud.forEach(p => ax.point(p, c.accent, 2.4));
        });
      });
      lab.metrics([['时间 t', t.toFixed(2)], ['粒子', cloud.length], ['到目标中心的 RMS 距离', fmt(error, 4)]]);
    }
    lab.watch(render);
  }

  function bellman(host) {
    const lab = makeLab(host, '强化学习 Bellman 迭代与最大熵策略演化（GridWorld）',
      '每次用上一轮的 V 同时更新所有格子。对比取最大值与取软最大值，观察靠近目标时可选动作的概率。',
      '坐标按（行，列），从左上角 (0,0) 开始。撞墙或越界会原地停留，普通转移奖励 −0.2。进入终点或危险格立即领取 ±10 并终止，终止后的 V 为 0。箭头长度和深浅表示动作概率。');
    lab.select('mode', '更新方式', [['hard', '标准硬 Bellman 值迭代'], ['soft', '最大熵软 Bellman / SAC']]);
    lab.range('gamma', '折扣 γ', 0.5, 0.99, 0.01, 0.9);
    lab.range('alpha', '熵温度 α', 0.1, 3, 0.1, 0.8);
    const walls = new Set([6, 11, 18]), goal = 4, hazard = 8;
    const active = i => !walls.has(i) && i !== goal && i !== hazard;
    const moves = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const states = seq(25, i => i).filter(active);
    const pos = i => '(' + Math.floor(i / 5) + ', ' + (i % 5) + ')';
    lab.select('cell', '查看格子的策略', states.map(i => [String(i), pos(i)]), '12');
    let V, iterations, previous;
    function reset() { V = Array(25).fill(0); iterations = 0; }
    const transition = (i, [dr, dc]) => {
      const r = Math.floor(i / 5) + dr, c = i % 5 + dc, j = 5 * r + c;
      return r >= 0 && r < 5 && c >= 0 && c < 5 && !walls.has(j) ? j : i;
    };
    function qvals(i) {
      return moves.map(move => {
        const j = transition(i, move);
        if (j === goal) return 10;
        if (j === hazard) return -10;
        return -0.2 + lab.state.gamma * V[j];
      });
    }
    function backup(q) {
      const best = Math.max(...q), { mode, alpha } = lab.state;
      return mode === 'hard' ? best : best + alpha * Math.log(sum(q.map(v => Math.exp((v - best) / alpha))));
    }
    function policy(q) {
      if (lab.state.mode === 'soft') return softmax(q.map(v => v / lab.state.alpha));
      const best = Math.max(...q), winners = q.map(x => Number(best - x < 1e-10)), n = sum(winners);
      return winners.map(x => x / n);
    }
    function iterate(n) {
      for (let k = 0; k < n; k++) V = V.map((_, i) => active(i) ? backup(qvals(i)) : 0);
      iterations += n;
    }
    lab.action('迭代 1 步', () => iterate(1), true);
    lab.action('迭代 20 步（收敛）', () => iterate(20));
    lab.action('重置 V=0', reset);
    const plot = canvasStage(lab, '5×5 状态价值热图与动作概率箭头', 368);
    lab.watch(() => {
      const { mode, gamma, alpha, cell } = lab.state, config = [mode, gamma, alpha].join('/');
      if (config !== previous) { reset(); previous = config; }
      lab.show('alpha', mode === 'soft');
      const policies = V.map((_, i) => active(i) ? policy(qvals(i)) : []);
      const residual = Math.max(...states.map(i => Math.abs(backup(qvals(i)) - V[i])));
      plot.draw((ctx, w, h, c) => {
        const size = Math.min(w - 12, h - 10) / 5, left = (w - size * 5) / 2;
        const max = Math.max(10, ...V.map(Math.abs));
        V.forEach((v, i) => {
          const x = left + i % 5 * size, y = 5 + Math.floor(i / 5) * size;
          const center = x + size / 2;
          ctx.fillStyle = walls.has(i) ? c.line : i === goal || v > 0 ? c.green : c.red;
          ctx.globalAlpha = active(i) ? 0.05 + 0.42 * Math.abs(v) / max : 0.5;
          ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
          ctx.globalAlpha = 1;
          if (!active(i)) {
            label(ctx, center, y + size / 2, walls.has(i) ? '墙' : i === goal ? '目标 +10' : '危险 −10', c.ink, 'center');
            if (!walls.has(i)) label(ctx, center, y + size / 2 + 16, 'V = 0', c.muted, 'center');
            return;
          }
          label(ctx, center, y + 14, v.toFixed(2), c.ink, 'center');
          if (i === Number(cell)) {
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
          }
          const cy = y + size * 0.60;
          policies[i].forEach((p, a) => {
            if (p <= 0) return;
            const [dy, dx] = moves[a], length = size * (0.12 + 0.17 * p);
            const tx = center + dx * length, ty = cy + dy * length;
            ctx.globalAlpha = 0.22 + 0.78 * p;
            line(ctx, [[center, cy], [tx, ty]], c.ink, 1 + p * 1.7);
            line(ctx, [[tx - dx * 4 - dy * 3, ty - dy * 4 + dx * 3], [tx, ty],
              [tx - dx * 4 + dy * 3, ty - dy * 4 - dx * 3]], c.ink, 1.3);
          });
          ctx.globalAlpha = 1;
        });
      });
      lab.metrics([['迭代次数', iterations], ['Bellman 残差 ‖TV−V‖∞', fmt(residual, 5)],
        [pos(Number(cell)), policies[Number(cell)].map((p, i) => ['↑', '→', '↓', '←'][i] + ' ' + (p * 100).toFixed(1) + '%').join('  ')]]);
    });
  }

  const startPoint = [0.5, 2], goalPoint = [5.5, 2], obstacle = [3, 2], radius = 0.65;
  function segmentDistance(a, b, center) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
    const u = len2 ? clamp(((center[0] - a[0]) * dx + (center[1] - a[1]) * dy) / len2, 0, 1) : 0;
    return Math.hypot(a[0] + u * dx - center[0], a[1] + u * dy - center[1]);
  }
  function mppiPlan(start, offset, H, K, lambda) {
    // Fixed forward speed; MPPI optimizes the lateral velocity sequence about
    // a smooth warm start. Each noisy sequence is rolled out with the model.
    const length = H - offset, dx = 5 / H;
    const reference = step => 2 + 0.83 * sq(Math.sin(Math.PI * step / H));
    const rng = random(30231 + offset * 113);
    const samples = [], costs = [], actions = [];
    for (let k = 0; k < K; k++) {
      const path = [start], controls = [];
      let cost = 0, smoothNoise = 0;
      const amplitude = rng.normal() * 0.42;
      for (let j = 0; j < length; j++) {
        const t = offset + j, state = path[j];
        smoothNoise = 0.65 * smoothNoise + rng.normal() * 0.06;
        const wave = Math.sin(Math.PI * t / H);
        const ref = reference(t);
        const nominal = reference(t + 1) - ref + 0.62 * (ref - state[1]);
        const u = nominal + amplitude * wave * wave + smoothNoise;
        const next = [state[0] + dx, state[1] + u];
        const clear = segmentDistance(state, next, obstacle) - radius;
        cost += 1.8 * sq(next[1] - reference(t + 1)) + 0.16 * u * u;
        cost += 120 * sq(Math.max(0, 0.13 - clear)) + (clear <= 0 ? 9 : 0);
        path.push(next);
        controls.push(u);
      }
      costs.push(cost + 16 * sq(path[length][1] - goalPoint[1]));
      samples.push(path);
      actions.push(controls);
    }
    const weights = softmax(costs.map(cost => -cost / lambda));
    const plan = [start];
    for (let j = 0; j < length; j++) {
      const u = sum(weights.map((w, k) => w * actions[k][j]));
      plan.push([plan[j][0] + dx, plan[j][1] + u]);
    }
    return { plan, samples, effective: 1 / sum(weights.map(sq)) };
  }
  function mpcWorldModel(host) {
    const lab = makeLab(host, 'MPPI 采样控制轨迹与世界模型多步误差累积',
      '质点每步向右移动 5/H，控制量决定横向位移。规划器采样 K 组控制，对代价 S 用 exp(−S/λ) 加权。比较同一初始计划在两种执行方式下的结果。',
      '淡线是首次规划的全部候选，蓝线是加权计划，陶土色是实际轨迹。真实系统每步比模型向下多走 εₘ。开环连续执行 H 步，闭环每执行一步就用实测位置重新规划剩余路程。碰撞按整条线段检测。');
    lab.range('K', '采样条数 K', 16, 120, 1, 48);
    lab.range('lambda', '温度 λ', 0.2, 5, 0.1, 1);
    lab.range('H', '规划时域 H', 6, 24, 1, 16);
    lab.range('eps', '单步模型误差 εₘ', 0, 0.08, 0.005, 0.03);
    lab.select('mode', '执行方式', [['closed', '闭环重规划'], ['open', '开环执行']]);
    const plot = canvasStage(lab, 'MPPI 候选路径、加权计划与有模型误差的实际路径', 295);
    lab.watch(() => {
      const { K, H, lambda, eps, mode } = lab.state;
      const first = mppiPlan(startPoint, 0, H, K, lambda);
      const actual = [startPoint];
      let clearance = Infinity, contact = false;
      for (let j = 0; j < H; j++) {
        const current = actual[j];
        const replan = j > 0 && mode === 'closed';
        const plan = replan ? mppiPlan(current, j, H, K, lambda).plan : first.plan;
        const i = replan ? 0 : j, u = plan[i + 1][1] - plan[i][1];
        const next = [current[0] + 5 / H, current[1] + u - eps];
        const gap = segmentDistance(current, next, obstacle) - radius;
        clearance = Math.min(clearance, gap);
        if (gap <= 0) {
          // Solve the segment/circle intersection to stop at the first contact.
          const dx = next[0] - current[0], dy = next[1] - current[1];
          const px = current[0] - obstacle[0], py = current[1] - obstacle[1];
          const a = dx * dx + dy * dy, b = px * dx + py * dy;
          const hit = clamp((-b - Math.sqrt(Math.max(0, b * b - a * (px * px + py * py - radius * radius)))) / a, 0, 1);
          actual.push([current[0] + hit * dx, current[1] + hit * dy]);
          contact = true;
          break;
        }
        actual.push(next);
      }
      const last = actual[actual.length - 1];
      plot.draw((ctx, w, h, c) => {
        // Equal physical scales keep the circular obstacle circular.
        const scale = Math.min((w - 58) / 6, (h - 55) / 3.6);
        const width = 6 * scale, height = 3.6 * scale;
        const ax = axes(ctx, w, h, c, [0, 6], [0.4, 4], 'x', 'y',
          [(w - width + 24) / 2, (h - height - 12) / 2, width, height]);
        ax.clip(() => {
          ctx.globalAlpha = 0.13;
          dot(ctx, ax.X(3), ax.Y(2), radius * scale, c.red);
          ctx.globalAlpha = 1;
          ax.path(grid(0, TAU, 121).map(t => [3 + radius * Math.cos(t), 2 + radius * Math.sin(t)]), c.red, 1.5);
          ctx.globalAlpha = Math.min(0.25, 7 / K);
          first.samples.forEach(path => ax.path(path, c.muted, 1));
          ctx.globalAlpha = 1;
          ax.path(first.plan, c.blue, 3);
          ax.path(actual, c.red, 2.4, [6, 3]);
          ax.point(startPoint, c.ink, 4);
          ax.point(goalPoint, c.green, 5);
          ax.point(last, c.red, 3.5);
          label(ctx, ax.X(startPoint[0]), ax.Y(2) + 17, '起点', c.ink, 'center');
          label(ctx, ax.X(goalPoint[0]), ax.Y(2) + 17, '目标', c.ink, 'center');
        });
      });
      lab.metrics([['执行结果', contact ? '碰到障碍物' : '绕过障碍物'], ['实际到目标距离', fmt(dist(last, goalPoint), 4)],
        ['实际最小净空', fmt(Math.max(0, clearance), 4)], ['有效样本数', fmt(first.effective, 1) + ' / ' + K]]);
    });
  }

  const labs = new Map([
    ['relu-approx', reluApprox], ['gd-contour', gradientDescent], ['comp-graph', computationGraph],
    ['vanishing-grad', vanishingGradient], ['mle-loss', likelihood], ['generalization', generalization],
    ['conv-rf', receptiveField], ['attention', attention], ['vae-latent', vaeLatent],
    ['diffusion-flow', diffusionFlow], ['rl-bellman', bellman], ['mpc-worldmodel', mpcWorldModel]
  ]);
  function boot() {
    mountLayers(document.querySelectorAll('[data-layer-switcher]'));
    document.querySelectorAll('[data-route-switcher]').forEach(mountRoutes);
    colors = palette();
    for (const host of document.querySelectorAll('[data-lab]')) labs.get(host.dataset.lab)?.(host);
    if (!repaints.size) return;
    const repaint = () => repaints.forEach(fn => fn());
    new MutationObserver(() => { colors = palette(); repaint(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', repaint);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
