import { NextRequest, NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
import { toErrorResponse } from "@/lib/errors/service-error";
import { runCronJob, type CronJobName } from "@/lib/cron/jobs";

export async function POST(request: NextRequest) {
  try {
    if (appConfig.cronSecret && request.headers.get("x-cron-secret") !== appConfig.cronSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const job = (request.nextUrl.searchParams.get("job") ?? "indices") as CronJobName;
    return NextResponse.json(await runCronJob(job, Object.fromEntries(request.nextUrl.searchParams.entries())));
  } catch (error) {
    const response = toErrorResponse(error);
    return NextResponse.json(response, { status: response.status });
  }
}
