import { appConfig } from "@/lib/config";
import { runCronJob } from "./jobs";

const jobs = [
  { name: "indices" as const, intervalMs: appConfig.refreshIntervalMs },
  { name: "fii-dii" as const, intervalMs: 15 * 60 * 1000 },
  { name: "news-sentiment" as const, intervalMs: 10 * 60 * 1000 }
];

export function startScheduler() {
  return jobs.map((job) => setInterval(() => {
    runCronJob(job.name).catch((error) => console.error(`[cron:${job.name}]`, error));
  }, job.intervalMs));
}
