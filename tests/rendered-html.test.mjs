import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);
const previewRoot = new URL("../app/_sites-preview/", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the silicon journey", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Silicon to Chip｜从原材料到硅片<\/title>/i);
  assert.match(html, /SILICON TO CHIP/);
  assert.match(html, /石英，不是芯片/);
  assert.match(html, /制造流程控制/);
  assert.match(html, /Materials lab/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("removes the disposable starter and keeps production metadata", async () => {
  const [page, layout, packageJson, client] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/silicon-journey.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<SiliconJourney \/>/);
  assert.match(layout, /lang="zh-CN"/);
  assert.match(layout, /从原材料到硅片/);
  assert.match(packageJson, /"name": "silicon-to-chip"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(client, /prefers-reduced-motion/);
  assert.match(client, /aria-label="制造流程进度"/);

  await assert.rejects(
    access(previewRoot),
  );
  await assert.rejects(access(new URL("public/_sites-preview", templateRoot)));
});
