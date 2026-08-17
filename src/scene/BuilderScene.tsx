import { Canvas, ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { InstancedMesh, Matrix4 } from "three";
import { useTranslation } from "react-i18next";
import { BrickMesh } from "./BrickMesh";
import { useBuilderStore } from "../store/useBuilderStore";
import { BRICK_UNIT, BUILD_PLATE_STUDS, Brick } from "../types";
import { canPlaceBrick, snapBrickPosition } from "../store/brickGrid";
import { PlacementGhost } from "./PlacementGhost";

const baseplateSize = BUILD_PLATE_STUDS * BRICK_UNIT;

function Baseplate({ onClick, onPointerMove }: {
  onClick: (event: ThreeEvent<MouseEvent>) => void;
  onPointerMove: (event: ThreeEvent<PointerEvent>) => void;
}) {
  const studs = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!studs.current) return;
    const matrix = new Matrix4();
    const firstStud = -baseplateSize / 2 + BRICK_UNIT / 2;
    for (let row = 0; row < BUILD_PLATE_STUDS; row += 1) {
      for (let column = 0; column < BUILD_PLATE_STUDS; column += 1) {
        matrix.makeTranslation(firstStud + column * BRICK_UNIT, 0.205, firstStud + row * BRICK_UNIT);
        studs.current.setMatrixAt(row * BUILD_PLATE_STUDS + column, matrix);
      }
    }
    studs.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[0, -0.16, 0]} onClick={onClick} onPointerMove={onPointerMove}>
      <mesh receiveShadow>
        <boxGeometry args={[baseplateSize, 0.28, baseplateSize]} />
        <meshStandardMaterial color="#d4d1c9" roughness={0.82} />
      </mesh>
      <instancedMesh ref={studs} args={[undefined, undefined, BUILD_PLATE_STUDS ** 2]} receiveShadow>
        <cylinderGeometry args={[0.235, 0.235, 0.13, 20]} />
        <meshStandardMaterial color="#cbc8c0" roughness={0.76} />
      </instancedMesh>
      <Grid position={[0, 0.145, 0]} args={[baseplateSize, baseplateSize]} cellSize={BRICK_UNIT} cellThickness={0.45} cellColor="#aaa79f" sectionSize={BRICK_UNIT * 4} sectionThickness={0.8} sectionColor="#8e8b84" fadeDistance={30} infiniteGrid={false} />
    </group>
  );
}

function SceneContent() {
  const { bricks, mode, add, select, part, color } = useBuilderStore();
  const [previewPosition, setPreviewPosition] = useState<Brick["position"] | null>(null);
  const previewBrick: Brick | null = previewPosition ? {
    id: "placement-preview", position: previewPosition, part, color, rotation: 0,
  } : null;
  const previewValid = previewBrick ? canPlaceBrick(bricks, previewBrick) : false;

  useEffect(() => {
    if (mode !== "place") setPreviewPosition(null);
  }, [mode]);

  const updatePreview = (position: Brick["position"]) => {
    if (mode === "place") setPreviewPosition(snapBrickPosition(position, part, 0));
  };

  const handleBaseClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (mode === "select") return select(null);
    if (mode === "place") add([event.point.x, 0, event.point.z]);
  };

  return (
    <>
      <color attach="background" args={["#e9e7e1"]} />
      <fog attach="fog" args={["#e9e7e1", 25, 42]} />
      <hemisphereLight args={["#fff8ec", "#8d928d", 1.8]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[7, 12, 6]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} />
      <Baseplate onClick={handleBaseClick} onPointerMove={(event) => updatePreview([event.point.x, 0, event.point.z])} />
      {bricks.map((brick) => <BrickMesh key={brick.id} brick={brick} onPreview={updatePreview} />)}
      {mode === "place" && previewPosition && <PlacementGhost position={previewPosition} part={part} color={color} valid={previewValid} />}
      <ContactShadows position={[0, -0.005, 0]} opacity={0.28} scale={24} blur={2.8} far={10} />
      <OrbitControls makeDefault minDistance={6} maxDistance={32} minPolarAngle={0.25} maxPolarAngle={Math.PI / 2.15} target={[0, 0.7, 0]} />
    </>
  );
}

export function BuilderScene() {
  const { t } = useTranslation();
  return (
    <div className="scene" aria-label={t("app.canvas")}>
      <Canvas shadows camera={{ position: [10.5, 10, 13], fov: 42 }} dpr={[1, 2]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <SceneContent />
      </Canvas>
    </div>
  );
}
