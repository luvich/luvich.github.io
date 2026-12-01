import type { GardenLocale } from '../i18n/garden';
export const worlds = ['mathematics', 'literature', 'research', 'playground'] as const;
export type World = typeof worlds[number];
export const series = [
  { id:'beauty-of-mathematics', world:'mathematics', vi:'Vẻ đẹp của Toán học', en:'The Beauty of Mathematics', viDesc:'Những câu hỏi nhỏ mở ra các ý tưởng lớn.', enDesc:'Small questions that open up big ideas.' },
  { id:'tensor-universe', world:'mathematics', vi:'Thế giới Tensor', en:'The Tensor Universe', viDesc:'Từ vector, ma trận đến tensor và ứng dụng.', enDesc:'From vectors and matrices to tensors and applications.' },
  { id:'research-diary', world:'research', vi:'Nhật ký nghiên cứu', en:"A Researcher’s Diary", viDesc:'Những câu hỏi, thử nghiệm và bài học trong nghiên cứu.', enDesc:'Questions, experiments and lessons from research.' },
  { id:'between-the-lines', world:'literature', vi:'Giữa những dòng chữ', en:'Between the Lines', viDesc:'Đọc, cảm nhận và dịch những đoạn văn đáng nhớ.', enDesc:'Reading, reflecting on and translating memorable writing.' },
  { id:'curiosities', world:'playground', vi:'Bên lề', en:'On the Side', viDesc:'Lập trình, game, câu đố và những thử nghiệm sáng tạo.', enDesc:'Code, games, puzzles and creative experiments.' },
] as const satisfies readonly {id:string;world:World;vi:string;en:string;viDesc:string;enDesc:string}[];
export const sections = [...worlds, 'archive', 'series', ...series.map(s=>`series/${s.id}`)] as const;
export function gardenPath(locale: GardenLocale, section = '') {
  if (locale === 'vi' && !section) return '/';
  return `${locale === 'vi' ? '/garden/' : '/en/'}${section ? `${section}/` : ''}`;
}
const oldSlugs = new Set([
  'maths/tensor/tensors-geo-app/tensors-geo-app-multialg-2-2',
  'maths/tensor/tensors-geo-app/tensors-geo-app-multialg-2-1',
  'maths/tensor/tensors-geo-app/tensors-geo-app-intro-1-2',
  'maths/tensor/tensors-geo-app/tensors-geo-app-intro-1-1',
  'maths/tensor/tensors-geo-app/tensors-geo-app-notation',
  'maths/tensor/tensors-geo-app/tensors-geo-applications-0',
  'literatures/dich/le-peril-bleu/le-peril-bleu',
  'literatures/dich/le-peril-bleu/le-peril-bleu-preliminaire',
]);
export type GardenPost = {slug:string; data:{draft?:boolean; archived?:boolean; world?:World; series?:string; lang?:string}};
export const isArchived = (p:GardenPost) => p.data.archived === true || oldSlugs.has(p.slug);
export const isPublic = (p:GardenPost) => !p.data.draft;
export const articleLocale = (p:GardenPost): GardenLocale =>
  (p.data.lang || 'vi').trim().toLowerCase().replaceAll('_','-').split('-')[0] === 'en' ? 'en' : 'vi';
export const isDiscoverable = (p:GardenPost, locale?:GardenLocale) =>
  isPublic(p) && !isArchived(p) && (!locale || articleLocale(p) === locale);
export function postWorld(p:GardenPost): World | undefined {
  return p.data.world ?? series.find(s=>s.id===p.data.series)?.world ?? (p.slug.startsWith('maths/')?'mathematics':p.slug.startsWith('literatures/')?'literature':undefined);
}
export const worldArt:Record<World,string> = {mathematics:'mathematics',literature:'literature',research:'research',playground:'playground'};

// Reuse five existing artworks; no external requests.
export function seriesCover(s: typeof series[number]): string {
  return s.id === "beauty-of-mathematics" ? "/garden-art/lens-sculpture.webp" : `/garden/art/${worldArt[s.world]}.webp`;
}
