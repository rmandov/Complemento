<script setup lang="ts">
import { inject, Ref, ref, watch } from 'vue';
import { ListaEnExtranjero, obtenerPPExtranjero } from '../../utils/querys/predeterminadoQuerys';
import { Filtros } from '../../ViewMapa.vue';
const filtros = inject<Ref<Filtros>>("filtros")!;
const conteo = ref<ListaEnExtranjero[]>([]);
watch(filtros,async (nvo)=>{
  conteo.value = await obtenerPPExtranjero(nvo);
},{
  deep:true
})
</script>
<template>
<div v-if="conteo.length>0" class="absolute z-999  w-auto h-auto max-w-[calc(100%-10rem)] top-2 right-18 flex gap-2 items-center justify-start">
  <div v-for="label in conteo" :key="label.TIPO" :title="`${label.TIPO}: ${label.TOTAL}`"
    class="flex flex-col gap-0 items-center justify-center shadow-xl max-w-30 overflow-hidden rounded-lg bg-white px-2 py-2">
      <span class="text-xs font-bold w-full max-w-full truncate">{{ label.TIPO }}</span>
      <span class="text-xs">{{ label.TOTAL }}</span>
  </div>
</div>
</template>
<style scoped>
</style>
