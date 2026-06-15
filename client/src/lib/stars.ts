/** 算法与 PRD.md F2.1、根目录 index.html stars() 一致。 */
export function getFilledStars(score: number): number {
  return Math.max(1, Math.min(5, Math.round(score / 20)));
}
