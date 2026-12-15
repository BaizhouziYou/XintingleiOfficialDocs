<script setup lang="ts">
import { computed, inject, ref, watchPostEffect, type Ref } from 'vue'
import { useData, type Header } from 'vitepress'
import SidebarPage from './SidebarPage.vue'

const props = defineProps<{
  text: string
  items: { text: string; link: string; headings: Header[] }[]
  collapsed: boolean
  collapsible: boolean
}>()
const { page } = useData()
const openGroup = inject<Ref<string | undefined>>('open-sidebar-group')!
const group = ref<HTMLElement>()
const expanded = computed(() => {
  if (!props.collapsible) return true
  if (openGroup.value !== undefined) return openGroup.value === props.text
  if (page.value.relativePath === 'index.md') return !props.collapsed
  const current = '/' + page.value.relativePath.replace(/\.md$/, '')
  return props.items.some(item => item.link === current)
})

// Follow the open group even when the article has no section headings.
watchPostEffect(onCleanup => {
  const section = group.value
  const sidebar = section?.closest<HTMLElement>('.VPSidebar')
  if (!section || !sidebar || !expanded.value) return

  let timer = 0
  const scheduleReveal = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      const bounds = sidebar.getBoundingClientRect()
      const start = bounds.top + 16
      const end = bounds.bottom - 16
      if (end <= start) return

      const box = section.getBoundingClientRect()
      let delta = 0
      if (box.height <= end - start) {
        if (box.top < start) delta = box.top - start
        else if (box.bottom > end) delta = box.bottom - end
      } else {
        const row = section.querySelector('.sidebar-row[aria-current]')
        if (row?.closest('[inert]')) return
        if (row) {
          const { top, bottom } = row.getBoundingClientRect()
          if (top < start || bottom > end) delta = (top + bottom - start - end) / 2
        } else {
          delta = box.top - start
        }
      }
      if (Math.abs(delta) < 1) return
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      sidebar.scrollBy({ top: delta, behavior: reduced ? 'auto' : 'smooth' })
    }, 60)
  }

  const resize = new ResizeObserver(scheduleReveal)
  resize.observe(sidebar)
  resize.observe(section)
  const selection = new MutationObserver(scheduleReveal)
  selection.observe(section, { subtree: true, attributeFilter: ['aria-current'] })
  onCleanup(() => {
    resize.disconnect()
    selection.disconnect()
    window.clearTimeout(timer)
  })
})
</script>

<template>
  <section ref="group" class="VPSidebarGroup" :class="{ collapsed: !expanded }">
    <h2>
      <button
        type="button"
        class="title"
        :aria-expanded="expanded"
        @click="openGroup = expanded ? '' : text"
      >
        <span class="title-text">{{ text }}</span>
        <span class="action" aria-hidden="true" />
      </button>
    </h2>
    <div class="items" :inert="expanded ? undefined : ''">
      <SidebarPage v-for="item in items" :key="item.link" :item="item" />
    </div>
  </section>
</template>
