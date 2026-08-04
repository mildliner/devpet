import type { PetState } from '../core/types.js';
import { levelFromXp } from '../core/progression.js';
import { moodFromHealth, recommendation } from '../core/mood.js';

const mark = (status?: string) => status === 'passed' ? '✓' : status === 'failed' || status === 'timed_out' ? '!' : '-';
const age = (hours: number | null | undefined) => hours === null || hours === undefined ? '기록 없음' : hours < 1 ? '1시간 미만 전' : `${Math.floor(hours)}시간 전`;

export function renderStatus(state: PetState, useColor: boolean): string {
  const check = state.lastCheck;
  const name = state.petName;
  const color = (code: number, value: string) => useColor ? `\u001b[${code}m${value}\u001b[0m` : value;
  const health = color(state.health >= 65 ? 32 : 31, `${state.health}/100`);
  const lines = [
    `┌─ ${name}의 상태 ─────────────┐`,
    '│  /\\_/\\                    │',
    `│ ( •̀ᴗ•́ )و   Lv. ${levelFromXp(state.xp)}         │`,
    '│                            │',
    `│ 코드 체력       ${health.padEnd(12)}│`,
    `│ 기분            ${moodFromHealth(state.health).padEnd(12)}│`,
    `│ 경험치          ${String(state.xp).padEnd(12)}│`,
    `│ 테스트          ${(check ? `${check.test.status} ${mark(check.test.status)}` : '아직 검사 안 함').padEnd(12)}│`,
    `│ 린트            ${(check ? `${check.lint.status} ${mark(check.lint.status)}` : '아직 검사 안 함').padEnd(12)}│`,
    `│ 변경 파일        ${String(check?.dirtyFiles ?? 0).padEnd(12)}│`,
    `│ 마지막 커밋      ${age(check?.lastCommitAgeHours).padEnd(12)}│`,
    '└────────────────────────────┘',
    '',
    `${name}: "${recommendation(state.health, check?.lint.status, check?.dirtyFiles)}"`,
  ];
  return lines.join('\n');
}
