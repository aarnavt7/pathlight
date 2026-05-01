"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, Text } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { getDisplayedReplayBundle } from "@/lib/pathlight/replay";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import { useSimStore } from "@/lib/store/simStore";
import { useUiStore } from "@/lib/store/uiStore";
import type { HazardEvent, JourneyScenario, Landmark, LiveSimState, Vec3 } from "@/lib/pathlight/types";

type SimCanvasProps = {
  variant?: "sim" | "landing";
};

function vecToArray(vec: Vec3, yOffset = 0.08): [number, number, number] {
  return [vec.x, vec.y + yOffset, vec.z];
}

function midpoint(a: Vec3, b: Vec3): Vec3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

function useDisplayedBundle() {
  const live = useSimStore((state) => state.live);
  const replaySamples = useSimStore((state) => state.replaySamples);
  const comparison = useSimStore((state) => state.comparison);
  const replayMode = useUiStore((state) => state.replayMode);
  const replayIndex = useUiStore((state) => state.replayIndex);
  const replayDataSource = useUiStore((state) => state.replayDataSource);
  const comparisonView = useUiStore((state) => state.comparisonView);

  return getDisplayedReplayBundle({
    live,
    sessionReplaySamples: replaySamples,
    baselineReplaySamples: comparison?.baselineReplaySamples ?? [],
    pathlightReplaySamples: comparison?.pathlightReplaySamples ?? [],
    replayMode,
    replayIndex,
    replayDataSource,
    comparisonView,
  });
}

function TerminalShell({ simplified }: { simplified: boolean }) {
  const wallMaterial = simplified ? "#151820" : "#111318";
  const accentMaterial = simplified ? "#2c241b" : "#1b1713";

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 54]} />
        <meshStandardMaterial color="#08090b" roughness={0.92} metalness={0.1} />
      </mesh>
      <mesh position={[0, 3, 42]}>
        <boxGeometry args={[46, 6, 0.35]} />
        <meshStandardMaterial color={wallMaterial} roughness={0.8} />
      </mesh>
      <mesh position={[-23, 2.5, 18]}>
        <boxGeometry args={[0.35, 5, 48]} />
        <meshStandardMaterial color={wallMaterial} roughness={0.8} />
      </mesh>
      <mesh position={[23, 2.5, 18]}>
        <boxGeometry args={[0.35, 5, 48]} />
        <meshStandardMaterial color={wallMaterial} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.025, 14.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 7]} />
        <meshStandardMaterial color="#24190f" emissive="#241207" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.04, 15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 0.14]} />
        <meshBasicMaterial color="#e36b17" transparent opacity={0.55} />
      </mesh>
      <mesh position={[-6, 0.06, 23]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 4]} />
        <meshStandardMaterial color={accentMaterial} roughness={0.75} />
      </mesh>
      <mesh position={[9.8, 1.8, 27]}>
        <boxGeometry args={[0.18, 3.2, 8]} />
        <meshStandardMaterial color="#26313a" emissive="#13283a" emissiveIntensity={0.34} />
      </mesh>
      {!simplified ? (
        <>
          {[-10, -6, -2, 2, 6].map((x) => (
            <mesh key={x} position={[x, 0.45, 10.2]} castShadow>
              <boxGeometry args={[0.18, 0.9, 1.8]} />
              <meshStandardMaterial color="#2b2d33" roughness={0.65} />
            </mesh>
          ))}
          {[-11, -8, -5].map((x) => (
            <mesh key={x} position={[x, 0.25, 30.5]} castShadow>
              <boxGeometry args={[1.8, 0.35, 0.7]} />
              <meshStandardMaterial color="#24272d" roughness={0.7} />
            </mesh>
          ))}
        </>
      ) : null}
      <Sign position={[-5, 1.55, 6]} label="HELP" color="#284234" />
      <Sign position={[0, 2.2, 13.6]} label="TSA" color="#4a2c16" />
      <Sign position={[-6.4, 1.55, 23.5]} label="ELEV" color="#263a46" />
      <Sign position={[10, 2.1, 35]} label="B12" color="#523015" />
    </group>
  );
}

function Sign({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[2.3, 0.85, 0.12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} />
      </mesh>
      <Text
        position={[0, 0, 0.08]}
        fontSize={0.32}
        color="#fff1df"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

function LandmarkHalos({
  landmarks,
  assistiveMode,
}: {
  landmarks: Landmark[];
  assistiveMode: LiveSimState["journey"]["assistiveMode"];
}) {
  return (
    <group>
      {landmarks.map((landmark) => (
        <group key={landmark.id} position={vecToArray(landmark.position, 0.03)}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.55 + landmark.visibilityBoost * 0.35, 0.025, 8, 36]} />
            <meshBasicMaterial
              color={assistiveMode === "low-vision" ? "#ffcf7a" : "#e36b17"}
              transparent
              opacity={0.56}
            />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[0.08 + landmark.visibilityBoost * 0.04, 16, 16]} />
            <meshBasicMaterial color="#ffe1b3" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function getHazardPosition(hazard: HazardEvent, scenario: JourneyScenario) {
  const edge = scenario.edges.find((candidate) => candidate.id === hazard.edgeId);
  if (!edge) return { x: 0, y: 0.1, z: 0 };
  const from = scenario.nodes.find((node) => node.id === edge.from);
  const to = scenario.nodes.find((node) => node.id === edge.to);
  return from && to ? midpoint(from.position, to.position) : { x: 0, y: 0.1, z: 0 };
}

function HazardMarkers({
  activeHazards,
  scenario,
}: {
  activeHazards: string[];
  scenario: JourneyScenario;
}) {
  return (
    <group>
      {scenario.hazards
        .filter((hazard) => activeHazards.includes(hazard.id))
        .map((hazard) => {
          const position = getHazardPosition(hazard, scenario);

          return (
            <group key={hazard.id} position={vecToArray(position, 0.16)}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.05, 0.05, 8, 42]} />
                <meshBasicMaterial color={hazard.severity === "critical" ? "#c45a52" : "#c9a227"} />
              </mesh>
              <mesh position={[0, 0.7, 0]}>
                <coneGeometry args={[0.24, 0.7, 4]} />
                <meshStandardMaterial color="#c9a227" emissive="#5a3d00" emissiveIntensity={0.4} />
              </mesh>
            </group>
          );
        })}
    </group>
  );
}

function DestinationBeacon({ position }: { position: Vec3 }) {
  return (
    <group position={vecToArray(position, 0.05)}>
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.28, 2.7, 24]} />
        <meshStandardMaterial color="#e36b17" emissive="#e36b17" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.04, 8, 48]} />
        <meshBasicMaterial color="#ffb55b" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

function Traveler({
  position,
  assistiveMode,
}: {
  position: Vec3;
  assistiveMode: LiveSimState["journey"]["assistiveMode"];
}) {
  const color = assistiveMode === "low-vision" ? "#ffe08c" : "#ffffff";

  return (
    <group position={vecToArray(position, 0.08)}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.32, 1, 24]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.025, 8, 42]} />
        <meshBasicMaterial color="#e36b17" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

function CameraDirector({
  displayed,
  variant,
  orbitEnabled,
}: {
  displayed: LiveSimState;
  variant: "sim" | "landing";
  orbitEnabled: boolean;
}) {
  const cameraMode = useUiStore((state) => state.cameraMode);
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 0.8, 18));

  const routeCenter = useMemo(() => {
    const points = displayed.journey.routePlan.points;
    const center = new THREE.Vector3();
    for (const point of points) {
      center.add(new THREE.Vector3(point.x, point.y, point.z));
    }
    return points.length > 0 ? center.multiplyScalar(1 / points.length) : new THREE.Vector3(0, 0, 18);
  }, [displayed.journey.routePlan.points]);

  useFrame(({ clock }) => {
    if (orbitEnabled) return;

    if (variant === "landing") {
      const t = clock.getElapsedTime() * 0.12;
      const desired = new THREE.Vector3(Math.sin(t) * 16, 17, 14 + Math.cos(t) * 8);
      camera.position.lerp(desired, 0.035);
      camera.lookAt(0, 0.8, 19);
      return;
    }

    const traveler = displayed.travelerPosition;
    const target =
      cameraMode === "route-focus"
        ? routeCenter
        : new THREE.Vector3(traveler.x, 0.8, traveler.z + 3);
    const desired =
      cameraMode === "route-focus"
        ? new THREE.Vector3(routeCenter.x + 14, 16, routeCenter.z - 18)
        : new THREE.Vector3(traveler.x + 7, 8.5, traveler.z - 9);

    camera.position.lerp(desired, 0.08);
    targetRef.current.lerp(target, 0.12);
    camera.lookAt(targetRef.current);
  });

  return null;
}

function SimulationWorld({ variant }: { variant: "sim" | "landing" }) {
  const displayedBundle = useDisplayedBundle();
  const displayed = displayedBundle.primary;
  const comparison = displayedBundle.comparison;
  const scenario = useSimStore((state) => state.scenario);
  const cameraMode = useUiStore((state) => state.cameraMode);
  const allowOrbitControls = useOnboardingStore((state) => state.allowOrbitControls);
  const lowVision = displayed.journey.assistiveMode === "low-vision";
  const orbitEnabled = variant === "sim" && allowOrbitControls && cameraMode === "manual";

  return (
    <>
      <color attach="background" args={[variant === "landing" ? "#050505" : "#07080a"]} />
      <fog attach="fog" args={["#050505", 34, 74]} />
      <ambientLight intensity={lowVision ? 0.66 : 0.56} color="#e6dcc7" />
      <directionalLight position={[10, 16, -6]} intensity={1.6} color="#f8d7a1" castShadow />
      <TerminalShell simplified={lowVision} />
      {comparison ? (
        <Line
          points={comparison.journey.routePlan.points.map((point) => vecToArray(point, 0.13))}
          color="#7dd0ff"
          lineWidth={4}
          transparent
          opacity={0.68}
        />
      ) : null}
      <Line
        points={displayed.journey.routePlan.points.map((point) => vecToArray(point, 0.18))}
        color="#ffb55b"
        lineWidth={lowVision ? 7 : 5}
      />
      <LandmarkHalos landmarks={scenario.landmarks} assistiveMode={displayed.journey.assistiveMode} />
      <HazardMarkers activeHazards={displayed.journey.activeHazards} scenario={scenario} />
      <DestinationBeacon position={displayed.destinationPosition} />
      <Traveler position={displayed.travelerPosition} assistiveMode={displayed.journey.assistiveMode} />
      <OrbitControls
        enabled={orbitEnabled}
        makeDefault
        enableDamping
        target={[0, 0.8, 18]}
        maxPolarAngle={Math.PI / 2.05}
      />
      <CameraDirector displayed={displayed} variant={variant} orbitEnabled={orbitEnabled} />
    </>
  );
}

export function SimCanvas({ variant = "sim" }: SimCanvasProps) {
  return (
    <Canvas
      className={variant === "sim" ? "h-full w-full" : "h-full w-full"}
      camera={{ position: [12, 11, -12], fov: variant === "landing" ? 48 : 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
      shadows
    >
      <Suspense fallback={null}>
        <SimulationWorld variant={variant} />
      </Suspense>
    </Canvas>
  );
}
