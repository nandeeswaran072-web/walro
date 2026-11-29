import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ToastProvider } from '@/components/Toast';
import { PersonaSwitcher } from '@/components/PersonaSwitcher';
import { KeyboardShortcutsModal } from '@/components/KeyboardShortcutsModal';
import { AntiScreenshotGuard } from '@/components/AntiScreenshotGuard';

export const metadata: Metadata = {
  title: 'WALRO 2.0 — Discover, Collect & Purchase Curated 4K Wallpapers',
  description:
    'WALRO is an independent wallpaper discovery and creator-commerce platform. Explore high-resolution AMOLED, Cyberpunk, Nature, and 3D digital art. Creators keep 85% of every sale.',
  keywords: [
    'wallpapers',
    '4K wallpapers',
    'AMOLED wallpapers',
    'creator marketplace',
    'digital art',
    'phone backgrounds',
    'OLED wallpapers',
  ],
  authors: [{ name: 'WALRO Team' }],
  openGraph: {
    title: 'WALRO 2.0 — Curated Wallpaper Discovery & Creator Commerce',
    description:
      'Discover, collect, and purchase high-resolution 4K and AMOLED wallpapers from independent visual artists.',
    url: 'https://walro.com',
    siteName: 'WALRO',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'WALRO Digital Art Marketplace',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WALRO 2.0 — Wallpaper Discovery Platform',
    description: 'Explore 4K & AMOLED wallpapers. Creators keep 85% of net proceeds.',
    images: ['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-[#08090B] text-[#F3F4F6] flex flex-col antialiased selection:bg-brand-500 selection:text-white">
        <ToastProvider>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <PersonaSwitcher />
          <KeyboardShortcutsModal />
          <AntiScreenshotGuard />
        </ToastProvider>
      </body>
    </html>
  );
}
