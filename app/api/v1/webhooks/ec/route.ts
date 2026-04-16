import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { childLogger } from "@/lib/logger";

export const runtime = "nodejs";

const log = childLogger({ route: "webhooks/ec" });

const EcEventSchema = z.object({
  eventType: z.string().min(1),
  source: z.string().min(1).default("ec"),
  payload: z.record(z.unknown()).default({}),
});

function verifySignature(request: NextRequest, rawBody: string): boolean {
  const secret = process.env.EC_WEBHOOK_SECRET;
  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }
  const provided = request.headers.get("x-ec-signature");
  return provided === secret;
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  if (!verifySignature(request, rawBody)) {
    log.warn("rejected webhook: invalid signature");
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let parsed: z.infer<typeof EcEventSchema>;
  try {
    parsed = EcEventSchema.parse(JSON.parse(rawBody));
  } catch (error) {
    log.warn({ error }, "rejected webhook: invalid payload");
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  log.info(
    { eventType: parsed.eventType, source: parsed.source },
    "received EC event",
  );

  return NextResponse.json({ accepted: true, eventType: parsed.eventType });
}
