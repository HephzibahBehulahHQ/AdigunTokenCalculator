import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const executablePath = process.env.PRODUCT_TEST_CHROMIUM || chromium.executablePath();

test("calculator locks at the guest deadline and opens only after sign-in code verification", {
  skip: !existsSync(executablePath),
  timeout: 45_000,
}, async () => {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 0 },
    define: { "import.meta.env.VITE_PRODUCT_ACCOUNTS": JSON.stringify("true") },
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage();
    await page.clock.install();
    const requests = [];
    let trialStarted = false;
    await page.route("**/api/account", async (route) => {
      const data = route.request().postDataJSON();
      requests.push(data);
      if (data.step === "guest") {
        if (data.allowStart) trialStarted = true;
        return route.fulfill({ json: {
          step: "guest",
          remainingMs: data.allowStart ? 240_000 : 0,
          trialAvailable: !trialStarted,
        } });
      }
      if (data.step === "begin") return route.fulfill({ json: { step: "verify" } });
      if (data.step === "verify" && data.code === "123456") {
        return route.fulfill({ json: { step: "signed-in", remainingMs: 28_800_000 } });
      }
      return route.fulfill({ status: 401, json: { error: "invalid-or-expired-email-code" } });
    });
    await page.goto(server.resolvedUrls.local[0]);
    const account = page.locator("dialog.product-account");
    const workspace = page.locator("#main");
    assert.equal(await account.isVisible(), false, "Landing does not start or require a guest trial");
    assert.ok(requests.every(entry=>entry.allowStart!==true));
    await page.locator('[data-cinema-action=explore]').click();await page.locator('#landing-depth').focus();await page.keyboard.press('End');
    assert.match(await page.locator('#landing-pressure').innerText(),/196,133/);
    await page.locator('#landing-film-open').click();
    assert.equal(await account.isVisible(),false,'Native film view stays free');
    assert.ok(requests.every(entry=>entry.allowStart!==true),'Preview and films do not request a trial');
    await page.locator('#landing-film-back').click();await page.locator('#token-explore .cinema-close').click();
    await page.locator("header .open-studio").click();
    await page.waitForFunction(()=>!document.querySelector("#main").inert&&!document.querySelector(".product-trial-status").hidden);
    await account.waitFor({ state: "hidden" });
    await page.clock.fastForward(239_000);
    assert.equal(await workspace.evaluate((element) => element.inert), false);
    await page.clock.fastForward(1_000);
    await account.waitFor();
    assert.equal(await workspace.evaluate((element) => element.inert), true);
    await page.keyboard.press("Escape");
    assert.equal(await account.isVisible(), true);
    await account.getByLabel("Email", { exact: true }).fill("test@example.com");
    await account.getByLabel("Password", { exact: true }).fill("A product-only password");
    await account.getByRole("button", { name: "Send email code" }).click();
    const code = account.getByLabel("Email code");
    await code.waitFor();
    assert.equal(await workspace.evaluate((element) => element.inert), true);
    await code.fill("000000");
    await account.getByRole("button", { name: "Verify email code" }).click();
    await account.getByText("That code is incorrect or expired.").waitFor();
    await code.fill("123456");
    await account.getByRole("button", { name: "Verify email code" }).click();
    await account.waitFor({ state: "hidden" });
    assert.equal(await workspace.evaluate((element) => element.inert), false);
    assert.deepEqual(requests.filter((entry) => entry.step === "begin").map((entry) => entry.mode), ["sign-in"]);
  } finally {
    await browser?.close();
    await server.close();
  }
});

test("optional sign-in stays at the right of the header and never locks the tools", {
  skip: !existsSync(executablePath),
  timeout: 30_000,
}, async () => {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 0 },
    define: { "import.meta.env.VITE_PRODUCT_ACCOUNTS": JSON.stringify("optional") },
  });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage();
    await page.route("**/api/account", async (route) => {
      const request = route.request().postDataJSON();
      if (request.step === "verify") {
        return route.fulfill({ json: { step: "signed-in", remainingMs: 28_800_000 } });
      }
      if (request.step === "begin") return route.fulfill({ json: { step: "verify" } });
      return route.fulfill({ status: 503, json: { error: "account-unavailable" } });
    });
    const status = page.waitForResponse(response => response.url().endsWith("/api/account"));
    await page.goto(server.resolvedUrls.local[0]);
    assert.equal((await status).status(), 503);
    const workspace = page.locator("#main");
    const dialog = page.getByRole("dialog");
    const button = page.getByRole("button", { name: /Account · Signed out/ });
    await button.waitFor();
    assert.equal(await button.evaluate(element => element.parentElement.lastElementChild === element), true);
    assert.equal(await workspace.evaluate(element => element.inert), false);
    assert.equal(await dialog.isVisible(), false);
    await button.click();
    await dialog.getByLabel("Email", { exact: true }).fill("test@example.com");
    await dialog.getByLabel("Password", { exact: true }).fill("A product-only password");
    await dialog.getByRole("button", { name: "Send email code" }).click();
    await dialog.getByLabel("Email code").fill("123456");
    await dialog.getByRole("button", { name: "Verify email code" }).click();
    await dialog.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /Account · Online/ }).waitFor();
    assert.equal(await workspace.evaluate(element => element.inert), false);
  } finally {
    await browser?.close();
    await server.close();
  }
});
