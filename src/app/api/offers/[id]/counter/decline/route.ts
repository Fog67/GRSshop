import { submit } from "@/modules/offers/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return submit(request, "decline", (await context.params).id);
}
