// 進み具合と4大管理の計算。Phaser に依存しない。
export const MANAGEMENTS = ['safety', 'quality', 'schedule', 'cost'];
const HOLD_AT = 75; // 4つそろうまで、最後の段階の手前で止まる

export function createSite() {
  return { progress: 0, fixed: { safety: false, quality: false, schedule: false, cost: false }, completed: false };
}

export function fixedCount(state) {
  return MANAGEMENTS.filter(k => state.fixed[k]).length;
}

export function fix(state, key) {
  if (!MANAGEMENTS.includes(key)) throw new Error(`unknown management: ${key}`);
  if (state.fixed[key]) return state;
  return { ...state, fixed: { ...state.fixed, [key]: true } };
}

export function rate(count) {
  return 0.30 + 0.064 * count;
}

export function step(state, dt) {
  if (state.completed) return state;
  const n = fixedCount(state);
  const limit = n === 4 ? 100 : HOLD_AT;
  const progress = Math.min(limit, Math.max(state.progress, state.progress + rate(n) * dt));
  return { ...state, progress, completed: progress >= 100 };
}

export function stageIndex(progress) {
  return Math.min(3, Math.floor(progress / 25));
}
