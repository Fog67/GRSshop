import { submit } from "@/modules/offers/http";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function GET() {
  const id = (await auth())?.user?.id;
  if (!id) return new Response(null, { status: 401 });
  return Response.json(await db.order.findMany({ where: { OR: [{ buyerId: id }, { sellerId: id }] }, orderBy: { createdAt: "desc" } }));
}

export async function POST(request: Request) {
  return submit(request, "buy");
}
