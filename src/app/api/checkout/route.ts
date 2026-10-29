import { NextRequest, NextResponse } from 'next/server';
import { calculateRevenueSplit } from '@/lib/currency';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { wallpaper_id, amount_paise, user_id, provider = 'sandbox' } = body;

    if (!wallpaper_id || !amount_paise || !user_id) {
      return NextResponse.json(
        { error: 'wallpaper_id, amount_paise, and user_id are required' },
        { status: 400 }
      );
    }

    const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(amount_paise);
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const idempotencyKey = `PAY_${orderId}_${user_id}`;

    return NextResponse.json({
      success: true,
      order_id: orderId,
      amount_paise,
      currency: 'INR',
      creator_share_paise: creatorSharePaise,
      platform_share_paise: platformSharePaise,
      idempotency_key: idempotencyKey,
      status: 'pending',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
