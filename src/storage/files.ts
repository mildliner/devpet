import { copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PetConfig, PetState } from '../core/types.js';

const dir = (root: string) => join(root, '.devpet');
const configPath = (root: string) => join(dir(root), 'config.json');
const statePath = (root: string) => join(dir(root), 'state.json');

function isConfig(value: unknown): value is PetConfig {
  const item = value as Partial<PetConfig>;
  const scripts = item.scripts;
  // 스크립트 이름을 제한해 수정된 config도 명령 인자 경계를 넘지 못하게 한다.
  const validScript = (name: unknown) => name === undefined || (typeof name === 'string' && /^[A-Za-z0-9:_-]+$/.test(name));
  return !!item && item.version === 1 && typeof item.petName === 'string' && !!scripts && typeof item.timeoutMs === 'number'
    && validScript(scripts.test) && validScript(scripts.lint);
}
function isState(value: unknown): value is PetState {
  const item = value as Partial<PetState>;
  return !!item && item.version === 1 && typeof item.petName === 'string' && typeof item.xp === 'number' && typeof item.health === 'number' && typeof item.updatedAt === 'string';
}

export async function saveConfig(root: string, config: PetConfig): Promise<void> {
  if (!isConfig(config)) throw new Error('설정 형식이 올바르지 않습니다.');
  await mkdir(dir(root), { recursive: true });
  await writeFile(configPath(root), JSON.stringify(config, null, 2) + '\n', 'utf8');
}
export async function loadConfig(root: string): Promise<PetConfig | null> {
  try { const value: unknown = JSON.parse(await readFile(configPath(root), 'utf8')); return isConfig(value) ? value : null; } catch { return null; }
}
export async function loadState(root: string, petName: string): Promise<PetState> {
  const path = statePath(root);
  try {
    const value: unknown = JSON.parse(await readFile(path, 'utf8'));
    if (isState(value)) return value;
    throw new Error('schema');
  } catch (error) {
    if (existsSync(path)) await copyFile(path, `${path}.corrupt-${Date.now()}`);
    return { version: 1, petName, xp: 0, health: 70, updatedAt: new Date().toISOString() };
  }
}
/** 임시 파일을 같은 디렉터리에서 교체해 중간에 종료돼도 기존 상태를 최대한 보존한다. */
export async function saveState(root: string, state: PetState): Promise<void> {
  if (!isState(state)) throw new Error('상태 형식이 올바르지 않습니다.');
  await mkdir(dir(root), { recursive: true });
  const path = statePath(root); const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(state, null, 2) + '\n', 'utf8');
  await rename(temporary, path);
}
