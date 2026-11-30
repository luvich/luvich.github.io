import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

const kinds = new Set(['parallel', 'original', 'translation', 'literary-quote', 'translation-note', 'literary-commentary']);
const language = value => typeof value === 'string' && /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(value) ? value : undefined;
export function remarkLuvichLiterature() {
  return tree => {
    visit(tree, 'containerDirective', node => {
      if (!kinds.has(node.name)) return;
      const a = node.attributes ?? {};
      node.data ??= {};
      node.data.hName = `luvich-lit-${node.name}`;
      node.data.hProperties = {
        ...(a.id ? { id: a.id } : {}),
        ...(a.title ? { title: a.title } : {}),
        ...(a.source ? { dataSource: a.source } : {}),
        ...(language(a.lang) ? { lang: a.lang } : {}),
      };
    });
  };
}
const label = (vi, en) => [h('span.ll-vi', vi), h('span.ll-en', en)];
const content = children => h('div.ll-body', children);
const source = props => props.dataSource ? h('div.ll-source', String(props.dataSource)) : null;
const attrs = props => ({ ...(props.id ? {id: props.id} : {}), ...(props.lang ? {lang: props.lang} : {}) });
const title = (props, vi, en) => props.title ? [String(props.title)] : label(vi, en);

// Traverse children first; a parallel block can then find its rendered panels.
// Native radio groups and CSS handle the view independently for each passage.
export function rehypeLuvichLiterature() {
  return tree => {
    let serial = 0;
    const names = new Set();
    visit(tree, 'element', node => {
      if (node.properties?.name) names.add(String(node.properties.name));
    });
    function walk(parent) {
      if (!parent.children) return;
      parent.children = parent.children.map(node => {
        walk(node);
        if (node.type !== 'element' || !node.tagName.startsWith('luvich-lit-')) return node;
        const kind = node.tagName.slice('luvich-lit-'.length);
        const p = node.properties ?? {}, c = node.children ?? [];
        if (kind === 'original' || kind === 'translation') {
          return h('div', {...attrs(p), class: `ll-panel ll-${kind}`, dataLlPanel: kind}, [
            h('div.ll-panel-label', p.title ? String(p.title) : (p.lang || (kind === 'original' ? 'Original' : 'Translation'))), content(c), source(p)
          ].filter(Boolean));
        }
        if (kind === 'parallel') {
          const panels = c.filter(x => x.type === 'element' && x.properties?.dataLlPanel);
          const valid = panels.length === 2 && new Set(panels.map(x => x.properties.dataLlPanel)).size === 2;
          let name;
          do { name = `luvich-literary-view-${++serial}`; } while (names.has(name));
          names.add(name);
          const radio = (value, vi, en) => h('label.ll-option', [h('input', {type:'radio', name, value, checked:value==='both'}), ...label(vi,en)]);
          return h('section.ll-block.ll-parallel', attrs(p), [
            h('div.ll-head', title(p, 'Đối chiếu bản dịch', 'Parallel reading')),
            ...(valid ? [h('fieldset.ll-view', [h('legend', label('Chế độ đọc', 'Reading view')), h('div.ll-options', [radio('both','Song ngữ','Both'),radio('original','Nguyên tác','Original'),radio('translation','Bản dịch','Translation')])])] : []),
            h('div.ll-panels', c), source(p)
          ].filter(Boolean));
        }
        if (kind === 'literary-quote') return h('figure.ll-block.ll-quote', attrs(p), [h('blockquote', c), p.dataSource ? h('figcaption', String(p.dataSource)) : null].filter(Boolean));
        if (kind === 'translation-note') return h('details.ll-block.ll-note', attrs(p), [h('summary', title(p,'Chú giải dịch thuật','Translation note')), content(c), source(p)].filter(Boolean));
        if (kind === 'literary-commentary') return h('section.ll-block.ll-commentary', attrs(p), [h('div.ll-head',title(p,'Cảm nhận','Commentary')),content(c),source(p)].filter(Boolean));
        return node;
      });
    }
    walk(tree);
  };
}
