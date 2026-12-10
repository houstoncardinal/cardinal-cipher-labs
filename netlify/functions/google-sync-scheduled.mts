// Scheduled: refreshes Search Console + Analytics data and insights every morning (6:15am Houston).
import { googleConfigured, getConnection, syncAll } from "../lib/google";

export const config = { schedule: "15 11 * * *" };

export default async () => {
  if (!(await googleConfigured()) || !(await getConnection())) return new Response("not connected");
  const r = await syncAll().catch((e) => ({ status: "error", errors: [e.message] }));
  console.log("google sync", JSON.stringify(r));
  return new Response(JSON.stringify(r));
};
