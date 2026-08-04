export type CheckStatus = 'passed' | 'failed' | 'skipped' | 'timed_out' | 'unavailable';

export interface CommandResult {
  status: CheckStatus;
  durationMs: number;
  exitCode: number | null;
  errorCount?: number;
  message?: string;
}

export interface PetConfig {
  version: 1;
  petName: string;
  scripts: { test?: string; lint?: string };
  timeoutMs: number;
}

export interface PetState {
  version: 1;
  petName: string;
  xp: number;
  health: number;
  updatedAt: string;
  lastCheck?: {
    at: string;
    test: CommandResult;
    lint: CommandResult;
    dirtyFiles: number;
    lastCommitAgeHours: number | null;
    fingerprint: string;
  };
  lastRewardFingerprint?: string;
}
