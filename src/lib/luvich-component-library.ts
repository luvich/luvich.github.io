import {labParameters, configurableLabs} from './luvich-lab-config.ts';
import {figureParameters} from './luvich-figure.ts';
import {geometryParameters} from './luvich-geometry.ts';
import {chartParameters} from './luvich-chart.ts';
export const labCatalog = Object.freeze({
  figure: {vi:'Hình có chú thích', en:'Annotated figure'},
  'image-compare': {vi:'So sánh hình ảnh', en:'Image comparison'},
  'geometry-3d': {vi:'Bóng của một vector', en:'Shadow of a vector'},
  chart: {vi:'Biểu đồ tương tác', en:'Interactive chart'},
  'linear-transform': {vi:'Biến đổi tuyến tính', en:'Linear transformation'},
  quadratic: {vi:'Khám phá hàm bậc hai', en:'Explore quadratic functions'},
  tensor: {vi:'Chơi với tensor', en:'Play with tensors'},
  determinant: {vi:'Khi diện tích biến mất', en:'When area disappears'},
  'matrix-completion': {vi:'Một ô chưa biết', en:'One missing entry'},
  'lights-out': {vi:'Tắt những vì sao', en:'Switch off the stars'},
});
export type LabKind=keyof typeof labCatalog;
export type Locale='vi'|'en';
export function validateLab(kind:LabKind,attrs:Record<string,unknown>):Record<string,string|number>{
 if(!Object.hasOwn(labCatalog,kind))throw new Error('Unknown lab');
 if(kind==='figure'||kind==='image-compare')return figureParameters(kind,attrs);
 if(kind==='geometry-3d')return geometryParameters(attrs);
 if(kind==='chart')return chartParameters(attrs);
 if(Object.hasOwn(configurableLabs,kind))return labParameters(kind,attrs);
 return {};
}
export function initialLab(kind:LabKind){
 const image={alt:'Square / Hình vuông'};
 return validateLab(kind,kind==='figure'?{...image,hotspots:'50:50:Center:Tâm hình'}:kind==='image-compare'?{...image,afterAlt:'Sheared square / Hình bình hành'}:{});
}
export function labSnippet(kind:LabKind,locale:Locale,attrs:Record<string,unknown>){
 if(locale!=='vi'&&locale!=='en')throw new Error('Invalid locale');
 const config=validateLab(kind,attrs);
 const values=Object.entries(config).map(([k,v])=>[k,String(v)] as const);
 if(values.some(([,v])=>/["\\\r\n]/.test(v)))throw new Error('Markdown fields cannot contain double quotes, backslashes or line breaks');
 const snippet=`::lab{kind="${kind}" lang="${locale}"${values.map(([k,v])=>` ${k}="${v}"`).join('')}}`;
 const query=new URLSearchParams(values.map(([k,v])=>[k,v])).toString();
 return {snippet,path:`/lab-embed/${locale}/${kind}/${query?'?'+query:''}`};
}
export const mathBlocks={definition:'Định nghĩa',theorem:'Định lý',lemma:'Bổ đề',proposition:'Mệnh đề',proof:'Chứng minh',example:'Ví dụ',intuition:'Trực giác',remark:'Nhận xét',exercise:'Bài tập',solution:'Lời giải',experiment:'Thí nghiệm'};
export const literatureBlocks={parallel:'Đọc đối chiếu',original:'Nguyên tác',translation:'Bản dịch','literary-quote':'Trích dẫn','translation-note':'Chú giải','literary-commentary':'Cảm nhận'};
export function blockSnippet(kind:string,locale:Locale){
 if(kind==='parallel'||kind==='original'||kind==='translation')return `::::parallel{title="Reading study"}\n:::original{lang="fr" title="Français"}\nLe jour se lève.\n:::\n\n:::translation{lang="${locale}" title="${locale==='vi'?'Tiếng Việt':'English'}"}\n${locale==='vi'?'Ngày mới bắt đầu.':'Day is breaking.'}\n:::\n::::`;
 if(!Object.hasOwn(mathBlocks,kind)&&!Object.hasOwn(literatureBlocks,kind))throw new Error('Unknown block');
 return `:::${kind}{lang="${locale}"}\n${locale==='vi'?'Nội dung ở đây.':'Content goes here.'}\n:::`;
}
