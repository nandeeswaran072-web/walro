import { NextRequest, NextResponse } from 'next/server';
import { CREATOR_REGISTRATION_FEE_PAISE } from '@/lib/currency';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { user_id, display_name, bio, portfolio_url = '', provider = 'sandbox' } = body;

    if (!user_id || !display_name || !bio) {
      return NextResponse.json(
        { error: 'user_id, display_name, and bio are required' },
        { status: 400 }
      );
    }

    const paymentId = `pay_reg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    return NextResponse.json({
      success: true,
      user_id,
      payment_id: paymentId,
      amount_paise: CREATOR_REGISTRATION_FEE_PAISE, // 3000 paise (₹30)
      fee_verified: true,
      creator: {
        id: `creator_${Date.now()}`,
        user_id,
        display_name,
        bio,
        portfolio_url,
        is_verified: true,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
