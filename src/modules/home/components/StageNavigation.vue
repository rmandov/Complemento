<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
const props = defineProps({
  stages: { type: Array, required: true },
  activeIndex: { type: Number, default: 0 },
  progress: { type: Number, default: 0 },
  mapRoute: { type: String, default: '/mapa' },
})
const emit = defineEmits(['navigate'])
const percentage = computed(() => Math.round(Math.max(0, Math.min(1, props.progress)) * 100))
</script>

<template>
  <nav class="stage-navigation" aria-label="Navegación del recorrido">
    <ol class="stage-navigation__list">
      <li v-for="(stage, index) in stages" :key="stage.id">
        <button type="button" class="stage-navigation__button" :class="{ 'is-active': index === activeIndex }"
          :aria-label="`Etapa ${index + 1}: ${stage.titulo}`" :title="stage.titulo"
          :aria-current="index === activeIndex ? 'step' : undefined" @click="emit('navigate', index)">
          <span class="stage-navigation__number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="stage-navigation__label">{{ stage.titulo }}</span>
        </button>
      </li>
    </ol>
    <div class="stage-navigation__progress" role="progressbar" aria-label="Progreso del recorrido"
      :aria-valuenow="percentage" aria-valuemin="0" aria-valuemax="100">
      <span :style="{ transform: `scaleX(${percentage / 100})` }"></span>
    </div>
    <RouterLink :to="mapRoute" class="stage-navigation__map" aria-label="Ir al mapa" title="Ir al mapa">
      <span class="stage-navigation__map-icon" aria-hidden="true">⌖</span>
      <span class="stage-navigation__map-label">Ir al mapa</span>
    </RouterLink>
  </nav>
</template>
