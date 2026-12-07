<script setup lang="ts">
import { inject, onMounted, Ref, ref, watch } from 'vue';
import {
  initMap,
  geoJsonEstados,
  fetchPublicJson,
  addGeoJsonToMap,
  capaEstados,
  GeoJsonFeatureEvent,
  formatearID,
  volarABounds,
  capaMunicipios,
  removeGeoJsonFromMap,
  capaProyectos,
  regresarMapa
} from '../utils/mapController';

import L from 'leaflet';
// @ts-ignore
import 'leaflet/dist/leaflet.css';
import { Feature, FeatureCollection } from "geojson";

import BotonRegresar from './BotonRegresar.vue';
import { Filtros } from '../ViewMapa.vue';
import {
  clasificacionColores,
  estiloEF,
  estiloEFHover,
  estiloEFSeleccionado,
  estiloMun,
  estiloMunHover,
  estiloMunSeleccionado,
  getChoroplethColor,
} from '../utils/estilosCapas';
import { useMunicipiosCache } from '../utils/useMunicipiosCache';
import { PPI } from '../utils/duckdb';
import { obtenerPPIFIltro } from '../utils/querys/predeterminadoQuerys';
import { formatearMoneda } from '../utils/querys/generales';
import FiltroClasificaciones from '../filtros/FiltroClasificaciones.vue';
import BotonActivarProyectos from './BotonActivarProyectos.vue';
import FiltroEscalaColor from '../filtros/FiltroEscalaColor.vue';
import ContadorPPEXT from '../filtros/filtrosAreasInteres/ContadorPPEXT.vue';
import FiltroRangoFechas from '../filtros/filtrosAreasInteres/FiltroRangoFechas.vue';

const mapa = ref<L.Map | null>(null);
const mapaContainer = ref<HTMLElement | null>(null);
const proyectosPPI = inject<Ref<PPI[]>>("datos")!;
const filtros = inject<Ref<Filtros>>('filtros')!;

const { getMunicipiosByEntidad } = useMunicipiosCache();

// Inicializar mapa
onMounted(() => {
  mapa.value = initMap(mapaContainer);

  if (!mapa.value) return;


  crearCapaEstados();
});

// Crear capa GeoJSON
async function crearCapaEstados() {
  if (!mapa.value) return;

  if (!geoJsonEstados.value) {
    geoJsonEstados.value = await fetchPublicJson('datos/entidades.json');
  }

  if (geoJsonEstados.value) {
    capaEstados.value = addGeoJsonToMap(
      //@ts-ignore
      mapa.value,
      geoJsonEstados.value,
      {
        style: estiloEF,
      },
      'entidadesPane',
      200,
      {
        onFeatureClick: handleClickEF,
        onFeatureMouseOver: handleMouseOverEF,
        onFeatureMouseOut: handleMouseOutEF
      }
    );
    if (capaEstados.value) {
      capaEstados.value.eachLayer((layer) => {

        const feature = (layer as L.Path & {
          feature?: GeoJSON.Feature;
        }).feature;

        const fnom = feature?.properties?.NOMGEO;
        layer.bindTooltip(fnom,
          {
            sticky: true,
            direction: "auto",
            offset: [5, 5]
          }
        );
      })
    }
    // Aplicar selección existente al cargar la capa
    actualizarEstiloEF(filtros.value.id_ef);
  }
}

async function crearCapaMunicipio(entidad: Feature) {

  if (!mapa.value) return;
  const muncipios = await getMunicipiosByEntidad(entidad);

  if (muncipios) {
    capaMunicipios.value = addGeoJsonToMap(
      //@ts-ignore
      mapa.value,
      muncipios,
      {
        style: estiloMun,
      },
      "municipiosPane",
      300,
      {
        onFeatureClick: handleClickMun,
        onFeatureMouseOver: handleMouseOverMun,
        onFeatureMouseOut: handleMouseOutMun
      }
    );
  }
}

// Actualizar estilos de todos los estados según el filtro
function actualizarEstiloEF(idSeleccionado: string | null | undefined) {
  if (!capaEstados.value) return;

  capaEstados.value.eachLayer((layer) => {
    if (!(layer instanceof L.Path)) return;

    const feature = (layer as L.Path & {
      feature?: GeoJSON.Feature;
    }).feature;

    const idEstado = formatearID(feature?.properties?.CVE_ENT);


    if (idEstado === idSeleccionado?.toString()) {
      layer.setStyle(estiloEFSeleccionado);
      const bounds = (layer as L.Polygon).getBounds();

      volarABounds(bounds)
    } else {
      layer.setStyle(estiloEF);
    }
  });
}
// Actualizar estilos de todos los municipios según el filtro
function actualizarEstiloMun(idSeleccionado: string | null | undefined) {
  if (!capaMunicipios.value) return;

  capaMunicipios.value.eachLayer((layer) => {
    if (!(layer instanceof L.Path)) return;

    const feature = (layer as L.Path & {
      feature?: GeoJSON.Feature;
    }).feature;

    const idEstado = formatearID(feature?.properties?.CVEGEO);


    if (idEstado === idSeleccionado?.toString()) {
      layer.setStyle(estiloMunSeleccionado);
      const bounds = (layer as L.Polygon).getBounds();

      volarABounds(bounds)
    } else {
      layer.setStyle(estiloMun);
    }
  });
}

// Detectar cambios del filtro de entidad federativa
watch(
  () => filtros.value.id_ef,
  (nuevoId) => {
    actualizarEstiloEF(nuevoId);
    eliminarLimitesMunicipios();
    const featEstado = geoJsonEstados.value as FeatureCollection;
    if (nuevoId) {
      const fSeleccionado = featEstado.features[parseInt(nuevoId) - 1];
      crearCapaMunicipio(fSeleccionado)
    }
    else {
      filtros.value.id_municipio = undefined;
      regresarMapa();
    }
  }
);
// Detectar cambios del filtro de municipio
watch(
  () => filtros.value.id_municipio,
  (nuevoId) => {
    actualizarEstiloMun(nuevoId);
  }
);



// Evento de clic sobre un estado
function handleClickEF({ feature, layer }: GeoJsonFeatureEvent) {
  const id = formatearID(feature.properties?.CVE_ENT);

  const proyectos = proyectosPPI.value.filter(
    (pr) => pr.ID_EF === feature.properties?.CVE_ENT
  );

  if (proyectos.length < 1) return;

  filtros.value.id_ef = id;
  filtros.value.id_municipio = undefined;
}

// Hover sobre un estado
function handleMouseOverEF({ feature, layer }: GeoJsonFeatureEvent) {
  const id = formatearID(feature.properties?.CVE_ENT);
  if (
    layer instanceof L.Path &&
    filtros.value.id_ef !== id
  ) {
    layer.setStyle(estiloEFHover);
  }
}

// Retirar hover de un estado
function handleMouseOutEF({ feature, layer }: GeoJsonFeatureEvent) {
  const id = formatearID(feature.properties?.CVE_ENT)
  if (
    layer instanceof L.Path &&
    filtros.value.id_ef !== id
  ) {
    layer.setStyle(estiloEF);
  }
}

// Evento de clic sobre un municipio
function handleClickMun({ feature, layer }: GeoJsonFeatureEvent) {
  const id = formatearID(feature.properties?.CVEGEO);
  filtros.value.id_municipio = id;
}
// Hover sobre un municipio
function handleMouseOverMun({ feature, layer }: GeoJsonFeatureEvent) {

  const id = formatearID(feature.properties?.CVEGEO);

  if (
    layer instanceof L.Path &&
    filtros.value.id_municipio?.toString() !== id
  ) {
    layer.setStyle(estiloMunHover);
  }
}

// Retirar hover de un municipio
function handleMouseOutMun({ feature, layer }: GeoJsonFeatureEvent) {
  const id = formatearID(feature.properties?.CVEGEO)

  if (
    layer instanceof L.Path &&
    filtros.value.id_municipio?.toString() !== id
  ) {
    layer.setStyle(estiloMun);
  }
}
function eliminarLimitesMunicipios() {
  if (mapa.value && capaMunicipios.value) {
    //@ts-ignore
    removeGeoJsonFromMap(mapa.value, capaMunicipios.value);
  }
}

watch(filtros, async (nvo) => {
  if (nvo.id_municipio && !nvo.id_ef) {
    nvo.id_municipio = undefined;
  }
  if (nvo.unidad && !nvo.ramo) {
    nvo.unidad = undefined;
  }
  if (nvo.id_ef && !nvo.region && !nvo.metropoli && (nvo.tipo_area !== undefined && nvo.tipo_area !== 1)) {
    nvo.id_ef = undefined;
  }

  proyectosPPI.value = await obtenerPPIFIltro(nvo);
}, {
  deep: true
})
const habilitarCapaProyectos = ref(false);
function handleChangeCapaProyectos() {
  habilitarCapaProyectos.value = !habilitarCapaProyectos.value;
  if (habilitarCapaProyectos.value) {
    activarCapaProyectos();
  }
  else {
    capaProyectos.value?.clearLayers();
    if (capaProyectos.value) {
      mapa.value?.addLayer(capaProyectos.value);

    }

  }
}
watch(
  proyectosPPI,
  (nvo) => {
    if (habilitarCapaProyectos.value) {
      activarCapaProyectos();
    }
    if (!capaEstados.value) return
    capaEstados.value.eachLayer((layer) => {
      if (!(layer instanceof L.Path)) return;

      const feature = (layer as L.Path & {
        feature?: GeoJSON.Feature;
      }).feature;
      const fid = feature?.properties?.CVE_ENT;
      const np = nvo.filter((pr) => pr.ID_EF === fid).length;
      const colorFil = getChoroplethColor(np).color;
      const selec = filtros.value.id_ef === fid;

      layer.setStyle({
        ...estiloEF,
        fillColor: colorFil,
        fillOpacity: selec ? estiloEFSeleccionado.fillOpacity : estiloEF.fillOpacity,
      })
    })
    /*
        if (!capaMunicipios.value) return
        if (filtros.value.id_municipio) return
        capaMunicipios.value.eachLayer((layer) => {
          if (!(layer instanceof L.Path)) return;

          const feature = (layer as L.Path & {
            feature?: GeoJSON.Feature;
          }).feature;
          const fid = feature?.properties?.CVEGEO;
          const np = nvo.filter((pr) => pr.ID_MUN === fid).length;
          const colorFil = getChoroplethColor(np).color;
          const selec = filtros.value.id_municipio === fid;
          layer.setStyle({
            ...estiloMun,
            fillColor: colorFil,
            fillOpacity: selec ? estiloMunSeleccionado.fillOpacity : estiloMun.fillOpacity,
          })
        })*/
  },
  { deep: true }
);
function activarCapaProyectos() {
  capaProyectos.value = dibujarProyectos();
  mapa.value?.addLayer(capaProyectos.value);

}

const estiloBase = {
  radius: 6,
  weight: 1,
  fillOpacity: 0.7,
  color: "rgb(255, 255, 255)",
  fillColor: "#cecece"
};
function dibujarProyectos(): L.FeatureGroup {
  const capa = L.featureGroup();


  // Quitar todos los marcadores anteriores
  capaProyectos.value?.clearLayers();

  proyectosPPI.value.forEach((proyecto) => {

    // Obtener coordenadas
    const lat = Number(proyecto.LATITUD);
    const lon = Number(proyecto.LONGITUD);

    // Validar coordenadas
    if (
      proyecto.LATITUD == null ||
      proyecto.LONGITUD == null ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon)
    ) {
      return;
    }

    // Crear marcador
    const marcador = L.circleMarker([lat, lon], {
      ...estiloBase,
      fillColor: clasificacionColores[proyecto.CLASIFICACION]?.normal ?? estiloBase.fillColor
    });

    // Popup
    marcador.bindTooltip(proyecto.NOMBRE_PPI, {});
    marcador.bindPopup(`
      <div>
        <strong>${proyecto.NOMBRE_PPI}</strong>
        <br>
        <b>Fecha inicial:</b> ${new Date(proyecto.FECHA_INICIO_CAL_FF).toLocaleDateString()}
        <br>
        <b>Fecha final:</b> ${new Date(proyecto.FECHA_FIN_CAL_FF).toLocaleDateString()}
        <br>
        <b>Monto total:</b> ${formatearMoneda(proyecto.MONTO_TOTAL_INVERSION)}
      </div>
    `);
    // Agregar marcador al grupo
    capa.addLayer(marcador)
  });
  capa.setZIndex(400);

  return capa
}
</script>

<template>
  <div class="w-full h-[80dvh] lg:h-full rounded-lg overflow-hidden relative">
    <div ref="mapaContainer" class="w-full h-full"></div>
    <BotonRegresar @on-click="filtros.id_ef = undefined" />
    <BotonActivarProyectos :habilitado="habilitarCapaProyectos" @on-click="handleChangeCapaProyectos" />
    <FiltroClasificaciones />
    <main
      class="absolute z-999 bottom-6 right-0  w-full max-w-full
       md:max-w-[calc(100%-10rem)] overflow-auto gap-2 h-auto
        flex items-end justify-end contenedor">
      <FiltroRangoFechas />
      <FiltroEscalaColor />
    </main>

    <ContadorPPEXT />
  </div>
</template>
<style scoped>
.contenedor {
  pointer-events: none;
}

.contenedor>* {
  pointer-events: auto;
}
</style>
