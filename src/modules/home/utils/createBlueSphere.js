import {
  Group,
  Mesh,
  SphereGeometry,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  TorusGeometry,
} from "three";

// Se conserva el nombre del archivo para no reorganizar el módulo existente.
// El color y acabado proceden del tema externo, no del nombre de la función.
export function createBlueSphere(config, appearance) {
  const sphere = new Group();
  const radius = config.model.radius;
  const material = new MeshPhysicalMaterial({
    color: appearance.color,
    metalness: appearance.metalness,
    roughness: appearance.roughness,
    clearcoat: appearance.clearcoat,
    clearcoatRoughness: appearance.clearcoatRoughness,
    envMapIntensity: appearance.envMapIntensity,
  });
  const body = new Mesh(new SphereGeometry(radius, 64, 48), material);
  body.userData.homeThemeRole = "sphere";
  sphere.add(body);
  const seamMaterial = new MeshBasicMaterial({
    color: appearance.seamColor,
    transparent: true,
    opacity: appearance.seamOpacity,
  });
  for (const angle of [0, Math.PI / 2]) {
    const seam = new Mesh(new TorusGeometry(radius * 1.002, radius * 0.003, 6, 160), seamMaterial);
    seam.userData.homeThemeRole = "seam";
    seam.rotation.y = angle;
    sphere.add(seam);
  }
  return sphere;
}
