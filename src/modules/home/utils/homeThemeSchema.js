import { DEFAULT_HOME_THEME } from "../config/homeThemeDefaults";

// Solo se copian propiedades conocidas. Nunca se inyecta CSS arbitrario completo.
const CSS_FIELDS = {
  "font-family": ["typography.fontFamily.heading", "typography.fontFamily.body"],
  "font-size": [
    "typography.fontSize.h1",
    "typography.fontSize.h2",
    "typography.fontSize.h3",
    "typography.fontSize.body",
    "typography.fontSize.small",
    "typography.fontSize.button",
    "typography.fontSize.mobileH1",
    "typography.fontSize.mobileH2",
    "typography.fontSize.mobileBody",
  ],
  "max-width": ["layout.maxWidth"],
  "border-radius": ["layout.borderRadius"],
  "border-width": ["layout.borderWidth"],
  padding: ["layout.sectionSpacing", "layout.contentSpacing", "layout.pagePadding"],
  width: ["layout.textWidth", "layout.navigationWidth", "layout.mobileNavigationWidth"],
  "transition-duration": ["effects.transitionDuration"],
  "box-shadow": ["effects.shadow"],
};
const NUMBER_FIELDS = {
  "typography.fontWeight.heading": [100, 900],
  "typography.fontWeight.body": [100, 900],
  "typography.fontWeight.button": [100, 900],
  "typography.lineHeight.heading": [1, 2.5],
  "typography.lineHeight.body": [1, 3],
  "effects.hoverOpacity": [0, 1],
  "effects.surfaceOpacity": [0, 1],
  "effects.glowOpacity": [0, 0.5],
  "scene.path.opacity": [0, 1],
  "scene.sphere.metalness": [0, 1],
  "scene.sphere.roughness": [0, 1],
  "scene.sphere.clearcoat": [0, 1],
  "scene.sphere.clearcoatRoughness": [0, 1],
  "scene.sphere.envMapIntensity": [0, 5],
  "scene.sphere.seamOpacity": [0, 1],
  "scene.sphere.scale": [0.25, 2],
  "scene.lighting.ambientIntensity": [0, 10],
  "scene.lighting.keyIntensity": [0, 10],
  "scene.lighting.fillIntensity": [0, 10],
  "scene.lighting.rimIntensity": [0, 10],
  "scene.lighting.environmentIntensity": [0, 5],
  "scene.lighting.toneMappingExposure": [0.1, 3],
};
const COLOR_FIELDS = [
  "effects.glowColor",
  "scene.path.color",
  "scene.sphere.color",
  "scene.sphere.seamColor",
  "scene.lighting.ambientColor",
  "scene.lighting.keyColor",
  "scene.lighting.fillColor",
  "scene.lighting.rimColor",
];
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const plain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const HEX = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const TOKEN = /^\$([a-z][a-zA-Z0-9]*)$/;
const safeCss = (value) =>
  typeof value === "string" &&
  value.length <= 512 &&
  !/[;{}<>\r\n]|url\s*\(|image-set\s*\(|expression\s*\(|@import/i.test(value);

function get(object, path) {
  let value = object;
  for (const part of path.split(".")) {
    if (!plain(value) || !own(value, part)) return undefined;
    value = value[part];
  }
  return value;
}
function set(object, path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  parts.reduce((current, part) => current[part], object)[last] = value;
}
function cssSupported(property, value) {
  // Fuera del navegador no se aplica ningún estilo; las pruebas pueden inyectar supports.
  return typeof CSS !== "undefined" && CSS.supports(property, value);
}
function color(value, palette) {
  if (typeof value !== "string") return null;
  if (HEX.test(value)) return value;
  const token = value.match(TOKEN)?.[1];
  return token && own(palette, token) && HEX.test(palette[token]) ? palette[token] : null;
}

export function normalizeHomeTheme(input, supports = cssSupported) {
  const output = JSON.parse(JSON.stringify(DEFAULT_HOME_THEME));
  const issues = [];
  const source = plain(input) ? input : {};
  if (!plain(input)) issues.push("La configuración debe ser un objeto JSON.");
  if (own(source, "schemaVersion") && source.schemaVersion !== 1) {
    issues.push("schemaVersion no compatible; se utilizan los valores predeterminados.");
    const fallback = normalizeHomeTheme({}, supports);
    fallback.issues.unshift(...issues);
    return fallback;
  }
  const rawColors = plain(source.colors) ? source.colors : {};
  const names = [
    ...new Set([
      ...Object.keys(output.colors),
      ...Object.keys(rawColors)
        .filter((key) => /^[a-z][a-zA-Z0-9]{0,39}$/.test(key))
        .slice(0, 32),
    ]),
  ];
  const palette = {};
  function resolvePalette(name, visited = new Set()) {
    if (visited.has(name)) return null;
    visited.add(name);
    const value = own(rawColors, name) ? rawColors[name] : output.colors[name];
    if (typeof value !== "string") return null;
    if (HEX.test(value)) return value;
    const reference = value.match(TOKEN)?.[1];
    return reference && names.includes(reference) ? resolvePalette(reference, visited) : null;
  }
  for (const name of names) {
    const resolved = resolvePalette(name);
    if (resolved) palette[name] = resolved;
    else {
      if (own(rawColors, name)) issues.push(`colors.${name}`);
      if (output.colors[name]) palette[name] = output.colors[name];
    }
  }
  output.colors = palette;

  for (const [property, paths] of Object.entries(CSS_FIELDS)) {
    for (const path of paths) {
      const value = get(source, path);
      if (value === undefined) continue;
      if (safeCss(value) && supports(property, value)) set(output, path, value);
      else issues.push(path);
    }
  }
  const blur = get(source, "effects.blur");
  if (blur !== undefined) {
    if (
      safeCss(blur) &&
      /^\d+(?:\.\d+)?(?:px|rem|em)$/.test(blur) &&
      supports("filter", `blur(${blur})`)
    )
      output.effects.blur = blur;
    else issues.push("effects.blur");
  }
  const fade = get(source, "effects.fadeZone");
  if (fade !== undefined) {
    if (typeof fade === "string" && /^\d+(?:\.\d+)?%$/.test(fade) && parseFloat(fade) <= 35)
      output.effects.fadeZone = fade;
    else issues.push("effects.fadeZone");
  }
  for (const [path, [min, max]] of Object.entries(NUMBER_FIELDS)) {
    const value = get(source, path);
    if (value === undefined) continue;
    if (typeof value === "number" && Number.isFinite(value) && value >= min && value <= max)
      set(output, path, value);
    else issues.push(path);
  }
  for (const path of COLOR_FIELDS) {
    const supplied = get(source, path);
    const resolved = color(supplied ?? get(output, path), palette);
    if (resolved) set(output, path, resolved);
    else {
      if (supplied !== undefined) issues.push(path);
      set(output, path, color(get(DEFAULT_HOME_THEME, path), palette));
    }
  }
  const preserve = get(source, "scene.model.preserveGltfMaterials");
  if (preserve !== undefined) {
    if (typeof preserve === "boolean") output.scene.model.preserveGltfMaterials = preserve;
    else issues.push("scene.model.preserveGltfMaterials");
  }
  const fonts = get(source, "typography.fonts");
  if (fonts !== undefined) {
    if (Array.isArray(fonts)) {
      output.typography.fonts = fonts
        .slice(0, 8)
        .filter((font) => {
          const valid =
            plain(font) &&
            /^[a-z\d _-]{1,80}$/i.test(font.family || "") &&
            /^fonts\/[a-z\d_\-/]+\.(?:woff2?|ttf|otf)$/i.test(font.source || "") &&
            !font.source.includes("..") &&
            /^(?:[1-9]00)(?: [1-9]00)?$/.test(String(font.weight || "400")) &&
            ["normal", "italic"].includes(font.style || "normal");
          if (!valid) issues.push("typography.fonts");
          return valid;
        })
        .map(({ family, source, weight = "400", style = "normal" }) => ({
          family,
          source,
          weight: String(weight),
          style,
        }));
    } else issues.push("typography.fonts");
  }
  return { theme: output, issues };
}

export function homeThemeVariables(theme) {
  const vars = {};
  for (const [name, value] of Object.entries(theme.colors)) vars[`--home-color-${name}`] = value;
  for (const [name, value] of Object.entries(theme.typography.fontFamily))
    vars[`--home-font-${name}`] = value;
  for (const [name, value] of Object.entries(theme.typography.fontSize)) {
    const key = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    vars[`--home-font-size-${key}`] = value;
  }
  for (const [name, value] of Object.entries(theme.typography.fontWeight))
    vars[`--home-font-weight-${name}`] = String(value);
  for (const [name, value] of Object.entries(theme.typography.lineHeight))
    vars[`--home-line-height-${name}`] = String(value);
  const layoutKeys = {
    maxWidth: "max-width",
    borderRadius: "border-radius",
    borderWidth: "border-width",
    sectionSpacing: "section-spacing",
    contentSpacing: "content-spacing",
    pagePadding: "page-padding",
    textWidth: "text-width",
    navigationWidth: "navigation-width",
    mobileNavigationWidth: "mobile-navigation-width",
  };
  for (const [key, name] of Object.entries(layoutKeys)) vars[`--home-${name}`] = theme.layout[key];
  for (const [key, value] of Object.entries(theme.effects)) {
    vars[`--home-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`] = String(value);
  }
  return vars;
}
