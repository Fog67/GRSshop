import CatalogPage from "../catalog/page";
import type { SearchParams } from "@/modules/catalog/types";

export const dynamic = "force-dynamic";

export default function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return CatalogPage({ searchParams });
}
