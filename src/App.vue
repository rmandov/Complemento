<script setup>
import { RouterView } from 'vue-router'

import Footer from './modules/footer/views/footer.vue'
import NavPlantilla from './modules/nav/NavPlantilla.vue';
</script>

<template>
  <main class="flex flex-col min-h-dvh">
    <NavPlantilla/>
    <div class="flex-1">
      <RouterView />

    </div>
    <Footer></Footer>
  </main>
</template>

<style scoped></style>
