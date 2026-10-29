'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Upload,
  ArrowLeft,
  Image as ImageIcon,
  Sparkles,
  CheckCircle2,
  Lock,
  Layers,
  X,
} from 'lucide-react';
import { Wallpaper, Category, Creator } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { SUPPORTED_PRICES_PAISE, calculateRevenueSplit, formatPaise } from '@/lib/currency';
import { useToast } from '@/components/Toast';

export default function WallpaperUploadPage() {
  const router = useRouter();
  const toast = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCreator, setCurrentCreator] = useState<Creator | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [pricePaise, setPricePaise] = useState<number>(3000); // Default ₹30
  const [isPublishImmediate, setIsPublishImmediate] = useState(true);

  // File & Image Preview State
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 2160,
    height: 3840,
  });
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(8500000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = WalroStore.getCurrentUser();
    const creators = WalroStore.getCreators();
    const match =
      creators.find((c) => c.user_id === user?.id) ||
      (user?.role === 'creator' ? creators[0] : null);

    setCurrentCreator(match || null);

    const cats = WalroStore.getCategories();
    setCategories(cats);
    if (cats.length > 0) {
      setCategoryId(cats[0].id);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPEG, PNG, WebP)');
      return;
    }

    setFileSizeBytes(file.size);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setPreviewDataUrl(result);

      // Extract image dimensions
      const img = new Image();
      img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a wallpaper title');
      return;
    }

    if (!previewDataUrl) {
      // Default to curated Unsplash 4K image if no local file was selected
      setPreviewDataUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=85');
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const wpId = `wp_${Date.now()}`;
      const isPremium = pricePaise > 0;
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0);

      const newWallpaper: Wallpaper = {
        id: wpId,
        creator_id: currentCreator?.id || 'creator-1',
        category_id: categoryId,
        title: title.trim(),
        description: description.trim(),
        is_premium: isPremium,
        price_paise: pricePaise,
        preview_url:
          previewDataUrl ||
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=85',
        thumbnail_url:
          previewDataUrl ||
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
        original_storage_path: `wallpapers/${wpId}-4k.jpg`,
        width: dimensions.width,
        height: dimensions.height,
        file_size_bytes: fileSizeBytes,
        mime_type: 'image/jpeg',
        download_count: 0,
        view_count: 1,
        favorite_count: 0,
        is_featured: false,
        is_trending: false,
        status: isPublishImmediate ? 'published' : 'draft',
        created_at: new Date().toISOString(),
        tags: parsedTags,
      };

      WalroStore.saveWallpaper(newWallpaper);
      setIsSubmitting(false);

      toast.success(
        isPublishImmediate
          ? `"${newWallpaper.title}" published to global gallery!`
          : `Saved "${newWallpaper.title}" as draft`
      );

      router.push(`/wallpaper/${newWallpaper.id}`);
    }, 1000);
  };

  const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(pricePaise);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/creator"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Creator Space
        </Link>
        <span className="text-xs text-white/40">Creator Studio • Fast Publishing</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black text-white tracking-tight">Upload 4K Artwork</h1>
        <p className="text-xs sm:text-sm text-white/50">
          Set your price (₹10 - ₹100 or Free). Keep 85% of every transaction with verified integer paise payouts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Visual File Upload & Preview Zone */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-white/80 uppercase tracking-wider block">
            Wallpaper Artwork (4K Native Image) *
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {previewDataUrl ? (
            <div className="relative aspect-[9/16] max-w-xs mx-auto rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewDataUrl}
                alt="Upload preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewDataUrl('')}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/70 hover:bg-black text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 inset-x-3 p-3 rounded-xl bg-black/70 backdrop-blur-md text-[10px] text-white/80 flex items-center justify-between">
                <span>
                  {dimensions.width} × {dimensions.height}
                </span>
                <span className="text-brand-300">Ready to Publish</span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/20 hover:border-brand-500/60 rounded-3xl p-10 text-center cursor-pointer bg-white/[0.02] hover:bg-white/[0.04] transition-all space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center mx-auto">
                <Upload className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Click or drag & drop artwork</p>
                <p className="text-xs text-white/50 mt-1">
                  Supports 4K UHD, OLED Portrait (1080x1920, 1440x3120, 2160x3840), JPEG / PNG
                </p>
              </div>
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white transition-colors"
              >
                Browse Files
              </button>
            </div>
          )}
        </div>

        {/* Metadata Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Wallpaper Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Celestial Horizon 4K"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-[#0F1117] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#0F1117]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Search Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="amoled, dark, minimal, 4k, neon"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Artwork Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your creative vision, resolution, and aesthetic details..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500 resize-none"
              />
            </div>

            {/* Pricing Tier Selector */}
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-2">
                Set Price (Individual Purchase)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SUPPORTED_PRICES_PAISE.map((tier) => (
                  <button
                    key={tier.paise}
                    type="button"
                    onClick={() => setPricePaise(tier.paise)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border ${
                      pricePaise === tier.paise
                        ? 'bg-brand-500 border-brand-400 text-white shadow-lg shadow-brand-500/25'
                        : 'bg-white/[0.02] border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              {/* 85% Royalty Calculation preview */}
              <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-white/60">Your 85% Net Take-home:</span>
                <strong className="text-emerald-400 text-sm">
                  {pricePaise === 0 ? 'Free Download' : formatPaise(creatorSharePaise)}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Immediate Publishing Toggle */}
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-white">Publish Immediately</h4>
            <p className="text-[11px] text-white/50">
              Live in Explore Gallery right away. No administrative delays.
            </p>
          </div>
          <input
            type="checkbox"
            checked={isPublishImmediate}
            onChange={(e) => setIsPublishImmediate(e.target.checked)}
            className="w-5 h-5 rounded accent-brand-500 cursor-pointer"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-white/[0.08]">
          <Link
            href="/creator"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white/60 hover:text-white transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-violet hover:from-brand-600 hover:to-accent-purple text-white text-xs font-bold shadow-xl shadow-brand-500/25 transition-all hover:scale-102 disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <span>Publishing 4K Asset...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Publish Wallpaper
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
