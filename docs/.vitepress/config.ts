import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createMarkdownRenderer, defineConfig, type MarkdownEnv } from 'vitepress'
import { buildFooter } from './build-info.mjs'
import { legacyLinks, writeRedirects } from './redirects'

const sections = [
  {
    text: '入服指南',
    activeMatch: '^/guide/',
    groups: [
      {
        text: '入服前',
        items: [
          { text: '首页', link: '/' },
          { text: '入服步骤', link: '/guide/start/join-steps', featured: true },
          { text: '游玩规则', link: '/guide/start/play-rules', featured: true },
          { text: '皮肤站使用规则', link: '/guide/start/skin-site-rules' },
          { text: '邀请好友', link: '/guide/start/invite-friends' }
        ]
      },
      {
        text: '客户端与启动器',
        items: [
          { text: '整合包选择与安装', link: '/guide/client/installation', featured: true },
          { text: 'Rosa 客户端介绍', link: '/guide/client/rosa', featured: true }
        ]
      }
    ]
  },
  {
    text: '服务器',
    activeMatch: '^/server/',
    groups: [
      {
        text: '服务器资料',
        items: [
          { text: '子服一览', link: '/server/overview/server-info', featured: true },
          { text: '指令与飞行', link: '/server/overview/commands', featured: true }
        ]
      },
      {
        text: '生电服玩法',
        items: [
          { text: '模组与专属附魔', link: '/server/sd/mods', featured: true },
          { text: '数据包与合成配方', link: '/server/sd/datapacks' },
          { text: '服内称号', link: '/server/sd/titles' }
        ]
      }
    ]
  },
  {
    text: '社区',
    activeMatch: '^/community/',
    groups: [
      {
        text: 'QQ 群',
        items: [
          { text: '群聊守则', link: '/community/qq/group-rules', featured: true },
          { text: 'QQ 群头衔', link: '/community/qq/titles' }
        ]
      },
      {
        text: '活动与交流',
        items: [
          { text: '服务器活动', link: '/community/events/server-activity', featured: true },
          { text: '玩家图鉴', link: '/community/events/atlas', featured: true },
          { text: '社区问答', link: '/community/events/qa' }
        ]
      }
    ]
  },
  {
    text: '关于新亭泪',
    activeMatch: '^/about/',
    // Keep the introduction accessible here without repeating / in the reading order.
    shortcuts: [{ text: '组织介绍', link: '/' }],
    groups: [
      {
        text: '组织与历史',
        items: [
          { text: '管理人员', link: '/about/organization/managers', featured: true },
          { text: '组织简史', link: '/about/organization/history' },
          { text: '图片风采', link: '/about/organization/gallery' },
          { text: '神人史', link: '/about/organization/legends' }
        ]
      },
      {
        text: '赞助与致谢',
        items: [
          { text: '赞助说明', link: '/about/support/donate', featured: true },
          { text: '赞助鸣谢', link: '/about/support/sponsors' },
          { text: '特别鸣谢', link: '/about/support/thanks' }
        ]
      }
    ]
  }
]

// Use VitePress's own heading IDs so a page can be expanded before visiting it.
const docsRoot = new URL('../', import.meta.url)
const markdown = { headers: { level: [1, 2, 3, 4, 5, 6] } }
const renderer = await createMarkdownRenderer(fileURLToPath(docsRoot), {
  ...markdown,
  highlight: () => ''
})

function readHeadings(link: string) {
  const relativePath = link === '/' ? 'index.md' : link.slice(1) + '.md'
  const path = fileURLToPath(new URL(relativePath, docsRoot))
  const env: MarkdownEnv = { path, relativePath, cleanUrls: 'disabled' }
  renderer.render(readFileSync(path, 'utf8'), env)
  return env.headers ?? []
}

export default defineConfig({
  markdown,
  vite: {
    plugins: [legacyLinks],
    resolve: {
      alias: {
        './VPSidebarGroup.vue': fileURLToPath(new URL('./theme/SidebarGroup.vue', import.meta.url))
      }
    }
  },
  buildEnd: writeRedirects,
  appearance: false,
  titleTemplate: false,
  title: '新亭泪',
  description: '新亭泪服务器官方文档',
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', type: 'image/x-icon' }]
  ],
  themeConfig: {
    docFooter: { prev: '上一页', next: '下一页' },
    search: { provider: 'local' },
    footer: {
      message: `
        <a class="footer-brand" href="/" aria-label="返回新亭泪文档首页">
          <span class="footer-brand-name">XINTINGLEI</span>
          <span class="footer-brand-subtitle">COMMUNITY DOCUMENTATION</span>
        </a>
        <span class="footer-copyright">
          <span>&copy; 2024-2026 Xintinglei</span>
          <span>新亭泪官方文档</span>
        </span>`,
      copyright: `
        <span class="footer-links" role="group" aria-label="文档源码与许可">
          <a class="footer-source" href="https://github.com/BaizhouziYou/XintingleiOfficialDocs" target="_blank" rel="noopener noreferrer" aria-label="查看 Xintinglei Docs 源码">Xintinglei Docs <span aria-hidden="true">SOURCE ↗</span></a>
          <a href="https://github.com/BaizhouziYou/XintingleiOfficialDocs/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">代码 AGPL-3.0</a>
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh" target="_blank" rel="noopener noreferrer">文档 CC BY-NC-SA 4.0</a>
        </span>
        <span class="footer-records" role="group" aria-label="网站备案信息">
          <a href="https://beian.miit.gov.cn" target="_blank" rel="noopener noreferrer">蜀ICP备2025122567号-1</a>
          <a href="https://beian.mps.gov.cn/#/query/webSearch?code=51010702043466" target="_blank" rel="noopener noreferrer">川公网安备51010702043466号</a>
        </span>
        <span class="build-info">${buildFooter()}</span>`
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/BaizhouziYou/XintingleiOfficialDocs' }
    ],
    nav: [
      { text: '官网', link: 'https://xintinglei.cn' },
      ...sections.map(({ text, activeMatch, groups, shortcuts = [] }) => ({
        text,
        activeMatch,
        items: [...shortcuts, ...groups.flatMap(group => group.items).filter(item => item.featured)]
      }))
    ],
    sidebar: sections.flatMap(section => section.groups).map(group => ({
      text: group.text,
      items: group.items.map(({ text, link }) => ({ text, link, headings: readHeadings(link) })),
      collapsed: true,
      collapsible: true
    }))
  }
})
