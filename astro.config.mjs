import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { defineHastPlugin } from 'satteri';

// 좁은 화면에서 표만 옆으로 밀리도록 감싼다.
const wrapTables = defineHastPlugin({
  name: 'wrap-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [] });
    },
  },
});

export default defineConfig({
  // 도메인이 정해지면 site: 'https://…' 를 넣는다.
  trailingSlash: 'always',
  markdown: {
    // 따옴표와 물결표를 적은 그대로 보여 준다.
    processor: satteri({ features: { smartPunctuation: false }, hastPlugins: [wrapTables] }),
  },
});
