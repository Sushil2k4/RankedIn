import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import express from "express";
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";

test("production client against a disposable local API", async (t) => {
  const cwd = process.cwd(),
    dist = resolve("dist");
  assert.ok(existsSync(join(dist, "index.html")), "Run npm run build first");
  const screenshots = process.env.SCREENSHOTS;
  const temp = mkdtempSync(join(tmpdir(), "rankedin-ui-"));
  process.chdir(temp);
  delete process.env.GEMINI_API_KEY;
  process.env.RANKEDIN_DATA_DIR = join(temp, "test-only");
  t.after(() => {
    process.chdir(cwd);
    rmSync(temp, { recursive: true, force: true });
  });
  const { default: app } = await import("../api/index.ts");
  app.use(express.static(dist));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const url = "http://127.0.0.1:" + address.port + "/";
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await context.newPage();
  p.setDefaultTimeout(8000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("Failed to load resource"))
      errors.push(m.text().slice(0, 120));
  });
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  const link = (name: string) => p.getByRole("link", { name, exact: true }).first();
  const snap = async (name: string) => {
    await p.waitForTimeout(690);
    if (screenshots) await p.screenshot({ path: join(screenshots, name + ".jpg"), quality: 87 });
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      name + " overflow",
    );
  };
  async function audit(label: string) {
    const { violations } = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    for (const v of violations)
      errors.push(
        label +
          " " +
          v.id +
          " " +
          v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(",") + " " + n.failureSummary?.slice(0, 180))
            .join("/"),
      );
  }
  await p.goto(url);
  await button("Pause animation").waitFor();
  await p.mouse.move(1080, 380, { steps: 12 });
  await p.waitForTimeout(850);
  await snap("desktop");
  await p.keyboard.press("Tab");
  assert.equal(await p.locator(":focus").innerText(), "Skip to content");
  await p.keyboard.press("Enter");
  assert.equal(await p.locator(":focus").getAttribute("id"), "content");
  await button("Next visualization").click();
  await p.getByText(/Candidate network/i).waitFor();
  await button("Pause animation").click();
  await audit("landing");
  await link("Explore the engine").click();
  await p.waitForFunction(() => Math.abs(document.getElementById("engine")!.getBoundingClientRect().top) < 4);
  await p.locator(".method button").nth(1).click();
  await p.getByText(/Years of experience divided/).waitFor();
  await p.locator(".example .board-grid button").first().click();
  await p.locator(".example .evidence").waitFor();
  await snap("demo");
  await p.locator(".mast .action").click();
  await link("Import resume").click();
  await p
    .locator("input[type=file]")
    .setInputFiles({ name: "wrong.pdf", mimeType: "application/pdf", buffer: Buffer.from("abc") });
  await p.getByRole("alert").waitFor();
  await p.locator(".drop").evaluate((el) => {
    const files = new DataTransfer();
    files.items.add(
      new File(["Example Alpha\nMaster of Science\nPython SQL React\n5 years"], "example.txt", {
        type: "text/plain",
      }),
    );
    el.dispatchEvent(new DragEvent("drop", { dataTransfer: files, bubbles: true, cancelable: true }));
  });
  await button("Extract profile").click();
  await p.locator("input[name=id]").fill("A");
  await snap("upload");
  await audit("upload");
  await button("Save candidate").click();
  await p.getByText("Candidate saved").waitFor();
  await link("Candidates").click();
  await button("Add manually").click();
  await p.locator("input[name=id]").fill("B");
  await p.locator("input[name=name]").fill("Example Beta");
  await p.locator("input[name=years]").fill("2");
  await p.locator("input[name=education]").fill("Bachelor");
  await p.locator("input[name=skills]").fill("Python");
  await button("Save candidate").click();
  await p.getByText("Example Beta added.").waitFor();
  await p.getByRole("button", { name: /Example Beta/ }).click();
  await p.getByText(/Resume strength/).waitFor();
  await link("Job openings").click();
  await p.locator("input[name=id]").fill("QA-1");
  await p.locator("input[name=title]").fill("Software engineer");
  await p.locator("input[name=years]").fill("4");
  await p.locator("input[name=education]").fill("Master");
  await p.locator("textarea").fill("Python, React");
  await button("Save job").click();
  await link("Rank candidates").click();
  await p.getByText("2 of 2 profiles").waitFor();
  await snap("ranking");
  await p.locator(".board-grid button").first().click();
  await p.locator(".board .evidence").waitFor();
  await p.locator(".board-grid button").first().click();
  await p.getByLabel("Minimum score").fill("80");
  assert.equal(await p.locator(".board-item").count(), 1);
  await p.getByLabel("Minimum score").fill("");
  await p.getByLabel("Compare Example Alpha").check();
  await p.getByLabel("Compare Example Beta").check();
  assert.deepEqual(await p.locator(".compare .score").allTextContents(), ["100", "50"]);
  await snap("compare");
  await audit("ranking");
  await p.getByText("Learning options", { exact: false }).last().click();
  await button("Suggest courses with Gemini").click();
  await p.getByText(/Gemini is not configured/).waitFor();
  await snap("courses");
  await audit("courses");
  await link("Job matches").click();
  await p.getByLabel("Candidate").selectOption("B");
  await link("Explore skill gaps →").click();
  await p.getByText(/Example Beta · Software engineer/).waitFor();
  await link("Skill search").click();
  await p.getByLabel("Skill", { exact: true }).fill("SQL");
  await button("Search").click();
  await p.getByText(/^1 result/).waitFor();
  await link("Analytics").click();
  await p.getByText("Top skills").waitFor();
  await link("About the engine").click();
  await p.getByText("The team").waitFor();
  await link("Overview").click();
  await p.getByText("Talent overview").waitFor();
  await snap("overview");
  await audit("overview");
  await p.goBack();
  await p.getByText("The team").waitFor();
  await p.setViewportSize({ width: 820, height: 1080 });
  await p.goto(url);
  await button("Pause animation").waitFor();
  await p.waitForTimeout(850);
  await snap("tablet");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await button("Play animation").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("phone-final");
  await audit("phone");
  await button("Menu").click();
  await link("How it works").click();
  await p.waitForFunction(
    () => Math.abs(document.getElementById("workflow")!.getBoundingClientRect().top) < 4,
  );
  await link("Launch app").click();
  await button("Workspace menu").click();
  await link("Rankings").click();
  await p.getByText("2 of 2 profiles").waitFor();
  await snap("phone-ranking");
  await p.getByLabel("Compare Example Alpha").check();
  await p.getByLabel("Compare Example Beta").check();
  await p.locator(".compare").scrollIntoViewIfNeeded();
  await snap("phone-comparison");
  await p.route("**/api/rank?*", (route) =>
    route.fulfill({ status: 500, json: { error: "Synthetic error" } }),
  );
  await p.reload();
  await p.getByText(/Synthetic error/).waitFor();
  await p.unroute("**/api/rank?*");
  await button("Retry").click();
  await p.getByText("2 of 2 profiles").waitFor();
  const metrics = await p.evaluate(() => ({
    navigationMs: Math.round(performance.getEntriesByType("navigation")[0].duration),
    resources: performance.getEntriesByType("resource").length,
  }));
  console.log("Ranking reload", metrics);
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl" ? null : get.call(this, type, ...args);
    } as typeof get;
  });
  await p.goto(url);
  await button("Play 3D").click();
  await p.getByText("Static view").waitFor();
  await p.locator(".sculpture img").waitFor();
  await snap("poster");
  await p.setViewportSize({ width: 320, height: 650 });
  await snap("compact");
  await link("Launch app").click();
  await p.getByText("Talent overview").waitFor();
  for (const route of [
    "upload",
    "jobs",
    "candidates",
    "ranking",
    "search",
    "analytics",
    "recommend",
    "skill-gap",
    "about",
  ]) {
    await p.goto(url + "#/" + route);
    await p.locator("#tools a[aria-current=page][href='#/" + route + "']").waitFor({ state: "attached" });
    await p.locator("h1").waitFor();
    await snap("compact-" + route);
  }
  assert.deepEqual(errors, []);
});
