import { expect, test, type UiVerifyFixture } from "@uiverify/playwright";
import type { Page } from "@playwright/test";

export async function captureApp(
  page: Page,
  uiVerify: UiVerifyFixture,
  screen: string,
  theme: string,
  failures: string[],
) {
  uiVerify.disableAutoSnapshot();
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations !== Infinity,
        )
        .map((animation) => animation.finished),
    );
  });
  await expect(page.locator("html")).toHaveClass(
    theme === "dark" ? /dark/ : /^(?!.*\bdark\b).*$/,
  );
  expect(failures).toEqual([]);
  await page.screenshot({
    animations: "disabled",
    path: test.info().outputPath(`${screen}-${theme}.png`),
  });
  await uiVerify.snapshot(screen);
  expect(failures).toEqual([]);
}
