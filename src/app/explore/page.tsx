'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, SlidersHorizontal, ArrowUpDown, X, Sparkles } from 'lucide-react';
import { Wallpaper, Category } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { WallpaperGrid } from '@/components/WallpaperGrid';
import { CheckoutModal } from '@/components/CheckoutModal';

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedWallpaperForCheckout, setSelectedWallpaperForCheckout] = useState<Wallpaper | null>(null);

  // Filters state initialized from query params
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'premium'>(
    (searchParams.get('pricing') as any) || 'all'
  );
  const [sortBy, setSortBy] = useState<'trending' | 'latest' | 'downloads' | 'price_asc' | 'price_desc'>(
    (searchParams.get('sort') as any) || 'trending'
  );

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const loadData = () => {
    setWallpapers(WalroStore.getWallpapers());
    setCategories(WalroStore.getCategories());
  };

  useEffect(() => {
    loadData();

    const handleCatalogChange = () => loadData();
    window.addEventListener('walro_catalog_changed', handleCatalogChange);
    return () => window.removeEventListener('walro_catalog_changed', handleCatalogChange);
  }, []);

  // Sync state if URL query params change
  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    const price = searchParams.get('pricing');
    const sort = searchParams.get('sort');

    if (q !== null) setSearchQuery(q);
    if (cat !== null) setSelectedCategory(cat);
    if (price !== null) setPricingFilter(price as any);
    if (sort !== null) setSortBy(sort as any);
  }, [searchParams]);

  // Filter & Sort Logic
  const filteredWallpapers = useMemo(() => {
    return wallpapers.filter((wp) => {
      // 1. Status check: only published
      if (wp.status !== 'published') return false;

      // 2. Search query check (title, description, tags, creator name)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = wp.title.toLowerCase().includes(query);
        const matchesDesc = wp.description.toLowerCase().includes(query);
        const matchesCreator = wp.creator?.display_name.toLowerCase().includes(query) ?? false;
        const matchesTags = wp.tags?.some((t) => t.toLowerCase().includes(query)) ?? false;
        if (!matchesTitle && !matchesDesc && !matchesCreator && !matchesTags) {
          return false;
        }
      }

      // 3. Category filter
      if (selectedCategory !== 'all') {
        const matchesCat =
          wp.category_id === selectedCategory ||
          wp.category?.slug === selectedCategory ||
          wp.category?.name.toLowerCase() === selectedCategory.toLowerCase();
        if (!matchesCat) return false;
      }

      // 4. Pricing filter
      if (pricingFilter === 'free' && wp.is_premium) return false;
      if (pricingFilter === 'premium' && !wp.is_premium) return false;

      return true;
    });
  }, [wallpapers, searchQuery, selectedCategory, pricingFilter]);

  // Sorted list
  const sortedWallpapers = useMemo(() => {
    const list = [...filteredWallpapers];
    switch (sortBy) {
      case 'trending':
        return list.sort((a, b) => b.favorite_count + b.download_count - (a.favorite_count + a.download_count));
      case 'latest':
        return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      case 'downloads':
        return list.sort((a, b) => b.download_count - a.download_count);
      case 'price_asc':
        return list.sort((a, b) => a.price_paise - b.price_paise);
      case 'price_desc':
        return list.sort((a, b) => b.price_paise - a.price_paise);
      default:
        return list;
    }
  }, [filteredWallpapers, sortBy]);

  // Paginated list
  const totalPages = Math.ceil(sortedWallpapers.length / itemsPerPage) || 1;
  const paginatedWallpapers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedWallpapers.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedWallpapers, currentPage, itemsPerPage]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPricingFilter('all');
    setSortBy('trending');
    setCurrentPage(1);
    router.push('/explore');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Explore Artwork Gallery
        </h1>
        <p className="text-xs sm:text-sm text-white/50 max-w-xl">
          Search and discover curated 4K, AMOLED, and 3D wallpapers. Filter by aesthetic category, pricing, or popularity.
        </p>
      </div>

      {/* Control Bar: Search + Filter Pills + Sort Dropdown */}
      <div className="space-y-4 mb-8">
        {/* Search Input Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-white/40 absolute left-4 top-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search wallpapers by title, creator, or tags (e.g. AMOLED, rain, temple, nebula)..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-[#0F1117] border border-white/[0.08] text-white text-xs sm:text-sm placeholder-white/40 focus:outline-none focus:border-brand-500 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-3.5 text-white/40 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.slug
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                  : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Pricing & Sorting Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
          {/* Pricing Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <button
              onClick={() => {
                setPricingFilter('all');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                pricingFilter === 'all'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              All Prices
            </button>
            <button
              onClick={() => {
                setPricingFilter('free');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                pricingFilter === 'free'
                  ? 'bg-emerald-500/20 text-emerald-300 shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Free Only
            </button>
            <button
              onClick={() => {
                setPricingFilter('premium');
                setCurrentPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                pricingFilter === 'premium'
                  ? 'bg-brand-500/20 text-brand-300 shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Premium (₹10 - ₹100)
            </button>
          </div>

          {/* Sort Selector & Result Counter */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/40">
              Showing <strong className="text-white">{sortedWallpapers.length}</strong> artworks
            </span>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-white/40" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 text-xs rounded-xl bg-[#0F1117] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              >
                <option value="trending" className="bg-[#0F1117]">Trending First</option>
                <option value="latest" className="bg-[#0F1117]">Latest Uploads</option>
                <option value="downloads" className="bg-[#0F1117]">Most Downloaded</option>
                <option value="price_asc" className="bg-[#0F1117]">Price: Low to High</option>
                <option value="price_desc" className="bg-[#0F1117]">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Results */}
      <WallpaperGrid
        wallpapers={paginatedWallpapers}
        onQuickUnlock={(wp) => {
          const user = WalroStore.getCurrentUser();
          if (!user) {
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('walro_open_auth', { detail: { mode: 'signin' } }));
            }
          } else {
            setSelectedWallpaperForCheckout(wp);
          }
        }}
        onResetFilters={handleResetFilters}
      />

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-white hover:bg-white/[0.08] disabled:opacity-40 disabled:pointer-events-none transition-all"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }).map((_, i) => {
            const pageNum = i + 1;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                  currentPage === pageNum
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'bg-white/[0.04] border border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-white hover:bg-white/[0.08] disabled:opacity-40 disabled:pointer-events-none transition-all"
          >
            Next
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {selectedWallpaperForCheckout && (
        <CheckoutModal
          wallpaper={selectedWallpaperForCheckout}
          isOpen={Boolean(selectedWallpaperForCheckout)}
          onClose={() => setSelectedWallpaperForCheckout(null)}
          onSuccess={() => {
            setSelectedWallpaperForCheckout(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-white/50">
          Loading gallery...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
