import { describe, expect, it } from 'vitest';
import { calculateHealth, calculateXpReward } from '../src/core/scoring.js';
import { levelFromXp } from '../src/core/progression.js';
import type { CommandResult } from '../src/core/types.js';

const passed: CommandResult = { status: 'passed', durationMs: 1, exitCode: 0 };
const failed: CommandResult = { status: 'failed', durationMs: 1, exitCode: 1, errorCount: 4 };

describe('점수와 성장', () => {
  it('성공한 모든 검사는 체력과 XP를 올린다', () => {
    expect(calculateHealth({ test: passed, lint: passed, dirtyFiles: 0, lastCommitAgeHours: 1 })).toBe(95);
    expect(calculateXpReward({ test: passed, lint: passed, dirtyFiles: 0, lastCommitAgeHours: 1 }, true)).toBe(50);
  });
  it('실패, 오래된 커밋, 변경 파일은 체력을 낮춘다', () => {
    expect(calculateHealth({ test: failed, lint: failed, dirtyFiles: 12, lastCommitAgeHours: 72 })).toBeLessThan(30);
  });
  it('같은 결과는 XP를 다시 지급하지 않고 레벨은 결정적이다', () => {
    expect(calculateXpReward({ test: passed, lint: passed, dirtyFiles: 0, lastCommitAgeHours: null }, false)).toBe(0);
    expect(levelFromXp(0)).toBe(1); expect(levelFromXp(100)).toBe(2); expect(levelFromXp(400)).toBe(3);
  });
});
