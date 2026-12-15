<script setup lang="ts">
import { computed, onMounted, provide, shallowRef, watch } from 'vue'
import { useData, withBase, type Header } from 'vitepress'
import SidebarBranch from './SidebarBranch.vue'

const props = defineProps<{ item: { text: string; link: string; headings: Header[] } }>()
const { page, site } = useData()
const current = computed(() => '/' + page.value.relativePath.replace(/(index)?\.md$/, '') === props.item.link)
const href = computed(() => withBase(props.item.link === '/' ? '/' : props.item.link + '.html'))
const headings = computed(() => {
  const headers = current.value ? page.value.headers : props.item.headings
  // Only omit the page title. Some articles have several top-level sections.
  return headers.length === 1 && headers[0].level <= 2 ? headers[0].children : headers
})

const activePath = shallowRef<string[]>([])
let anchors: { element: HTMLElement; path: string[] }[] = []
let settling = 0

function resumeTracking() {
  window.clearTimeout(settling)
  settling = window.setTimeout(() => {
    settling = 0
    updatePosition()
  }, 140)
}

provide('jump-to-chapter', (slug: string) => {
  const target = anchors.find(anchor => anchor.element.id === slug)
  if (!target) return
  // Pin the selected branch while the page travels past other sections.
  activePath.value = target.path
  resumeTracking()
  const hash = '#' + encodeURIComponent(slug)
  if (location.hash !== hash) {
    history.pushState(null, '', hash)
    window.dispatchEvent(new Event('hashchange'))
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
})

const top: string[] = []
function updatePosition() {
  if (!anchors.length) return
  const offset = Number(site.value.scrollOffset) + 20
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
  let active
  for (const anchor of anchors) {
    if (anchor.element.getBoundingClientRect().top > offset) break
    active = anchor
  }
  if (bottom && window.scrollY > 0) {
    // Several short sections may share the last possible scroll position.
    const target = anchors.find(({ element }) => '#' + encodeURIComponent(element.id) === location.hash)
    active = target && target.element.getBoundingClientRect().top >= offset - 40
      ? target : anchors[anchors.length - 1]
  }
  activePath.value = active?.path ?? top
}

onMounted(() => {
  watch([current, headings], ([isCurrent, headers], _, onCleanup) => {
    activePath.value = top
    anchors = []
    if (!isCurrent || !headers.length) return

    function collect(nodes: Header[], parent: string[]) {
      for (const node of nodes) {
        const path = [...parent, node.slug]
        const element = document.getElementById(node.slug)
        if (element) anchors.push({ element, path })
        collect(node.children, path)
      }
    }
    collect(headers, [])
    if (!anchors.length) return

    let frame = 0
    function schedule() {
      if (settling) return resumeTracking()
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!settling) updatePosition()
      })
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('hashchange', schedule)
    window.addEventListener('resize', schedule)
    schedule()
    onCleanup(() => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('hashchange', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      window.clearTimeout(settling)
      settling = 0
    })
  }, { immediate: true, flush: 'post' })
})
</script>

<template>
  <SidebarBranch
    :title="item.text"
    :href="href"
    :headings="headings"
    :active-path="current ? activePath : null"
  />
</template>
