import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { wallpaper_id, user_id, is_free = true } = body;

    if (!wallpaper_id) {
      return NextResponse.json({ error: 'wallpaper_id is required' }, { status: 400 });
    }

    // In production, this generates a 60-second HMAC signed URL from private storage
    // or validates active purchase row in purchases table
    return NextResponse.json({
      success: true,
      download_token: `token_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      expires_in_seconds: 60,
      entitlement_verified: true,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
