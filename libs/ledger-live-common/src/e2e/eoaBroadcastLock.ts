import fs from "fs";
import os from "os";
import path from "path";

const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

const isErrnoException = (err: unknown): err is NodeJS.ErrnoException =>
  typeof err === "object" && err !== null && "code" in err;

/**
 * Cross-process mutex for E2E transaction broadcasts.
 *
 * Playwright runs each worker as a separate OS process, so an in-memory mutex
 * (a module-level promise chain, `async-mutex`, …) only serializes within a
 * single worker — every worker imports its own copy with its own state. To
 * serialize across workers we need the lock state to live outside any heap, on
 * a medium all workers on the runner can see: the filesystem.
 *
 * The lock is a directory created with `fs.mkdir`, which is atomic and fails
 * with `EEXIST` if it already exists — exactly the compare-and-swap we need.
 * Whoever wins the `mkdir` holds the lock; others spin with randomized backoff.
 * A heartbeat keeps the lock's mtime fresh while the holder is alive, so a slow
 * but live holder (a 120s `--wait-confirmation` broadcast) is never mistaken
 * for a crashed one; a holder that dies leaves a stale mtime and the lock is
 * reclaimed after {@link DEFAULT_STALE_MS}.
 *
 * Keyed by EOA so unrelated accounts/chains keep broadcasting in parallel.
 */

/** How old a lock's mtime may get before its holder is presumed dead. */
export const DEFAULT_STALE_MS = 30_000;
/** How often a live holder refreshes the lock mtime. Must be ≪ stale. */
export const DEFAULT_HEARTBEAT_MS = 5_000;
/** Max time to wait to acquire before giving up (covers a queue of ~120s broadcasts). */
export const DEFAULT_ACQUIRE_TIMEOUT_MS = 600_000;
const DEFAULT_MIN_BACKOFF_MS = 100;
const DEFAULT_MAX_BACKOFF_MS = 500;

export type EoaLockOptions = {
  /** Directory holding all lock dirs. Defaults to a shared tmpdir folder. */
  rootDir?: string;
  staleMs?: number;
  heartbeatMs?: number;
  acquireTimeoutMs?: number;
  minBackoffMs?: number;
  maxBackoffMs?: number;
};

const defaultRootDir = (): string => path.join(os.tmpdir(), "ll-e2e-locks");

const sanitize = (key: string): string => key.replace(/[^a-zA-Z0-9._-]/g, "_");

/** Absolute path of the lock directory for a key. Exported for tests. */
export function lockDirFor(key: string, rootDir: string = defaultRootDir()): string {
  return path.join(rootDir, sanitize(key));
}

/**
 * Run `fn` while holding an exclusive cross-process lock for `key`.
 * The lock is always released, even if `fn` throws.
 */
export async function withEoaLock<T>(
  key: string,
  fn: () => Promise<T>,
  options: EoaLockOptions = {},
): Promise<T> {
  const rootDir = options.rootDir ?? defaultRootDir();
  const staleMs = options.staleMs ?? DEFAULT_STALE_MS;
  const heartbeatMs = options.heartbeatMs ?? DEFAULT_HEARTBEAT_MS;
  const acquireTimeoutMs = options.acquireTimeoutMs ?? DEFAULT_ACQUIRE_TIMEOUT_MS;
  const minBackoffMs = options.minBackoffMs ?? DEFAULT_MIN_BACKOFF_MS;
  const maxBackoffMs = options.maxBackoffMs ?? DEFAULT_MAX_BACKOFF_MS;

  const lockDir = lockDirFor(key, rootDir);
  await fs.promises.mkdir(rootDir, { recursive: true });

  const start = Date.now();
  // Acquire: spin on the atomic mkdir until we win it, reclaiming stale locks.
  for (;;) {
    try {
      await fs.promises.mkdir(lockDir); // non-recursive → throws EEXIST if held
      break;
    } catch (err) {
      if (!isErrnoException(err) || err.code !== "EEXIST") throw err;

      if (Date.now() - start > acquireTimeoutMs) {
        throw new Error(
          `withEoaLock: timed out after ${acquireTimeoutMs}ms acquiring lock for "${key}"`,
          { cause: err },
        );
      }

      // Held by someone else — reclaim it only if its holder looks dead.
      try {
        const { mtimeMs } = await fs.promises.stat(lockDir);
        if (Date.now() - mtimeMs > staleMs) {
          await fs.promises.rm(lockDir, { recursive: true, force: true });
          continue; // retry mkdir immediately
        }
      } catch {
        continue; // lock vanished between mkdir and stat — retry immediately
      }

      const backoff = minBackoffMs + Math.random() * (maxBackoffMs - minBackoffMs);
      await sleep(backoff);
    }
  }

  // Hold: refresh mtime so a live-but-slow holder is never seen as stale.
  const heartbeat = setInterval(() => {
    const now = new Date();
    fs.promises.utimes(lockDir, now, now).catch(() => {});
  }, heartbeatMs);
  heartbeat.unref?.();

  try {
    return await fn();
  } finally {
    clearInterval(heartbeat);
    try {
      await fs.promises.rm(lockDir, { recursive: true, force: true });
    } catch (err) {
      console.warn(`withEoaLock: failed to release lock for "${key}"`, err);
    }
  }
}
