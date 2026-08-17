import { Blocks, Box, ChevronLeft, Search } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { CatalogPayload, decodeCatalogPart, FEATURED_PARTS, PartCategory, PartDefinition } from "../types";
import { useBuilderStore } from "../store/useBuilderStore";
import { useTranslation } from "react-i18next";

type FilterCategory = PartCategory | "all";

const categories: FilterCategory[] = ["featured", "all", "basic", "building", "vehicle", "technic", "minifig", "decorated", "other"];

const PAGE_SIZE = 60;

export function BrickPalette() {
  const { t } = useTranslation();
  const [category, setCategory] = useState<FilterCategory>("featured");
  const [catalog, setCatalog] = useState<PartDefinition[]>([]);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [catalogState, setCatalogState] = useState<"loading" | "ready" | "error">("loading");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const { part, setPart } = useBuilderStore();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}ldraw/catalog.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
        return response.json() as Promise<CatalogPayload>;
      })
      .then((payload) => { setCatalog(payload.parts.map(decodeCatalogPart)); setCatalogState("ready"); })
      .catch((error: unknown) => { if ((error as Error).name !== "AbortError") setCatalogState("error"); });
    return () => controller.abort();
  }, []);

  useEffect(() => setLimit(PAGE_SIZE), [category, deferredQuery]);

  const filtered = useMemo(() => {
    const source = category === "featured" ? FEATURED_PARTS : catalog;
    const matches = source.filter((candidate) => {
      const categoryMatches = category === "featured" || category === "all" || candidate.category === category;
      const queryMatches = !deferredQuery || candidate.file.includes(deferredQuery) || candidate.name.toLowerCase().includes(deferredQuery);
      return categoryMatches && queryMatches;
    });
    if (!deferredQuery) return matches;
    const rank = (candidate: PartDefinition) => {
      const partNumber = candidate.file.replace(/\.dat$/i, "");
      if (partNumber === deferredQuery) return 0;
      if (partNumber.startsWith(deferredQuery)) return 1;
      if (candidate.name.toLowerCase().startsWith(deferredQuery)) return 2;
      if (partNumber.includes(deferredQuery)) return 3;
      return 4;
    };
    return matches.sort((left, right) => rank(left) - rank(right));
  }, [catalog, category, deferredQuery]);

  const visibleParts = filtered.slice(0, limit);

  return (
    <aside className="left-panel panel">
      <div className="panel-heading">
        <div><span className="eyebrow">{t("palette.library")}</span><h2>{t(`palette.categories.${category}`)}</h2></div>
        <button className="panel-collapse" title={t("palette.collapse")}><ChevronLeft size={18} /></button>
      </div>
      <label className="part-search">
        <Search size={15} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("palette.searchPlaceholder")} aria-label={t("palette.searchLabel")} />
      </label>
      <select className="category-select" value={category} onChange={(event) => setCategory(event.target.value as FilterCategory)} aria-label={t("palette.categoryLabel")}>
        {categories.map((item) => <option key={item} value={item}>{t(`palette.categories.${item}`)}</option>)}
      </select>
      <div className="part-results" aria-live="polite">
        {catalogState === "loading" && category !== "featured" && <p className="catalog-message">{t("palette.loading")}</p>}
        {catalogState === "error" && category !== "featured" && <p className="catalog-message error">{t("palette.error")}</p>}
        {visibleParts.map((candidate) => {
          const selected = part.file === candidate.file;
          return (
            <button key={candidate.file} className={`part-row${selected ? " selected" : ""}`} onClick={() => setPart(candidate)} title={`${candidate.name} (${candidate.file})`}>
              <span className="part-symbol"><Box size={18} strokeWidth={1.8} /></span>
              <span className="part-copy"><strong>{candidate.name}</strong><small>{candidate.file.replace(/\.dat$/i, "")} · {candidate.width}×{candidate.depth}</small></span>
            </button>
          );
        })}
        {!visibleParts.length && catalogState !== "loading" && <p className="catalog-message">{t("palette.empty")}</p>}
      </div>
      {limit < filtered.length && <button className="load-more" onClick={() => setLimit((value) => value + PAGE_SIZE)}>{t("palette.loadMore", { count: Math.min(PAGE_SIZE, filtered.length - limit) })}</button>}
      <div className="collection-note"><Blocks size={17} /><div><strong>{catalog.length ? t("palette.officialParts", { count: catalog.length }) : t("palette.fullCatalog")}</strong><span>{t("palette.catalogVersion")}</span></div></div>
    </aside>
  );
}
