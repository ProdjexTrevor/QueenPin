import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { runIngest } from "@/lib/ingest";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Called by the Vercel scheduled job each morning.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }
  const report = await runIngest();
  revalidatePath("/", "layout");
  return NextResponse.json(report);
}
