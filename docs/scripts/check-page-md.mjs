// Every sidebar page needs a .md file in dist: "Copy for AI" and "View Markdown" open it.
import assert from 'assert/strict';
import fs from 'fs';
import path from 'path';
import {createServer} from 'vite';

const vite = await createServer({
  configFile: false,
  resolve: {alias: {'@': path.resolve('src')}},
  server: {middlewareMode: true, ws: false},
  appType: 'custom',
  optimizeDeps: {noDiscovery: true},
});
const {enSidebarConfig, viSidebarConfig} = await vite.ssrLoadModule('/src/sidebar.config.ts');
await vite.close();

const hrefs = (items) => items.flatMap((item) => [item.href, ...hrefs(item.children ?? [])]);

for (const [locale, sidebar] of Object.entries({en: enSidebarConfig, vi: viSidebarConfig})) {
  const pages = new Set(
    hrefs(sidebar)
      .filter((href) => href?.startsWith('/') && href !== `/${locale}/api-reference`)
      .map((href) => href.split('#')[0])
  );
  const missing = [...pages].filter((page) => !fs.existsSync(`dist${page}.md`));
  assert.deepEqual(missing, [], `${locale} sidebar pages without a .md file`);
  console.log(`✅ ${locale}: all ${pages.size} sidebar pages have a .md file`);
}
