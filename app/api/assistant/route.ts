import { processAssistant } from "./processAssistant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request
) {
  return processAssistant(request);
}