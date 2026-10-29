import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { wallpaper_id, reporter_id, reason, details } = body;

    if (!wallpaper_id || !reason || !details) {
      return NextResponse.json(
        { error: 'wallpaper_id, reason, and details are required' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      report_id: `rep_${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
