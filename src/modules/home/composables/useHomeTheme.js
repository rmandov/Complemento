import { computed, onMounted, readonly, ref, shallowRef } from "vue";
import { DEFAULT_HOME_THEME } from "../config/homeThemeDefaults";
import { normalizeHomeTheme, homeThemeVariables } from "../utils/homeThemeSchema";

const theme = shallowRef(normalizeHomeTheme(DEFAULT_HOME_THEME).theme);
const ready = ref(false);
const loading = ref(false);
const error = ref("");
const issues = shallowRef([]);
const cssVariables = computed(() => homeThemeVariables(theme.value));
let pending = null;
const fontLoads = new Map();

function assetUrl(relativePath) {
  const base = import.meta.env.BASE_URL || "/";
  return new URL(
    relativePath,
    new URL(base.endsWith("/") ? base : `${base}/`, window.location.origin),
  ).href;
}

async function loadLocalFonts(fonts) {
  if (typeof FontFace === "undefined" || !document.fonts) return [];
  const failures = [];
  await Promise.all(
    fonts.map(async (font) => {
      const key = JSON.stringify(font);
      let fontTimeout;
      try {
        if (!fontLoads.has(key)) {
          const face = new FontFace(font.family, `url("${assetUrl(font.source)}")`, {
            weight: font.weight,
            style: font.style,
            display: "swap",
          });
          const task = { allowed: true };
          task.promise = face.load().then((loaded) => {
            if (task.allowed) document.fonts.add(loaded);
          });
          fontLoads.set(key, task);
        }
        // Los archivos son locales. Un archivo ausente o lento no bloquea el Home.
        await Promise.race([
          fontLoads.get(key).promise,
          new Promise((_, reject) => {
            fontTimeout = window.setTimeout(() => reject(new Error("Font timeout")), 3000);
          }),
        ]);
      } catch {
        const task = fontLoads.get(key);
        if (task) task.allowed = false;
        fontLoads.delete(key);
        failures.push(`Fuente local no disponible: ${font.source}`);
      } finally {
        window.clearTimeout(fontTimeout);
      }
    }),
  );
  return failures;
}

export function loadHomeTheme({ force = false } = {}) {
  if (pending) return pending;
  if (ready.value && !force) return Promise.resolve(theme.value);
  if (typeof window === "undefined") return Promise.resolve(theme.value);

  pending = (async () => {
    loading.value = true;
    error.value = "";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(assetUrl("config/home-theme.json"), {
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      if (text.length > 256 * 1024) throw new Error("Configuración demasiado grande");
      const normalized = normalizeHomeTheme(JSON.parse(text));
      const fontFailures = await loadLocalFonts(normalized.theme.typography.fonts);
      theme.value = normalized.theme;
      issues.value = [...normalized.issues, ...fontFailures];
    } catch {
      // En la primera carga ya está activo el respaldo integrado.
      // Una recarga fallida conserva el último tema válido.
      error.value = "No se pudo cargar el tema externo; se conserva el tema disponible.";
    } finally {
      window.clearTimeout(timeout);
      ready.value = true;
      loading.value = false;
    }
    return theme.value;
  })().finally(() => {
    pending = null;
  });
  return pending;
}

/** Una sola carga compartida por Home, sus componentes y Three.js. */
export function useHomeTheme() {
  onMounted(() => {
    void loadHomeTheme();
  });
  return {
    theme: readonly(theme),
    ready: readonly(ready),
    loading: readonly(loading),
    error: readonly(error),
    issues: readonly(issues),
    cssVariables,
    reloadTheme: () => loadHomeTheme({ force: true }),
  };
}
