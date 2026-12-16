import { submit } from "@/modules/offers/http";

export async function POST(request: Request) {
  return submit(request, "review");
}
