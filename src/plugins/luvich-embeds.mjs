import { h } from 'hastscript';
import { visit } from 'unist-util-visit';


export { labCatalog } from '../lib/luvich-component-library.ts';
import { labCatalog, validateLab } from '../lib/luvich-component-library.ts';
export function remarkLuvichEmbeds() {
  return (tree, file) => {
    visit(tree, 'leafDirective', node => {
      if (node.name !== 'lab') return;
      const attrs = node.attributes ?? {};
      const kind = attrs.kind;
      if (!Object.hasOwn(labCatalog, kind)) throw new Error(`Unknown Luvich lab: ${kind ?? '(missing kind)'}`);
      const lang = attrs.lang ?? file.data?.astro?.frontmatter?.lang ?? 'vi';
      const locale = String(lang).toLowerCase().split('-')[0];
      if (locale !== 'vi' && locale !== 'en') throw new Error('Luvich lab lang must be vi or en');
      const config = validateLab(kind,attrs);
      node.data ??= {};
      node.data.hName = 'luvich-lab';
      node.data.hProperties = {dataLabKind:kind, dataLabLocale:locale, dataLabConfig:JSON.stringify(config)};
    });
  };
}
export function rehypeLuvichEmbeds() {
  return tree => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'luvich-lab' || !parent || index === undefined) return;
      const {dataLabKind:kind,dataLabLocale:locale,dataLabConfig:rawConfig} = node.properties ?? {};
      if (!Object.hasOwn(labCatalog, kind) || !['vi','en'].includes(locale)) throw new Error('Invalid Luvich lab');
      const title = labCatalog[kind][locale];
      const config = validateLab(kind,JSON.parse(rawConfig ?? '{}'));
      const query = new URLSearchParams(Object.entries(config).map(([key,value])=>[key,String(value)])).toString();
      const src = `/lab-embed/${locale}/${kind}/${query ? '?'+query : ''}`;
      parent.children[index] = h('figure.luvich-embed', [
        h('div.luvich-embed-head', [h('span', 'LUVICH LAB / INTERACTIVE'), h('a', {href:src,target:'_blank',rel:'noopener noreferrer'}, locale==='vi'?'Mở riêng ↗':'Open separately ↗')]),
        h('iframe', {src,title,loading:'lazy',referrerPolicy:'no-referrer',dataLuvichEmbed:'true',width:800,height:760}),
        h('figcaption', title),
      ]);
    });
  };
}
