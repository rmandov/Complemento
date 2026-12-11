# Home: identidad morada y estilos externos

Esta actualización se aplica al módulo Vue 3 existente. No modifica el navbar, el footer, el router ni componentes globales. Conserva el recorrido cerrado, la navegación entre etapas y los textos que suben y se difuminan con el scroll. La esfera utiliza reflejos metálicos y adopta el acento de la nueva paleta.

## 1. Instalación de los archivos

Conserva tu proyecto y sus dependencias actuales. No necesitas instalar una librería de temas.

Agrega estos archivos nuevos:

| Archivo entregado | Destino dentro de tu proyecto |
| --- | --- |
| home-theme.json | public/config/home-theme.json |
| homeThemeDefaults.js | src/modules/home/config/homeThemeDefaults.js |
| homeThemeSchema.js | src/modules/home/utils/homeThemeSchema.js |
| useHomeTheme.js | src/modules/home/composables/useHomeTheme.js |
| home-theme.css | src/modules/home/styles/home-theme.css |

Reemplaza estos archivos del módulo por las versiones entregadas. Si la descarga incluye un sufijo como (1), renómbrala con el nombre exacto de la columna Destino antes de copiarla:

| Archivo | Destino |
| --- | --- |
| HomeView(1).vue | src/modules/home/views/HomeView.vue |
| SphereJourney.vue | src/modules/home/components/SphereJourney.vue |
| StageContent.vue | src/modules/home/components/StageContent.vue |
| StageNavigation.vue | src/modules/home/components/StageNavigation.vue |
| useJourneyScene(1).js | src/modules/home/composables/useJourneyScene.js |
| createBlueSphere.js | src/modules/home/utils/createBlueSphere.js |
| journeyConfig(1).js | src/modules/home/config/journeyConfig.js |

Los estilos antiguos de los componentes reemplazados se retiran; ahora están centralizados en home-theme.css. No agregues el CSS nuevo debajo de los bloques antiguos: reemplaza los archivos completos para evitar que el fondo blanco o los colores anteriores tengan prioridad.

Se conservan sin cambios: data/stages.json, utils/journeyPath.js, composables/useScrollStages.js y composables/useGltfModel.js. Los demás componentes originales del módulo no necesitan cambios.

## 2. Cómo funciona

1. HomeView aplica las variables CSS al elemento `.home-theme`.
2. useHomeTheme carga `config/home-theme.json` mediante fetch, respetando `import.meta.env.BASE_URL`.
3. Los consumidores comparten una promesa y una configuración reactiva: se realiza una sola solicitud por sesión del módulo.
4. Se validan las propiedades conocidas. Las que faltan o son inválidas usan su valor predeterminado. Los campos desconocidos se ignoran.
5. Tras cargar el JSON y las fuentes locales configuradas, se monta el recorrido. No se muestra primero la versión blanca o azul.
6. Three.js recibe el mismo tema reactivo: actualiza materiales, luces, opacidad de la línea y escala del modelo sin reconstruir la geometría ni cambiar la curva.

El fondo del canvas es transparente. El color de fondo pertenece al contenedor HTML del Home. Los brillos de las esquinas son degradados CSS dentro de la sección sticky, no imágenes externas.

El CSS contiene solamente selectores limitados a `.home-theme`; no establece variables en `:root` ni estilos en `body`. El navbar y el footer deben permanecer fuera del `<main class="home home-theme">`, como en la estructura habitual del sitio.

## 3. Cambiar el tema después del build

Edita el archivo publicado `config/home-theme.json`, dentro del directorio público del despliegue, y recarga la página. No hace falta ejecutar otro build ni editar archivos .vue para propiedades contempladas en el JSON.

La petición usa `cache: 'no-store'`. Si el servidor o CDN impone su propia caché, invalídala al reemplazar el JSON. La carga ocurre una vez por sesión de la aplicación; navegar fuera y volver al Home reutiliza el tema disponible.

Para solicitar una actualización durante una sesión ya abierta, desde un componente Vue:

```js
import { useHomeTheme } from '@/modules/home/composables/useHomeTheme'

const { reloadTheme, issues, error } = useHomeTheme()
await reloadTheme()
```

No hay polling, recargas periódicas ni un panel de edición añadido al sitio. `issues` indica las propiedades rechazadas. `error` informa de errores de carga. Estos datos no se muestran al público automáticamente.

Si la primera petición falla, el respaldo integrado conserva la identidad morada y permite continuar. Si falla una recarga posterior, se mantiene el último tema válido. El límite de espera del JSON es de 8 segundos; una fuente local ausente o lenta no bloquea la página.

## 4. Referencias de color

La paleta base usa los cinco colores indicados y un tono específico para la esfera:

| Propiedad | Valor inicial | Uso |
| --- | --- | --- |
| colors.background | #171321 | Fondo y base de los indicadores |
| colors.surface | #252036 | Botón del mapa, avisos y superficies |
| colors.border | #39314F | Divisores, línea de conexión y bordes |
| colors.accent | #A78BFA | Activos, focos, esfera, ruta y brillos |
| colors.text | #F1EFFA | Texto principal y luz de estudio |
| colors.sphere | #6D28D9 | Tono violeta específico del modelo, como en la referencia |

Se admiten colores hexadecimales de 3 o 6 dígitos. Para reutilizar la paleta, escribe una referencia con `$`:

```json
"path": { "color": "$accent", "opacity": 0.26 }
```

Cambiar `colors.accent` actualiza sus usos compartidos. La esfera utiliza `$sphere`, que puedes cambiar por `$accent` si deseas que ambos usen el mismo color. También puedes crear un color adicional dentro de `colors` y referenciarlo, por ejemplo `"sphereTint": "#7138C7"` y `"scene": { "sphere": { "color": "$sphereTint" } }`. Integra estas propiedades en el JSON completo; no es necesario sustituirlo por el fragmento.

Las referencias circulares o inexistentes usan el respaldo correspondiente. `$accent` se resuelve desde `colors.accent`; no es una variable CSS que tengas que crear manualmente.

## 5. Tipografía

| Grupo o propiedad | Qué controla |
| --- | --- |
| typography.fontFamily.heading | Títulos principal y de etapa |
| typography.fontFamily.body | Párrafos, botones y navegación |
| typography.fontSize.h1 | Título sticky en escritorio |
| typography.fontSize.h2 | Títulos de etapa en escritorio |
| typography.fontSize.h3 | Títulos h3 que se agreguen al Home |
| typography.fontSize.body | Párrafos en escritorio |
| typography.fontSize.small | Etiquetas de etapa e indicadores |
| typography.fontSize.button | Enlace al mapa |
| typography.fontSize.mobileH1 | Título sticky en móvil y pantallas de poca altura |
| typography.fontSize.mobileH2 | Título de etapa en móvil y pantallas de poca altura |
| typography.fontSize.mobileBody | Párrafos en móvil y pantallas de poca altura |
| typography.fontWeight.heading | Peso de los títulos; 100–900 |
| typography.fontWeight.body | Peso del texto; 100–900 |
| typography.fontWeight.button | Peso de controles; 100–900 |
| typography.lineHeight.heading | Interlineado de títulos; 1–2.5 |
| typography.lineHeight.body | Interlineado del cuerpo; 1–3 |
| typography.fonts | Lista opcional de fuentes locales |

Los tamaños admiten valores CSS válidos como `1rem` o `clamp(1.5rem, 3vw, 3rem)`. Se recomienda conservar tamaños adaptables y contrastar el resultado en móvil. Los valores predeterminados reutilizan las fuentes NotoSans ya disponibles en el proyecto y tienen alternativas locales.

### Fuente local opcional

Coloca el archivo en `public/fonts/home-brand.woff2` y configura:

```json
"typography": {
  "fontFamily": {
    "heading": "HomeBrand, Arial, sans-serif",
    "body": "HomeBrand, Arial, sans-serif"
  },
  "fonts": [
    {
      "family": "HomeBrand",
      "source": "fonts/home-brand.woff2",
      "weight": "400 700",
      "style": "normal"
    }
  ]
}
```

Ese ejemplo es un fragmento para incorporar dentro de `typography`. No se incluyen fuentes nuevas ni enlaces a Google Fonts. Se admiten rutas locales bajo `fonts/`, formatos WOFF/WOFF2/TTF/OTF, hasta ocho entradas y pesos de 100 a 900 o rangos como `400 700`. Usa un nombre de familia propio del Home para evitar colisiones con las fuentes del resto del sitio. Si no configuras ninguna, conserva `fonts: []`.

## 6. Distribución

| Propiedad | Qué controla |
| --- | --- |
| layout.maxWidth | Ancho máximo del recorrido |
| layout.borderRadius | Radio de botones, avisos y contornos de foco |
| layout.borderWidth | Grosor de bordes y conectores |
| layout.sectionSpacing | Separación mayor; también reserva inferior del menú |
| layout.contentSpacing | Separación entre textos y controles; padding base |
| layout.pagePadding | Espacio horizontal del Home en escritorio |
| layout.textWidth | Ancho del bloque informativo en escritorio |
| layout.navigationWidth | Ancho del carril de etapas en escritorio |
| layout.mobileNavigationWidth | Ancho del carril en móvil |

Las reglas responsive conservan las etapas numeradas a la izquierda y colocan el texto debajo de la esfera en móvil. El botón del mapa permanece dentro del panel sticky y sale con la sección antes del footer.

En móviles de poca altura, los textos extensos disponen de scroll interno y foco de teclado para mantener libre el área de la esfera. Los puntos de ruptura y la estructura del layout se conservan en CSS. El JSON controla las propiedades enumeradas, no representa un editor de CSS arbitrario. Cambiar la arquitectura o añadir un componente nuevo sí requiere desarrollo.

## 7. Efectos visuales

| Propiedad | Valores / efecto |
| --- | --- |
| effects.transitionDuration | Duración CSS de hover y activos, por ejemplo 300ms |
| effects.hoverOpacity | Opacidad en hover; 0–1 |
| effects.surfaceOpacity | Opacidad de superficies; 0–1 |
| effects.blur | Desenfoque de superficies; longitud positiva en px/rem/em |
| effects.shadow | Valor CSS válido de box-shadow |
| effects.glowColor | Color o referencia para degradados ambientales |
| effects.glowOpacity | Intensidad de esos degradados; 0–0.5 |
| effects.fadeZone | Franja de desvanecimiento superior/inferior; 0%–35% |

La máscara de desvanecimiento afecta solo a los textos. Esfera y navegación conservan su opacidad. Los textos responden al progreso del scroll, sin transiciones temporizadas al sustituir una etapa. El movimiento reducido desactiva las transiciones decorativas y la rotación adicional; el desplazamiento solicitado por el usuario sigue disponible.

## 8. Three.js

| Propiedad | Efecto / rango |
| --- | --- |
| scene.path.color | Color o referencia de la línea cerrada |
| scene.path.opacity | Opacidad de la línea; 0–1 |
| scene.sphere.color | Color o referencia del cuerpo |
| scene.sphere.metalness | Acabado metálico; 0–1 |
| scene.sphere.roughness | Rugosidad; 0–1. Menor valor: reflejos más definidos |
| scene.sphere.clearcoat | Capa brillante; 0–1 |
| scene.sphere.clearcoatRoughness | Rugosidad de la capa brillante; 0–1 |
| scene.sphere.envMapIntensity | Intensidad de reflejos; 0–5 |
| scene.sphere.seamColor | Color de las líneas sutiles sobre la esfera |
| scene.sphere.seamOpacity | Opacidad de esas líneas; 0–1 |
| scene.sphere.scale | Multiplicador visual de tamaño; 0.25–2. No modifica la geometría |
| scene.model.preserveGltfMaterials | true conserva los materiales originales de un GLB |
| scene.lighting.ambientColor | Color o referencia de la luz ambiental |
| scene.lighting.ambientIntensity | Intensidad ambiental; 0–10 |
| scene.lighting.keyColor | Color o referencia de la luz principal |
| scene.lighting.keyIntensity | Intensidad principal; 0–10 |
| scene.lighting.fillColor | Color o referencia de la luz de relleno |
| scene.lighting.fillIntensity | Intensidad de relleno; 0–10 |
| scene.lighting.rimColor | Color o referencia de la contraluz |
| scene.lighting.rimIntensity | Intensidad de contraluz; 0–10 |
| scene.lighting.environmentIntensity | Intensidad del entorno de estudio; 0–5 |
| scene.lighting.toneMappingExposure | Exposición del renderer; 0.1–3 |

Las posiciones de luces y cámara y los puntos de la trayectoria se mantienen en los archivos de escena existentes. Los parámetros de rendimiento no se mueven al JSON: siguen limitando el pixel ratio para proteger la fluidez en móvil.

### Futuro tren o GLB

En `config/journeyConfig.js`, cambia `model.type` a `'glb'` y `model.path` a la ruta de tu modelo. Para un tren utiliza `rotate: false` y, si corresponde, `followTangent: true`. La geometría y los puntos del recorrido no se sustituyen al cambiar el tema.

Con `scene.model.preserveGltfMaterials: true`, la paleta no recolorea los materiales del GLB. Las luces, la ruta y la escala sí se actualizan. Con `false`, se aplican las propiedades compatibles a sus materiales existentes; no se sustituyen texturas ni se reconstruye el modelo.

## 9. Contenido y navegación

`data/stages.json` sigue separado del tema y conserva la estructura `{ id, titulo, texto1, texto2 }`. Añadir una etapa actualiza la altura, el menú y el contador. Los IDs deben ser únicos. Este archivo continúa importado por el módulo, como en la versión anterior: cambiar el contenido requiere recompilar. La edición sin build solicitada para la identidad visual corresponde a `public/config/home-theme.json`.

`layout.mapRoute` y las alturas del navbar siguen en `config/journeyConfig.js`, porque son configuración de integración y comportamiento, no de identidad visual. El enlace usa RouterLink y respeta el base del router del proyecto.

## 10. Respaldo y validación

`config/homeThemeDefaults.js` contiene el respaldo integrado. Sus valores se aplican cuando el JSON falta o un campo no es válido. Editar el tema publicado no exige sincronizar este archivo ni recompilar. Solo modifica el respaldo si deseas cambiar la identidad que se mostrará cuando el archivo externo no esté disponible.

Se aceptan propiedades conocidas y valores CSS válidos para su uso. Se rechazan URLs en valores de CSS, declaraciones inyectadas, referencias de color circulares, números fuera de rango y rutas de fuentes externas. No se ejecuta contenido del JSON.

`schemaVersion` es 1. Una versión desconocida usa el respaldo; no cambies ese número al editar colores o tamaños.

## 11. Validación realizada

El módulo se compiló y ejecutó en un arnés Vue 3 + Vite con navbar y footer de prueba. Se comprobó el diseño en 320×568, 390×844, 768×1024, 1366×768 y 1440×900. Se verificaron navegación por teclado, movimiento reducido, enlace directo al mapa, ausencia de errores JavaScript y estados con 0, 1, 3 y 20 etapas.

También se sirvió la versión compilada bajo `/ptp-demo/`: editar su JSON cambió CSS y materiales Three.js sin reconstruir los archivos JavaScript ni recrear el canvas. Se comprobó una única petición inicial, deduplicación de recargas simultáneas, rechazo de campos inválidos y respaldo ante JSON corrupto o fuentes locales ausentes. El contenido, la curva y la lógica de scroll originales se compararon sin cambios.

La integración final con los componentes globales reales debe realizarse en tu proyecto, usando las alturas de navbar de journeyConfig.js que ya correspondan a ese sitio.
