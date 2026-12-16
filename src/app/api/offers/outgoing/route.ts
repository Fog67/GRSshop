import { offersResponse } from "@/modules/offers/http";
export async function GET() { return offersResponse(false); }
