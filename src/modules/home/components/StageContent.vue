<script setup>
import { computed } from 'vue'
const props = defineProps({
  stages: { type: Array, default: () => [] },
  progress: { type: Number, default: 0 },
})
const position = computed(() => Math.max(0, Math.min(1, props.progress)) * Math.max(0, props.stages.length - 1))
</script>

<template>
  <!-- La máscara se aplica solo al texto; no difumina esfera ni navegación. -->
  <div class="stage-content">
    <div class="stage-content__track" :style="{ transform: `translate3d(0, ${-position * 100}%, 0)` }">
      <article v-for="(stage, index) in stages" :key="stage.id"
        :style="{ top: `${index * 100}%` }" :inert="Math.abs(index - position) > 0.95"
        :class="['stage-content__step', index % 2 === 0 ? 'is-left' : 'is-right']">
        <div class="stage-content__copy" tabindex="0">
          <p class="stage-content__eyebrow">Etapa {{ index + 1 }} / {{ stages.length }}</p>
          <h2 class="stage-content__title">{{ stage.titulo }}</h2>
          <p v-if="stage.texto1" class="stage-content__text">{{ stage.texto1 }}</p>
          <p v-if="stage.texto2" class="stage-content__text">{{ stage.texto2 }}</p>
        </div>
      </article>
    </div>
  </div>
</template>
