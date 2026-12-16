import { submit } from "@/modules/offers/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return submit(request, "accept", (await context.params).id);
}
