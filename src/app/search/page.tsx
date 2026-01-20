import SearchResult from "@/components/search/SearchResult";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";

  return (
    <div className="">
      <SearchResult query={query} />
    </div>
  );
}
