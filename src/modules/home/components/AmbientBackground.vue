<template>
  <div class="ambient-background" aria-hidden="true">
    <div v-for="light in lights" :key="light.id" class="ambient-light" :style="light.style" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const lights = ref([])

// Configuración general
const config = {
  minInterval: 6000,
  maxInterval: 14000,

  minDuration: 8000,
  maxDuration: 15000,

  minSize: 250,
  maxSize: 650,

  minOpacity: 0.04,
  maxOpacity: 0.12,

  maxLights: 3,

  color: '160, 180, 255'
}

let timer = null
let lightId = 0

const removalTimers = new Set()

const random = (min, max) => {
  return Math.random() * (max - min) + min
}

function createLight() {
  if (lights.value.length >= config.maxLights) return

  const id = lightId++

  const size = random(config.minSize, config.maxSize)

  const duration = random(
    config.minDuration,
    config.maxDuration
  )

  const opacity = random(
    config.minOpacity,
    config.maxOpacity
  )

  lights.value.push({
    id,
    style: {
      left: `${random(0, 100)}%`,
      top: `${random(0, 100)}%`,
      width: `${size}px`,
      height: `${size}px`,

      '--light-opacity': opacity,
      '--light-duration': `${duration}ms`,
      '--light-color': config.color
    }
  })

  const removalTimer = setTimeout(() => {
    lights.value = lights.value.filter(
      light => light.id !== id
    )

    removalTimers.delete(removalTimer)
  }, duration)

  removalTimers.add(removalTimer)
}

function scheduleLight() {
  const delay = random(
    config.minInterval,
    config.maxInterval
  )

  timer = setTimeout(() => {
    if (!document.hidden) {
      createLight()
    }

    scheduleLight()
  }, delay)
}

onMounted(() => {
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  if (reducedMotion) return

  createLight()
  scheduleLight()
})

onUnmounted(() => {
  clearTimeout(timer)

  removalTimers.forEach(clearTimeout)
  removalTimers.clear()
})
</script>

<style scoped>
.ambient-background {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.ambient-light {
  position: absolute;
  border-radius: 50%;

  transform: translate(-50%, -50%);

  background: radial-gradient(circle,
      rgba(var(--light-color), 1) 0%,
      rgba(var(--light-color), 0.45) 30%,
      rgba(var(--light-color), 0.12) 55%,
      transparent 72%);

  opacity: 0;

  animation: ambient-glow var(--light-duration) ease-in-out forwards;
}

@keyframes ambient-glow {
  0% {
    opacity: 0;
  }

  45% {
    opacity: var(--light-opacity);
  }

  55% {
    opacity: var(--light-opacity);
  }

  100% {
    opacity: 0;
  }
}

@media (max-width: 768px) {
  .ambient-light {
    scale: 0.65;
  }
}
</style>
