"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import type { Product, ProductsResponse } from "@/interface/products";
import { useDebounce } from "@/hooks/useDebounce";

/**
 * Search input component with autocomplete dropdown.
 * Shows search results as user types and allows selection of a product.
 */
export function SearchInput() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const debouncedQuery = useDebounce(query, 300);
  const [results, setResults] = useState<Product[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch search results when debounced query changes
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://dummyjson.com/products/search?q=${encodeURIComponent(debouncedQuery)}`,
        );
        const data = (await response.json()) as ProductsResponse;

        // Filter results to only show exact matches on product title or brand
        const queryLower = debouncedQuery.toLowerCase();
        const filteredProducts = (data.products || []).filter((product) => {
          const titleMatch = product.title.toLowerCase().includes(queryLower);
          const brandMatch =
            product.brand?.toLowerCase().includes(queryLower) || false;
          return titleMatch || brandMatch;
        });

        setResults(filteredProducts);
        setIsOpen(true);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [debouncedQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleSelectProduct = (product: Product) => {
    router.push(`?id=${product.id}`);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    router.push("?");
  };

  return (
    <div className="mb-8 relative" ref={dropdownRef}>
      <div className="relative flex gap-2">
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search products by name or brand..."
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600 transition hover:bg-slate-100"
          >
            Clear
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && query.trim() && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border border-slate-200 bg-white shadow-lg">
          {isLoading ? (
            <div className="px-4 py-3 text-center text-slate-500">
              Loading...
            </div>
          ) : results.length > 0 ? (
            <ul className="max-h-96 overflow-y-auto">
              {results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectProduct(product)}
                    className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {product.title}
                      </p>
                      {product.brand && (
                        <p className="text-sm text-slate-500 truncate">
                          Brand: {product.brand}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 truncate">
                        ${product.price} • Rating: {product.rating}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 text-center text-slate-500">
              No data found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
