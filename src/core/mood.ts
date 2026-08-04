export function moodFromHealth(health: number): string {
  if (health >= 85) return '아주 신남';
  if (health >= 65) return '평온함';
  if (health >= 40) return '걱정됨';
  return '지침';
}

export function recommendation(health: number, lintStatus?: string, dirtyFiles?: number): string {
  if (lintStatus === 'failed') return '린트 오류를 고치면 더 건강해질 것 같아!';
  if ((dirtyFiles ?? 0) > 10) return '변경 파일을 정리하고 작은 커밋을 남겨 볼까?';
  if (health < 50) return '테스트를 고치고 잠깐 돌봐 줘!';
  return '좋아! 다음 작업도 함께 해 보자.';
}
