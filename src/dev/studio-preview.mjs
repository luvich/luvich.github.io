import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { visit } from 'unist-util-visit';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import rehypeComponents from 'rehype-components';
import sanitizeHtml from 'sanitize-html';
import { remarkLuvichMath, luvichMathComponents } from '../plugins/luvich-math.mjs';
import { remarkLuvichLiterature, rehypeLuvichLiterature } from '../plugins/luvich-literature.mjs';
import { remarkLuvichEmbeds, rehypeLuvichEmbeds } from '../plugins/luvich-embeds.mjs';
import { labCatalog } from '../lib/luvich-component-library.ts';
const allowed = new Set([...Object.keys(luvichMathComponents).map(k=>k.replace('luvich-math-','')), 'parallel','original','translation','literary-quote','translation-note','literary-commentary','lab']);
function safeMarkdown(){return tree=>visit(tree,node=>{
  if(node.type==='html')throw new Error('Studio preview does not accept raw HTML or MDX. Use Markdown.');
  if(node.type.endsWith('Directive') && !allowed.has(node.name))throw new Error(`Unsupported directive: ${node.name}`);
});}
let processor;
async function getProcessor(){
  if(!processor){const require=createRequire(import.meta.url);const astroRequire=createRequire(require.resolve('astro/package.json'));
    const {createMarkdownProcessor}=await import(pathToFileURL(astroRequire.resolve('@astrojs/markdown-remark')).href);
    processor=await createMarkdownProcessor({syntaxHighlight:false,smartypants:false,remarkPlugins:[remarkMath,remarkDirective,safeMarkdown,remarkLuvichMath,remarkLuvichLiterature,remarkLuvichEmbeds],rehypePlugins:[rehypeKatex,rehypeLuvichLiterature,rehypeLuvichEmbeds,[rehypeComponents,{components:luvichMathComponents}]]});}
  return processor;
}
const mathTags='math semantics annotation mrow mi mn mo mtext mspace msup msub msubsup mfrac msqrt mroot mtable mtr mtd mover munder munderover menclose mstyle mpadded mphantom mmultiscripts mnone mprecripts'.split(' ');
function safeFrame(src){try{const u=new URL(src,'http://studio.local');const parts=u.pathname.split('/');return src.startsWith('/lab-embed/')&&u.origin==='http://studio.local'&&['vi','en'].includes(parts[2])&&Object.hasOwn(labCatalog,parts[3])&&parts.length===5&&parts[4]==='';}catch{return false;}}
export async function renderStudio(body,lang){
 if(typeof body!=='string'||body.length>100000||!['vi','en'].includes(lang))throw new Error('Invalid preview request');
 const result=await (await getProcessor()).render(body,{frontmatter:{lang}});
 return sanitizeHtml(result.code,{allowedTags:[...sanitizeHtml.defaults.allowedTags,'img','details','summary','figure','figcaption','fieldset','legend','label','input','iframe','svg','path','line',...mathTags],allowedAttributes:{'*':['class','lang','title','aria-hidden','aria-label','role','style'],a:['href','target','rel'],img:['src','alt','width','height','loading'],iframe:['src','title','width','height','loading','referrerpolicy','data-luvich-embed'],input:['type','name','value','checked','disabled'],details:['open'],math:['xmlns','display'],annotation:['encoding'],svg:['xmlns','width','height','viewbox','preserveaspectratio'],path:['d','fill','stroke'],line:['x1','x2','y1','y2','stroke'],span:['class','style'],td:['align','colspan','rowspan'],th:['align','colspan','rowspan']},allowedSchemes:['http','https','mailto'],allowProtocolRelative:false,allowIframeRelativeUrls:true,exclusiveFilter:frame=>frame.tag==='iframe'&&!safeFrame(frame.attribs.src??''),transformTags:{a:(tag,attrs)=>({tagName:tag,attribs:{...attrs,target:'_blank',rel:'noopener noreferrer'}}),img:(tag,attrs)=>({tagName:tag,attribs:{...attrs,src:/^\/(?!\/)/.test(attrs.src??'')?attrs.src:''}})},parser:{lowerCaseTags:false,lowerCaseAttributeNames:false},allowVulnerableTags:false});
}
export function studioPreviewMiddleware(req,res,next){
 if(!/^\/dev\/studio-preview\/?(?:\?|$)/.test(req.url??''))return next();
 const reply=(status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data));};
 if(req.method!=='POST')return reply(405,{error:'POST required'});
 try{if(new URL(req.headers.origin).host!==req.headers.host||!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return reply(403,{error:'Same-origin JSON required'});}catch{return reply(403,{error:'Same-origin JSON required'});}
 let size=0;const chunks=[];let tooLarge=false;
 req.on('data',chunk=>{size+=chunk.length;if(size>500000){tooLarge=true;chunks.length=0;}else if(!tooLarge)chunks.push(chunk);});
 req.on('end',async()=>{if(tooLarge)return reply(413,{error:'Draft too large'});try{const {body,lang}=JSON.parse(Buffer.concat(chunks).toString('utf8'));reply(200,{html:await renderStudio(body,lang)});}catch(e){reply(400,{error:e instanceof Error?e.message:'Preview failed'});}});
}
