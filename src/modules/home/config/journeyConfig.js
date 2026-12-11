export const JOURNEY_CONFIG = {
  model: {
    // La esfera se genera en código; su apariencia está en public/config/home-theme.json.
    // Para un modelo propio cambia type a 'glb' y configura path.
    type: "sphere",
    path: `${import.meta.env.BASE_URL}models/esfera_ornamental_calada.glb`,
    radius: 0.7,
    scale: 1,
    mobileScale: 0.67,
    tabletScale: 0.88,
    rotate: true,
    rotationMode: "scroll", // 'scroll' o 'time'; rotate: false para un tren.
    rotationSpeed: 0.26,
    followTangent: false,
    forwardAxis: [0, 0, 1],
    rotationOffsetDegrees: [0, 0, 0],
  },
  motion: {
    floatAmplitude: 0,
    floatSpeed: 0.8,
    tiltAmplitude: 0,
    cameraDrift: 0,
    cameraDepth: 0,
  },
  camera: {
    fov: 42,
    distance: 9,
    near: 0.1,
    far: 100,
    // Canvas transparente: el fondo lo administra el tema del Home.
    background: null,
  },
  journey: {
    closed: true,
    scrollVhPerStage: 170,
    smoothingSeconds: 0.25,
    jumpDurationSeconds: 1.1,
    showPath: true,
  },
  layout: {
    navbarDesktopPx: 80,
    navbarTabletPx: 72,
    navbarMobilePx: 64,
    // RouterLink respeta el base del router del proyecto.
    mapRoute: "/mapa",
  },
  performance: {
    maxPixelRatio: 1.5,
    maxPixelRatioMobile: 1.25,
  },
};
