<script setup lang="ts">
import { onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

const { page } = useData()
const openGroup = ref<string>()
provide('open-sidebar-group', openGroup)
watch(() => page.value.relativePath, () => {
  openGroup.value = undefined
})

let frame = 0
let observer: ResizeObserver

function fitSidebar() {
  frame = 0
  const sidebar = document.querySelector<HTMLElement>('.VPSidebar')
  if (!sidebar) return
  const footer = document.querySelector('.VPFooter')
  const visible = footer ? Math.max(0, window.innerHeight - footer.getBoundingClientRect().top) : 0
  sidebar.style.setProperty('--visible-footer', visible + 'px')
}

function scheduleFit() {
  if (!frame) frame = requestAnimationFrame(fitSidebar)
}

onMounted(() => {
  observer = new ResizeObserver(scheduleFit)
  observer.observe(document.body)
  window.addEventListener('resize', scheduleFit)
  window.addEventListener('scroll', scheduleFit, { passive: true })
  fitSidebar()
})

onUnmounted(() => {
  observer.disconnect()
  window.removeEventListener('resize', scheduleFit)
  window.removeEventListener('scroll', scheduleFit)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <DefaultTheme.Layout />
</template>
