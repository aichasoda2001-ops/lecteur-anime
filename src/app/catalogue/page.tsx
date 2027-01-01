import HomeCatalog from "../home-catalog";

export default async function CataloguePage({
  searchParams,
}: PageProps<"/catalogue">) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";

  return <HomeCatalog key={query} initialQuery={query} />;
}
