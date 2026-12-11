import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import { setProgress } from "../Loading";
import { setCharTimeline, setAllTimeline } from "../utils/GsapScroll";
import {
  buildCustomCharacter,
  CharacterMode,
  CustomCharacterController,
} from "./utils/customCharacter";

const MODE_LIGHT_COLORS: Record<CharacterMode, number> = {
  poet: 0xffd8a8,
  sketch: 0xfff3e0,
  dev: 0x7dd3fc,
};

const MODE_LABELS: { id: CharacterMode; label: string }[] = [
  { id: "poet", label: "Poet & Writer" },
  { id: "sketch", label: "Sketch Artist" },
  { id: "dev", label: "CS & Developer" },
];

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const controllerRef = useRef<CustomCharacterController | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const manualModeRef = useRef(false);
  const { setLoading } = useLoading();

  const [activeMode, setActiveMode] = useState<CharacterMode>("poet");
  const [showSwitcher, setShowSwitcher] = useState(true);

  const applyMode = (mode: CharacterMode, isManual = false) => {
    if (isManual) {
      manualModeRef.current = true;
    }
    setActiveMode(mode);
    controllerRef.current?.setMode(mode);
    if (keyLightRef.current) {
      const target = new THREE.Color(MODE_LIGHT_COLORS[mode]);
      gsap.to(keyLightRef.current.color, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: 0.8,
        ease: "power2.inOut",
      });
    }
  };

  useEffect(() => {
    if (!canvasDiv.current) return;

    const rect = canvasDiv.current.getBoundingClientRect();
    const container = { width: rect.width, height: rect.height };
    const aspect = container.width / container.height;
    const scene = sceneRef.current;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.setSize(container.width, container.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    canvasDiv.current.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
    camera.position.set(0, 13.1, 24.7);
    camera.zoom = 1.1;
    camera.updateProjectionMatrix();

    const clock = new THREE.Clock();
    const light = setLighting(scene);

    // Front-fill & hemisphere lights so Nikhil's stylized 3D character is crisp
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e1b4b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(MODE_LIGHT_COLORS.poet, 1.4);
    keyLight.position.set(4, 18, 12);
    keyLight.castShadow = true;
    keyLightRef.current = keyLight;
    scene.add(keyLight);

    const progress = setProgress((value) => setLoading(value));

    const controller = buildCustomCharacter();
    controllerRef.current = controller;
    const character = controller.group;
    scene.add(character);

    const headBone = controller.headBone;
    const screenLight = controller.screenLight;

    setCharTimeline(character, camera);
    setAllTimeline();
    ScrollTrigger.refresh();

    progress.loaded().then(() => {
      setTimeout(() => {
        light.turnOnLights();
      }, 600);
    });

    const onResize = () => handleResize(renderer, camera, canvasDiv, character);
    window.addEventListener("resize", onResize);

    // Hover eyebrow raise on face
    const hoverEl = hoverDivRef.current;
    const onEnterFace = () => controller.setHover(true);
    const onLeaveFace = () => controller.setHover(false);
    hoverEl?.addEventListener("mouseenter", onEnterFace);
    hoverEl?.addEventListener("mouseleave", onLeaveFace);

    // Scroll-synced mode transitions unless user manually selected a mode
    const onScrollModeSync = () => {
      const y = window.scrollY;
      const h = window.innerHeight || 800;
      setShowSwitcher(y < h * 2.4);
      if (manualModeRef.current) return;
      if (y < h * 0.55) {
        if (controller.getMode() !== "poet") applyMode("poet", false);
      } else if (y < h * 1.35) {
        if (controller.getMode() !== "sketch") applyMode("sketch", false);
      } else {
        if (controller.getMode() !== "dev") applyMode("dev", false);
      }
    };
    window.addEventListener("scroll", onScrollModeSync, { passive: true });

    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };

    const onMouseMove = (event: MouseEvent) => {
      handleMouseMove(event, (x, y) => (mouse = { x, y }));
    };
    let debounce: number | undefined;
    const onTouchStart = (event: TouchEvent) => {
      const element = event.target as HTMLElement;
      debounce = window.setTimeout(() => {
        element?.addEventListener("touchmove", (e: TouchEvent) =>
          handleTouchMove(e, (x, y) => (mouse = { x, y }))
        );
      }, 200);
    };

    const onTouchEnd = () => {
      handleTouchEnd((x, y, interpolationX, interpolationY) => {
        mouse = { x, y };
        interpolation = { x: interpolationX, y: interpolationY };
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    const landingDiv = document.getElementById("landingDiv");
    if (landingDiv) {
      landingDiv.addEventListener("touchstart", onTouchStart);
      landingDiv.addEventListener("touchend", onTouchEnd);
    }

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (headBone) {
        handleHeadRotation(
          headBone,
          mouse.x,
          mouse.y,
          interpolation.x,
          interpolation.y,
          THREE.MathUtils.lerp
        );
        light.setPointLight(screenLight);
      }
      controller.update(elapsed, delta);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(debounce);
      scene.clear();
      renderer.dispose();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScrollModeSync);
      hoverEl?.removeEventListener("mouseenter", onEnterFace);
      hoverEl?.removeEventListener("mouseleave", onLeaveFace);
      document.removeEventListener("mousemove", onMouseMove);
      if (canvasDiv.current && renderer.domElement.parentNode === canvasDiv.current) {
        canvasDiv.current.removeChild(renderer.domElement);
      }
      if (landingDiv) {
        landingDiv.removeEventListener("touchstart", onTouchStart);
        landingDiv.removeEventListener("touchend", onTouchEnd);
      }
    };
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <div
            className="character-mode-switcher"
            style={{
              position: "fixed",
              bottom: "24px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 999,
              display: "flex",
              gap: "6px",
              padding: "6px",
              borderRadius: "999px",
              background: "rgba(46, 16, 101, 0.85)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(0, 245, 212, 0.55)",
              pointerEvents: showSwitcher ? "auto" : "none",
              opacity: showSwitcher ? 1 : 0,
              transition: "opacity 0.3s ease",
            }}
          >
            {MODE_LABELS.map((item) => {
              const isActive = activeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyMode(item.id, true)}
                  data-cursor="disable"
                  style={{
                    padding: "6px 14px",
                    borderRadius: "999px",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    letterSpacing: "0.04em",
                    transition: "all 0.25s ease",
                    background: isActive
                      ? "linear-gradient(135deg, #00f5d4, #ff2e93)"
                      : "transparent",
                    color: isActive ? "#1e1b4b" : "#ffffff",
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};

export default Scene;
