import { spawn } from 'node:child_process';
import type { CommandResult } from '../core/types.js';

/** 셸을 거치지 않고 명령과 인자를 분리해 실행해 사용자 입력이 해석되지 않게 한다. */
export function runCommand(command: string, args: string[], cwd: string, timeoutMs: number): Promise<CommandResult> {
  return new Promise((resolve) => {
    const started = Date.now();
    let output = '';
    let timedOut = false;
    const child = spawn(command, args, { cwd, shell: false, windowsHide: true });
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.stdout?.on('data', (chunk: Buffer) => { output += chunk.toString(); });
    child.stderr?.on('data', (chunk: Buffer) => { output += chunk.toString(); });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ status: 'unavailable', durationMs: Date.now() - started, exitCode: null, message: error.message });
    });
    child.on('close', (exitCode) => {
      clearTimeout(timer);
      if (timedOut) return resolve({ status: 'timed_out', durationMs: Date.now() - started, exitCode: null, message: `시간 제한(${timeoutMs}ms)을 초과했습니다.` });
      const errorCount = extractErrorCount(output);
      resolve({ status: exitCode === 0 ? 'passed' : 'failed', durationMs: Date.now() - started, exitCode, errorCount, message: output.slice(-500) || undefined });
    });
  });
}

function extractErrorCount(output: string): number | undefined {
  const match = output.match(/(\d+)\s+(?:error|errors|문제)/i) ?? output.match(/(\d+)\s+problems?/i);
  return match ? Number(match[1]) : undefined;
}
