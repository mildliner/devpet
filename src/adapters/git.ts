import { runCommand } from './process-runner.js';

export async function inspectGit(root: string): Promise<{ dirtyFiles: number; lastCommitAgeHours: number | null }> {
  const status = await runCommand('git', ['status', '--porcelain'], root, 10_000);
  const dirtyFiles = status.status === 'passed' ? (status.message ?? '').split(/\r?\n/).filter(Boolean).length : 0;
  const date = await runCommand('git', ['log', '-1', '--format=%ct'], root, 10_000);
  const timestamp = Number((date.message ?? '').trim());
  const lastCommitAgeHours = Number.isFinite(timestamp) && timestamp > 0 ? Math.max(0, (Date.now() / 1000 - timestamp) / 3600) : null;
  return { dirtyFiles, lastCommitAgeHours };
}
