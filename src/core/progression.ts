/** 레벨 요구 XP는 일정한 제곱식으로 계산해 저장된 레벨 없이도 항상 재현된다. */
export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForNextLevel(xp: number): number {
  const nextLevel = levelFromXp(xp) + 1;
  return (nextLevel - 1) ** 2 * 100;
}
