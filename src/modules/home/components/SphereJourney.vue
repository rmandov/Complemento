<script setup>
import { ref } from 'vue'
import StageContent from './StageContent.vue'
import StageNavigation from './StageNavigation.vue'
import { useScrollStages } from '../composables/useScrollStages'
import { useJourneyScene } from '../composables/useJourneyScene'
import { useHomeTheme } from '../composables/useHomeTheme'
import stagesJson from '../data/stages.json'
import { JOURNEY_CONFIG } from '../config/journeyConfig'

const stages = stagesJson.filter((item) => item && item.id && item.titulo)
const sectionRef = ref(null)
const canvasRef = ref(null)
const { theme } = useHomeTheme()
const { progress, activeIndex, goToStage } = useScrollStages(sectionRef, stages.length)
const { error } = useJourneyScene(canvasRef, progress, stages.length, theme)

const journeyStyle = {
  '--journey-navbar-desktop': `${JOURNEY_CONFIG.layout.navbarDesktopPx}px`,
  '--journey-navbar-tablet': `${JOURNEY_CONFIG.layout.navbarTabletPx}px`,
  '--journey-navbar-mobile': `${JOURNEY_CONFIG.layout.navbarMobilePx}px`,
  '--journey-height': `calc(100svh - var(--journey-navbar-offset) + ${Math.max(0, stages.length - 1) * JOURNEY_CONFIG.journey.scrollVhPerStage}svh)`,
}
</script>

<template>
  <section ref="sectionRef" class="sphere-journey" :style="journeyStyle" aria-label="Recorrido interactivo 3D">
    <div class="sphere-journey__sticky">
      <!-- <h1 class="sphere-journey__title">
        Complementariedades y sinergias de los Programas y Proyectos de Inversión
        <span class="sphere-journey__title-accent">(PPI)</span>
      </h1> -->
      <div class="sphere-journey__stage">
        <div ref="canvasRef" class="sphere-journey__canvas" aria-hidden="true"></div>
        <StageNavigation :stages="stages" :active-index="activeIndex" :progress="progress"
          :map-route="JOURNEY_CONFIG.layout.mapRoute" @navigate="goToStage" />
        <StageContent :stages="stages" :progress="progress" />
        <p v-if="error" class="sphere-journey__error" role="alert">{{ error }}</p>
        <p v-if="!stages.length" class="sphere-journey__error">Agrega etapas en data/stages.json.</p>
      </div>
    </div>
  </section>
</template>
