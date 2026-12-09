// 數學 1 上專用互動 SVG 模擬器（涵蓋 1-1 ～ 3-3 全冊 11 節核心數學實驗室）
export function mountMathSim(el, type) {
  const fn = {
    "m11-numline": renderM11Numline,
    "m12-addsub": renderM12AddSub,
    "m13-muldiv": renderM13MulDiv,
    "m14-science": renderM14Science,
    "m21-factor": renderM21Factor,
    "m22-gcdlcm": renderM22GcdLcm,
    "m23-frac": renderM23Frac,
    "m24-exp": renderM24Exp,
    "m31-simplify": renderM31Simplify,
    "m32-balance": renderM32Balance,
    "m33-word": renderM33Word,
  }[type];
  if (!fn) return false;
  fn(el);
  return true;
}

function renderM11Numline(el) {
  let a = -4;
  let b = 3;
  function draw() {
    const mapX = (v) => 180 + v * 17;
    const ax = mapX(a), bx = mapX(b);
    const cmp = a < b ? "<" : a > b ? ">" : "=";
    let ticks = "";
    for (let i = -8; i <= 8; i++) {
      const x = mapX(i);
      const major = i === 0 || i % 2 === 0;
      ticks += `<line x1="${x}" y1="${major ? 92 : 96}" x2="${x}" y2="${major ? 108 : 104}" stroke="#475569" stroke-width="${i === 0 ? 2.5 : 1.3}" />`;
      if (major) {
        ticks += `<text x="${x}" y="124" text-anchor="middle" font-size="11" font-weight="${i === 0 ? 900 : 500}" fill="${i === 0 ? "#0f172a" : "#475569"}">${i}</text>`;
      }
    }
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">📏 互動數線與絕對值探索器</div>
          <div class="diagram-controls">
            <button class="sim-btn" id="m11Opposite">令 B 為 A 的相反數</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 190" aria-label="互動數線">
              <rect width="360" height="190" rx="14" fill="#f8fafc" />
              <line x1="22" y1="100" x2="338" y2="100" stroke="#0f172a" stroke-width="2.2" />
              <polygon points="342,100 332,94 332,106" fill="#0f172a" />
              ${ticks}
              <line x1="180" y1="68" x2="${ax}" y2="68" stroke="#0284c7" stroke-width="3" stroke-dasharray="4 3" />
              <line x1="180" y1="146" x2="${bx}" y2="146" stroke="#d97706" stroke-width="3" stroke-dasharray="4 3" />
              <circle cx="${ax}" cy="100" r="6.5" fill="#0284c7" />
              <text x="${ax}" y="58" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0284c7">A(${a}) ｜|A|=${Math.abs(a)}</text>
              <circle cx="${bx}" cy="100" r="6.5" fill="#d97706" />
              <text x="${bx}" y="166" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b45309">B(${b}) ｜|B|=${Math.abs(b)}</text>
            </svg>
          </div>
          <div class="info-readout">
            <label>點 A 座標：<strong>${a}</strong></label>
            <input type="range" min="-8" max="8" value="${a}" id="m11A" style="width:100%;margin:4px 0 10px;" />
            <label>點 B 座標：<strong>${b}</strong></label>
            <input type="range" min="-8" max="8" value="${b}" id="m11B" style="width:100%;margin:4px 0 10px;" />
            <p><strong>大小比較</strong>：${a} <strong>${cmp}</strong> ${b}（數線上愈右邊愈大）</p>
            <p><strong>相反數</strong>：A 的相反數是 <strong>${-a}</strong>，B 的相反數是 <strong>${-b}</strong></p>
            <p><strong>絕對值（到原點距離）</strong>：|${a}| = ${Math.abs(a)}，|${b}| = ${Math.abs(b)}</p>
          </div>
        </div>
      </div>`;
    el.querySelector("#m11A").addEventListener("input", (e) => { a = Number(e.target.value); draw(); });
    el.querySelector("#m11B").addEventListener("input", (e) => { b = Number(e.target.value); draw(); });
    el.querySelector("#m11Opposite").addEventListener("click", () => { b = -a; draw(); });
  }
  draw();
}

function renderM12AddSub(el) {
  let a = -3, op = "+", b = 5;
  function draw() {
    const res = op === "+" ? a + b : a - b;
    const move = op === "+" ? b : -b;
    const mapX = (v) => 180 + Math.max(-10, Math.min(10, v)) * 14;
    const x1 = mapX(a), x2 = mapX(res);
    let ticks = "";
    for (let i = -10; i <= 10; i += 2) {
      const x = mapX(i);
      ticks += `<line x1="${x}" y1="104" x2="${x}" y2="114" stroke="#64748b" stroke-width="1.2" />
                <text x="${x}" y="128" text-anchor="middle" font-size="10.5" fill="#475569">${i}</text>`;
    }
    const midX = (x1 + x2) / 2;
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">➡️ 整數加減法數線移動模擬器</div>
          <div class="diagram-controls">
            <button class="sim-btn ${op === "+" ? "active" : ""}" data-op="+">加法 (+)</button>
            <button class="sim-btn ${op === "-" ? "active" : ""}" data-op="-">減法 (−)</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="整數加減數線">
              <rect width="360" height="175" rx="14" fill="#f0fdf4" />
              <line x1="20" y1="109" x2="340" y2="109" stroke="#0f172a" stroke-width="2" />
              ${ticks}
              <path d="M ${x1} 96 Q ${midX} 45 ${x2} 96" fill="none" stroke="#059669" stroke-width="3" />
              <circle cx="${x1}" cy="109" r="5.5" fill="#0284c7" />
              <circle cx="${x2}" cy="109" r="6.5" fill="#dc2626" />
              <text x="${midX}" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#059669">${move >= 0 ? `向右移 ${move}` : `向左移 ${Math.abs(move)}`}</text>
              <text x="180" y="158" text-anchor="middle" font-size="15" font-weight="900" fill="#0f172a">${a} ${op} (${b >= 0 ? b : `${b}`}) = ${res}</text>
            </svg>
          </div>
          <div class="info-readout">
            <label>起點 a：<strong>${a}</strong></label>
            <input type="range" min="-5" max="5" value="${a}" id="m12A" style="width:100%;margin:4px 0 10px;" />
            <label>第二數 b：<strong>${b}</strong></label>
            <input type="range" min="-5" max="5" value="${b}" id="m12B" style="width:100%;margin:4px 0 10px;" />
            <p><strong>算式轉換</strong>：減去一個數等於加上它的相反數，所以 <code>${a} ${op} (${b})</code> ＝ <code>${a} + (${move})</code> ＝ <strong>${res}</strong></p>
            <p><strong>兩點距離</strong>：|${a} − (${b})| ＝ <strong>${Math.abs(a - b)}</strong></p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-op]").forEach((btn) => btn.addEventListener("click", () => { op = btn.dataset.op; draw(); }));
    el.querySelector("#m12A").addEventListener("input", (e) => { a = Number(e.target.value); draw(); });
    el.querySelector("#m12B").addEventListener("input", (e) => { b = Number(e.target.value); draw(); });
  }
  draw();
}

function renderM13MulDiv(el) {
  let negCount = 2;
  const examples = [
    { neg: 0, expr: "(+2) × (+3) × (+4)", ans: "+24", rule: "0 個負號（偶數）→ 正數" },
    { neg: 1, expr: "(−2) × (+3) × (+4)", ans: "−24", rule: "1 個負號（奇數）→ 負數" },
    { neg: 2, expr: "(−2) × (−3) × (+4)", ans: "+24", rule: "2 個負號（偶數）→ 正數" },
    { neg: 3, expr: "(−2) × (−3) × (−4)", ans: "−24", rule: "3 個負號（奇數）→ 負數" },
  ];
  function draw() {
    const ex = examples[negCount];
    const isPos = negCount % 2 === 0;
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">✖️ 連乘「負號個數」符號法則實驗室</div>
          <div class="diagram-controls">
            ${examples.map((x, i) => `<button class="sim-btn ${i === negCount ? "active" : ""}" data-n="${i}">${i} 個負號</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="負號個數符號法則">
              <rect width="360" height="175" rx="14" fill="${isPos ? "#ecfdf5" : "#fef2f2"}" />
              <text x="180" y="55" text-anchor="middle" font-size="18" font-weight="800" fill="#0f172a">${ex.expr}</text>
              <rect x="95" y="75" width="170" height="48" rx="12" fill="${isPos ? "#10b981" : "#ef4444"}" />
              <text x="180" y="106" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff">＝ ${ex.ans}</text>
              <text x="180" y="150" text-anchor="middle" font-size="13.5" font-weight="700" fill="${isPos ? "#065f46" : "#991b1b"}">${ex.rule}</text>
            </svg>
          </div>
          <div class="info-readout">
            <h4>奇負偶正法則</h4>
            <p>幾個非零數相乘除時，先數「負號有幾個」：</p>
            <ul>
              <li><strong>偶數個負號</strong>（0、2、4…）：負負得正，結果為<strong>正數</strong>。</li>
              <li><strong>奇數個負號</strong>（1、3、5…）：結果為<strong>負數</strong>。</li>
            </ul>
            <p class="muted">⚠️ 若乘數中有任何一個 0，整串連乘積一律為 <strong>0</strong>！</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => { negCount = Number(b.dataset.n); draw(); }));
  }
  draw();
}

function renderM14Science(el) {
  let a = 3.2;
  let n = 4;
  function draw() {
    const val = n >= 0 ? (a * Math.pow(10, n)).toLocaleString("en-US", { maximumFractionDigits: 0 }) : (a * Math.pow(10, n)).toFixed(Math.abs(n) + 1);
    const desc = n >= 0 ? `整數部分共有 <strong>${n + 1}</strong> 位數` : `小數點後第 <strong>${Math.abs(n)}</strong> 位開始出現不為 0 的數字`;
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🔬 科學記號 a × 10ⁿ 與位數轉換器</div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="科學記號轉換">
              <rect width="360" height="175" rx="14" fill="#eff6ff" />
              <text x="180" y="54" text-anchor="middle" font-size="22" font-weight="900" fill="#1d4ed8">${a} × 10<tspan dy="-8" font-size="14">${n}</tspan></text>
              <text x="180" y="92" text-anchor="middle" font-size="14" fill="#64748b">展開寫成一般數為</text>
              <rect x="30" y="106" width="300" height="44" rx="10" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" />
              <text x="180" y="135" text-anchor="middle" font-size="19" font-weight="800" fill="#0f172a">${val}</text>
            </svg>
          </div>
          <div class="info-readout">
            <label>係數 a（1 ≤ a ＜ 10）：<strong>${a}</strong></label>
            <input type="range" min="1.0" max="9.5" step="0.5" value="${a}" id="m14A" style="width:100%;margin:4px 0 10px;" />
            <label>10 的次方 n：<strong>${n}</strong></label>
            <input type="range" min="-5" max="6" step="1" value="${n}" id="m14N" style="width:100%;margin:4px 0 10px;" />
            <p><strong>判讀結論</strong>：${desc}</p>
            <p class="muted">💡 記憶口訣：n ≥ 0 時，位數＝n＋1；n ＜ 0 時，小數點後第 |n| 位不為 0。</p>
          </div>
        </div>
      </div>`;
    el.querySelector("#m14A").addEventListener("input", (e) => { a = Number(e.target.value); draw(); });
    el.querySelector("#m14N").addEventListener("input", (e) => { n = Number(e.target.value); draw(); });
  }
  draw();
}

function factorize(num) {
  const factors = {};
  let d = 2, n = num;
  while (d * d <= n) {
    while (n % d === 0) {
      factors[d] = (factors[d] || 0) + 1;
      n = Math.floor(n / d);
    }
    d++;
  }
  if (n > 1) factors[n] = (factors[n] || 0) + 1;
  return factors;
}

function formatStd(f) {
  return Object.entries(f).map(([p, e]) => (e === 1 ? `${p}` : `${p}^${e}`)).join(" × ") || "1";
}

function renderM21Factor(el) {
  const presets = [36, 60, 84, 120, 147, 210];
  let num = 60;
  function draw() {
    const f = factorize(num);
    const std = formatStd(f);
    const primes = Object.keys(f).join("、");
    const divs = [2, 3, 4, 5, 9, 11].map((d) => `${d}: ${num % d === 0 ? "✅" : "❌"}`).join(" ｜ ");
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🌳 標準分解式與倍數檢驗器</div>
          <div class="diagram-controls">
            ${presets.map((p) => `<button class="sim-btn ${p === num ? "active" : ""}" data-p="${p}">${p}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="質因數分解">
              <rect width="360" height="175" rx="14" fill="#fefce8" />
              <circle cx="180" cy="44" r="24" fill="#f59e0b" />
              <text x="180" y="50" text-anchor="middle" font-size="18" font-weight="900" fill="#ffffff">${num}</text>
              <text x="180" y="96" text-anchor="middle" font-size="13" fill="#78350f">標準分解式</text>
              <rect x="40" y="108" width="280" height="44" rx="10" fill="#ffffff" stroke="#fcd34d" stroke-width="1.5" />
              <text x="180" y="136" text-anchor="middle" font-size="18" font-weight="900" fill="#b45309">${std}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>質因數</strong>：${primes}</p>
            <p><strong>倍數判別</strong>：${divs}</p>
            <p class="muted">💡 3 與 9 的倍數看「各位數字和」；4 的倍數看「末兩位」；11 的倍數看「奇數位和 − 偶數位和」。</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { num = Number(b.dataset.p); draw(); }));
  }
  draw();
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function renderM22GcdLcm(el) {
  const pairs = [[24, 36], [18, 30], [15, 28], [42, 70]];
  let idx = 0;
  function draw() {
    const [a, b] = pairs[idx];
    const g = gcd(a, b);
    const l = (a * b) / g;
    const coprime = g === 1 ? "是（互質）" : "否";
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🔢 最大公因數 (a, b) 與最小公倍數 [a, b]</div>
          <div class="diagram-controls">
            ${pairs.map((p, i) => `<button class="sim-btn ${i === idx ? "active" : ""}" data-i="${i}">${p[0]} 與 ${p[1]}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="GCD與LCM">
              <rect width="360" height="175" rx="14" fill="#f0f9ff" />
              <text x="180" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#0369a1">標準分解式比較</text>
              <text x="180" y="64" text-anchor="middle" font-size="13.5" fill="#0f172a">${a} = ${formatStd(factorize(a))}　｜　${b} = ${formatStd(factorize(b))}</text>
              <rect x="28" y="86" width="144" height="64" rx="10" fill="#e0f2fe" />
              <text x="100" y="112" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0369a1">最大公因數 (${a}, ${b})</text>
              <text x="100" y="138" text-anchor="middle" font-size="20" font-weight="900" fill="#0c4a6e">${g}</text>
              <rect x="188" y="86" width="144" height="64" rx="10" fill="#fef3c7" />
              <text x="260" y="112" text-anchor="middle" font-size="12.5" font-weight="700" fill="#b45309">最小公倍數 [${a}, ${b}]</text>
              <text x="260" y="138" text-anchor="middle" font-size="20" font-weight="900" fill="#78350f">${l}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>是否互質</strong>：${coprime}</p>
            <p><strong>重要性質</strong>：(${a}, ${b}) × [${a}, ${b}] ＝ ${g} × ${l} ＝ <strong>${g * l}</strong> ＝ ${a} × ${b}</p>
            <p class="muted">💡 分組/平分/裁剪正方形通常求「最大公因數」；同時出發再相遇/最小正方形邊長求「最小公倍數」。</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { idx = Number(b.dataset.i); draw(); }));
  }
  draw();
}

function renderM23Frac(el) {
  const cases = [
    { label: "−1/2 + 1/3", expr: "(−1/2) + 1/3 = (−3/6) + 2/6 = −1/6", tip: "異分母加減先通分：分母 2 與 3 的最小公倍數為 6。" },
    { label: "−2/3 ÷ (−4/9)", expr: "(−2/3) × (−9/4) = +3/2 = 1 又 1/2", tip: "除以一個非零分數＝乘以它的倒數，且負負得正！" },
    { label: "分配律巧算", expr: "(−7/12) × 24 = (−7/12)×24 = −14", tip: "遇到括號外有分母的公倍數時，用分配律展開可大幅減少通分計算。" },
  ];
  let idx = 0;
  function draw() {
    const c = cases[idx];
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🍕 負分數運算策略拆解器</div>
          <div class="diagram-controls">
            ${cases.map((x, i) => `<button class="sim-btn ${i === idx ? "active" : ""}" data-i="${i}">${x.label}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 160" aria-label="負分數運算">
              <rect width="360" height="160" rx="14" fill="#fff7ed" />
              <text x="180" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="#9a3412">運算步驟拆解</text>
              <rect x="24" y="70" width="312" height="54" rx="10" fill="#ffffff" stroke="#fdba74" stroke-width="1.5" />
              <text x="180" y="103" text-anchor="middle" font-size="15.5" font-weight="800" fill="#0f172a">${c.expr}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>關鍵技巧</strong>：${c.tip}</p>
            <p class="muted">💡 負分數寫法：−(a/b) = (−a)/b = a/(−b)，三者相等，計算時通常把負號放在分子。</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { idx = Number(b.dataset.i); draw(); }));
  }
  draw();
}

function renderM24Exp(el) {
  let m = 2, n = 3;
  function draw() {
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">⚡ 指數律互動驗證器（以底數 2 為例）</div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="指數律驗證">
              <rect width="360" height="175" rx="14" fill="#f5f3ff" />
              <text x="180" y="42" text-anchor="middle" font-size="15" font-weight="800" fill="#5b21b6">同底數相乘：指數相加</text>
              <text x="180" y="72" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">2^${m} × 2^${n} = 2^(${m}+${n}) = 2^${m + n} = ${Math.pow(2, m + n)}</text>
              <text x="180" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="#5b21b6">次方的次方：指數相乘</text>
              <text x="180" y="144" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">(2^${m})^${n} = 2^(${m}×${n}) = 2^${m * n} = ${Math.pow(2, m * n)}</text>
            </svg>
          </div>
          <div class="info-readout">
            <label>指數 m：<strong>${m}</strong></label>
            <input type="range" min="1" max="4" value="${m}" id="m24M" style="width:100%;margin:4px 0 10px;" />
            <label>指數 n：<strong>${n}</strong></label>
            <input type="range" min="1" max="4" value="${n}" id="m24N" style="width:100%;margin:4px 0 10px;" />
            <p class="muted">⚠️ 易錯提醒：2^${m} + 2^${n} 不能把指數相加！只有「乘除」才能用指數律，加減必須分別算出或提公因式。</p>
          </div>
        </div>
      </div>`;
    el.querySelector("#m24M").addEventListener("input", (e) => { m = Number(e.target.value); draw(); });
    el.querySelector("#m24N").addEventListener("input", (e) => { n = Number(e.target.value); draw(); });
  }
  draw();
}

function renderM31Simplify(el) {
  const cases = [
    { label: "去括號變號", step1: "(5x − 3) − (2x − 7)", step2: "= 5x − 3 − 2x + 7", step3: "= 3x + 4", tip: "括號前是負號，去括號時裡面每一項都要變號（−7 變成 +7）！" },
    { label: "分配律展開", step1: "3(2x − 1) − 2(x + 4)", step2: "= 6x − 3 − 2x − 8", step3: "= 4x − 11", tip: "−2 乘進括號時，兩項都要乘以 −2。" },
    { label: "分數型化簡", step1: "(x + 1)/2 + (x − 1)/3", step2: "= [3(x + 1) + 2(x − 1)] / 6", step3: "= (5x + 1) / 6", tip: "代數式沒有等號，只能「通分」化簡，不可直接把分母乘掉！" },
  ];
  let idx = 0;
  function draw() {
    const c = cases[idx];
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🧩 一元一次式化簡步驟拆解</div>
          <div class="diagram-controls">
            ${cases.map((x, i) => `<button class="sim-btn ${i === idx ? "active" : ""}" data-i="${i}">${x.label}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 170" aria-label="代數式化簡">
              <rect width="360" height="170" rx="14" fill="#ecfeff" />
              <text x="180" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">${c.step1}</text>
              <text x="180" y="84" text-anchor="middle" font-size="15.5" font-weight="700" fill="#0369a1">${c.step2}</text>
              <rect x="70" y="104" width="220" height="42" rx="10" fill="#0284c7" />
              <text x="180" y="131" text-anchor="middle" font-size="17" font-weight="900" fill="#ffffff">${c.step3}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>核心提醒</strong>：${c.tip}</p>
            <p class="muted">💡 同類項（含相同未知數 x 的項與常數項）才能相加減；數字與未知數不可直接併成一項。</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { idx = Number(b.dataset.i); draw(); }));
  }
  draw();
}

function renderM32Balance(el) {
  let step = 0;
  const steps = [
    { eq: "3x + 5 = 17", desc: "原方程式：左盤有 3 個 x 與 5 個 1；右盤有 17 個 1。", left: "3x + 5", right: "17" },
    { eq: "3x = 17 − 5 = 12", desc: "等號兩邊同減 5（把 +5 移項變 −5），天平依然平衡。", left: "3x", right: "12" },
    { eq: "x = 12 ÷ 3 = 4", desc: "等號兩邊同除以 3，求得唯一解 x = 4（驗算：3×4+5 = 17 正確）。", left: "x", right: "4" },
  ];
  function draw() {
    const s = steps[step];
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">⚖️ 等量公理天平解方程式模擬器</div>
          <div class="diagram-controls">
            ${steps.map((_, i) => `<button class="sim-btn ${i === step ? "active" : ""}" data-s="${i}">步驟 ${i + 1}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 175" aria-label="等量公理天平">
              <rect width="360" height="175" rx="14" fill="#f0fdf4" />
              <line x1="70" y1="90" x2="290" y2="90" stroke="#0f172a" stroke-width="4" />
              <polygon points="180,90 165,135 195,135" fill="#475569" />
              <rect x="44" y="46" width="90" height="38" rx="8" fill="#0284c7" />
              <text x="89" y="70" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff">${s.left}</text>
              <rect x="226" y="46" width="90" height="38" rx="8" fill="#059669" />
              <text x="271" y="70" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff">${s.right}</text>
              <text x="180" y="160" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0f172a">${s.eq}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>步驟說明</strong>：${s.desc}</p>
            <p class="muted">💡 解方程式最後一定要把求出的 x 代回原式「驗算」，確認左右相等且符合題意！</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { step = Number(b.dataset.s); draw(); }));
  }
  draw();
}

function renderM33Word(el) {
  const problems = [
    { label: "買賣問題", text: "肉鬆麵包比紅豆麵包貴 3 元，買 4 個肉鬆與 5 個紅豆共 129 元。", letX: "設紅豆麵包 x 元，則肉鬆為 (x + 3) 元", eq: "4(x + 3) + 5x = 129 → 9x + 12 = 129 → x = 13", ans: "紅豆 13 元、肉鬆 16 元" },
    { label: "年齡問題", text: "今年爸爸 40 歲、小明 12 歲，幾年後爸爸年齡是小明的 2 倍？", letX: "設 x 年後（兩人都增加 x 歲）", eq: "40 + x = 2(12 + x) → 40 + x = 24 + 2x → x = 16", ans: "16 年後（爸 56 歲、子 28 歲）" },
    { label: "分配問題", text: "發糖果給學生，每人發 5 顆剩 12 顆；若每人發 7 顆則不夠 8 顆。", letX: "設學生有 x 人（糖果總數不變）", eq: "5x + 12 = 7x − 8 → 2x = 20 → x = 10", ans: "學生 10 人、糖果 62 顆" },
  ];
  let idx = 0;
  function draw() {
    const p = problems[idx];
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">📝 應用問題列式翻譯機</div>
          <div class="diagram-controls">
            ${problems.map((x, i) => `<button class="sim-btn ${i === idx ? "active" : ""}" data-i="${i}">${x.label}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 360 170" aria-label="應用問題列式">
              <rect width="360" height="170" rx="14" fill="#fef2f2" />
              <text x="180" y="38" text-anchor="middle" font-size="13.5" font-weight="700" fill="#991b1b">${p.letX}</text>
              <rect x="20" y="54" width="320" height="44" rx="10" fill="#ffffff" stroke="#fca5a5" stroke-width="1.5" />
              <text x="180" y="81" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0f172a">${p.eq}</text>
              <rect x="65" y="112" width="230" height="38" rx="10" fill="#dc2626" />
              <text x="180" y="137" text-anchor="middle" font-size="14.5" font-weight="900" fill="#ffffff">答：${p.ans}</text>
            </svg>
          </div>
          <div class="info-readout">
            <p><strong>題目情境</strong>：${p.text}</p>
            <p class="muted">💡 解題四步驟：① 審題找未知數設 x → ② 依等量關係列式 → ③ 解方程式 → ④ 檢驗合理性（人數、價格不可為負或分數）。</p>
          </div>
        </div>
      </div>`;
    el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { idx = Number(b.dataset.i); draw(); }));
  }
  draw();
}
