import { useMemo } from "react";
import { Box3, Color, Group, LineSegments, Material, Mesh, Vector3 } from "three";
import { LDrawLoader } from "three/examples/jsm/loaders/LDrawLoader.js";
import { LDrawConditionalLineMaterial } from "three/examples/jsm/materials/LDrawConditionalLineMaterial.js";
import { Brick, getPartDefinition, LDRAW_SCALE } from "../types";

interface Props {
  brick: Brick;
  selected: boolean;
  hovered: boolean;
  ghost?: boolean;
  invalid?: boolean;
}

interface ModelRecord {
  status: "pending" | "fulfilled" | "rejected";
  promise: Promise<void>;
  value?: Group;
  error?: unknown;
}

type TintableMaterial = Material & { color?: Color; emissive?: Color; emissiveIntensity?: number };
type LoaderWithLibraryPath = LDrawLoader & { setPartsLibraryPath: (path: string) => LDrawLoader };
type ParseLDraw = (source: string, onLoad: (group: Group) => void, onError: (error: unknown) => void) => void;

const assetBase = `${import.meta.env.BASE_URL}ldraw/`;
let runtimeFileMap: Record<string, string> = {};
const loader = new LDrawLoader() as LoaderWithLibraryPath;
loader.setPartsLibraryPath(assetBase);
loader.setConditionalLineMaterial(LDrawConditionalLineMaterial);
const loaderReady = Promise.all([
  loader.preloadMaterials(`${assetBase}LDConfig.ldr`),
  fetch(`${assetBase}file-map.json`).then(async (response) => {
    if (!response.ok) throw new Error(`Unable to load LDraw file map: ${response.status}`);
    const sourceMap = await response.json() as Record<string, string>;
    runtimeFileMap = Object.fromEntries(Object.keys(sourceMap).map((reference) => [reference, reference]));
    loader.setFileMap(runtimeFileMap);
  }),
]);
const modelCache = new Map<string, ModelRecord>();

async function loadModel(file: string) {
  await loaderReady;
  const response = await fetch(`${assetBase}parts/${file}`);
  if (!response.ok) throw new Error(`Unable to load LDraw part ${file}: ${response.status}`);
  const source = await response.text();
  return new Promise<Group>((resolve, reject) => (loader.parse as unknown as ParseLDraw)(source, resolve, reject));
}

function readModel(file: string) {
  let record = modelCache.get(file);
  if (!record) {
    record = { status: "pending", promise: Promise.resolve() };
    record.promise = loadModel(file)
      .then((value) => { record!.status = "fulfilled"; record!.value = value; })
      .catch((error: unknown) => { record!.status = "rejected"; record!.error = error; });
    modelCache.set(file, record);
  }
  if (record.status === "pending") throw record.promise;
  if (record.status === "rejected") throw record.error;
  return record.value!;
}

function cloneMaterial(source: Material, color: string, translucent: boolean, opacity: number, invalid: boolean, hovered: boolean) {
  const material = source.clone() as TintableMaterial;
  const isMainColor = String(material.userData.code) === "16" || material.name === "Main_Colour";
  if (material.color && (isMainColor || invalid)) material.color.set(invalid ? "#d93025" : color);
  if (material.emissive) {
    material.emissive.set(invalid ? "#8b0000" : hovered ? "#ffffff" : "#000000");
    material.emissiveIntensity = invalid ? 0.2 : hovered ? 0.05 : 0;
  }
  if (translucent) {
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = false;
  }
  material.needsUpdate = true;
  return material;
}

export function PartGeometry({ brick, selected, hovered, ghost = false, invalid = false }: Props) {
  const part = getPartDefinition(brick);
  const source = readModel(part.ldrawFile);
  const object = useMemo(() => {
    const clone = source.clone(true);
    const translucent = selected || ghost;
    const opacity = ghost ? invalid ? 0.58 : 0.3 : selected ? 0.46 : 1;

    clone.traverse((child) => {
      if (!(child instanceof Mesh || child instanceof LineSegments)) return;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      const cloned = materials.map((material) => cloneMaterial(material, brick.color, translucent, opacity, invalid, hovered));
      child.material = Array.isArray(child.material) ? cloned : cloned[0];
      child.castShadow = !ghost && child instanceof Mesh;
      child.receiveShadow = !ghost && child instanceof Mesh;
      if (ghost) child.raycast = () => null;
    });

    clone.scale.setScalar(LDRAW_SCALE);
    clone.rotation.x = Math.PI;
    if (brick.kind === "wheel") clone.rotation.z = Math.PI / 2;
    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const center = bounds.getCenter(new Vector3());
    clone.position.set(-center.x, -bounds.min.y, -center.z);
    return clone;
  }, [brick.color, brick.kind, ghost, hovered, invalid, selected, source]);

  return <group rotation={[0, brick.rotation === 90 ? Math.PI / 2 : 0, 0]}><primitive object={object} /></group>;
}
