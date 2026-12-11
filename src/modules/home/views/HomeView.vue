<script setup>
import { RouterView } from 'vue-router'
import SphereJourney from '@/modules/home/components/SphereJourney.vue'
import AmbientBackground from '@/modules/home/components/AmbientBackground.vue'
import { useHomeTheme } from '../composables/useHomeTheme'
import '../styles/home-theme.css'

const { ready, cssVariables } = useHomeTheme()
</script>

<template>
  <main class="home home-theme" :style="cssVariables" :aria-busy="!ready">

    <AmbientBackground v-if="ready" />

    <div class="home__content">
      <SphereJourney v-if="ready" />

      <div v-else class="home-theme__loading" role="status">
        Cargando recorrido…
      </div>
    </div>

  </main>

  <RouterView />
</template>

<style scoped>
.home {
  position: relative;
  isolation: isolate;
  min-height: 100vh;
}

.home__content {
  position: relative;
  z-index: 1;
}
</style>
