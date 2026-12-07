
<script setup lang="ts">
import { ref, watch } from "vue";

interface Props {
  id: string;
  label?: string;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  unidades?: string | null;
  mostrarAbajo?:boolean;
}

const props = withDefaults(defineProps<Props>(), {
  step: 1,
  disabled: false,
  unidades: null,
  mostrarAbajo:false,
});

export interface RangeValue {
  min: number;
  max: number;
}

const model = defineModel<RangeValue>({
  default: () => ({
    min: 0,
    max: 100,
  }),
});

const valorInterno = ref<RangeValue>({
  min: model.value.min,
  max: model.value.max,
});

/** Calcula la posición del valor en porcentaje */
function obtenerPosicion(valor: number): string {
  if (props.max === props.min) return "50%";

  return `${((valor - props.min) / (props.max - props.min)) * 100}%`;
}

/** Actualiza el valor mínimo */
function cambiarMin(event: Event) {
  const valor = Number((event.target as HTMLInputElement).value);

  valorInterno.value = {
    ...valorInterno.value,
    min: Math.min(valor, valorInterno.value.max),
  };
}

/** Actualiza el valor máximo */
function cambiarMax(event: Event) {
  const valor = Number((event.target as HTMLInputElement).value);

  valorInterno.value = {
    ...valorInterno.value,
    max: Math.max(valor, valorInterno.value.min),
  };
}

/** Sincroniza cambios externos */
watch(
  model,
  (nuevo) => {
    valorInterno.value = {
      min: nuevo.min,
      max: nuevo.max,
    };
  },
  { deep: true },
);

/** Actualiza el modelo al soltar el slider */
function actualizarModelo() {
  model.value = {
    ...valorInterno.value,
  };
}
</script>

<template>
  <div class="range-container  px-4">
    <span v-if="label">
      {{ label }}: {{ valorInterno.min }} - {{ valorInterno.max }}{{ unidades }}
    </span>

    <div class="slider">
      <!-- Valor mínimo -->
      <span
        class="valor-thumb"
        :style="{ left: obtenerPosicion(valorInterno.min) }"
      >
        {{ valorInterno.min }}{{ unidades }}
      </span>

      <!-- Valor máximo -->
      <span
        class="valor-thumb"
        :style="{ left: obtenerPosicion(valorInterno.max) }"
      >
        {{ valorInterno.max }}{{ unidades }}
      </span>

      <input
        type="range"
        class="input-slider"
        :min="min"
        :max="max"
        :step="step"
        :value="valorInterno.min"
        :disabled="disabled"
        @input="cambiarMin"
        @change="actualizarModelo"
      />

      <input
        type="range"
        class="input-slider"
        :min="min"
        :max="max"
        :step="step"
        :value="valorInterno.max"
        :disabled="disabled"
        @input="cambiarMax"
        @change="actualizarModelo"
      />
    </div>

    <div v-if="mostrarAbajo" class="rangos">
      <span>{{ min }}{{ unidades }}</span>
      <span>{{ max }}{{ unidades }}</span>
    </div>
  </div>
</template>

<style scoped>
.range-container {
  width: 100%;
  --color-primario: #0084d1;
  --color-terciario: #00598a;
}

.slider::before {
  content: "";
  width: 100%;
  border: 1px solid var(--color-primario);
  position: absolute;
  top: 1.85rem;
}

.slider {
  position: relative;
  height: 45px;
}

.valor-thumb {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-terciario);
  white-space: nowrap;
  pointer-events: none;
}

input[type="range"],
.input-slider {
  position: absolute;
  top: 1.4rem;
  width: 100%;
  pointer-events: none;
  appearance: none;
  background: none;
}

input[type="range"]::-webkit-slider-thumb,
.input-slider::-webkit-slider-thumb {
  pointer-events: auto;
  appearance: none;
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  background: var(--color-terciario);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

input[type="range"]::-webkit-slider-thumb:hover,
.input-slider::-webkit-slider-thumb:hover {
  background: var(--color-primario);
}

.rangos {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
}
</style>
