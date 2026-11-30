// Pure helpers shared by the reader and the series contents.
export type ReadingPost = {slug:string;data:{published:Date;lang?:string;translationKey?:string;seriesOrder?:number;draft?:boolean;tags?:string[];category?:string|null}};
export const readingKey=(p:ReadingPost)=>p.data.translationKey?`translation:${p.data.translationKey}`:`slug:${p.slug}`;
const language=(p:ReadingPost)=>(p.data.lang||'vi').toLowerCase().replaceAll('_','-').split('-')[0];
export function orderedChapters<T extends ReadingPost>(posts:readonly T[],locale:string):[string,T][] {
 const sorted=posts.filter(p=>!p.data.draft).sort((a,b)=>(a.data.seriesOrder??Number.MAX_SAFE_INTEGER)-(b.data.seriesOrder??Number.MAX_SAFE_INTEGER)||a.data.published.getTime()-b.data.published.getTime()||a.slug.localeCompare(b.slug));
 const chapters=new Map<string,T>();
 for(const p of sorted){const key=readingKey(p);const old=chapters.get(key);if(!old||(language(old)!==locale&&language(p)===locale))chapters.set(key,p);}
 return [...chapters];
}
export function relatedPosts<T extends ReadingPost>(current:ReadingPost,posts:readonly T[],locale:string,exclude:readonly string[]=[],limit=3):T[]{
 const excluded=new Set([readingKey(current),...exclude]);const tags=new Set(current.data.tags??[]);
 const score=(p:T)=> (current.data.category&&current.data.category===p.data.category?2:0)+(p.data.tags??[]).filter(t=>tags.has(t)).length;
 return orderedChapters(posts.filter(p=>!excluded.has(readingKey(p))),locale).map(([,p])=>p).sort((a,b)=>score(b)-score(a)||Number(language(b)===locale)-Number(language(a)===locale)||b.data.published.getTime()-a.data.published.getTime()||a.slug.localeCompare(b.slug)).slice(0,limit);
}
export type ReadingPosition={fraction:number;updated:number};
export const positionKey=(slug:string)=>`luvich:reader:position:v1:${slug}`;
export function parsePosition(raw:string|null):ReadingPosition|null{
 try{const p=JSON.parse(raw??'null');return p&&typeof p.fraction==='number'&&Number.isFinite(p.fraction)&&p.fraction>=0&&p.fraction<=1&&typeof p.updated==='number'&&Number.isFinite(p.updated)&&p.updated>0?{fraction:p.fraction,updated:p.updated}:null;}catch{return null;}
}
export const isResumable=(p:ReadingPosition|null):p is ReadingPosition=>p!==null&&p.fraction>=.05&&p.fraction<.98;
