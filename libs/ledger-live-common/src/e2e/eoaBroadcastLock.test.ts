import fs from "fs";
import os from "os";
import path from "path";
import { withEoaLock, lockDirFor, type EoaLockOptions } from "./eoaBroadcastLock";

const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

describe("withEoaLock", () => {
  let rootDir: string;
  // Fast, deterministic timings: heartbeat/stale far larger than a test's
  // critical section so a live holder is never reclaimed mid-test.
  let opts: EoaLockOptions;

  beforeEach(async () => {
    rootDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "eoa-lock-test-"));
    opts = {
      rootDir,
      staleMs: 10_000,
      heartbeatMs: 10_000,
      acquireTimeoutMs: 5_000,
      minBackoffMs: 2,
      maxBackoffMs: 10,
    };
  });

  afterEach(async () => {
    await fs.promises.rm(rootDir, { recursive: true, force: true });
  });

  it("serializes concurrent holders of the same key (max concurrency 1)", async () => {
    let active = 0;
    let maxActive = 0;
    const order: number[] = [];

    await Promise.all(
      [1, 2, 3, 4, 5].map(i =>
        withEoaLock(
          "ethereum:0xshared",
          async () => {
            active++;
            maxActive = Math.max(maxActive, active);
            await sleep(15);
            order.push(i);
            active--;
          },
          opts,
        ),
      ),
    );

    expect(maxActive).toBe(1);
    expect(order).toHaveLength(5);
  });

  it("does not serialize different keys (they run concurrently)", async () => {
    let started = 0;

    // Each critical section waits until the other has also started. If the lock
    // wrongly serialized different keys, the first would never see the second
    // start and would return 1 — failing the assertion.
    const run = (key: string) =>
      withEoaLock(
        key,
        async () => {
          started++;
          const deadline = Date.now() + 1_500;
          while (Date.now() < deadline) {
            if (started >= 2) break;
            await sleep(5);
          }
          return started;
        },
        opts,
      );

    const [a, b] = await Promise.all([run("ethereum:0xaaa"), run("ethereum:0xbbb")]);
    expect(a).toBe(2);
    expect(b).toBe(2);
  });

  it("releases the lock even when the callback throws", async () => {
    await expect(
      withEoaLock(
        "ethereum:0xthrows",
        async () => {
          throw new Error("boom");
        },
        opts,
      ),
    ).rejects.toThrow("boom");

    // Lock dir must be gone, so the next acquire succeeds immediately.
    await expect(fs.promises.stat(lockDirFor("ethereum:0xthrows", rootDir))).rejects.toMatchObject({
      code: "ENOENT",
    });

    const result = await withEoaLock("ethereum:0xthrows", async () => "ok", opts);
    expect(result).toBe("ok");
  });

  it("reclaims a stale lock left behind by a dead holder", async () => {
    const key = "ethereum:0xstale";
    const dir = lockDirFor(key, rootDir);

    // Simulate a crashed holder: a lock dir with an old mtime and no heartbeat.
    await fs.promises.mkdir(dir, { recursive: true });
    const past = new Date(Date.now() - 60_000);
    await fs.promises.utimes(dir, past, past);

    let ran = false;
    await withEoaLock(
      key,
      async () => {
        ran = true;
      },
      { ...opts, staleMs: 50 },
    );

    expect(ran).toBe(true);
  });

  it("times out if the lock is held and never goes stale", async () => {
    const key = "ethereum:0xheld";
    // Pre-create a fresh lock dir (mtime = now) so it is never stale within the
    // short acquire window.
    await fs.promises.mkdir(lockDirFor(key, rootDir), { recursive: true });

    await expect(
      withEoaLock(key, async () => "unreachable", {
        ...opts,
        staleMs: 10_000,
        acquireTimeoutMs: 200,
      }),
    ).rejects.toThrow(/timed out/i);
  });
});
