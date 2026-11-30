import type {Hotspot} from './luvich-figure.ts';
export function pointString(points:Hotspot[]){if(points.some(p=>/[:|"\\\r\n]/.test(p.label+p.note)))throw new Error('Điểm chú thích không dùng dấu :, |, ngoặc kép hoặc xuống dòng.');return points.map(p=>`${p.x}:${p.y}:${p.label}:${p.note}`).join('|');}
export function imageMarkdown(src:string,alt:string,caption=''){
 if(!/^\/images\/luvich-media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(src)||!alt.trim())throw new Error('Ảnh hoặc mô tả không hợp lệ.');
 const escape=(s:string)=>s.replace(/[\r\n]+/g,' ').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]!)).replace(/[\\`*_{}\[\]()#+\-.!|]/g,'\\$&');
 return `![${escape(alt.trim())}](${src})`+(caption.trim()?`\n\n*${escape(caption.trim())}*`:'');
}
