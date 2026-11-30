import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {restoreDraft,exportDraft} from '../lib/luvich-studio.ts';
import {renderStudio} from './studio-preview.mjs';
import media from './studio-media.cjs';
const rootDefault=fileURLToPath(new URL('../../',import.meta.url));
const require=createRequire(import.meta.url);
const astroRequire=createRequire(require.resolve('astro/package.json'));
const {parse:parseYaml,parseDocument}=astroRequire('yaml');
const hash=b=>createHash('sha256').update(b).digest('hex');
const idRe=/^[a-zA-Z0-9-]{1,80}$/;
const assetRe=/^\/images\/luvich-media\/([a-f0-9]{64})\.(png|jpg|webp)$/;
const exists=async p=>{try{return await fs.lstat(p);}catch(e){if(e.code==='ENOENT')return null;throw e;}};
async function safeDir(root,relative){let p=root;for(const part of relative.split('/')){p=path.join(p,part);await fs.mkdir(p,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e;});const st=await fs.lstat(p);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe directory: '+relative);}return p;}
async function regular(p){const st=await fs.lstat(p);if(!st.isFile()||st.isSymbolicLink())throw Error('Unsafe file');return fs.readFile(p);}
async function atomicWrite(dest,bytes,replace=false){const temp=path.join(path.dirname(dest),'.luvich-'+randomUUID()+'.tmp');try{await fs.writeFile(temp,bytes,{flag:'wx',mode:0o600});if(replace)await fs.rename(temp,dest);else await fs.link(temp,dest);}finally{await fs.unlink(temp).catch(()=>{});}}
async function inspect(draft,root,storage){
 const d=restoreDraft(JSON.stringify(draft));
 if(d.title.length>200||d.description.length>1000||d.body.length>100000||!d.body.trim()||d.translationKey.length>160||/[\u0000-\u001f\u007f]/.test(d.translationKey))throw Error('Nội dung hoặc metadata không hợp lệ.');
 const out=exportDraft(d);const html=await renderStudio(d.body,d.lang);
 const refs=new Set();if(d.image)refs.add(d.image);
 for(const m of html.matchAll(/<img\b[^>]*>/gi)){const src=m[0].match(/\bsrc="([^"]*)"/i)?.[1];if(!src)throw Error('Ảnh phải dùng đường dẫn nội bộ hợp lệ.');refs.add(src);}
 for(const m of html.matchAll(/<iframe\b[^>]*>/gi)){const src=m[0].match(/\bsrc="([^"]*)"/i)?.[1];if(!src)continue;const u=new URL(src.replaceAll('&amp;','&'),'http://local');for(const k of ['src','after']){const value=u.searchParams.get(k);if(value)refs.add(value);}}
 const assets=[];for(const ref of refs){const match=assetRe.exec(ref);if(match){const name=path.basename(ref);const b=await regular(path.join(storage,name)).catch(async e=>{if(e.code!=='ENOENT')throw e;const f=path.join(root,'public/images/luvich-media',name);try{if(await fs.realpath(f)!==f)throw Error('Unsafe media path');return await regular(f);}catch{throw Error('Thiếu ảnh trong Media Studio hoặc public: '+name);}});if(hash(b)!==match[1]||media.rasterType(b)!==match[2]||b.length>8*1024*1024)throw Error('Ảnh không hợp lệ: '+name);assets.push({name,b});}else{if(!/^\/(?:images|garden\/art|garden-art)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp|avif|svg)$/i.test(ref))throw Error('Đường dẫn ảnh không được hỗ trợ: '+ref);const f=path.join(root,'public',ref.slice(1));const real=await fs.realpath(f);if(!real.startsWith(path.join(root,'public')+path.sep))throw Error('Ảnh nằm ngoài public.');await regular(f);}}
 return {d,out,assets};
}
// Check both legacy and Studio posts, without following directory symlinks.
async function checkTranslation(posts,d,exclude){
 if(!d.translationKey.trim())return;
 async function walk(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const p=path.join(dir,entry.name);if(p===exclude)continue;if(entry.isDirectory()){await walk(p);continue;}
  if(!entry.isFile()||!(/\.mdx?$/i.test(entry.name)))continue;
  const text=(await regular(p)).toString('utf8');const front=text.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if(!front)continue;const meta=parseYaml(front[1]);
  if(meta?.translationKey===d.translationKey.trim()&&(meta.lang||'vi').toLowerCase().split('-')[0]===d.lang)throw Error('Đã có bài cùng ngôn ngữ và mã bản dịch.');
 }}await walk(posts);
}
const studioPath=/^studio\/(vi|en)\/([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
function splitPost(bytes){const text=bytes.toString('utf8');const m=text.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);if(!m)throw Error('Thiếu frontmatter. Hãy mở bằng VS Code.');const doc=parseDocument(m[1]);if(doc.errors.length)throw Error('Frontmatter không hợp lệ.');const meta=doc.toJS({maxAliasCount:100});if(!meta||typeof meta!=='object'||Array.isArray(meta))throw Error('Frontmatter không hợp lệ.');return {doc,meta,header:m[0],body:text.slice(m[0].length)};}
function articleDraft(relative,post){const m=studioPath.exec(relative);if(!m||post.meta.draft!==false||post.meta.lang!==m[1])throw Error('Bài này cần chỉnh bằng VS Code.');const a=post.meta;const d=restoreDraft(JSON.stringify({title:a.title,description:a.description??'',lang:a.lang,world:a.world,series:a.series??'',seriesOrder:a.seriesOrder==null?'':String(a.seriesOrder),translationKey:a.translationKey??'',slug:m[2],published:a.published,body:post.body,image:a.image??''}));exportDraft(d);return d;}
const readerUrl=(d)=>`${d.lang==='vi'?'/garden':'/en'}/read/studio/${d.lang}/${d.slug}/`;
async function loadArticle(repo,relative){if(typeof relative!=='string'||!studioPath.test(relative))throw Error('Đường dẫn bài không được hỗ trợ.');const file=path.join(repo,'src/content/posts',relative);if(await fs.realpath(file)!==file)throw Error('Unsafe article path');const bytes=await regular(file);if(bytes.length>500000)throw Error('Bài quá lớn; dùng VS Code.');const post=splitPost(bytes),draft=articleDraft(relative,post);return {file,bytes,post,draft,revision:hash(bytes),relative,url:readerUrl(draft)};}
async function listArticles(repo){const posts=path.join(repo,'src/content/posts');if(!(await exists(posts)))return [];if(await fs.realpath(posts)!==posts)throw Error('Unsafe posts path');const rows=[];async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){await walk(f);continue;}if(!e.isFile()||!/\.mdx?$/i.test(e.name))continue;const relative=path.relative(posts,f).split(path.sep).join('/');let title=relative,editable=false,state='unknown',url;try{const bytes=await regular(f);if(bytes.length<=500000){const post=splitPost(bytes);title=typeof post.meta.title==='string'?post.meta.title:relative;state=post.meta.draft===true?'draft':'published';try{url=readerUrl(articleDraft(relative,post));editable=true;}catch{}}}catch{}rows.push({relative,title,editable,state,absolute:f,...(url?{url}:{})});}}await walk(posts);return rows.sort((a,b)=>a.title.localeCompare(b.title));}
function mergeArticle(original,d,out){const {post,draft:old}=original;const generated=splitPost(Buffer.from(out.markdown)).meta;let changed=false;for(const k of ['title','description','world','series','seriesOrder','translationKey','published','image']){if(d[k]===old[k])continue;changed=true;if(Object.hasOwn(generated,k))post.doc.set(k,generated[k]);else post.doc.delete(k);}const header=changed?'---\n'+post.doc.toString()+'---\n':post.header;return header+d.body;}
// Article-scoped snapshots; legacy flat UUID backups remain untouched.
const snapshotRe=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function historyPath(relative){const m=studioPath.exec(relative);if(!m)throw Error('Đường dẫn bài không được hỗ trợ.');return `.luvich-studio-drafts/history/${m[1]}/${m[2]}`;}
async function snapshot(repo,a){const dir=await safeDir(repo,historyPath(a.relative));const dest=path.join(dir,randomUUID()+'.md');await atomicWrite(dest,a.bytes);return dest;}
async function historyDir(repo,relative){let dir=repo;for(const part of historyPath(relative).split('/')){dir=path.join(dir,part);const st=await exists(dir);if(!st)return null;if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe history directory');}return dir;}
async function historyList(repo,a){const dir=await historyDir(repo,a.relative);if(!dir)return [];const rows=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const id=e.name.slice(0,-3);if(!e.isFile()||!e.name.endsWith('.md')||!snapshotRe.test(id))continue;const file=path.join(dir,e.name);const st=await fs.lstat(file);if(!st.isFile()||st.isSymbolicLink()||st.size>500000)continue;try{const b=await regular(file);const d=articleDraft(a.relative,splitPost(b));rows.push({id,createdAt:st.mtime.toISOString(),title:d.title,revision:hash(b),bytes:b.length});}catch{/* malformed snapshots remain on disk */}}return rows.sort((x,y)=>y.createdAt.localeCompare(x.createdAt)||y.id.localeCompare(x.id));}
async function historyOpen(repo,a,id){if(typeof id!=='string'||!snapshotRe.test(id))throw Error('Mã phiên bản không hợp lệ.');const dir=await historyDir(repo,a.relative);if(!dir)throw Error('Không tìm thấy phiên bản.');const file=path.join(dir,id+'.md');if(await fs.realpath(file)!==file)throw Error('Unsafe snapshot path');const st=await fs.lstat(file);if(st.size>500000)throw Error('Bản sao quá lớn.');const b=await regular(file);return {draft:articleDraft(a.relative,splitPost(b)),markdown:b.toString('utf8'),snapshotRevision:hash(b),relative:a.relative,revision:a.revision,url:a.url};}
async function promoteAssets(repo,assets,created){if(!assets.length)return;const dir=await safeDir(repo,'public/images/luvich-media');for(const a of assets){const p=path.join(dir,a.name);if(await exists(p)){if(!(await regular(p)).equals(a.b))throw Error('Trùng tên ảnh khác nội dung.');}else{await atomicWrite(p,a.b);created.push(p);}}}
export function createPublishingMiddleware({root=rootDefault,storage=media.storage}={}){
 let queue=Promise.resolve();
 return async(req,res,next)=>{
  if(!/^\/dev\/studio-publish\/?(?:\?|$)/.test(req.url??''))return next();
  const reply=(status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(data));};
  if(req.method!=='POST')return reply(405,{error:'POST required'});
  const host=req.headers.host??'';
  if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||! /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i.test(host)||req.headers.origin!==`http://${host}`||!/^application\/json(?:;|$)/i.test(req.headers['content-type']??'')||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return reply(403,{error:'Same-origin loopback only'});
  try{let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size<=500000)chunks.push(chunk);}if(size>500000)return reply(413,{error:'Draft too large'});
   const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!data||!idRe.test(data.id??'')||!['save','publish','list','open','update','history-list','history-open','history-snapshot'].includes(data.action))throw Error('Yêu cầu không hợp lệ.');
   const work=queue.then(async()=>{
    const repo=await fs.realpath(root);
    if(data.action==='list')return {articles:await listArticles(repo)};
    if(data.action==='open'){const a=await loadArticle(repo,data.relative);return {draft:a.draft,revision:a.revision,relative:a.relative,url:a.url,absolute:a.file};}
    if(data.action.startsWith('history-')){const a=await loadArticle(repo,data.relative);if(data.action==='history-list')return {versions:await historyList(repo,a)};if(data.action==='history-open')return historyOpen(repo,a,data.versionId);if(data.confirm!==true||data.revision!==a.revision)throw Error('Xung đột hoặc chưa xác nhận. Mở bản mới nhất từ máy trước khi sao lưu.');const file=await snapshot(repo,a);return {status:'snapshot',path:path.relative(repo,file),revision:a.revision};}
    const {d,out,assets}=await inspect(data.draft,repo,storage);const stage=await safeDir(repo,'.luvich-studio-drafts');const file=path.join(stage,data.id+'.md');const relative=`src/content/posts/studio/${d.lang}/${out.filename}`;const dest=path.join(repo,relative);const stagedHash=hash(out.markdown);
    if(data.action==='save'){const old=await exists(file);if(old){const b=await regular(file);if(hash(b)!==data.expected&&hash(b)!==stagedHash)throw Error('Bản lưu đã thay đổi. Không ghi đè; hãy chọn bản nháp mới hoặc kiểm tra tệp.');}await atomicWrite(file,out.markdown,!!old);return {status:'saved',receipt:stagedHash,path:'.luvich-studio-drafts/'+data.id+'.md',assets:assets.length};}
    if(data.confirm!==true||data.expected!==stagedHash||hash(await regular(file))!==stagedHash)throw Error('Hãy lưu đúng phiên bản bản nháp trước khi xác nhận xuất bản.');
    if(data.action==='update'){
     const a=await loadArticle(repo,data.relative);if(data.revision!==a.revision)throw Error('Xung đột: bài đã thay đổi trên máy (VS Code hoặc Studio). Không ghi đè. Hãy mở lại bản mới và hợp nhất nội dung.');
     if(a.draft.lang!==d.lang||a.draft.slug!==d.slug)throw Error('Không đổi slug hoặc ngôn ngữ của bài đã xuất bản.');
     if(d.published>new Date().toISOString().slice(0,10))throw Error('Chưa hỗ trợ lên lịch xuất bản trong tương lai.');
     await checkTranslation(path.join(repo,'src/content/posts'),d,a.file);
     const next=mergeArticle(a,d,out),created=[];let backup;
     try{await promoteAssets(repo,assets,created);backup=await snapshot(repo,a);if(hash(await regular(a.file))!==a.revision)throw Error('Xung đột: tệp vừa thay đổi. Không ghi đè.');await atomicWrite(a.file,next,true);}catch(e){for(const p of created.reverse())await fs.unlink(p).catch(()=>{});throw e;}
     return {status:'updated-local',path:'src/content/posts/'+a.relative,relative:a.relative,revision:hash(next),url:a.url,backup:path.relative(repo,backup),assets:assets.length};
    }
    if(await exists(dest)||await exists(dest.replace(/\.md$/,'.mdx')))throw Error('Bài đã tồn tại. Không ghi đè.');
    if(d.published>new Date().toISOString().slice(0,10))throw Error('Chưa hỗ trợ lên lịch xuất bản trong tương lai.');
    const posts=await safeDir(repo,'src/content/posts');await checkTranslation(posts,d);await safeDir(repo,`src/content/posts/studio/${d.lang}`);
    const created=[];try{if(assets.length){const dir=await safeDir(repo,'public/images/luvich-media');for(const a of assets){const p=path.join(dir,a.name);if(await exists(p)){if(!(await regular(p)).equals(a.b))throw Error('Trùng tên ảnh khác nội dung.');}else{await atomicWrite(p,a.b);created.push(p);}}}await atomicWrite(dest,out.markdown.replace(/^draft: true$/m,'draft: false'));}catch(e){for(const p of created.reverse())await fs.unlink(p).catch(()=>{});throw e;}
    return {status:'published-local',path:relative,relative:relative.slice('src/content/posts/'.length),revision:hash(out.markdown.replace(/^draft: true$/m,'draft: false')),url:readerUrl(d),assets:assets.length};
   });queue=work.catch(()=>{});reply(200,await work);
  }catch(e){if(!res.destroyed&&!res.writableEnded)reply(400,{error:e instanceof Error?e.message:'Publishing failed'});}
 };
}
