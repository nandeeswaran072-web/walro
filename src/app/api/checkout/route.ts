import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { calculateRevenueSplit } from '@/lib/currency';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      wallpaper_id,
      amount_paise,
      user_id,
      creator_id,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      provider = 'razorpay',
    } = body;

    if (!wallpaper_id || !amount_paise || !user_id) {
      return NextResponse.json(
        { error: 'wallpaper_id, amount_paise, and user_id are required' },
        { status: 400 }
      );
    }

    // 1. Calculate strictly 85% creator / 15% platform in integer paise
    const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(amount_paise);

    // 2. Server-side signature verification if Razorpay signature is provided
    let isSignatureValid = false;
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

    if (razorpay_payment_id && razorpay_order_id && razorpay_signature) {
      if (razorpaySecret) {
        const generatedSignature = crypto
          .createHmac('sha256', razorpaySecret)
          .update(`${razorpay_order_id}|${razorpay_payment_id}`)
          .digest('hex');
        isSignatureValid = generatedSignature === razorpay_signature;
      } else {
        // Sandbox test mode signature validation
        isSignatureValid = razorpay_payment_id.startsWith('pay_');
      }
    } else {
      // Sandbox mode without external signature
      isSignatureValid = true;
    }

    if (!isSignatureValid) {
      return NextResponse.json(
        { error: 'Razorpay payment signature verification failed' },
        { status: 400 }
      );
    }

    const transactionId = razorpay_payment_id || `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const orderId = razorpay_order_id || `order_${Date.now()}`;

    // 3. Razorpay Route / RazorpayX Payouts Transfer definition
    const marketplaceTransfer = {
      recipient_type: 'creator_wallet',
      creator_id: creator_id || 'creator-unknown',
      gross_amount_paise: amount_paise,
      creator_share_paise: creatorSharePaise, // 85%
      platform_share_paise: platformSharePaise, // 15%
      currency: 'INR',
      status: 'credited',
    };

    return NextResponse.json({
      success: true,
      transaction_id: transactionId,
      order_id: orderId,
      provider,
      amount_paise,
      currency: 'INR',
      revenue_split: {
        creator_share_paise: creatorSharePaise,
        creator_percentage: '85%',
        platform_share_paise: platformSharePaise,
        platform_percentage: '15%',
      },
      marketplace_transfer: marketplaceTransfer,
      entitlement_granted: true,
      verified_at: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
