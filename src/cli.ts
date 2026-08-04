#!/usr/bin/env node
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { detectScripts } from './adapters/package-scripts.js';
import { inspectGit } from './adapters/git.js';
import { runCommand } from './adapters/process-runner.js';
import { calculateHealth, calculateXpReward } from './core/scoring.js';
import type { CommandResult, PetConfig } from './core/types.js';
import { loadConfig, loadState, saveConfig, saveState } from './storage/files.js';
import { renderStatus } from './ui/status.js';

const root = process.cwd();
const args = process.argv.slice(2);
const command = args[0];
const noColor = Boolean(process.env.NO_COLOR) || !output.isTTY;

async function petName(): Promise<string> {
  const index = args.indexOf('--name');
  if (index >= 0 && args[index + 1]?.trim()) return args[index + 1].trim().slice(0, 30);
  if (!input.isTTY) return '모카';
  const reader = createInterface({ input, output });
  const answer = await reader.question('펫 이름은 무엇인가요? (기본값: 모카) ');
  reader.close();
  return answer.trim().slice(0, 30) || '모카';
}

async function init(): Promise<void> {
  const name = await petName();
  const scripts = await detectScripts(root);
  const config: PetConfig = { version: 1, petName: name, scripts, timeoutMs: 120_000 };
  await saveConfig(root, config);
  await saveState(root, await loadState(root, name));
  console.log(`${name}을(를) 맞이했어요! 감지된 검사: 테스트 ${scripts.test ? '✓' : '-'}, 린트 ${scripts.lint ? '✓' : '-'}`);
  console.log('.devpet/state.json은 .gitignore에 추가하세요. 이 저장소의 .gitignore 예시도 참고할 수 있어요.');
}

async function check(): Promise<void> {
  const config = await loadConfig(root);
  if (!config) throw new Error('설정을 찾지 못했습니다. 먼저 devpet init을 실행하세요.');
  const state = await loadState(root, config.petName);
  // Windows의 .cmd 파일은 Node spawn으로 직접 실행할 수 없으므로 cmd.exe에 인자 배열로 전달한다.
  const npmCommand = process.platform === 'win32' ? (process.env.ComSpec ?? 'cmd.exe') : 'npm';
  const npmArgs = (script: string) => process.platform === 'win32'
    ? ['/d', '/s', '/c', 'npm.cmd', 'run', script]
    : ['run', script];
  const skipped = (): CommandResult => ({ status: 'skipped', durationMs: 0, exitCode: null, message: 'package.json 스크립트가 없습니다.' });
  const test = config.scripts.test ? await runCommand(npmCommand, npmArgs(config.scripts.test), root, config.timeoutMs) : skipped();
  const lint = config.scripts.lint ? await runCommand(npmCommand, npmArgs(config.scripts.lint), root, config.timeoutMs) : skipped();
  const git = await inspectGit(root);
  const scoreInput = { test, lint, ...git };
  const fingerprint = JSON.stringify({ test: test.status, lint: lint.status, lintErrors: lint.errorCount ?? 0, ...git });
  const reward = calculateXpReward(scoreInput, state.lastRewardFingerprint !== fingerprint);
  const next = { ...state, health: calculateHealth(scoreInput), xp: state.xp + reward, updatedAt: new Date().toISOString(), lastRewardFingerprint: fingerprint,
    lastCheck: { at: new Date().toISOString(), test, lint, ...git, fingerprint } };
  await saveState(root, next);
  console.log(`${config.petName} 검사 완료: 체력 ${next.health}/100, XP +${reward}`);
  console.log(renderStatus(next, !noColor));
}

async function status(): Promise<void> {
  const config = await loadConfig(root);
  if (!config) throw new Error('설정을 찾지 못했습니다. 먼저 devpet init을 실행하세요.');
  console.log(renderStatus(await loadState(root, config.petName), !noColor));
}

function help(): void { console.log('사용법: devpet <init|check|status> [--name 이름]'); }
try {
  if (command === 'init') await init(); else if (command === 'check') await check(); else if (command === 'status') await status(); else help();
} catch (error) { console.error(`DevPet 오류: ${error instanceof Error ? error.message : String(error)}`); process.exitCode = 1; }
