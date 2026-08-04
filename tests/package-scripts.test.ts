import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectScripts } from '../src/adapters/package-scripts.js';

const folders: string[] = [];
afterEach(async () => { await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true }))); });
describe('package script 감지', () => {
  it('문자열 test와 lint만 감지한다', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'devpet-')); folders.push(folder);
    await writeFile(join(folder, 'package.json'), JSON.stringify({ scripts: { test: 'vitest', lint: 'eslint .', bad: 3 } }));
    await expect(detectScripts(folder)).resolves.toEqual({ test: 'test', lint: 'lint' });
  });
  it('package.json이 없으면 빈 결과를 반환한다', async () => { await expect(detectScripts('not-a-real-folder')).resolves.toEqual({}); });
});
