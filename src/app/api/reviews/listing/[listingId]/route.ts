import { reviewsFor } from "@/modules/offers/http";
export async function GET(_request: Request, context: { params: Promise<{ listingId: string }> }) {
  return Response.json(await reviewsFor({ listingId: (await context.params).listingId }));
}
