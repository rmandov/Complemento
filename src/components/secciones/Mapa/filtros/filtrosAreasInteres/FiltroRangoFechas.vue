<script setup lang="ts">
import { inject, onMounted, ref, Ref, watch } from 'vue';
import { Filtros } from '../../ViewMapa.vue';
import { ListaRangoFechas, obtenerRangoFechas } from '../../utils/querys/predeterminadoQuerys.js';
import RangeSliderInput, { RangeValue } from '../../forms/RangeSliderInput.vue';

const filtros = inject<Ref<Filtros>>("filtros")!;
const cargado = inject<Ref<boolean>>('cargado')!;

const rango = ref<RangeValue>({
  min: 0,
  max: 0
});
const years = ref<ListaRangoFechas>();
onMounted(async () => {
  years.value = await obtenerRangoFechas();
  rango.value = {
    min: Number(years.value.INICIAL),
    max: Number(years.value.FINAL)
  }

})

watch(rango, (nvo) => {
  filtros.value.fechaInicial = {
    operador: ">=",
    valor: `${nvo.min}-01-01`
  }
  filtros.value.fechaFinal = {
    operador: "<=",
    valor: `${nvo.max}-12-31`
  }

}, {
  deep: true
})

watch(() => filtros.value.fechaInicial, (nvo) => {
  if (!nvo) {
    rango.value = {
      min: Number(years.value?.INICIAL),
      max: Number(years.value?.FINAL)
    }
  }

}, {
  deep: true
})



</script>
<template>
  <div class="flex-1 ">
    <RangeSliderInput id="rango-years" :min="Number(years?.INICIAL)" :max="Number(years?.FINAL)" :step="1" v-if="cargado"
      v-model="rango" />
      <div v-else class="w-full h-[2rem] flex items-center justify-between px-2 animate-pulse">
        <div class="w-4 rounded-full h-4 bg-gray-200"></div>
        <div class="flex-1 h-1 bg-gray-200"></div>
        <div class="w-4 rounded-full h-4 bg-gray-200"></div>
      </div>
  </div>
</template>
<style scoped></style>
