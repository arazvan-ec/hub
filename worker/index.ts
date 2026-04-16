import { childLogger } from "@/lib/logger";
import { runLiveRefresh } from "@/lib/live-refresh/run";

const log = childLogger({ service: "worker" });

const INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS ?? 60_000);

let shuttingDown = false;

async function tick() {
  if (shuttingDown) return;
  try {
    await runLiveRefresh();
  } catch (error) {
    log.error({ error }, "worker tick failed");
  }
}

async function main() {
  log.info({ intervalMs: INTERVAL_MS }, "worker starting");

  await tick();
  const timer = setInterval(tick, INTERVAL_MS);

  const shutdown = (signal: string) => {
    log.info({ signal }, "worker shutting down");
    shuttingDown = true;
    clearInterval(timer);
    setTimeout(() => process.exit(0), 500);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((error) => {
  log.fatal({ error }, "worker crashed");
  process.exit(1);
});
