import { childLogger } from "@/lib/logger";

const log = childLogger({ component: "live-refresh" });

export async function runLiveRefresh(): Promise<void> {
  log.debug("live-refresh tick (stub)");
}
