import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import ItemCard from "../components/ItemCard";
import SkeletonCard from "../components/skeletons/SkeletonCard";
import { ArrowLeft, Search } from "lucide-react";
import { ITEM_CATEGORIES } from "../config/categories";

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(params.get("query") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [type, setType] = useState(params.get("type") || "");

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(params.get("query") || "");
    setCategory(params.get("category") || "");
    setLocation(params.get("location") || "");
    setType(params.get("type") || "");
  }, [params]);

  const hasActiveFilters = Boolean(
    query.trim() || category || location.trim() || type
  );

  /* 🔍 Fetch search / filter results */
  useEffect(() => {
    async function searchItems() {
      if (!hasActiveFilters) {
        setResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await api.get("/items", {
          params: {
            search: query.trim() || undefined,
            category: category || undefined,
            location: location.trim() || undefined,
            type: type || undefined,
            limit: 100,
          },
        });
        setResults(res.data?.items || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    searchItems();
  }, [query, category, location, type, hasActiveFilters]);

  const syncParams = (next = {}) => {
    const nextQuery = next.query !== undefined ? next.query : query;
    const nextCat = next.category !== undefined ? next.category : category;
    const nextLoc = next.location !== undefined ? next.location : location;
    const nextType = next.type !== undefined ? next.type : type;

    const nextParams = new URLSearchParams();
    if (nextQuery.trim()) nextParams.set("query", nextQuery.trim());
    if (nextCat) nextParams.set("category", nextCat);
    if (nextLoc.trim()) nextParams.set("location", nextLoc.trim());
    if (nextType) nextParams.set("type", nextType);
    setParams(nextParams);
  };

  /* ⏎ ENTER key → search */
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      syncParams();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="
            p-2 rounded-full
            hover:bg-gray-200 dark:hover:bg-cardDark
            transition
          "
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-3xl font-bold">
          Search Results
        </h1>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-8">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search lost or found items..."
            className="
              w-full pl-10 pr-4 py-3 rounded-xl
              bg-white dark:bg-cardDark
              border border-gray-300 dark:border-borderDark
              text-gray-900 dark:text-textLight
              focus:outline-none focus:ring-2 focus:ring-blue-500
            "
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            const val = e.target.value;
            setCategory(val);
            syncParams({ category: val });
          }}
          className="
            md:col-span-3 px-4 py-3 rounded-xl
            bg-white dark:bg-cardDark
            border border-gray-300 dark:border-borderDark
            text-gray-900 dark:text-textLight
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        >
          <option value="">All Categories</option>
          {ITEM_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Location..."
          className="
            md:col-span-2 px-4 py-3 rounded-xl
            bg-white dark:bg-cardDark
            border border-gray-300 dark:border-borderDark
            text-gray-900 dark:text-textLight
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        />

        <select
          value={type}
          onChange={(e) => {
            const val = e.target.value;
            setType(val);
            syncParams({ type: val });
          }}
          className="
            md:col-span-2 px-4 py-3 rounded-xl
            bg-white dark:bg-cardDark
            border border-gray-300 dark:border-borderDark
            text-gray-900 dark:text-textLight
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        >
          <option value="">All Status</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
      </div>

      {/* LOADING SKELETON */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      )}

      {/* NO RESULTS UI */}
      {!loading && results.length === 0 && hasActiveFilters && (
        <div className="
          flex flex-col items-center justify-center
          text-center py-16
        ">
          <div className="text-6xl mb-4 text-gray-400 dark:text-gray-500">
            🔍
          </div>

          <h2 className="text-2xl font-semibold mb-2">
            No items found
          </h2>

          <p className="text-gray-600 dark:text-textMuted max-w-md">
            We couldn’t find anything matching your search or selected filters.
            Try adjusting your category, location, or keywords.
          </p>
        </div>
      )}

      {/* RESULTS */}
      {!loading && results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {results.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
