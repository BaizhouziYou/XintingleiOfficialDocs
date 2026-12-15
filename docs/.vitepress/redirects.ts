import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'

const redirects = new Map([
  ['/guide/join-steps', '/guide/start/join-steps.html'],
  ['/rules/play-rules', '/guide/start/play-rules.html'],
  ['/rules/skin-site-rules', '/guide/start/skin-site-rules.html'],
  ['/guide/invite-friends', '/guide/start/invite-friends.html'],
  ['/guide/xintinglei-client-installation', '/guide/client/installation.html'],
  ['/guide/XintingleiClient-ver-Rosa', '/guide/client/rosa.html'],
  ['/info/server-info', '/server/overview/server-info.html'],
  ['/info/commands', '/server/overview/commands.html'],
  ['/info/mods', '/server/sd/mods.html'],
  ['/info/datapacks', '/server/sd/datapacks.html'],
  ['/gameplay/titles', '/server/sd/titles.html'],
  ['/rules/qq-group-rules', '/community/qq/group-rules.html'],
  ['/gameplay/qq-titles', '/community/qq/titles.html'],
  ['/info/server-activity', '/community/events/server-activity.html'],
  ['/gameplay/altas', '/community/events/atlas.html'],
  ['/guide/qa', '/community/events/qa.html'],
  ['/about/managers', '/about/organization/managers.html'],
  ['/about/history', '/about/organization/history.html'],
  ['/about/gallery', '/about/organization/gallery.html'],
  ['/about/legends', '/about/organization/legends.html'],
  ['/others/donate', '/about/support/donate.html'],
  ['/about/sponsors', '/about/support/sponsors.html'],
  ['/about/thanks', '/about/support/thanks.html'],

  // These pages had already been merged into longer guides before the move.
  ['/guide/fcl-mobile', '/guide/start/join-steps.html#三-启动器登录皮肤站'],
  ['/guide/pcl-config', '/guide/start/join-steps.html#四-游玩子服'],
  ['/gameplay/skin', '/guide/start/join-steps.html#二-使用新亭泪皮肤站注册你的皮肤站账号'],
  ['/info/centifolia-enchantments', '/server/sd/mods.html#centifolia-生电服新增附魔'],
  ['/gameplay/centifolia-enchantments', '/server/sd/mods.html#centifolia-生电服新增附魔'],
  ['/info/anniversary-activity', '/community/events/server-activity.html']
])

function redirectPage(target: string) {
  return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>页面已迁移</title>
<link rel="canonical" href="${target}">
<script>
  const destination = new URL('${target}', location.origin)
  destination.search = location.search
  if (!destination.hash) destination.hash = location.hash
  location.replace(destination.href)
</script>
<meta http-equiv="refresh" content="0;url=${target}">
<a href="${target}">前往新页面</a>
</html>`
}

export async function writeRedirects({ outDir }: { outDir: string }) {
  for (const [from, target] of redirects) {
    const file = join(outDir, from + '.html')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, redirectPage(target), { flag: 'wx' })
  }
}

export const legacyLinks: Plugin = {
  name: 'xintinglei-legacy-links',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?')[0].replace(/\.html$/, '')
      const target = path && redirects.get(path)
      if (!target) return next()
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(redirectPage(target))
    })
  }
}
