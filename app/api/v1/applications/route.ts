import { NextResponse } from "next/server";

export const runtime = "nodejs";

const CATALOG = [
  { slug: "seo-copilot", name: "SEO Copilot", status: "declared" },
  { slug: "newsletter-generator", name: "Newsletter Generator", status: "declared" },
  { slug: "transcriptor", name: "Transcriptor Editorial", status: "declared" },
  { slug: "distributor", name: "Distribuidor Multicanal", status: "declared" },
  { slug: "factcheck", name: "Fact-check Asistido", status: "declared" },
  { slug: "coverage-hub", name: "Coverage Hub", status: "declared" },
];

export async function GET() {
  return NextResponse.json({ applications: CATALOG });
}
