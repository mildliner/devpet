import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

interface PackageJson { scripts?: Record<string, unknown> }

/** package.json의 scripts만 읽어 실행 가능한 검사 이름을 안전하게 감지한다. */
export async function detectScripts(root: string): Promise<{ test?: string; lint?: string }> {
  try {
    const parsed = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as PackageJson;
    const scripts = parsed.scripts ?? {};
    return {
      test: typeof scripts.test === 'string' ? 'test' : undefined,
      lint: typeof scripts.lint === 'string' ? 'lint' : undefined,
    };
  } catch {
    return {};
  }
}
