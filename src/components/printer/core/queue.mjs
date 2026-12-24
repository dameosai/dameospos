import { ERROR_CODES, JOB_STATUS, PrinterError } from "./types.mjs";

function makeJobId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Reliable serialized print queue.
 * - Unique job IDs
 * - Timeouts per job
 * - Never auto-retries when delivery is uncertain (partial write risk)
 * - Reports "transmitted" rather than claiming physical paper output
 */
export class PrintQueue {
  constructor({ timeoutMs = 15000, maxRetries = 0 } = {}) {
    this.timeoutMs = timeoutMs;
    this.maxRetries = maxRetries;
    this.running = false;
    this.jobs = [];
  }

  enqueue(task, meta = {}) {
    const id = makeJobId();
    const job = {
      id,
      status: JOB_STATUS.QUEUED,
      attempts: 0,
      meta,
      error: null,
      createdAt: new Date().toISOString(),
    };
    this.jobs.push(job);
    if (this.running) {
      return Promise.reject(new PrinterError(ERROR_CODES.BUSY, "Another printer operation is in progress."));
    }
    this.running = true;
    return this._run(job, task).finally(() => {
      this.running = false;
    });
  }

  async _run(job, task) {
    job.status = JOB_STATUS.SENDING;
    while (true) {
      job.attempts += 1;
      let timer;
      try {
        const result = await Promise.race([
          task(job),
          new Promise((_, reject) => {
            timer = setTimeout(
              () => reject(new PrinterError(ERROR_CODES.TIMEOUT, "Print job timed out.")),
              this.timeoutMs,
            );
          }),
        ]);
        job.status = JOB_STATUS.TRANSMITTED;
        return { jobId: job.id, status: job.status, result };
      } catch (err) {
        clearTimeout(timer);
        job.error = err;
        const uncertain = err?.code === ERROR_CODES.DELIVERY_UNCERTAIN || /partial/i.test(err?.message || "");
        if (uncertain) {
          job.status = JOB_STATUS.UNCERTAIN;
          throw err;
        }
        if (job.attempts > this.maxRetries) {
          job.status = JOB_STATUS.FAILED;
          throw err;
        }
      } finally {
        clearTimeout(timer);
      }
    }
  }
}
