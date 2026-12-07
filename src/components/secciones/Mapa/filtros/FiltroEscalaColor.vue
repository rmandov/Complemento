<script setup lang="ts">
import { inject, ref, Ref, watch } from 'vue';
import { getChoroplethColor } from '../utils/estilosCapas';
import { Filtros } from '../ViewMapa.vue';

const cargado = inject<Ref<boolean>>("cargado")!;
const filtros = inject<Ref<Filtros>>('filtros')!;
const activo = ref<number | null>(null)
const escalas = [
  {
    label: "10",
    value: 0
  },
  {
    label: "20",
    value: 10
  },
  {
    label: "50",
    value: 20
  },
  {
    label: "100",
    value: 50
  },
  {
    label: "200",
    value: 100
  },
  {
    label: "500",
    value: 200
  },
  {
    label: "500+",
    value: 500
  }
]

function aplicarFiltro(num: number, hasta: number) {
  if (filtros.value.numProyectos && filtros.value.numProyectos.desde == num) {
    filtros.value.numProyectos = undefined
  }
  else {
    filtros.value.numProyectos = {
      desde: num,
      hasta: hasta
    }
  }
}
watch(() => filtros.value.numProyectos, (nvo) => {
  if (nvo?.desde) {
    activo.value = nvo.desde
  }
  else {
    activo.value = null
  }
}, { deep: true })
</script>
<template>
  <div class=" w-full max-w-[18rem] overflow-auto  h-full " title="Escala coroplética">
    <div class=" flex items-center justify-end contenedor " v-if="cargado">
      <button type="button" v-for="(escala, idx) in escalas" :key="escala.value" :title="escala.label"
        @click="aplicarFiltro(escala.value, escalas[idx + 1]?.value)"
        class="w-10 h-auto btn-escala flex flex-col text-center cursor-pointer"
        :class="{ 'activo': activo === escala.value }" :style="{
          '--bg-escala': getChoroplethColor(escala.value).color,
          '--bg-escala-hover': getChoroplethColor(escala.value).hover,
        }">
        <span class="w-full h-4 bg-(--bg-escala)"></span>
        <span class="text-xs">{{ escala.label }}</span>
      </button>
    </div>
    <div v-else class="w-full h-[2rem] animate-pulse flex items-center justify-end gap-0  rounded ">
      <div v-for="boton in escalas" :key="boton.value"
        class="w-10 h-auto  flex flex-col items-center gap-1 ">
        <span class="w-full h-4 bg-gray-200"></span>
        <span class="text-xs w-4 h-2 bg-gray-200"></span>
      </div>
    </div>
  </div>
</template>
<style scoped>
/* Todos tienen opacity 100% por defecto */
.contenedor .btn-escala {
  opacity: 1;
  transition: opacity 0.3s ease;
}

/* Si existe algún hijo activo, los demás pasan a 50% */
.contenedor:has(.activo) .btn-escala:not(.activo) {
  opacity: 0.3;
}

/* El activo siempre conserva 100% */
.contenedor .btn-escala.activo {
  opacity: 1;
}

.btn-escala:hover {
  opacity: 1 !important;
}
</style>
