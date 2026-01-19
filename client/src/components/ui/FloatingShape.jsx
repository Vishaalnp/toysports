import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

const FloatingShape = ({ color = "hotpink" }) => {
    const meshRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        meshRef.current.rotation.x = Math.cos(t / 4) / 2;
        meshRef.current.rotation.y = Math.sin(t / 4) / 2;
        meshRef.current.rotation.z = Math.sin(t / 1.5) / 2;
        meshRef.current.position.y = Math.sin(t / 1.5) / 10;
    });

    return (
        <Float speed={4} rotationIntensity={1} floatIntensity={2}>
            <mesh ref={meshRef} castShadow receiveShadow>
                <torusKnotGeometry args={[1, 0.3, 100, 16]} />
                <meshStandardMaterial color={color} roughness={0.1} metalness={0.5} />
            </mesh>
        </Float>
    );
};

export default FloatingShape;
