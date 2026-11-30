import {blankDraft,restoreDraft,type StudioDraft} from './luvich-studio.ts';
export const libraryKey='luvich:studio:library:v1';
export type ArticleBinding={relative:string;revision:string;url:string};
export type DraftRecord={id:string;updatedAt:number;draft:StudioDraft;article?:ArticleBinding};
export type DraftLibrary={version:1;activeId:string;records:DraftRecord[]};
export const maxDrafts=100;
const validId=(s:unknown):s is string=>typeof s==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(s);
export function restoreLibrary(raw:string|null,legacy:string|null,id:string,now:number):DraftLibrary {
 if(raw===null){if(!validId(id))throw Error('Invalid ID');return {version:1,activeId:id,records:[{id,updatedAt:now,draft:restoreDraft(legacy)}]};}
 const x=JSON.parse(raw);if(!x||x.version!==1||!Array.isArray(x.records)||x.records.length<1||x.records.length>maxDrafts||!validId(x.activeId))throw Error('Invalid draft library');
 const ids=new Set<string>();const records:DraftRecord[]=x.records.map((r:DraftRecord)=>{if(!r||!validId(r.id)||ids.has(r.id)||!Number.isSafeInteger(r.updatedAt)||r.updatedAt<0)throw Error('Invalid draft record');ids.add(r.id);const a=r.article;if(a&&(!/^studio\/(vi|en)\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(a.relative)||! /^[a-f0-9]{64}$/.test(a.revision)||!/^\/(garden|en)\/read\/studio\/(vi|en)\/[a-z0-9-]+\/$/.test(a.url)))throw Error("Invalid article binding");return {id:r.id,updatedAt:r.updatedAt,draft:restoreDraft(JSON.stringify(r.draft)),...(a?{article:a}:{})};});
 if(!ids.has(x.activeId))throw Error('Invalid active draft');return {version:1,activeId:x.activeId,records};
}
export function saveActive(lib:DraftLibrary,draft:StudioDraft,now:number):DraftLibrary {return {...lib,records:lib.records.map(r=>r.id===lib.activeId?{...r,updatedAt:now,draft:{...draft}}:r)};}
export function addDraft(lib:DraftLibrary,id:string,now:number,draft=blankDraft()):DraftLibrary {if(lib.records.length>=maxDrafts)throw Error('Đã đạt giới hạn 100 bản nháp.');if(!validId(id)||lib.records.some(r=>r.id===id))throw Error('Invalid draft ID');return {...lib,activeId:id,records:[...lib.records,{id,updatedAt:now,draft:{...draft}}]};}
export function selectDraft(lib:DraftLibrary,id:string):DraftLibrary {if(!lib.records.some(r=>r.id===id))throw Error('Không tìm thấy bản nháp.');return {...lib,activeId:id};}
export function deleteDraft(lib:DraftLibrary,id:string):DraftLibrary {if(lib.records.length<=1)throw Error('Cần giữ ít nhất một bản nháp.');if(!lib.records.some(r=>r.id===id))throw Error('Không tìm thấy bản nháp.');const records=lib.records.filter(r=>r.id!==id);return {...lib,records,activeId:lib.activeId===id?records[0].id:lib.activeId};}
export function translationPeers(lib:DraftLibrary,d:StudioDraft,id:string){const key=d.translationKey.trim();return key?lib.records.filter(r=>r.id!==id&&r.draft.translationKey.trim()===key):[];}
export function createTranslation(lib:DraftLibrary,id:string,now:number):DraftLibrary {const current=lib.records.find(r=>r.id===lib.activeId)!;const d=current.draft;const key=d.translationKey.trim()||`translation-${current.id}`;const peers=lib.records.filter(r=>r.id!==current.id&&r.draft.translationKey.trim()===key);if(peers.length)throw Error('Mã bản dịch đã được sử dụng; hãy mở bản tương ứng hoặc sửa mã.');const updated=saveActive(lib,{...d,translationKey:key},now);return addDraft(updated,id,now,{...blankDraft(),lang:d.lang==='vi'?'en':'vi',world:d.world,series:d.series,seriesOrder:d.seriesOrder,translationKey:key,published:d.published,image:d.image});}
export function filterDrafts(lib:DraftLibrary,query:string,lang:string,series:string){const q=query.trim().toLocaleLowerCase();return [...lib.records].filter(({draft:d})=>(!lang||d.lang===lang)&&(!series||(series==='none'?!d.series:d.series===series))&&(!q||[d.title,d.slug,d.description,d.translationKey].some(s=>s.toLocaleLowerCase().includes(q)))).sort((a,b)=>b.updatedAt-a.updatedAt);}
