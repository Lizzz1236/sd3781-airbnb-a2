import { chromium } from "../../../node_modules/playwright/index.mjs";
const base = process.argv[2] || "http://127.0.0.1:6011";
const index = await (await fetch(`${base}/index.json`)).json();
const stories = Object.values(index.entries).filter(entry => entry.type === "story" && entry.title.startsWith("Guest site/Listing Detail/"));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1365, height: 1000 } });
const failures = [];
let plays = 0;
let passed = 0;
await page.addInitScript(() => {
  window.__detailPlayErrors = [];
  const watch = setInterval(() => {
    const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
    const events = window.__STORYBOOK_MODULE_CORE_EVENTS__;
    if (!channel?.on || !events?.PLAY_FUNCTION_THREW_EXCEPTION) return;
    for (const event of [events.PLAY_FUNCTION_THREW_EXCEPTION, events.STORY_ERRORED, events.STORY_THREW_EXCEPTION]) {
      channel.on(event, payload => window.__detailPlayErrors.push({ event, message: String(payload?.message || payload?.error?.message || payload) }));
    }
    clearInterval(watch);
  }, 1);
});
try {
  for (const story of stories) {
    const errors = [];
    const onError = error => errors.push(error.message);
    page.on("pageerror", onError);
    try {
      await page.goto(`${base}/iframe.html?id=${story.id}&viewMode=story`, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForFunction(() => ["finished", "errored"].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase), null, { timeout: 25000 });
      const result = await page.evaluate(() => ({
        phase: window.__STORYBOOK_PREVIEW__?.currentRender?.phase,
        hasPlay: typeof window.__STORYBOOK_PREVIEW__?.currentRender?.story?.playFunction === "function",
        playErrors: window.__detailPlayErrors,
        text: document.body.innerText.slice(0, 600),
      }));
      if (result.hasPlay) plays++;
      if (result.phase !== "finished" || result.playErrors.length || errors.length || await page.locator(".sb-errordisplay").isVisible()) {
        throw new Error(JSON.stringify({ ...result, errors }));
      }
      passed++;
      console.log(`PASS ${story.id}${result.hasPlay ? " (play)" : ""}`);
    } catch (error) {
      failures.push({ story: story.id, error: error.message });
      console.log(`FAIL ${story.id}: ${error.message}`);
    } finally {
      page.off("pageerror", onError);
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ stories: stories.length, passed, plays, failures }, null, 2));
if (!stories.length || failures.length) process.exitCode = 1;
