
<script setup lang="ts">
import { inject, ref, Ref, watch } from 'vue';
import { Filtros } from '../../ViewMapa.vue';
import {
  ListaRangoFechas,
  obtenerRangoFechas
} from '../../utils/querys/predeterminadoQuerys.js';
import RangeSliderInput, { RangeValue } from '../../forms/RangeSliderInput.vue';

const filtros = inject<Ref<Filtros>>("filtros")!;
const cargado = inject<Ref<boolean>>('cargado')!;

const rango = ref<RangeValue>({
  min: 0,
  max: 0
});

const years = ref<ListaRangoFechas>();

let consultaId = 0;

// Detectar cambios en los filtros, excluyendo las fechas.
watch(
  () => {
    const {
      fechaInicial,
      fechaFinal,
      ...otrosFiltros
    } = filtros.value;

    return JSON.stringify(otrosFiltros);
  },
  async (nuevosFiltros) => {
    const id = ++consultaId;

    try {
      const filtrosConsulta = JSON.parse(nuevosFiltros);

      const nuevosYears = await obtenerRangoFechas(filtrosConsulta);

      // Evitar respuestas de consultas anteriores.
      if (id !== consultaId || !nuevosYears) return;

      const min = Number(nuevosYears.INICIAL);
      const max = Number(nuevosYears.FINAL);

      if (Number.isNaN(min) || Number.isNaN(max)) return;

      years.value = nuevosYears;

      // Actualizar el rango solamente si es diferente.
      if (
        rango.value.min !== min ||
        rango.value.max !== max
      ) {
        rango.value = { min, max };
      }
    } catch (error) {
      console.error('Error al obtener el rango de fechas:', error);
    }
  },
  {
    immediate: true
  }
);

// Actualizar las fechas de los filtros cuando cambie el slider.
watch(
  rango,
  (nvo) => {
    if (!years.value) return;

    const fechaInicial = `${nvo.min}-01-01`;
    const fechaFinal = `${nvo.max}-12-31`;

    if (filtros.value.fechaInicial?.valor !== fechaInicial) {
      filtros.value.fechaInicial = {
        operador: ">=",
        valor: fechaInicial
      };
    }

    if (filtros.value.fechaFinal?.valor !== fechaFinal) {
      filtros.value.fechaFinal = {
        operador: "<=",
        valor: fechaFinal
      };
    }
  },
  {
    deep: true
  }
);

// Restaurar el rango completo cuando se limpien las fechas.
watch(
  () => filtros.value.fechaInicial,
  (nvo) => {
    if (!nvo && years.value) {
      const min = Number(years.value.INICIAL);
      const max = Number(years.value.FINAL);

      if (
        rango.value.min !== min ||
        rango.value.max !== max
      ) {
        rango.value = { min, max };
      }
    }
  }
);
</script>

<template>
  <div class="flex-1">
    <RangeSliderInput
      v-if="cargado && years"
      id="rango-years"
      :min="Number(years.INICIAL)"
      :max="Number(years.FINAL)"
      :step="1"
      v-model="rango"
    />

    <div
      v-else
      class="w-full h-[2rem] flex items-center justify-between px-2 animate-pulse"
    >
      <div class="w-4 rounded-full h-4 bg-gray-200"></div>
      <div class="flex-1 h-1 bg-gray-200"></div>
      <div class="w-4 rounded-full h-4 bg-gray-200"></div>
    </div>
  </div>
</template>

<style scoped></style>
