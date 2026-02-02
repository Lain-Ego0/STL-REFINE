
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center, PerspectiveCamera, Grid, Stage, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { TransformState, Theme } from '../types';

const Mesh = 'mesh' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const AmbientLight = 'ambientLight' as any;
const DirectionalLight = 'directionalLight' as any;
const PointLight = 'pointLight' as any;
const SpotLight = 'spotLight' as any;

interface STLViewerProps {
  geometry: THREE.BufferGeometry;
  transform: TransformState;
  theme: Theme;
}

const Model: React.FC<Pick<STLViewerProps, 'geometry' | 'transform' | 'theme'>> = ({ geometry, transform, theme }) => {
  const meshRef = React.useRef<THREE.Mesh>(null);

  return (
    // Default Center component centers the geometry on all axes relative to (0,0,0)
    // This is crucial for natural middle-mouse rotation around the geometric center
    <Center>
      <Mesh 
        ref={meshRef} 
        geometry={geometry}
        scale={transform.scale}
        rotation={[
          THREE.MathUtils.degToRad(transform.rotation.x),
          THREE.MathUtils.degToRad(transform.rotation.y),
          THREE.MathUtils.degToRad(transform.rotation.z)
        ]}
        castShadow
        receiveShadow
      >
        <MeshStandardMaterial 
          color={theme === 'light' ? "#d1d5db" : "#94a3b8"} 
          roughness={theme === 'light' ? 0.2 : 0.25} 
          metalness={theme === 'light' ? 0.5 : 0.8}
          flatShading={false}
          emissive={theme === 'light' ? "#111" : "#0f172a"}
          emissiveIntensity={theme === 'light' ? 0.05 : 0.15}
        />
        <Edges 
          scale={1.0005}
          threshold={15}
          color={theme === 'light' ? "#64748b" : "#334155"}
        />
      </Mesh>
    </Center>
  );
};

export const STLViewer: React.FC<STLViewerProps> = ({ geometry, transform, theme }) => {
  return (
    <div className="w-full h-full">
      <Canvas shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={[200, 200, 200]} fov={35} />
        
        <Suspense fallback={null}>
          <Stage 
            intensity={theme === 'light' ? 0.7 : 0.8} 
            environment={theme === 'light' ? "warehouse" : "city"} 
            adjustCamera={true} 
            shadows={{ type: 'contact', opacity: theme === 'light' ? 0.15 : 0.4, blur: 2.5 }}
          >
            <Model geometry={geometry} transform={transform} theme={theme} />
          </Stage>
        </Suspense>

        <Grid 
          infiniteGrid 
          fadeDistance={500} 
          fadeStrength={5} 
          cellSize={10} 
          sectionSize={50} 
          sectionColor={theme === 'light' ? "#cbd5e1" : "#1e293b"} 
          cellColor={theme === 'light' ? "#f1f5f9" : "#0f172a"} 
          position={[0, -0.01, 0]} 
        />
        
        <OrbitControls 
          makeDefault 
          enableDamping 
          dampingFactor={0.1}
          rotateSpeed={0.8}
          // Pivot at world origin where model is centered
          target={[0, 0, 0]}
          mouseButtons={{
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.ROTATE,
            RIGHT: THREE.MOUSE.PAN
          }}
        />

        <AmbientLight intensity={theme === 'light' ? 0.8 : 0.7} />
        
        <DirectionalLight 
          position={[100, 200, 100]} 
          intensity={theme === 'light' ? 1.0 : 1.4} 
          castShadow 
          shadow-mapSize={[2048, 2048]} 
        />

        {theme === 'dark' && (
          <>
            <PointLight position={[-100, 50, -100]} intensity={1.2} color="#0696D7" />
            <SpotLight position={[0, 150, 0]} intensity={2.0} angle={0.6} penumbra={1} color="#ffffff" />
          </>
        )}
        
        <PointLight position={[-100, -100, -100]} intensity={0.4} color="#0696D7" />
      </Canvas>
    </div>
  );
};
