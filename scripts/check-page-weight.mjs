// Weighs the JavaScript that each page of the last build sends, scene included, as the browser downloads it.
// Run after `pnpm build`: exit code 1 when a page is over the limit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUILD = '.next';
const KILOBYTE = 1000;
// Why: the heaviest page weighed 428 kB on 16 December 2026, most of it Next.js, React and three.js. One more library
// goes over, the everyday work does not.
const LIMIT_IN_KILOBYTES = 450;

const routesByEntry = Object.entries(readJson('app-path-routes-manifest.json'));
const pages = readJson('diagnostics/route-bundle-stats.json').map(weighPage);
const tooHeavy = pages.filter(({ kilobytes }) => kilobytes > LIMIT_IN_KILOBYTES);

for (const { kilobytes, route } of pages) process.stdout.write(`${kilobytes} kB  ${route}\n`);

if (pages.length === 0) refuse('The build lists no page to weigh: Next.js may have changed what it writes.');
if (tooHeavy.length > 0) {
  const routes = tooHeavy.map(({ route }) => route).join(', ');
  refuse(
    `Over ${LIMIT_IN_KILOBYTES} kB of JavaScript, compressed: ${routes}. Lighten it, or ask Rémy for a new limit.`,
  );
}

function weighPage({ route, firstLoadChunkPaths }) {
  // Why: the scene is imported once the page is there, so Next.js does not count it in the first load.
  const files = new Set([...firstLoadChunkPaths, ...scriptsImportedLater(route)]);
  const bytes = [...files].reduce((total, file) => total + gzipSync(readFileSync(file)).length, 0);
  return { route, kilobytes: Math.round(bytes / KILOBYTE) };
}

function scriptsImportedLater(route) {
  const [entry] = routesByEntry.find(([, entryRoute]) => entryRoute === route);
  const imports = Object.values(readJson(`server/app${entry}/react-loadable-manifest.json`));
  return imports.flatMap(({ files }) => files.filter((file) => file.endsWith('.js')).map((file) => join(BUILD, file)));
}

function readJson(path) {
  return JSON.parse(readFileSync(join(BUILD, path), 'utf8'));
}

function refuse(reason) {
  process.stderr.write(`${reason}\n`);
  process.exitCode = 1;
}
