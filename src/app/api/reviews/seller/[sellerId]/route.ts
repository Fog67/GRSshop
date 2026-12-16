import { reviewsFor } from "@/modules/offers/http";
export async function GET(_request: Request, context: { params: Promise<{ sellerId: string }> }) {
  return Response.json(await reviewsFor({ targetSellerId: (await context.params).sellerId }));
}
