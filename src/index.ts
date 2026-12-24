import { test as base } from '@playwright/test';
import crypto from 'node:crypto';

const BASE_URL = process.env.NUMBER9_BASE_URL || 'https://number9.online';
const API_KEY = process.env.NUMBER9_API_KEY || '';

export interface OtpNumber {
  orderId: string;
  phone: string;
  waitForCode: (waitSeconds?: number) => Promise<string>;
  release: () => Promise<void>;
}

export const test = base.extend<{ otpNumber: OtpNumber }>({
  otpNumber: async ({}, use) => {
    if (!API_KEY) {
      throw new Error('Set NUMBER9_API_KEY in your environment');
    }

    const buyRes = await fetch(`${BASE_URL}/v2/sms/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify({
        country: process.env.NUMBER9_COUNTRY || 'US',
        service: process.env.NUMBER9_SERVICE || 'other',
        max_price_cents: Number(process.env.NUMBER9_MAX_PRICE_CENTS || 100),
      }),
    });

    if (!buyRes.ok) {
      throw new Error(`Number Nine allocation failed: ${buyRes.status}`);
    }

    const order = await buyRes.json();
    let completed = false;

    const otpNumber: OtpNumber = {
      orderId: order.order_id,
      phone: order.phone,

      async waitForCode(waitSeconds = 30) {
        const res = await fetch(
          `${BASE_URL}/v2/sms/orders/${order.order_id}?wait=${waitSeconds}`,
          { headers: { 'Authorization': `Bearer ${API_KEY}` } }
        );
        const data = await res.json();
        if (!data.otp_code) {
          throw new Error(`OTP not received for order ${order.order_id}`);
        }
        completed = true;
        return data.otp_code;
      },

      async release() {
        if (!completed) {
          await fetch(`${BASE_URL}/v2/sms/orders/${order.order_id}/cancel`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${API_KEY}` },
          });
        }
      },
    };

    await use(otpNumber);
    await otpNumber.release();
  },
});

export { expect } from '@playwright/test';
