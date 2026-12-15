<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import type { Header } from 'vitepress'

const props = defineProps<{
  title: string
  href: string
  slug?: string
  headings: Header[]
  activePath: string[] | null
}>()
const closeSidebar = inject<() => void>('close-sidebar')
const jumpToChapter = inject<(slug: string) => void>('jump-to-chapter')!
const hasChildren = computed(() => props.headings.length > 0)
const inPath = computed(() => props.activePath !== null &&
  (!props.slug || props.activePath.includes(props.slug)))
const active = computed(() => inPath.value && (!props.slug ||
  props.activePath?.[props.activePath.length - 1] === props.slug))
const expanded = ref(inPath.value)
// Only sync on a section change so a manual collapse survives scrolling within it.
watch(() => props.activePath, () => {
  expanded.value = inPath.value
})

function navigate(event: MouseEvent) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  if (hasChildren.value) {
    expanded.value = !expanded.value
    if (!expanded.value) {
      event.preventDefault()
      return
    }
  } else {
    closeSidebar?.()
  }
  if (props.activePath !== null) {
    event.preventDefault()
    if (props.slug) jumpToChapter(props.slug)
  }
}

function onSpace(event: KeyboardEvent) {
  if (hasChildren.value && event.currentTarget instanceof HTMLAnchorElement) {
    event.preventDefault()
    event.currentTarget.click()
  }
}
</script>

<template>
  <div class="sidebar-entry" :class="{ chapter: slug }">
    <!-- Let the theme handle same-page links before the router captures them. -->
    <a
      class="VPLink link sidebar-row"
      :class="{ active, 'vp-raw': activePath !== null }"
      :role="hasChildren ? 'button' : undefined"
      :aria-expanded="hasChildren ? expanded : undefined"
      :aria-current="active ? (slug ? 'location' : 'page') : undefined"
      :href="slug ? href + '#' + slug : href"
      @click="navigate"
      @keydown.space="onSpace"
    >
      <span class="link-text">{{ title }}</span>
    </a>
    <div v-if="hasChildren" class="chapter-fold" :class="{ expanded }" :inert="expanded ? undefined : ''">
      <div class="chapter-list">
        <SidebarBranch
          v-for="heading in headings"
          :key="heading.slug"
          :title="heading.title"
          :slug="heading.slug"
          :href="href"
          :headings="heading.children"
          :active-path="activePath"
        />
      </div>
    </div>
  </div>
</template>
