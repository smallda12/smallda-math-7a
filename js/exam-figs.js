// 數學 1 上歷屆會考／素養題專用原創 SVG 附圖
export function getMathExamSvg(type) {
  const map = {
    "numline-abcd": `
      <svg viewBox="0 0 360 90" style="max-width:360px;width:100%;display:block;margin:8px 0;" aria-label="數線點位置圖">
        <rect width="360" height="90" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
        <line x1="25" y1="52" x2="335" y2="52" stroke="#0f172a" stroke-width="2" />
        <polygon points="340,52 330,47 330,57" fill="#0f172a" />
        <line x1="180" y1="44" x2="180" y2="60" stroke="#0f172a" stroke-width="2" />
        <text x="180" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">0</text>
        <circle cx="80" cy="52" r="5" fill="#0284c7" />
        <text x="80" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#0284c7">A(a)</text>
        <circle cx="135" cy="52" r="5" fill="#0284c7" />
        <text x="135" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#0284c7">B(b)</text>
        <circle cx="220" cy="52" r="5" fill="#d97706" />
        <text x="220" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">C(c)</text>
        <circle cx="290" cy="52" r="5" fill="#d97706" />
        <text x="290" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">D(d)</text>
      </svg>`,
    "balance-eq": `
      <svg viewBox="0 0 320 110" style="max-width:320px;width:100%;display:block;margin:8px 0;" aria-label="天平平衡示意圖">
        <rect width="320" height="110" rx="10" fill="#f0fdf4" stroke="#bbf7d0" />
        <line x1="55" y1="68" x2="265" y2="68" stroke="#0f172a" stroke-width="3" />
        <polygon points="160,68 148,98 172,98" fill="#475569" />
        <rect x="40" y="34" width="84" height="30" rx="6" fill="#0284c7" />
        <text x="82" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">2x + 3</text>
        <rect x="196" y="34" width="84" height="30" rx="6" fill="#059669" />
        <text x="238" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">x + 11</text>
      </svg>`,
  };
  return map[type] || "";
}
