'use client';

import { useEffect, useRef } from 'react';

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!containerRef.current || initialized.current) return;
    initialized.current = true;

    const container = containerRef.current;

    // Dynamic import for Three.js (client only)
    import('three').then((THREE) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        55,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
      );
      camera.position.set(0, 0, 5.5);

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // Main torus knot
      const torusMat = new THREE.MeshStandardMaterial({
        color: 0xFFC107,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0xFF8F00,
        emissiveIntensity: 0.2,
      });
      const torus = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.2, 0.35, 200, 32),
        torusMat
      );
      scene.add(torus);

      // Orbiting icosahedrons
      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);
      const icoGeo = new THREE.IcosahedronGeometry(0.2, 0);
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xFF8F00 : 0xFFC107,
          metalness: 0.8,
          roughness: 0.2,
          emissive: i % 2 === 0 ? 0xFFC107 : 0xFF8F00,
          emissiveIntensity: 0.4,
        });
        const mesh = new THREE.Mesh(icoGeo, mat);
        mesh.userData = {
          angle: (i / 8) * Math.PI * 2,
          speed: 0.15 + Math.random() * 0.35,
          radius: 2.0 + Math.random() * 0.8,
          ySpeed: 0.5 + Math.random() * 0.5,
        };
        orbitGroup.add(mesh);
      }

      // Ring of particles
      const ringGeo = new THREE.BufferGeometry();
      const ringCount = 300;
      const ringPos = new Float32Array(ringCount * 3);
      for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI * 2;
        const r = 2.8 + (Math.random() - 0.5) * 0.3;
        ringPos[i * 3] = Math.cos(angle) * r;
        ringPos[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
        ringPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
      const ringParticles = new THREE.Points(
        ringGeo,
        new THREE.PointsMaterial({
          color: 0xFFC107,
          size: 0.03,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
        })
      );
      scene.add(ringParticles);

      // Starfield particles
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(800 * 3);
      for (let i = 0; i < 800 * 3; i++) pPos[i] = (Math.random() - 0.5) * 20;
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const particles = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          color: 0xFFC107,
          size: 0.03,
          transparent: true,
          opacity: 0.3,
          blending: THREE.AdditiveBlending,
        })
      );
      scene.add(particles);

      // Lights
      scene.add(new THREE.AmbientLight(0x404040, 0.5));
      const pl1 = new THREE.PointLight(0xFFC107, 2, 20);
      pl1.position.set(3, 3, 3);
      scene.add(pl1);
      const pl2 = new THREE.PointLight(0xFF8F00, 1.5, 20);
      pl2.position.set(-3, -2, 2);
      scene.add(pl2);
      const pl3 = new THREE.PointLight(0xFF6F00, 1, 15);
      pl3.position.set(0, 4, -2);
      scene.add(pl3);

      let mx = 0, my = 0;
      const handleMouse = (e: MouseEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('mousemove', handleMouse);

      const animate = () => {
        requestAnimationFrame(animate);
        const t = Date.now() * 0.001;
        torus.rotation.x = t * 0.15 + my * 0.2;
        torus.rotation.y = t * 0.2 + mx * 0.2;
        orbitGroup.children.forEach((m) => {
          const ud = m.userData;
          ud.angle += ud.speed * 0.01;
          m.position.set(
            Math.cos(ud.angle) * ud.radius,
            Math.sin(t * ud.ySpeed + ud.angle) * 0.5,
            Math.sin(ud.angle) * ud.radius
          );
          m.rotation.x += 0.02;
          m.rotation.y += 0.03;
        });
        ringParticles.rotation.y = t * 0.05;
        ringParticles.rotation.x = Math.sin(t * 0.1) * 0.1;
        particles.rotation.y = t * 0.02;
        camera.position.x += (mx * 0.5 - camera.position.x) * 0.02;
        camera.position.y += (-my * 0.3 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
      };
      animate();

      // Handle resize
      const handleResize = () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('mousemove', handleMouse);
        window.removeEventListener('resize', handleResize);
        renderer.dispose();
      };
    });
  }, []);

  return <div ref={containerRef} className="absolute inset-0" />;
}
