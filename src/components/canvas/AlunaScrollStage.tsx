import { useEffect, useRef, useState } from 'react';
import {
    AmbientLight,
    BufferAttribute,
    BufferGeometry,
    CatmullRomCurve3,
    Color,
    DirectionalLight,
    Group,
    HemisphereLight,
    MathUtils,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    MeshStandardMaterial,
    PerspectiveCamera,
    PMREMGenerator,
    Points,
    PointsMaterial,
    Scene,
    SphereGeometry,
    TorusGeometry,
    TubeGeometry,
    Vector3,
    WebGLRenderer,
    ACESFilmicToneMapping,
    AdditiveBlending,
    SRGBColorSpace,
    BoxGeometry,
    DoubleSide,
    CylinderGeometry,
} from 'three';
import { scrollStore } from '../../lib/scrollStore';

/**
 * Build a zero-download procedural studio softbox environment map for warm
 * champagne-gold and honed travertine reflections.
 */
function createStudioEnvironment(renderer: WebGLRenderer) {
    const pmrem = new PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new Scene();
    envScene.background = new Color('#EFEAE0');

    // Warm overhead softbox
    const topPanel = new Mesh(
        new BoxGeometry(12, 0.2, 12),
        new MeshBasicMaterial({ color: new Color('#FFFBF2').multiplyScalar(1.8) })
    );
    topPanel.position.set(0, 6, 0);
    envScene.add(topPanel);

    // Champagne key side panel
    const rightPanel = new Mesh(
        new BoxGeometry(0.2, 8, 10),
        new MeshBasicMaterial({ color: new Color('#E8D7B4').multiplyScalar(1.6) })
    );
    rightPanel.position.set(6.5, 1, 2);
    envScene.add(rightPanel);

    // Cool alabaster fill panel
    const leftPanel = new Mesh(
        new BoxGeometry(0.2, 8, 10),
        new MeshBasicMaterial({ color: new Color('#F9F8F6').multiplyScalar(1.3) })
    );
    leftPanel.position.set(-6.5, 0.5, -1);
    envScene.add(leftPanel);

    // Warm stone floor bounce
    const floorPanel = new Mesh(
        new BoxGeometry(14, 0.2, 14),
        new MeshBasicMaterial({ color: new Color('#D9CFBE') })
    );
    floorPanel.position.set(0, -5.5, 0);
    envScene.add(floorPanel);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT;
}

/**
 * Unified persistent 3D-on-Scroll WebGL Stage ("Sculptural Reformer Poetics").
 * Single fixed canvas driven by Lenis scrollStore with 3-tier adaptive quality.
 */
export default function AlunaScrollStage() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [disabled] = useState(() => {
        if (typeof window === 'undefined') return true;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
        return reducedMotion || Boolean(saveData);
    });

    useEffect(() => {
        const container = containerRef.current;
        if (!container || disabled) return;

        // Detect mobile / low-power tier
        const isMobile = window.innerWidth < 768;
        const lowCores = (navigator.hardwareConcurrency || 4) <= 2;
        const liteMode = isMobile || lowCores;

        let renderer: WebGLRenderer;
        try {
            renderer = new WebGLRenderer({
                antialias: !liteMode,
                alpha: true,
                powerPreference: liteMode ? 'low-power' : 'high-performance',
            });
        } catch {
            return;
        }

        const maxDpr = liteMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(maxDpr);
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.outputColorSpace = SRGBColorSpace;
        renderer.toneMapping = ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.setClearColor(0x000000, 0);

        const canvas = renderer.domElement;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        container.appendChild(canvas);

        const scene = new Scene();
        const camera = new PerspectiveCamera(
            liteMode ? 48 : 42,
            window.innerWidth / window.innerHeight,
            0.1,
            50
        );
        camera.position.set(0, 0, 6.2);

        // Studio environment & lighting (0 real-time shadow maps for locked 60fps)
        const envRT = liteMode ? null : createStudioEnvironment(renderer);
        if (envRT) {
            scene.environment = envRT.texture;
        }

        const hemiLight = new HemisphereLight('#FFF9F0', '#CFC5B4', liteMode ? 1.35 : 0.95);
        scene.add(hemiLight);

        const keyLight = new DirectionalLight('#FFF6E8', liteMode ? 1.4 : 1.15);
        keyLight.position.set(4.5, 5.5, 5);
        scene.add(keyLight);

        const rimLight = new DirectionalLight('#DFC89A', liteMode ? 0.9 : 0.85);
        rimLight.position.set(-5, -2.5, -3);
        scene.add(rimLight);

        const ambientLight = new AmbientLight('#F9F8F6', 0.35);
        scene.add(ambientLight);

        // ── Shared Luxury Materials (sculpted contrast against alabaster & warm cream) ──
        const goldMaterial = liteMode
            ? new MeshStandardMaterial({
                  color: '#B89B64',
                  metalness: 0.74,
                  roughness: 0.26,
                  transparent: true,
                  opacity: 0.9,
              })
            : new MeshPhysicalMaterial({
                  color: '#B89B64',
                  metalness: 0.88,
                  roughness: 0.2,
                  clearcoat: 0.42,
                  clearcoatRoughness: 0.18,
                  envMapIntensity: 1.35,
                  transparent: true,
                  opacity: 0.94,
              });

        const goldSoftMaterial = new MeshStandardMaterial({
            color: '#C7AE7A',
            metalness: 0.76,
            roughness: 0.28,
            transparent: true,
            opacity: 0.65,
        });

        const travertineMaterial = new MeshStandardMaterial({
            color: '#DDD3C0',
            metalness: 0.06,
            roughness: 0.72,
            transparent: true,
            opacity: 0.88,
            side: DoubleSide,
        });

        const filamentMaterial = new MeshStandardMaterial({
            color: '#B89B64',
            metalness: 0.84,
            roughness: 0.24,
            transparent: true,
            opacity: 0.56,
        });

        // ── Master Sculpture Group ───────────────────────────────────────────
        const stageGroup = new Group();
        scene.add(stageGroup);

        // 1. Orbital Astrolabe Rings (Hero Lunar Arc + Philosophy + Pricing Twin Halos)
        const astrolabeGroup = new Group();
        stageGroup.add(astrolabeGroup);

        const segRadial = liteMode ? 16 : 28;
        const segTubular = liteMode ? 64 : 112;

        const outerRingGeo = new TorusGeometry(2.38, 0.036, segRadial, segTubular);
        const outerRing = new Mesh(outerRingGeo, goldMaterial);
        astrolabeGroup.add(outerRing);

        const midRingGeo = new TorusGeometry(1.74, 0.026, segRadial, segTubular);
        const midRing = new Mesh(midRingGeo, goldSoftMaterial);
        midRing.rotation.set(Math.PI * 0.28, Math.PI * 0.16, 0);
        astrolabeGroup.add(midRing);

        // Sculpted travertine lunar crescent arc (partial torus)
        const crescentGeo = new TorusGeometry(
            1.3,
            0.092,
            liteMode ? 14 : 24,
            liteMode ? 48 : 80,
            Math.PI * 1.18
        );
        const crescent = new Mesh(crescentGeo, travertineMaterial);
        crescent.rotation.set(0.12, -0.22, Math.PI * 0.25);
        astrolabeGroup.add(crescent);

        // Small polished champagne-gold orbital pearl
        const pearlGeo = new SphereGeometry(0.085, 20, 20);
        const pearl = new Mesh(pearlGeo, goldMaterial);
        pearl.position.set(1.72, 0, 0);
        midRing.add(pearl);

        // 2. Architectural Reformer Sculpture (About & Schedule)
        const reformerGroup = new Group();
        reformerGroup.position.set(1.4, -0.2, -0.8);
        stageGroup.add(reformerGroup);

        const railGeo = new CylinderGeometry(0.028, 0.028, 4.8, 16);
        railGeo.rotateZ(Math.PI / 2);

        const topRail = new Mesh(railGeo, goldMaterial);
        topRail.position.set(0, 0.64, 0);
        reformerGroup.add(topRail);

        const bottomRail = new Mesh(railGeo, goldMaterial);
        bottomRail.position.set(0, -0.64, 0);
        reformerGroup.add(bottomRail);

        // 4 floating travertine monolith arches framing the rails
        const archGeo = new TorusGeometry(
            0.82,
            0.062,
            liteMode ? 12 : 20,
            liteMode ? 32 : 56,
            Math.PI
        );
        const arches: Mesh[] = [];
        const archOffsets = [-1.5, -0.5, 0.5, 1.5];
        archOffsets.forEach((xPos, idx) => {
            const arch = new Mesh(archGeo, idx % 2 === 0 ? travertineMaterial : goldSoftMaterial);
            arch.position.set(xPos, -0.15, (idx - 1.5) * 0.14);
            arch.rotation.y = Math.PI * 0.5;
            reformerGroup.add(arch);
            arches.push(arch);
        });

        // Gliding brushed-gold Reformer carriage bar
        const carriageGeo = new BoxGeometry(0.32, 1.38, 0.055);
        const carriage = new Mesh(carriageGeo, goldMaterial);
        carriage.position.set(-1.2, 0, 0.06);
        reformerGroup.add(carriage);

        // 3. Tension Filaments (Pricing Halos + Reviews Horizontal Rhythm)
        const filamentGroup = new Group();
        stageGroup.add(filamentGroup);

        const curve1 = new CatmullRomCurve3([
            new Vector3(-4.2, 0.9, -0.8),
            new Vector3(-1.4, 0.25, 0.35),
            new Vector3(1.5, -0.35, -0.15),
            new Vector3(4.2, 0.55, -0.7),
        ]);
        const curve2 = new CatmullRomCurve3([
            new Vector3(-4.2, -0.75, -0.5),
            new Vector3(-1.2, -0.15, -0.25),
            new Vector3(1.6, 0.45, 0.3),
            new Vector3(4.2, -0.55, -0.6),
        ]);
        const tube1Geo = new TubeGeometry(curve1, liteMode ? 48 : 84, 0.011, 10, false);
        const tube2Geo = new TubeGeometry(curve2, liteMode ? 48 : 84, 0.009, 10, false);
        const filament1 = new Mesh(tube1Geo, filamentMaterial);
        const filament2 = new Mesh(tube2Geo, filamentMaterial);
        filamentGroup.add(filament1, filament2);

        // 4. Subtle Hero Sunbeam Gold Motes
        const moteCount = liteMode ? 110 : 320;
        const motePositions = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount; i++) {
            motePositions[i * 3] = (Math.random() - 0.5) * 11;
            motePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
            motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5 - 0.5;
        }
        const moteGeo = new BufferGeometry();
        moteGeo.setAttribute('position', new BufferAttribute(motePositions, 3));
        const moteMat = new PointsMaterial({
            color: '#E5D3A7',
            size: liteMode ? 0.032 : 0.026,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
            blending: AdditiveBlending,
        });
        const motes = new Points(moteGeo, moteMat);
        scene.add(motes);

        // ── Pointer Parallax (Desktop fine pointer only) ─────────────────────
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

        const onPointerMove = (e: PointerEvent) => {
            pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
            pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
        };
        if (canHover) {
            window.addEventListener('pointermove', onPointerMove, { passive: true });
        }

        // ── Resize & WebGL Context Recovery ──────────────────────────────────
        const onResize = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize, { passive: true });

        let contextLost = false;
        const onContextLost = (e: Event) => {
            e.preventDefault();
            contextLost = true;
        };
        const onContextRestored = () => {
            contextLost = false;
        };
        canvas.addEventListener('webglcontextlost', onContextLost);
        canvas.addEventListener('webglcontextrestored', onContextRestored);

        // ── Scroll-Driven Choreography Loop ──────────────────────────────────
        let rafId = 0;
        let lastTime = performance.now();
        let smoothedP = scrollStore.progress;
        let smoothedVel = 0;
        let avgFrameMs = 16.6;
        let dprSteppedDown = false;

        // Smooth helper for normalized section band [start, end]
        const band = (p: number, a: number, b: number) =>
            MathUtils.clamp((p - a) / (b - a), 0, 1);
        const bell = (p: number, a: number, peak: number, b: number) =>
            p < peak ? band(p, a, peak) : 1 - band(p, peak, b);

        const animate = (now: number) => {
            rafId = requestAnimationFrame(animate);

            const rawDt = now - lastTime;
            lastTime = now;
            const dt = Math.min(rawDt / 1000, 0.05);

            // Pause rendering when hidden, modal/menu open, or context lost
            if (document.hidden || scrollStore.paused || contextLost) return;

            // Adaptive DPR step-down if sustained slow frames
            if (!liteMode && !dprSteppedDown && rawDt < 100) {
                avgFrameMs = avgFrameMs * 0.96 + rawDt * 0.04;
                if (avgFrameMs > 22) {
                    dprSteppedDown = true;
                    renderer.setPixelRatio(1);
                }
            }

            // Smooth scroll & pointer interpolation
            smoothedP = MathUtils.damp(smoothedP, scrollStore.progress, 6.5, dt);
            smoothedVel = MathUtils.damp(smoothedVel, scrollStore.velocity, 8, dt);
            pointer.x = MathUtils.damp(pointer.x, pointer.targetX, 4.5, dt);
            pointer.y = MathUtils.damp(pointer.y, pointer.targetY, 4.5, dt);

            const p = smoothedP;
            const tSec = now * 0.001;

            // Fade entire canvas out cleanly over Location/Google Maps (p: 0.89 -> 0.95)
            const mapFade = 1 - band(p, 0.89, 0.95);
            container.style.opacity = String(mapFade);
            if (mapFade <= 0.01) return;

            // ── Camera 3D Scroll Trajectory ──────────────────────────────────
            // Hero (0.00-0.14) -> Dive through ring into Philosophy (0.14-0.36)
            // -> 3/4 architectural angle for About/Schedule (0.36-0.64)
            // -> Balanced serenity for Pricing/Reviews (0.64-0.90)
            const camX =
                Math.sin(p * Math.PI * 2.2) * (liteMode ? 0.35 : 0.72) +
                pointer.x * 0.24;
            const camY =
                MathUtils.lerp(0.25, -0.15, band(p, 0.05, 0.45)) +
                Math.sin(p * Math.PI * 3) * 0.14 +
                pointer.y * 0.16;
            const camZ =
                6.2 -
                bell(p, 0.08, 0.24, 0.44) * 1.45 -
                bell(p, 0.56, 0.72, 0.88) * 0.65;

            camera.position.set(camX, camY, camZ);
            camera.lookAt(pointer.x * 0.12, pointer.y * 0.08, 0);

            // ── 1. Hero Sunbeam Motes (visible 0.00 -> 0.22) ─────────────────
            const moteAlpha = (1 - band(p, 0.08, 0.22)) * 0.44;
            moteMat.opacity = moteAlpha;
            motes.visible = moteAlpha > 0.01;
            if (motes.visible) {
                motes.rotation.y = tSec * 0.025 + p * 0.8;
                motes.position.y = p * 2.2;
            }

            // ── 2. Astrolabe (Hero lunar rise -> Philosophy centerpiece -> Pricing twin halos) ──
            const heroRise = band(p, 0.02, 0.18);
            const philoFocus = bell(p, 0.12, 0.26, 0.44);
            const pricingFocus = bell(p, 0.58, 0.72, 0.88);
            const astrolabeWeight = Math.max(heroRise * 0.65, philoFocus, pricingFocus * 0.85);

            astrolabeGroup.visible = astrolabeWeight > 0.02;
            if (astrolabeGroup.visible) {
                const heroYOffset = (1 - heroRise) * -2.6;
                const aboutShiftX = bell(p, 0.34, 0.48, 0.64) * (liteMode ? 0.6 : 1.75);
                astrolabeGroup.position.set(
                    aboutShiftX,
                    heroYOffset + Math.sin(tSec * 0.4) * 0.05,
                    -0.3 - bell(p, 0.36, 0.52, 0.68) * 1.2
                );
                const astroScale =
                    (liteMode ? 0.72 : 1) *
                    (0.88 + philoFocus * 0.22 + pricingFocus * 0.14);
                astrolabeGroup.scale.setScalar(astroScale);

                // Continuous 3-axis scroll + subtle ambient rotation
                outerRing.rotation.x = 0.35 + p * Math.PI * 3.1 + tSec * 0.08;
                outerRing.rotation.y = -0.25 + p * Math.PI * 2.4 + tSec * 0.06;

                midRing.rotation.x = Math.PI * 0.28 - p * Math.PI * 4.0 - tSec * 0.1;
                midRing.rotation.z = p * Math.PI * 2.8 + tSec * 0.07;

                crescent.rotation.z = Math.PI * 0.25 + p * Math.PI * 2.2;
                crescent.rotation.y = -0.22 + Math.sin(p * Math.PI * 4) * 0.55;

                goldMaterial.opacity = MathUtils.clamp(
                    0.22 + astrolabeWeight * 0.64,
                    0.18,
                    0.86
                );
                travertineMaterial.opacity = MathUtils.clamp(
                    0.15 + astrolabeWeight * 0.62,
                    0.12,
                    0.78
                );
            }

            // ── 3. Reformer Rails & Gliding Carriage (About -> Schedule: 0.30 -> 0.68) ──
            const reformerPresence = bell(p, 0.3, 0.48, 0.7);
            reformerGroup.visible = reformerPresence > 0.02;
            if (reformerGroup.visible) {
                const aboutP = band(p, 0.32, 0.64);
                // Frame the right negative space on desktop, centered subtly behind mobile
                reformerGroup.position.set(
                    liteMode ? 0.2 : MathUtils.lerp(2.4, 1.55, reformerPresence),
                    MathUtils.lerp(-1.1, 0.15, aboutP),
                    -1.1
                );
                reformerGroup.rotation.set(
                    0.28 - aboutP * 0.35,
                    -0.48 + aboutP * 0.55,
                    -0.1 + Math.sin(aboutP * Math.PI) * 0.08
                );
                reformerGroup.scale.setScalar((liteMode ? 0.55 : 0.85) * (0.7 + reformerPresence * 0.3));

                // Carriage glides smoothly along the Reformer rails as user reads
                carriage.position.x = MathUtils.lerp(-1.55, 1.55, aboutP);

                // Arches subtly part symmetrically toward viewport edges in Schedule
                const scheduleSpread = band(p, 0.48, 0.62);
                arches.forEach((arch, idx) => {
                    const base = archOffsets[idx];
                    const sign = base < 0 ? -1 : 1;
                    arch.position.x = base + sign * scheduleSpread * 0.55;
                });
            }

            // ── 4. Tension Filaments (Pricing -> Reviews: 0.58 -> 0.94) ───────
            const filamentPresence = bell(p, 0.56, 0.78, 0.95);
            filamentGroup.visible = filamentPresence > 0.02;
            if (filamentGroup.visible) {
                filamentMaterial.opacity = filamentPresence * 0.38;
                const velFlex = MathUtils.clamp(smoothedVel * 0.004, -0.18, 0.18);
                filament1.rotation.x = p * Math.PI * 1.4 + velFlex;
                filament2.rotation.x = -p * Math.PI * 1.1 - velFlex;
                filamentGroup.position.y = Math.sin(tSec * 0.45) * 0.08;
            }

            renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', onResize);
            if (canHover) window.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            canvas.removeEventListener('webglcontextrestored', onContextRestored);

            // Dispose geometries, materials, environment & renderer cleanly
            [
                outerRingGeo,
                midRingGeo,
                crescentGeo,
                pearlGeo,
                railGeo,
                archGeo,
                carriageGeo,
                tube1Geo,
                tube2Geo,
                moteGeo,
            ].forEach((g) => g.dispose());
            [
                goldMaterial,
                goldSoftMaterial,
                travertineMaterial,
                filamentMaterial,
                moteMat,
            ].forEach((m) => m.dispose());
            envRT?.dispose();
            renderer.dispose();
            if (canvas.parentNode === container) {
                container.removeChild(canvas);
            }
        };
    }, [disabled]);

    if (disabled) return null;

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
        />
    );
}
