import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WALRO 2.0 — Curated 4K Wallpaper Marketplace',
    short_name: 'WALRO',
    description:
      'Discover, collect, purchase and create 4K & AMOLED wallpapers. Creators keep 85% of net proceeds.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08090B',
    theme_color: '#6C7BFF',
    icons: [
      {
        src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=192&q=80',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=512&q=80',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
