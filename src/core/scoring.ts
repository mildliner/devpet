import type { CommandResult } from './types.js';

export interface ScoreInput {
  test: CommandResult;
  lint: CommandResult;
  dirtyFiles: number;
  lastCommitAgeHours: number | null;
}

export const clamp = (value: number, min = 0, max = 100): number => Math.min(max, Math.max(min, value));

/** 현재 검사 결과만으로 체력을 계산해, 이전 상태나 UI와 독립적으로 테스트할 수 있다. */
export function calculateHealth(input: ScoreInput): number {
  let health = 70;
  health += input.test.status === 'passed' ? 15 : input.test.status === 'failed' || input.test.status === 'timed_out' ? -30 : 0;
  health += input.lint.status === 'passed' ? 10 : input.lint.status === 'failed' || input.lint.status === 'timed_out'
    ? -Math.min(30, Math.max(1, input.lint.errorCount ?? 1) * 4) : 0;
  health -= Math.min(15, Math.floor(input.dirtyFiles / 3));
  if (input.lastCommitAgeHours !== null && input.lastCommitAgeHours > 24) {
    health -= Math.min(15, 5 + Math.floor((input.lastCommitAgeHours - 24) / 24) * 5);
  }
  return clamp(health);
}

/** 같은 관측값에는 보상을 주지 않아 반복 실행으로 XP를 쌓지 못하게 한다. */
export function calculateXpReward(input: ScoreInput, isNewResult: boolean): number {
  if (!isNewResult) return 0;
  let reward = 0;
  if (input.test.status === 'passed') reward += 20;
  if (input.lint.status === 'passed') reward += 15;
  if (input.test.status === 'passed' && input.lint.status === 'passed') reward += 15;
  return reward;
}
