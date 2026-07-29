import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface AquaticHeroBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

// Custom Shader for Fluid Water Ripples & Gradient Background
const WaterRippleShader = {
  uniforms: {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2() },
    uMouse: { value: new THREE.Vector2(-10, -10) },
    uMouseVel: { value: 0 },
    uRipplePos: { value: new THREE.Vector2(-10, -10) },
    uRippleTime: { value: 10.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform float uMouseVel;
    uniform vec2 uRipplePos;
    uniform float uRippleTime;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    // Simplex Noise Helper
    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
               -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy) );
      vec2 x0 = v -   i + dot(i, C.xx);
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xx33;
      x12.xy -= i1;
      i = mod(i, 289.0);
      vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ) );
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
      m = m*m ;
      m = m*m ;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g;
      g.x  = a0.x  * x0.x  + h.x  * x0.y;
      g.yz = a0.yc * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 uv = vUv;
      
      // Base Gradient: Deep Navy #07101B at top to Pure Black #000000 at bottom
      vec3 colorTop = vec3(0.027, 0.062, 0.105); // #07101B
      vec3 colorMid = vec3(0.015, 0.035, 0.065); // Deep aquatic ocean
      vec3 colorBot = vec3(0.000, 0.002, 0.010); // Pure deep dark bottom
      
      float gradMix = smoothstep(1.0, 0.0, uv.y);
      vec3 baseColor = mix(colorTop, colorBot, gradMix);
      
      // Fluid caustic caustics organic noise
      vec2 causticUv = uv * 3.5 + vec2(uTime * 0.04, uTime * 0.02);
      float n1 = snoise(causticUv);
      float n2 = snoise(causticUv * 2.1 - vec2(uTime * 0.03));
      float causticPattern = pow(max(0.0, n1 + n2 * 0.5), 2.2) * 0.18;
      
      // Right side lighting bias (keep left dark for hero text)
      float rightBias = smoothstep(0.2, 0.9, uv.x);
      vec3 cyanGlow = vec3(0.0, 0.55, 0.85) * causticPattern * rightBias;
      
      // Mouse Fluid Ripples Effect
      vec2 aspectUv = uv;
      aspectUv.x *= uResolution.x / max(uResolution.y, 1.0);
      vec2 mouseUv = uMouse;
      mouseUv.x *= uResolution.x / max(uResolution.y, 1.0);
      
      float distToMouse = distance(aspectUv, mouseUv);
      float mouseGlow = smoothstep(0.45, 0.0, distToMouse) * 0.15;
      
      // Dynamic Ripple Waves following cursor movement
      float rippleAge = uTime - uRippleTime;
      if (rippleAge >= 0.0 && rippleAge < 2.5) {
        vec2 rippleUv = uRipplePos;
        rippleUv.x *= uResolution.x / max(uResolution.y, 1.0);
        float distToRipple = distance(aspectUv, rippleUv);
        float waveRadius = rippleAge * 0.8;
        float waveThickness = 0.08;
        float wave = smoothstep(waveThickness, 0.0, abs(distToRipple - waveRadius));
        float fade = smoothstep(2.5, 0.0, rippleAge);
        float waveDisplacement = sin(distToRipple * 30.0 - uTime * 10.0) * wave * fade * 0.25;
        baseColor += vec3(0.0, 0.6, 0.9) * waveDisplacement;
      }

      vec3 finalColor = baseColor + cyanGlow + vec3(0.0, 0.4, 0.7) * mouseGlow;
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// Low-poly Stylized Fish Geometry Builder
function createLowPolyFishGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  
  // Custom streamlined vertices for low-poly stylized fish
  // Head at +Z, Tail at -Z
  const vertices = new Float32Array([
    // Head tip (index 0)
    0, 0, 0.45,
    // Mid body ring (top, right, bottom, left)
    0, 0.12, 0.05,    // 1: top
    0.08, 0, 0.05,    // 2: right
    0, -0.10, 0.05,   // 3: bottom
    -0.08, 0, 0.05,   // 4: left
    // Rear body ring
    0, 0.07, -0.25,   // 5: rear top
    0.04, 0, -0.25,   // 6: rear right
    0, -0.06, -0.25,  // 7: rear bottom
    -0.04, 0, -0.25,  // 8: rear left
    // Tail fin (top tip, bottom tip)
    0, 0.22, -0.50,   // 9: tail top
    0, -0.18, -0.50,  // 10: tail bottom
    // Pectoral fins (right, left)
    0.22, -0.04, -0.02, // 11: right fin tip
    -0.22, -0.04, -0.02 // 12: left fin tip
  ]);

  const indices = [
    // Head faces
    0, 1, 2,  0, 2, 3,  0, 3, 4,  0, 4, 1,
    // Body mid to rear
    1, 5, 6,  1, 6, 2,  2, 6, 7,  2, 7, 3,
    3, 7, 8,  3, 8, 4,  4, 8, 5,  4, 5, 1,
    // Tail fin faces
    5, 9, 6,  7, 6, 10,  8, 10, 7, 5, 8, 9,  9, 10, 6, 8, 10, 9,
    // Pectoral fin faces
    2, 11, 3,  4, 3, 12
  ];

  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// Boids Agent Interface
interface Boid {
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  acceleration: THREE.Vector3;
  maxSpeed: number;
  maxForce: number;
  colorType: 'orange' | 'cyan';
  phaseOffset: number;
}

export const AquaticHeroBackground: React.FC<AquaticHeroBackgroundProps> = ({
  children,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 600;

    // --- THREE.JS SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07101B, 0.05);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Clear previous canvases
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // --- LIGHTING ---
    // Ambient soft ocean light
    const ambientLight = new THREE.AmbientLight(0x030d1a, 0.6);
    scene.add(ambientLight);

    // Directional light focused on the right side
    const dirLight = new THREE.DirectionalLight(0x0ea5e9, 1.4);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    // Warm secondary rim light
    const rimLight = new THREE.DirectionalLight(0xff6600, 0.6);
    rimLight.position.set(8, -2, -3);
    scene.add(rimLight);

    // Cursor Spotlight (PointLight following user's mouse)
    const cursorSpotlight = new THREE.PointLight(0x38bdf8, 4.5, 10);
    cursorSpotlight.position.set(-10, -10, 2);
    scene.add(cursorSpotlight);

    const cursorSpotlightOrange = new THREE.PointLight(0xff6600, 2.0, 6);
    cursorSpotlightOrange.position.set(-10, -10, 1);
    scene.add(cursorSpotlightOrange);

    // --- BACKGROUND WATER SHADER PLANE ---
    const backgroundGeo = new THREE.PlaneGeometry(30, 20);
    const backgroundMat = new THREE.ShaderMaterial({
      vertexShader: WaterRippleShader.vertexShader,
      fragmentShader: WaterRippleShader.fragmentShader,
      uniforms: THREE.UniformsUtils.clone(WaterRippleShader.uniforms),
      depthWrite: false
    });
    backgroundMat.uniforms.uResolution.value.set(width, height);

    const backgroundMesh = new THREE.Mesh(backgroundGeo, backgroundMat);
    backgroundMesh.position.z = -5;
    scene.add(backgroundMesh);

    // --- BIOLUMINESCENT MARINE SNOW PARTICLES ---
    const particleCount = 300;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    const particlePhases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;     // X (-11 to +11)
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14; // Y (-7 to +7)
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;  // Z (-5 to +3)

      particleSpeeds[i] = 0.003 + Math.random() * 0.006; // Slow rise
      particlePhases[i] = Math.random() * Math.PI * 2;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    // Particle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(56, 189, 248, 1.0)');
      grad.addColorStop(0.4, 'rgba(14, 165, 233, 0.6)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
    }
    const pTexture = new THREE.CanvasTexture(canvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.22,
      map: pTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- BOIDS FISH SIMULATION SETUP ---
    const isMobile = width < 768;
    const boidCount = isMobile ? 18 : 32;

    const fishGeometry = createLowPolyFishGeometry();

    // High contrast materials: Vivid Neon-Orange & Ethereal Cyan
    const orangeMaterial = new THREE.MeshStandardMaterial({
      color: 0xff5500,
      emissive: 0xff3300,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.3,
      flatShading: true
    });

    const cyanMaterial = new THREE.MeshStandardMaterial({
      color: 0x00d5ff,
      emissive: 0x0088cc,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.3,
      flatShading: true
    });

    const boids: Boid[] = [];

    for (let i = 0; i < boidCount; i++) {
      const isOrange = i % 3 === 0; // 1/3 orange, 2/3 cyan for rich balance
      const mat = isOrange ? orangeMaterial : cyanMaterial;

      const mesh = new THREE.Mesh(fishGeometry, mat);
      const scale = 0.55 + Math.random() * 0.35; // Variation in fish size
      mesh.scale.set(scale, scale, scale);

      // Start primarily on the right half of the screen
      const posX = 1.0 + Math.random() * 5.5;
      const posY = (Math.random() - 0.5) * 5.0;
      const posZ = (Math.random() - 0.5) * 3.0;

      mesh.position.set(posX, posY, posZ);
      scene.add(mesh);

      // PointLight on prominent leader fish for extra glow
      if (i % 6 === 0) {
        const fishLight = new THREE.PointLight(
          isOrange ? 0xff5500 : 0x00e5ff,
          1.2,
          3.0
        );
        mesh.add(fishLight);
      }

      boids.push({
        mesh,
        position: mesh.position,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.04,
          (Math.random() - 0.5) * 0.04,
          (Math.random() - 0.5) * 0.02
        ),
        acceleration: new THREE.Vector3(),
        maxSpeed: 0.05 + Math.random() * 0.02,
        maxForce: 0.002,
        colorType: isOrange ? 'orange' : 'cyan',
        phaseOffset: Math.random() * Math.PI * 2
      });
    }

    // --- MOUSE TRACKING & INTERACTIVITY STATE ---
    const mouse2D = new THREE.Vector2(-10, -10);
    const mouse3D = new THREE.Vector3(-10, -10, 0);
    const prevMouse3D = new THREE.Vector3(-10, -10, 0);
    let mouseSpeed = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      mouse2D.set((e.clientX - rect.left) / rect.width, 1.0 - (e.clientY - rect.top) / rect.height);

      // Convert screen normalized coords to 3D world space at z = 0
      const vector = new THREE.Vector3(x, y, 0.5);
      vector.unproject(camera);
      const dir = vector.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      const targetPos = camera.position.clone().add(dir.multiplyScalar(distance));

      // Calculate mouse velocity for scattering trigger
      const deltaDist = targetPos.distanceTo(prevMouse3D);
      mouseSpeed = deltaDist;
      prevMouse3D.copy(targetPos);
      mouse3D.copy(targetPos);

      // Update Shader mouse uniforms
      backgroundMat.uniforms.uMouse.value.copy(mouse2D);
      backgroundMat.uniforms.uMouseVel.value = mouseSpeed;

      // Trigger ripple if fast movement
      if (mouseSpeed > 0.35) {
        backgroundMat.uniforms.uRipplePos.value.copy(mouse2D);
        backgroundMat.uniforms.uRippleTime.value = performance.now() * 0.001;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    // --- RESIZE HANDLER ---
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 600;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      backgroundMat.uniforms.uResolution.value.set(width, height);
    };

    window.addEventListener('resize', handleResize);

    // --- BOIDS ALGORITHM IMPLEMENTATION ---
    const applyFlockingRules = (boid: Boid, allBoids: Boid[]) => {
      const separation = new THREE.Vector3();
      const alignment = new THREE.Vector3();
      const cohesion = new THREE.Vector3();

      let sepCount = 0;
      let alignCount = 0;
      let cohCount = 0;

      const neighborRadius = 3.2;
      const sepRadius = 1.1;

      for (let i = 0; i < allBoids.length; i++) {
        const other = allBoids[i];
        if (other === boid) continue;

        const d = boid.position.distanceTo(other.position);

        if (d > 0 && d < neighborRadius) {
          // Cohesion
          cohesion.add(other.position);
          cohCount++;

          // Alignment
          alignment.add(other.velocity);
          alignCount++;

          // Separation
          if (d < sepRadius) {
            const diff = boid.position.clone().sub(other.position).normalize().divideScalar(d);
            separation.add(diff);
            sepCount++;
          }
        }
      }

      if (cohCount > 0) {
        cohesion.divideScalar(cohCount);
        cohesion.sub(boid.position);
        cohesion.setLength(boid.maxSpeed);
        cohesion.sub(boid.velocity);
        cohesion.clampLength(0, boid.maxForce);
        boid.acceleration.add(cohesion.multiplyScalar(0.8));
      }

      if (alignCount > 0) {
        alignment.divideScalar(alignCount);
        alignment.setLength(boid.maxSpeed);
        alignment.sub(boid.velocity);
        alignment.clampLength(0, boid.maxForce);
        boid.acceleration.add(alignment.multiplyScalar(0.9));
      }

      if (sepCount > 0) {
        separation.divideScalar(sepCount);
        separation.setLength(boid.maxSpeed);
        separation.sub(boid.velocity);
        separation.clampLength(0, boid.maxForce * 1.5);
        boid.acceleration.add(separation.multiplyScalar(1.6));
      }

      // --- BOUNDS & PRESERVE LEFT SIDE CLEARANCE ---
      // Keep fish primarily gracefully looping across the right side of screen [x: -0.5 to 6.5]
      const minX = -0.8;
      const maxX = 6.2;
      const minY = -3.2;
      const maxY = 3.2;
      const minZ = -2.5;
      const maxZ = 2.5;

      const boundForce = new THREE.Vector3();
      if (boid.position.x < minX) boundForce.x = (minX - boid.position.x) * 0.008;
      if (boid.position.x > maxX) boundForce.x = (maxX - boid.position.x) * 0.008;
      if (boid.position.y < minY) boundForce.y = (minY - boid.position.y) * 0.008;
      if (boid.position.y > maxY) boundForce.y = (maxY - boid.position.y) * 0.008;
      if (boid.position.z < minZ) boundForce.z = (minZ - boid.position.z) * 0.008;
      if (boid.position.z > maxZ) boundForce.z = (maxZ - boid.position.z) * 0.008;

      boid.acceleration.add(boundForce);

      // --- SCATTERING EFFECT (MOUSE REPULSION) ---
      const distToMouse = boid.position.distanceTo(mouse3D);
      const mouseRepelRadius = 3.5;

      if (distToMouse < mouseRepelRadius) {
        const repelForce = boid.position.clone().sub(mouse3D).normalize();
        // Strength scales with cursor velocity / fast movement
        const scatterMult = Math.min(3.5, 1.2 + mouseSpeed * 4.0);
        const strength = (1.0 - distToMouse / mouseRepelRadius) * 0.08 * scatterMult;
        repelForce.multiplyScalar(strength);
        boid.acceleration.add(repelForce);
      }
    };

    // --- ANIMATION LOOP ---
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const time = clock.getElapsedTime();

      // Smooth spotlight cursor position
      cursorSpotlight.position.lerp(mouse3D, 0.08);
      cursorSpotlightOrange.position.set(cursorSpotlight.position.x + 0.5, cursorSpotlight.position.y - 0.5, cursorSpotlight.position.z - 0.5);

      // Decay mouse velocity
      mouseSpeed *= 0.92;

      // Update Background Shader Uniforms
      backgroundMat.uniforms.uTime.value = time;

      // Update Marine Snow Particles
      const pPositions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        // Slow upward floating
        pPositions[i * 3 + 1] += particleSpeeds[i];
        // Subtle horizontal wave wobble
        pPositions[i * 3] += Math.sin(time * 0.8 + particlePhases[i]) * 0.002;

        // Reset if float out of top screen boundary
        if (pPositions[i * 3 + 1] > 7.5) {
          pPositions[i * 3 + 1] = -7.5;
          pPositions[i * 3] = (Math.random() - 0.5) * 22;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Update Boids Flocking Simulation & Undulating Fish Body Motion
      boids.forEach((boid) => {
        applyFlockingRules(boid, boids);

        boid.velocity.add(boid.acceleration);
        boid.velocity.clampLength(0, boid.maxSpeed);
        boid.position.add(boid.velocity);
        boid.acceleration.set(0, 0, 0);

        // Update Mesh Position & Smooth Rotation towards movement direction
        boid.mesh.position.copy(boid.position);

        if (boid.velocity.lengthSq() > 0.00001) {
          const targetRotation = new THREE.Matrix4().lookAt(
            boid.position.clone().add(boid.velocity),
            boid.position,
            new THREE.Vector3(0, 1, 0)
          );
          const targetQuat = new THREE.Quaternion().setFromRotationMatrix(targetRotation);
          boid.mesh.quaternion.slerp(targetQuat, 0.12);

          // Add organic undulating tail wagging motion
          const wag = Math.sin(time * 12.0 + boid.phaseOffset) * 0.12;
          boid.mesh.rotateY(wag);
        }
      });

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // --- CLEANUP ---
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      // Dispose Three.js resources
      fishGeometry.dispose();
      orangeMaterial.dispose();
      cyanMaterial.dispose();
      backgroundGeo.dispose();
      backgroundMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      pTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      className={`relative overflow-hidden bg-[#07101B] min-h-[580px] lg:min-h-[640px] flex items-center border-b border-cyan-950/60 ${className}`}
    >
      {/* 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full z-0 cursor-crosshair overflow-hidden"
      />

      {/* Shadow Mask Overlay to ensure 100% Left-Side Hero Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#07101B]/95 via-[#07101B]/75 to-transparent pointer-events-none z-[1]" />

      {/* Foreground Content Pass-through */}
      <div className="relative z-[10] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {children}
      </div>
    </section>
  );
};

export default AquaticHeroBackground;
