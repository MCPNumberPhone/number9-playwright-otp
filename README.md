# number9-playwright-otp

Open-source Playwright fixture (`MIT`) for **isolated SMS OTP, Voice OTP, and Temp Email testing in parallel CI**.

Stop failing GitHub Actions / GitLab CI shards on shared test SIMs, carrier rate limits, and voice-call fallbacks.

Powered by **[Number Nine](https://number9.online/)** ([REST API v2 Docs](https://number9.online/api/doc)).

## Why Use Isolated Numbers in Playwright?

- **Zero race conditions in parallel CI:** each Playwright worker provisions its own private virtual number across 50+ countries.
- **No inbound webhook tunnels:** uses `?wait=30` long-polling or Server-Sent Events (SSE) behind corporate NAT.
- **Spend safety:** `Idempotency-Key` prevents duplicate charges and `max_price_cents` caps cost per test.
- **Auto-refunds on failed tests:** if a test aborts before an SMS arrives, `release()` cancels the order and refunds automatically.
- **Voice OTP & Temp Email:** supports [Voice OTP call transcription](https://number9.online/services/rent-number) and [Temp Mail / Temp Gmail](https://number9.online/services/temp-mail) in the same API.

## Quick Start

1. Get an API key (`sk_live_...`) from **[Number Nine](https://number9.online/)**.
2. Export your key:
   ```bash
   export NUMBER9_API_KEY="sk_live_your_key"
   ```
3. Use the `otpNumber` fixture in `examples/signup.spec.ts`:
   ```ts
   import { test, expect } from 'number9-playwright-otp';

   test('phone verification', async ({ page, otpNumber }) => {
     await page.fill('#phone', otpNumber.phone);
     await page.click('#send-otp');
     const code = await otpNumber.waitForCode(30);
     await page.fill('#code', code);
     await expect(page).toHaveURL(/dashboard/);
   });
   ```

## Links

- Homepage: https://number9.online/
- REST API v2 Documentation: https://number9.online/api/doc
- Long-Term Rentals & Voice OTP: https://number9.online/services/rent-number
- Disposable Temp Mail / Temp Gmail: https://number9.online/services/temp-mail
- MCP Server for AI Agents: https://number9.online/mcp
