import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Box, Torus, MeshDistortMaterial, Float, Environment } from '@react-three/drei';

const Basketball = (props) => {
    const mesh = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        mesh.current.rotation.x = t * 1.5;
        mesh.current.rotation.y = t * 2;
        mesh.current.position.y = Math.sin(t * 4) * 0.5; // Bounce effect
    });

    return (
        <Sphere ref={mesh} args={[1, 32, 32]} {...props}>
            <meshStandardMaterial color="#ea580c" roughness={0.4} metalness={0.1} />
            {/* Simple lines simulation using a wireframe overlay or just texture could go here, 
           but for a procedural toy look, a distorted shiny orange sphere works well as a stylized ball */}
        </Sphere>
    );
};

const FloatingShape = ({ position, color, geometry: Geometry, args, speed = 1 }) => {
    const mesh = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        mesh.current.rotation.x = t * speed;
        mesh.current.rotation.y = t * speed * 0.5;
    });

    return (
        <Float speed={2} rotationIntensity={2} floatIntensity={2}>
            <Geometry ref={mesh} args={args} position={position}>
                <meshStandardMaterial color={color} roughness={0.3} />
            </Geometry>
        </Float>
    );
}

const ThreeDLoader = () => {
    return (
        <div className="w-full h-full min-h-[400px]">
            <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                <pointLight position={[-10, -10, -5]} intensity={0.5} color="#3b82f6" />

                <group>
                    {/* Centerpiece: Bouncing "Basketball" */}
                    <Basketball position={[0, 0, 0]} />

                    {/* Orbiting Toy Shapes */}
                    <FloatingShape geometry={Box} args={[0.5, 0.5, 0.5]} position={[-2, 1, -1]} color="#facc15" speed={1} />
                    <FloatingShape geometry={Torus} args={[0.3, 0.1, 16, 32]} position={[2, -1, 0]} color="#ef4444" speed={1.5} />
                    <FloatingShape geometry={Box} args={[0.4, 0.4, 0.4]} position={[-1.5, -2, 1]} color="#3b82f6" speed={0.8} />
                    <FloatingShape geometry={Sphere} args={[0.3, 32, 32]} position={[1.5, 2, -2]} color="#10b981" speed={1.2} />
                </group>

                <Environment preset="city" />
            </Canvas>
        </div>
    );
};

export default ThreeDLoader;
