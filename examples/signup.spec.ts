import { test, expect } from '../src/index';

test('user signs up with isolated SMS OTP', async ({ page, otpNumber }) => {
  await page.goto('https://your-staging-app.example.com/signup');
  await page.getByLabel('Phone number').fill(otpNumber.phone);
  await page.getByRole('button', { name: 'Send code' }).click();

  const code = await otpNumber.waitForCode(30);
  await page.getByLabel('Verification code').fill(code);
  await page.getByRole('button', { name: 'Verify' }).click();

  await expect(page).toHaveURL(/dashboard/);
});
