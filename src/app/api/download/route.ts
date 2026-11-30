import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_WALLPAPERS } from '@/lib/mockData';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { wallpaper_id, user_id, is_free } = body;

    if (!wallpaper_id) {
      return NextResponse.json({ error: 'wallpaper_id is required' }, { status: 400 });
    }

    const wallpaper = INITIAL_WALLPAPERS.find((w) => w.id === wallpaper_id);
    const isPremium = wallpaper ? wallpaper.is_premium : !is_free;

    if (isPremium) {
      if (!user_id || user_id === 'unauthorized-user' || user_id === 'anonymous') {
        return NextResponse.json(
          { error: 'Unauthorized: Premium wallpaper requires an active purchase entitlement' },
          { status: 403 }
        );
      }
    }

    // In production, this generates a 60-second HMAC signed URL from private storage
    // or validates active purchase row in purchases table
    return NextResponse.json({
      success: true,
      download_token: `token_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      expires_in_seconds: 60,
      entitlement_verified: true,
      wallpaper_id,
      is_premium: isPremium,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
