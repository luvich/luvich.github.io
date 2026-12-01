// Run after pnpm build; read-only. --strict also rejects the local test article.
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { isIndexableUrl } from '../src/lib/production-policy.mjs';
const dist = path.resolve('dist');
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, {withFileTypes:true})) {
    const p = path.join(dir,e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}
const files=await walk(dist);

// Production must not contain authoring-only client bundles.
const privateBundlePattern =
  /(?:Studio|MediaStudio|ComponentLibrary|DeveloperHub)\.astro_|luvich-gallery\./i;

for (const file of files) {
  assert.ok(
    !privateBundlePattern.test(path.basename(file)),
    `Authoring-only bundle emitted: ${file}`
  );
}

const relative=f=>path.relative(dist,f).split(path.sep).join('/');
const forbidden=/^(?:dev(?:\/|$)|\.luvich-studio(?:[^/]*)(?:\/|$)|garden\/(?:interactive|math|literature)-preview(?:\/|\.|$))/;
for(const f of files) assert.ok(!forbidden.test(relative(f)),`Internal path emitted: ${relative(f)}`);
const html=files.filter(f=>f.endsWith('.html'));
assert.ok(html.length>0,'No built HTML');
const tagAttrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]??m[4]]));
let preview=0, testArticle=false;
const officialUrls=new Set();
const site="https://luvich.github.io";
for(const f of html){
  const rel=relative(f), doc=await readFile(f,'utf8');
  if(/(?:^|\/)test-publishing(?:\/|\.|$)/.test(rel))testArticle=true;
  const head=doc.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]??'';
  const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>tagAttrs(m[0]));
  const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>tagAttrs(m[0]));
  const meta=(key)=>metas.find(m=>m.name===key||m.property===key)?.content;
  const garden=/^(?:garden|en)\//.test(rel), embed=rel.startsWith('lab-embed/');
  const home=rel==='index.html', post=rel.startsWith('posts/');
  const pathname='/'+rel.replace(/index\.html$/, '');
  const indexable=isIndexableUrl(site+pathname);
  if(garden||embed||home||post){
    if(!indexable){assert.match(meta('robots')??'',/\bnoindex\b/i,`Private/alias indexed: ${rel}`);preview++;}
    else {assert.doesNotMatch(meta('robots')??'',/\bnoindex\b/i,`Official page noindex: ${rel}`);officialUrls.add(pathname);}
  }
  if(home||post||garden){
    const canonical=links.filter(l=>l.rel==='canonical');
    assert.equal(canonical.length,1,`Canonical count: ${rel}`);
    assert.match(canonical[0].href??'',/^https:\/\//,`Canonical URL: ${rel}`);
    for(const k of ['og:title','og:description','og:image','og:url','twitter:card','twitter:image'])assert.ok(meta(k),`${rel}: missing ${k}`);
    for(const k of ['og:image','og:url','twitter:image'])assert.match(meta(k),/^https?:\/\//,`${rel}: invalid ${k}`);
    const image=new URL(meta('og:image')), origin=new URL(canonical[0].href).origin;
    if(image.origin===origin){const file=path.resolve(dist,'.'+decodeURIComponent(image.pathname));assert.ok(file.startsWith(dist+path.sep));assert.ok((await stat(file)).isFile(),`Missing share image: ${image.pathname}`);}
    const canonicalPath=new URL(canonical[0].href).pathname;
    if(indexable)assert.equal(canonicalPath,pathname,`Official canonical: ${rel}`);
    if(rel==='garden/index.html')assert.equal(canonicalPath,'/','Duplicate home canonical');
    if(/^(?:garden|en)\/read\//.test(rel)){
      const expected=pathname.replace(/^\/(?:garden|en)\/read\//,'/posts/');
      assert.equal(canonicalPath,expected,`Reader canonical: ${rel}`);
      assert.ok(files.includes(path.join(dist,expected.slice(1),'index.html')),`Missing canonical post: ${expected}`);
      assert.ok(!doc.includes('data-pagefind-body'),`Alias indexed by Pagefind: ${rel}`);
    }
    if(home)assert.ok(doc.includes('data-living-lens'),'Root still uses legacy homepage');
    if(post){assert.ok(doc.includes('data-reader-body'),`Legacy reader emitted: ${rel}`);assert.ok(doc.includes('data-pagefind-body')||doc.includes('data-pagefind-ignore="all"'),`Post missing Pagefind policy: ${rel}`);}
  }
  for(const m of doc.matchAll(/<a\b[^>]*>/gi)){const href=tagAttrs(m[0]).href??'';assert.ok(!/^\/dev(?:\/|$)/.test(href),`Dev navigation: ${rel}`);}
}
const sitemaps=files.filter(f=>/^sitemap-\d+\.xml$/.test(path.basename(f)));
assert.ok(sitemaps.length,'No sitemap');
let indexed=0;
const sitemapPaths=new Set();
for(const f of sitemaps){const xml=await readFile(f,'utf8');for(const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)){assert.ok(isIndexableUrl(m[1]),`Noindex URL in sitemap: ${m[1]}`);sitemapPaths.add(new URL(m[1]).pathname);indexed++;}}
assert.ok(indexed>0,'Empty sitemap');
for(const route of officialUrls)assert.ok(sitemapPaths.has(route),`Missing official URL in sitemap: ${route}`);
for(const route of ['/','/en/'])assert.ok(officialUrls.has(route),`Missing official homepage: ${route}`);
const robots=await readFile(path.join(dist,'robots.txt'),'utf8');assert.ok(!/Disallow:\s*\/_astro\//i.test(robots),'CSS/JS blocked in robots');
const js=files.filter(f=>f.endsWith('.js')&&relative(f).startsWith('_astro/'));
const sizes=await Promise.all(js.map(async f=>({path:relative(f),bytes:(await stat(f)).size})));
console.log(`Production audit PASS: ${html.length} HTML, ${preview} noindex previews, ${indexed} sitemap URLs`);
console.log(`Astro JS: ${sizes.length} files, ${Math.round(sizes.reduce((a,b)=>a+b.bytes,0)/1024)} KiB total (uncompressed, not per-page transfer)`);
for(const s of sizes.sort((a,b)=>b.bytes-a.bytes).slice(0,5))console.log(`  ${Math.round(s.bytes/1024)} KiB  ${s.path}`);
if(testArticle){console.warn('RELEASE BLOCKER: Test Publishing is present. Mark it draft: true or remove the test file before deployment.');if(process.argv.includes('--strict'))process.exitCode=1;}
