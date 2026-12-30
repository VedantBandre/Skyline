import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import type { Plugin } from "vite";

// Generate the worker from the final HTML so it always loads matching entry
// modules and styles. The lazy map bundle is deliberately outside this list.
export function offlineShell(): Plugin {
  return {
    name: "skyline-offline-shell",
    apply: "build",
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const page = bundle["index.html"];
        if (page?.type !== "asset") throw new Error("Missing dashboard HTML");
        const html = Buffer.from(page.source).toString();
        const icons = readdirSync("public/favicons").filter(name => /^[a-z]+\.png$/.test(name));
        const assets = [
          ...Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g), match => match[1]),
          ...Object.keys(bundle).filter(file => file.endsWith(".woff2")).map(file => "/" + file),
          "/icons.svg",
          "/site.webmanifest",
          "/favicons/sunset-192.png",
          ...icons.map(icon => "/favicons/" + icon),
        ];
        const worker = readFileSync("service-worker.js", "utf8");
        const shell = JSON.stringify({ html, assets });
        const hash = createHash("sha256").update(shell).update(worker);
        for (const asset of assets) {
          if (!asset.startsWith("/assets/")) hash.update(readFileSync("public" + asset));
        }
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `const shell = ${shell};\nconst version = "${hash.digest("hex")}";\n${worker}`,
        });
      },
    },
  };
}
