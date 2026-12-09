// 數學 1 上互動模擬器與會考向量配圖路由
import { mountMathSim } from "./sims-math.js";
import { mountKitSim } from "./sims-kit.js";
import { getMathExamSvg } from "./exam-figs.js";

export function mountSimulator(container, type) {
  if (!container) return;
  if (mountMathSim(container, type)) return;
  mountKitSim(container, type);
}

export function getExamSvg(type) {
  return getMathExamSvg(type);
}
