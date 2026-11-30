import { h } from 'hastscript';
import { visit } from 'unist-util-visit';

const labels = {
  definition: ['Định nghĩa', 'Definition'], theorem: ['Định lý', 'Theorem'],
  lemma: ['Bổ đề', 'Lemma'], proposition: ['Mệnh đề', 'Proposition'],
  proof: ['Chứng minh', 'Proof'], example: ['Ví dụ', 'Example'],
  intuition: ['Trực giác', 'Intuition'], remark: ['Nhận xét', 'Remark'],
  exercise: ['Bài tập', 'Exercise'], experiment: ['Thí nghiệm', 'Experiment'],
  solution: ['Lời giải', 'Solution'],
};
const numbered = new Set(['definition', 'theorem', 'lemma', 'proposition', 'example', 'exercise', 'experiment']);
const collapsible = new Set(['proof', 'solution']);

// Run after the existing directive parser. Counters are local to each document.
export function remarkLuvichMath() {
  return tree => {
    const counts = new Map();
    visit(tree, 'containerDirective', node => {
      if (!Object.hasOwn(labels, node.name)) return;
      const attrs = node.attributes ?? {};
      const count = (counts.get(node.name) ?? 0) + 1;
      counts.set(node.name, count);
      node.data ??= {};
      node.data.hName = `luvich-math-${node.name}`;
      node.data.hProperties = {
        ...(attrs.id ? { id: attrs.id } : {}),
        ...(attrs.title ? { title: attrs.title } : {}),
        ...(numbered.has(node.name) ? { dataNumber: attrs.number || String(count) } : {}),
        ...(attrs.lang === 'en' || attrs.lang === 'vi' ? { lang: attrs.lang } : {}),
        ...(attrs.open === 'true' || attrs.open === '' ? { dataOpen: 'true' } : {}),
        ...(node.children[0]?.data?.directiveLabel ? { dataLabel: 'true' } : {}),
      };
    });
  };
}

function renderBlock(kind, props, children) {
  const [vi, en] = labels[kind];
  const number = props.dataNumber ? ` ${props.dataNumber}` : '';
  const body = props.dataLabel === 'true' ? children.slice(1) : children;
  const title = props.title ? [String(props.title)] : props.dataLabel === 'true' ? (children[0]?.children ?? []) : [];
  const header = [h('span', {class: 'lm-label lm-label-vi'}, vi + number), h('span', {class: 'lm-label lm-label-en'}, en + number)];
  if (title.length) header.push(h('span', {class: 'lm-title'}, title));
  const attr = {class: `lm-block lm-${kind}`, ...(props.id ? {id: props.id} : {}), ...(props.lang ? {lang: props.lang} : {})};
  if (collapsible.has(kind)) return h('details', {...attr, ...(props.dataOpen === 'true' ? {open: true} : {})}, [h('summary', {class: 'lm-head'}, header), h('div', {class: 'lm-body'}, body)]);
  return h('div', attr, [h('div', {class: 'lm-head'}, header), h('div', {class: 'lm-body'}, body)]);
}
export const luvichMathComponents = Object.fromEntries(Object.keys(labels).map(kind => [`luvich-math-${kind}`, (props, children) => renderBlock(kind, props, children)]));
