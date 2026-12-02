// Highlights "[TO CONFIRM: ...]" placeholders wherever owner content is rendered,
// both in CMS-edited JSON strings (markTodos) and in Markdown (rehypeTodo).
const PATTERN = /\[TO CONFIRM[^\]]*\]/g;

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Escape a plain string and wrap any placeholders in a highlighted span. */
export function markTodos(text) {
  return escapeHtml(text).replace(PATTERN, (m) => `<span data-todo>${m}</span>`);
}

/** Rehype plugin: wrap placeholder text in Markdown output with <span data-todo>. */
export function rehypeTodo() {
  const visit = (node) => {
    if (!node.children) return;
    const out = [];
    for (const child of node.children) {
      if (child.type === 'text' && PATTERN.test(child.value)) {
        PATTERN.lastIndex = 0;
        let last = 0;
        for (const m of child.value.matchAll(PATTERN)) {
          if (m.index > last) out.push({ type: 'text', value: child.value.slice(last, m.index) });
          out.push({
            type: 'element',
            tagName: 'span',
            properties: { dataTodo: '' },
            children: [{ type: 'text', value: m[0] }],
          });
          last = m.index + m[0].length;
        }
        if (last < child.value.length) out.push({ type: 'text', value: child.value.slice(last) });
      } else {
        visit(child);
        out.push(child);
      }
    }
    PATTERN.lastIndex = 0;
    node.children = out;
  };
  return (tree) => visit(tree);
}
