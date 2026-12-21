<template>
  <div class="min-h-screen bg-[#F8FAFC] dark:bg-slate-900 flex text-slate-900 dark:text-slate-100 font-sans">
    <AppSidebar />

    <div class="flex flex-col flex-1 min-h-screen min-w-0">
      <RouterView />
    </div>

    <SnowFall v-if="isSnowing" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import AppSidebar from './components/sidebar/AppSidebar.vue'
import SnowFall from './components/base/SnowFall.vue'
import { useDarkMode } from './composables/useDarkMode'
import { useSnow } from './composables/useSnow'

const { initDarkMode } = useDarkMode()
const { isSnowing, initSnow } = useSnow()

onMounted(() => {
  initDarkMode()
  initSnow()
})
</script>
