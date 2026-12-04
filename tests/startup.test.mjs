import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
test("usuario sin sesi?n: acceso p?blico y rutas protegidas", async () => {
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3187",
    ],
    {
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) throw Error(log);
      try {
        const r = await fetch("http://127.0.0.1:3187/login", {
          signal: AbortSignal.timeout(1000),
        });
        if (r.status === 200) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 200));
    }
    assert.ok(ready, log);
    const html = await (await fetch("http://127.0.0.1:3187/login")).text();
    assert.match(html, /De1na/);
    assert.match(html, /Preparando De1na/);
    const manifest = await (
      await fetch("http://127.0.0.1:3187/manifest.webmanifest")
    ).json();
    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.start_url, "/dashboard");
    assert.match(html, /apple-touch-icon/);
    assert.equal(
      (await fetch("http://127.0.0.1:3187/favicon.ico")).status,
      200,
    );
    assert.equal((await fetch("http://127.0.0.1:3187/sw.js")).status, 200);
    for (const path of ["/catalog/places.example.json", "/catalog/places.schema.json", "/catalog/import-guide.md"]) {
      assert.equal((await fetch("http://127.0.0.1:3187"+path)).status, 200);
    }
    assert.equal((await fetch("http://127.0.0.1:3187/api/push/dispatch", { method: "POST" })).status, 401);
    assert.match(
      await (await fetch("http://127.0.0.1:3187/offline.html")).text(),
      /Volver a intentar/,
    );
    for (const icon of manifest.icons) {
      const response = await fetch("http://127.0.0.1:3187" + icon.src);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type"), /image\/png/);
      const bytes = Buffer.from(await response.arrayBuffer());
      const dimension = Number(icon.sizes.split("x")[0]);
      assert.equal(bytes.readUInt32BE(16), dimension);
      assert.equal(bytes.readUInt32BE(20), dimension);
    }

    for (const [path, title, other] of [
      ["/terminos", "Términos y condiciones", "/privacidad"],
      ["/privacidad", "Política de privacidad", "/terminos"],
    ]) {
      const response = await fetch("http://127.0.0.1:3187" + path, {
        redirect: "manual",
        headers: { "user-agent": "Mozilla/5.0 (Linux; Android 14) SamsungBrowser/26.0" },
      });
      assert.equal(response.status, 200, path);
      const body = await response.text();
      assert.ok(body.includes(`<h1>${title}</h1>`), path);
      assert.ok(body.includes(`href="${other}"`), path);
      assert.doesNotMatch(body, /NEXT_REDIRECT|Preparando De1na|Abriendo De1na/, path);
    }

    const recovery = await fetch('http://127.0.0.1:3187/reset-password', { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 14) SamsungBrowser/26.0' } });
    assert.equal(recovery.status, 200);
    assert.doesNotMatch(await recovery.text(), /NEXT_REDIRECT/);
    const callback = await fetch('http://127.0.0.1:3187/auth/callback?next=/reset-password', { redirect: 'manual' });
    assert.equal(new URL(callback.headers.get('location')).pathname, '/reset-password');
    const landing = await fetch('http://127.0.0.1:3187/', { redirect: 'manual' });
    assert.equal(landing.status, 200);
    const landingHtml = await landing.text();
    assert.match(landingHtml, /Tu viaje en moto/);
    assert.match(landingHtml, /href="\/login"/);
    assert.match(landingHtml, /Google Play/);
    assert.ok(landingHtml.includes('href="/terminos"'));
    assert.ok(landingHtml.includes('href="/privacidad"'));
    assert.match(landingHtml, /Instalar app web en iPhone/);
    assert.doesNotMatch(landingHtml, /NEXT_REDIRECT|Preparando De1na|Abriendo De1na/);
    for (const path of ["/dashboard"]) {
      const r = await fetch("http://127.0.0.1:3187" + path, {
        redirect: "manual",
      });
      if(r.status===200){
        // A gated streaming response carries the server auth redirect in its RSC payload.
        const body=await r.text();
        assert.match(body,/NEXT_REDIRECT/,path);
        assert.match(body,/Preparando De1na/,path);
      }else assert.ok([307, 308].includes(r.status), path);
    }
    assert.equal(
      (await fetch("http://127.0.0.1:3187/does-not-exist")).status,
      404,
    );
  } finally {
    if (child.exitCode === null) {
      const exit = once(child, "exit");
      child.kill();
      await exit;
    }
  }
});
