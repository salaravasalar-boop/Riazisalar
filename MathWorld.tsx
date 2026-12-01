'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

export type ThemeMode = 'dark' | 'light';

function ScrollCamera() {
  useFrame(({ camera }) => {
    if (typeof window === 'undefined') return;
    const page = window.scrollY / Math.max(window.innerHeight, 1);
    const y = -page * 10;
    camera.position.x += (Math.sin(page * 0.6) * 1.05 - camera.position.x) * 0.035;
    camera.position.y += (y - camera.position.y) * 0.045;
    camera.position.z += (15 - camera.position.z) * 0.04;
    camera.lookAt(Math.sin(page * 0.6) * 0.65, y - 0.5, 0);
  });
  return null;
}

function Route({ isLight }: { isLight: boolean }) {
  const points = useMemo(() => Array.from({ length: 60 }, (_, i) => {
    const y = 3 - i * 0.82;
    return new THREE.Vector3(Math.sin(i * 0.24) * 2.45, y, -1.5);
  }), []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
  return (
    <>
      <mesh>
        <tubeGeometry args={[curve, 180, 0.035, 8, false]} />
        <meshBasicMaterial color={isLight ? '#0d9488' : '#69e6d0'} transparent opacity={isLight ? 0.55 : 0.44} />
      </mesh>
      {Array.from({ length: 18 }, (_, i) => {
        const y = -10 - i * 1.42;
        const x = Math.sin((i + 1) * 0.78) * 2.45;
        const tint = isLight
          ? (i < 6 ? '#0d9488' : i < 12 ? '#4f46e5' : '#d97706')
          : (i < 6 ? '#62e6d2' : i < 12 ? '#8a9bff' : '#ffbd72');
        return (
          <Float key={i} speed={1.1} rotationIntensity={0.45} floatIntensity={0.3}>
            <group position={[x, y, -1.35]}>
              <mesh>
                {i % 3 === 0 ? <icosahedronGeometry args={[0.28, 1]} /> : i % 3 === 1 ? <octahedronGeometry args={[0.3]} /> : <dodecahedronGeometry args={[0.28]} />}
                <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={isLight ? 0.18 : 0.35} roughness={0.35} metalness={0.42} />
              </mesh>
              <mesh scale={1.75}>
                <sphereGeometry args={[0.29, 16, 16]} />
                <meshBasicMaterial color={tint} transparent opacity={isLight ? 0.12 : 0.08} />
              </mesh>
            </group>
          </Float>
        );
      })}
    </>
  );
}

function Landmark({ position, color, kind, isLight }: { position: [number, number, number]; color: string; kind: number; isLight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.12;
  });
  return (
    <group ref={ref} position={position}>
      <mesh>
        {kind === 0 ? <torusKnotGeometry args={[1.1, 0.22, 120, 16]} /> : kind === 1 ? <torusGeometry args={[1.05, 0.12, 16, 100]} /> : <icosahedronGeometry args={[1.15, 2]} />}
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isLight ? 0.22 : 0.5} metalness={0.55} roughness={0.24} />
      </mesh>
      <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.62, 0.018, 8, 100]} />
        <meshBasicMaterial color={color} transparent opacity={isLight ? 0.55 : 0.65} />
      </mesh>
      <pointLight color={color} intensity={isLight ? 1.8 : 3} distance={7} />
    </group>
  );
}

function World({ theme }: { theme: ThemeMode }) {
  const isLight = theme === 'light';
  const bg = isLight ? '#eef5fb' : '#07111d';
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 12, 52]} />
      <ambientLight intensity={isLight ? 1.25 : 0.75} />
      <directionalLight position={[4, 8, 8]} intensity={isLight ? 1.85 : 1.7} color={isLight ? '#ffffff' : '#d7f8ff'} />
      {!isLight && <Stars radius={85} depth={55} count={1800} factor={3.5} saturation={0.3} fade speed={0.5} />}
      <ScrollCamera />
      <Route isLight={isLight} />
      <Landmark position={[0, -9.5, -2]} color={isLight ? '#0d9488' : '#62e6d2'} kind={0} isLight={isLight} />
      <Landmark position={[0, -19.5, -2]} color={isLight ? '#4f46e5' : '#8a9bff'} kind={1} isLight={isLight} />
      <Landmark position={[0, -29.5, -2]} color={isLight ? '#d97706' : '#ffbd72'} kind={2} isLight={isLight} />
      <mesh position={[0, -40, -5]}>
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshBasicMaterial color={isLight ? '#99d5de' : '#176a72'} transparent opacity={isLight ? 0.3 : 0.2} />
      </mesh>
    </>
  );
}

export default function MathWorld({ theme = 'dark' }: { theme?: ThemeMode }) {
  return (
    <div className="world-canvas" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 15], fov: 50 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }}>
        <World theme={theme} />
      </Canvas>
    </div>
  );
}
