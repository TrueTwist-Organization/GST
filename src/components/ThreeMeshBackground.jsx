import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeMeshBackground = ({ variant = 'default' }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let animationFrameId;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      containerRef.current.appendChild(renderer.domElement);

      // Reduce complexity for mobile
      const isMobile = window.innerWidth < 768;


      // --- 2. FLOATING STARFIELD ---
      const starCount = isMobile ? 400 : 1000;
      const starGeometry = new THREE.BufferGeometry();
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i++) {
        starPositions[i] = (Math.random() - 0.5) * 200;
      }
      starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.5
      });
      const stars = new THREE.Points(starGeometry, starMaterial);
      scene.add(stars);

      // --- 3. GLOWING SPHERES ---
      const createSphere = (color, size, pos) => {
        const geom = new THREE.SphereGeometry(size, 32, 32);
        const mat = new THREE.MeshBasicMaterial({
          color: color,
          transparent: true,
          opacity: 0.1
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.position.set(pos.x, pos.y, pos.z);
        return mesh;
      };

      const spheres = [
        createSphere(0xEA580C, 5, { x: 20, y: 10, z: -30 }),
        createSphere(0x2563EB, 8, { x: -30, y: -5, z: -50 }),
        createSphere(0xEA580C, 3, { x: 5, y: -15, z: -20 })
      ];
      spheres.forEach(s => scene.add(s));

      camera.position.z = 50;

      let scrollY = 0;
      const onScroll = () => {
        scrollY = window.scrollY;
      };

      let mouseX = 0, mouseY = 0;
      const onMouseMove = (e) => {
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;
      };

      window.addEventListener('scroll', onScroll);
      window.addEventListener('mousemove', onMouseMove);

      const animate = (t) => {
        animationFrameId = requestAnimationFrame(animate);
        const time = t * 0.001;

        // Parallax & Interactive rotation

        stars.rotation.y = time * 0.02;
        
        spheres.forEach((s, idx) => {
          s.position.y += Math.sin(time + idx) * 0.02;
          s.rotation.z += 0.01;
        });

        // Camera Follows Scroll
        camera.position.y = -scrollY * 0.05;
        camera.lookAt(0, -scrollY * 0.05, -50);

        renderer.render(scene, camera);
      };

      animate(0);

      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
        if (containerRef.current) {
          containerRef.current.removeChild(renderer.domElement);
        }
      };
    } catch (e) {
      console.error(e);
    }
  }, [variant]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default ThreeMeshBackground;
