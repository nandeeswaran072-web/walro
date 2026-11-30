import { NextRequest, NextResponse } from 'next/server';
import { CREATOR_REGISTRATION_FEE_PAISE } from '@/lib/currency';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { user_id, display_name, bio = 'Verified Digital Artist', portfolio_url = '', provider = 'sandbox' } = body;

    if (!user_id || !display_name) {
      return NextResponse.json(
        { error: 'user_id and display_name are required' },
        { status: 400 }
      );
    }

    const paymentId = `pay_reg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const renewsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    return NextResponse.json({
      success: true,
      user_id,
      payment_id: paymentId,
      amount_paise: CREATOR_REGISTRATION_FEE_PAISE, // 3000 paise (₹30)
      fee_verified: true,
      monthly_fee_paise: 3000,
      subscription_status: 'active',
      subscription_renews_at: renewsAt,
      creator: {
        id: `creator_${Date.now()}`,
        user_id,
        display_name,
        bio: bio || 'Verified Digital Artist',
        portfolio_url,
        is_verified: true,
        monthly_fee_paise: 3000,
        subscription_status: 'active',
        subscription_renews_at: renewsAt,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
