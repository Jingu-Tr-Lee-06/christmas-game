import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Sparkles } from 'lucide-react';
import {
  LANDMARK_DEFINITIONS,
  STORY_CHAPTERS,
  OBSERVATORY_CONSTELLATIONS,
} from '../data/christmasContent';
import {
  createHumanCharacter,
  animateHumanCharacter,
  animateSantaSleigh,
} from '../three/characterBuilder';
import {
  getTerrainHeight,
  resolvePlayerCollisions,
  syncTreeOrnaments,
  buildChristmasWorld,
} from '../three/worldBuilder';

const REMOTE_COAT_COLORS = [0x1e3a8a, 0x3f2e3e, 0x14532d, 0x4c1d95, 0x7c2d12, 0x1e293b];
const DAY_NIGHT_CYCLE_MS = 120 * 1000; // 2분(120초) 주기로 낮 → 노을 → 밤 → 새벽 순환
const TELESCOPE_EYE_POS = new THREE.Vector3(-24.0, 3.65, -22.5);

function normalizeAngle(angle) {
  let res = angle;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

function hashColor(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return REMOTE_COAT_COLORS[Math.abs(h) % REMOTE_COAT_COLORS.length];
}

// 시간대(0~1)에 따른 하늘색, 안개, 태양/달 밝기 및 밤 여부 계산
function evaluateDayNightState(cycleProgress) {
  const skyColor = new THREE.Color();
  const fogColor = new THREE.Color();
  const hemiSky = new THREE.Color();
  const hemiGround = new THREE.Color();

  const cDaySky = new THREE.Color(0x7dd3fc);
  const cDayFog = new THREE.Color(0xbae6fd);
  const cDuskSky = new THREE.Color(0x3b2654);
  const cDuskFog = new THREE.Color(0x7c3aed);
  const cSunsetWarm = new THREE.Color(0xd97706);
  const cNightSky = new THREE.Color(0x030712);
  const cNightFog = new THREE.Color(0x060d1f);
  const cDawnSky = new THREE.Color(0x1e293b);
  const cDawnFog = new THREE.Color(0x475569);

  let sunIntensity = 0;
  let moonIntensity = 0;
  let hemiIntensity = 0.75;
  let starOpacity = 0;
  let isNightOrDusk = false;
  let duskLampProgress = 0;
  let phaseLabel = '자정의 밤';

  if (cycleProgress < 0.32) {
    skyColor.copy(cDaySky);
    fogColor.copy(cDayFog);
    hemiSky.setHex(0xe0f2fe);
    hemiGround.setHex(0x94a3b8);
    sunIntensity = 1.65;
    moonIntensity = 0.0;
    hemiIntensity = 1.15;
    starOpacity = 0.0;
    isNightOrDusk = false;
    duskLampProgress = 0;
    phaseLabel = '겨울 낮';
  } else if (cycleProgress < 0.48) {
    const t = (cycleProgress - 0.32) / 0.16;
    if (t < 0.5) {
      const k = t / 0.5;
      skyColor.lerpColors(cDaySky, cDuskSky, k);
      fogColor.lerpColors(cDayFog, cSunsetWarm, k);
    } else {
      const k = (t - 0.5) / 0.5;
      skyColor.lerpColors(cDuskSky, cNightSky, k);
      fogColor.lerpColors(cSunsetWarm, cNightFog, k);
    }
    hemiSky.lerpColors(new THREE.Color(0xfdba74), new THREE.Color(0x38bdf8), t);
    hemiGround.setHex(0x1e293b);
    sunIntensity = Math.max(0, 1.65 * (1 - t * 1.4));
    moonIntensity = Math.max(0, (t - 0.35) * 1.45);
    hemiIntensity = 1.15 - t * 0.4;
    starOpacity = Math.max(0, (t - 0.4) * 1.4);
    isNightOrDusk = true;
    duskLampProgress = Math.max(0, Math.min(1, (t - 0.2) / 0.48));
    phaseLabel = '해질녘 노을';
  } else if (cycleProgress < 0.86) {
    skyColor.copy(cNightSky);
    fogColor.copy(cNightFog);
    hemiSky.setHex(0x38bdf8);
    hemiGround.setHex(0x1e293b);
    sunIntensity = 0.0;
    moonIntensity = 0.95;
    hemiIntensity = 0.75;
    starOpacity = 0.88;
    isNightOrDusk = true;
    duskLampProgress = 1;
    phaseLabel = '자정의 밤';
  } else {
    const t = (cycleProgress - 0.86) / 0.14;
    if (t < 0.5) {
      const k = t / 0.5;
      skyColor.lerpColors(cNightSky, cDawnSky, k);
      fogColor.lerpColors(cNightFog, cDawnFog, k);
    } else {
      const k = (t - 0.5) / 0.5;
      skyColor.lerpColors(cDawnSky, cDaySky, k);
      fogColor.lerpColors(cDawnFog, cDayFog, k);
    }
    hemiSky.lerpColors(new THREE.Color(0x38bdf8), new THREE.Color(0xe0f2fe), t);
    hemiGround.lerpColors(new THREE.Color(0x1e293b), new THREE.Color(0x94a3b8), t);
    sunIntensity = Math.max(0, (t - 0.35) * 2.5);
    moonIntensity = Math.max(0, 0.95 * (1 - t * 1.5));
    hemiIntensity = 0.75 + t * 0.4;
    starOpacity = Math.max(0, 0.88 * (1 - t * 1.6));
    isNightOrDusk = t < 0.55;
    duskLampProgress = t < 0.55 ? 1 : 0;
    phaseLabel = '새벽 여명';
  }

  // 별과 별자리를 관측할 수 있는 어두운 밤 시간 판정
  const isNightTime = starOpacity >= 0.32;

  return {
    skyColor,
    fogColor,
    hemiSky,
    hemiGround,
    sunIntensity,
    moonIntensity,
    hemiIntensity,
    starOpacity,
    isNightOrDusk,
    isNightTime,
    duskLampProgress,
    phaseLabel,
  };
}

export default function ChristmasScene3D({
  inputRef,
  playerPhysicsRef,
  sceneApiRef,
  playerNickname,
  playerTitle,
  playerBubble,
  otherPlayers = [],
  logs = [],
  lanterns = [],
  gameMode = 'story',
  cameraMode = 'third', // 'third' (3인칭) | 'first' (1인칭)
  telescopeActive = false,
  telescopeZoom = 2.0,
  discoveredConstellations = [],
  litLanterns = Array(10).fill(false),
  auroraActive = false,
  snowmanGear = { scarf: true, hat: false, bird: false, lantern: false },
  currentChapterIdx = 0,
  santaEvent = null,
  serverTimeOffset = 0,
  isMobileUI = false,
  onNearestTargetChange,
  onInteractTarget,
  onTelescopeAimChange,
  onNightStateChange,
  onStepSound,
  onLampIgnite,
  onTimePhaseChange,
  onSantaFlyStart,
}) {
  const mountRef = useRef(null);
  const playerBubbleDomRef = useRef(null);
  const labelDomRefs = useRef({});
  const remoteDomRefs = useRef({});
  const lanternDomRefs = useRef({});

  const worldRef = useRef(null);
  const lastAnnouncedSantaCycleRef = useRef(-1);
  const lastStepSignRef = useRef(1);
  const currentAimedRef = useRef(null);

  const latestRef = useRef({});
  latestRef.current = {
    playerBubble,
    otherPlayers,
    lanterns,
    gameMode,
    cameraMode,
    telescopeActive,
    telescopeZoom,
    discoveredConstellations,
    litLanterns,
    auroraActive,
    snowmanGear,
    currentChapterIdx,
    santaEvent,
    serverTimeOffset,
    isMobileUI,
    onNearestTargetChange,
    onInteractTarget,
    onTelescopeAimChange,
    onNightStateChange,
    onStepSound,
    onLampIgnite,
    onTimePhaseChange,
    onSantaFlyStart,
  };

  // 1인칭 / 3인칭 시점 전환 시 즉시 캐릭터 정면 시선으로 카메라 정렬
  useEffect(() => {
    const p = playerPhysicsRef.current;
    if (!p) return;
    p.camYaw = normalizeAngle(p.yaw - Math.PI);
    p.camPitch = cameraMode === 'first' ? 0.0 : 0.26;
    p.alignTimer = 0.25;
  }, [cameraMode, playerPhysicsRef]);

  // 망원경 모드 진입 시 북쪽 밤하늘 별자리 구역으로 시선 초기화
  useEffect(() => {
    const p = playerPhysicsRef.current;
    if (!p) return;
    if (telescopeActive) {
      p.scopeAzimuth = -0.22;
      p.scopeElevation = 0.48;
      currentAimedRef.current = null;
    }
  }, [telescopeActive, playerPhysicsRef]);

  useEffect(() => {
    if (worldRef.current?.ornamentGroup) {
      syncTreeOrnaments(worldRef.current.ornamentGroup, logs);
    }
  }, [logs]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x060d1f, 0.0135);

    const camera = new THREE.PerspectiveCamera(
      54,
      container.clientWidth / container.clientHeight,
      0.1,
      220
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // 1. 확장된 3D 겨울 마을 월드 구축
    const world = buildChristmasWorld(scene);
    worldRef.current = world;
    syncTreeOrnaments(world.ornamentGroup, logs);

    // 2. 내 플레이어 인간형 3D 캐릭터 생성
    const playerChar = createHumanCharacter({
      coatColor: 0x1e293b,
      scarfColor: 0xef4444,
      hatColor: 0xdc2626,
      hasAuraLight: true,
    });
    const initP = playerPhysicsRef.current;
    initP.y = getTerrainHeight(initP.x, initP.z);
    playerChar.root.position.set(initP.x, initP.y, initP.z);
    scene.add(playerChar.root);

    const remoteRigs = new Map();
    const lanternMeshes = new Map();

    // 외부 호출용 3D 시점·연출 API
    if (sceneApiRef) {
      sceneApiRef.current = {
        lookAtSky: () => {
          playerPhysicsRef.current.alignTimer = 0;
          playerPhysicsRef.current.camPitch = -0.52;
        },
        alignToCharacter: () => {
          playerPhysicsRef.current.alignTimer = 0.45;
        },
        triggerFinale: () => {
          playerPhysicsRef.current.alignTimer = 0;
          playerPhysicsRef.current.cinematicTimer = 5.5;
          playerPhysicsRef.current.camPitch = -0.22;
          for (let i = 0; i < world.burstCount; i++) {
            world.burstPos[i * 3] = 0;
            world.burstPos[i * 3 + 1] = 9;
            world.burstPos[i * 3 + 2] = 0;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const spd = 2.5 + Math.random() * 4.5;
            world.burstVel[i] = {
              vx: Math.sin(phi) * Math.cos(theta) * spd,
              vy: Math.cos(phi) * spd + 1.5,
              vz: Math.sin(phi) * Math.sin(theta) * spd,
            };
          }
          world.burstGeo.attributes.position.needsUpdate = true;
        },
      };
    }

    // 3. 마우스/터치 드래그 카메라 & 망원경 하늘 탐색 컨트롤
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let camPointerId = null;
    let dragMoved = false;
    let prevPointer = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      if (camPointerId !== null) return;

      const rect = renderer.domElement.getBoundingClientRect();
      // 일반 조이스틱 모드에서는 좌측 절반 터치 시 시야 고정 (망원경 모드에서는 전체 화면 패닝 가능)
      if (latestRef.current.isMobileUI && !latestRef.current.telescopeActive) {
        const isLeftHalf = e.clientX < rect.left + rect.width * 0.5;
        if (isLeftHalf) return;
      }

      camPointerId = e.pointerId;
      dragMoved = false;
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (camPointerId === null || e.pointerId !== camPointerId) return;
      const dx = e.clientX - prevPointer.x;
      const dy = e.clientY - prevPointer.y;
      if (Math.hypot(dx, dy) > 4) dragMoved = true;
      prevPointer = { x: e.clientX, y: e.clientY };

      const p = playerPhysicsRef.current;
      if (latestRef.current.telescopeActive) {
        // 망원경 시점에서는 배율에 맞춰 하늘 방위각·고도 패닝
        const sens = 0.0042 / Math.max(1, latestRef.current.telescopeZoom * 0.65);
        p.scopeAzimuth = Math.max(-1.45, Math.min(1.45, (p.scopeAzimuth ?? -0.22) - dx * sens));
        p.scopeElevation = Math.max(0.14, Math.min(1.18, (p.scopeElevation ?? 0.48) + dy * sens));
        return;
      }

      p.alignTimer = 0;
      p.camYaw = normalizeAngle(p.camYaw - dx * 0.0065);
      p.camPitch = Math.max(-0.72, Math.min(0.95, p.camPitch + dy * 0.0055));
    };

    const onPointerUp = (e) => {
      if (camPointerId === null || e.pointerId !== camPointerId) return;
      if (
        !dragMoved &&
        !latestRef.current.telescopeActive &&
        e.target === renderer.domElement
      ) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);

        const targetVec = new THREE.Vector3();
        for (const lm of LANDMARK_DEFINITIONS) {
          targetVec.set(lm.x, lm.y * 0.55, lm.z);
          if (raycaster.ray.distanceToPoint(targetVec) < lm.radius * 0.72) {
            latestRef.current.onInteractTarget?.(lm.id);
            break;
          }
        }
      }
      camPointerId = null;
    };

    const onWheel = (e) => {
      if (latestRef.current.telescopeActive) return;
      if (latestRef.current.cameraMode === 'first') return;
      const p = playerPhysicsRef.current;
      p.camDist = Math.max(4.0, Math.min(15.5, p.camDist + e.deltaY * 0.005));
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // 4. 메인 60fps 렌더링 & 물리 루프
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    const camForwardVec = new THREE.Vector3();
    const toConstVec = new THREE.Vector3();

    let animId;
    let lastNearestCheck = 0;
    let lastAimCheck = 0;
    let lastPhaseSent = '';
    let lastNightSent = null;

    const projectToScreen = (worldX, worldY, worldZ) => {
      projVec.set(worldX, worldY, worldZ);
      projVec.project(camera);
      if (projVec.z > 1) return null;
      return {
        x: (projVec.x * 0.5 + 0.5) * container.clientWidth,
        y: (-projVec.y * 0.5 + 0.5) * container.clientHeight,
      };
    };

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = latestRef.current;
      const p = playerPhysicsRef.current;
      const inp = inputRef.current;
      const syncedNow = Date.now() + st.serverTimeOffset;
      const isFirstPerson = st.cameraMode === 'first';
      const isTelescope = Boolean(st.telescopeActive);

      // (A) 낮 ↔ 해질녘 ↔ 밤 ↔ 새벽 순환 및 해질녘 16개 가로등 순차 점등
      const cycleProgress = (syncedNow % DAY_NIGHT_CYCLE_MS) / DAY_NIGHT_CYCLE_MS;
      const dn = evaluateDayNightState(cycleProgress);

      scene.background.copy(dn.skyColor);
      scene.fog.color.copy(dn.fogColor);
      world.hemiLight.color.copy(dn.hemiSky);
      world.hemiLight.groundColor.copy(dn.hemiGround);
      world.hemiLight.intensity = dn.hemiIntensity;
      world.sunDirLight.intensity = dn.sunIntensity;
      world.moonDirLight.intensity = dn.moonIntensity;
      world.starMat.opacity = dn.starOpacity;
      world.moonGroup.visible = dn.moonIntensity > 0.05;

      if (dn.phaseLabel !== lastPhaseSent) {
        lastPhaseSent = dn.phaseLabel;
        st.onTimePhaseChange?.(dn.phaseLabel);
      }

      if (dn.isNightTime !== lastNightSent) {
        lastNightSent = dn.isNightTime;
        st.onNightStateChange?.(dn.isNightTime);
      }

      // (A-2) 밤하늘 3D 별자리 출현 및 망원경 조준/관측 점등 (밤 시간에만 표시)
      if (world.constellationGroups) {
        world.constellationGroups.forEach((cg, cIdx) => {
          if (!dn.isNightTime) {
            cg.group.visible = false;
            return;
          }
          cg.group.visible = true;
          const isDiscovered = st.discoveredConstellations.includes(cg.id);
          const isAimed = isTelescope && currentAimedRef.current === cg.id;

          const twinkle = 0.88 + Math.sin(elapsed * 2.6 + cIdx * 1.9) * 0.12;
          const starAlpha =
            (isDiscovered || isAimed ? 0.98 : 0.78) * dn.starOpacity * twinkle;
          const haloAlpha = isAimed
            ? 0.56 + Math.sin(elapsed * 5.0) * 0.14
            : isDiscovered
            ? 0.36
            : 0.15 * dn.starOpacity;

          for (let m = 0; m < cg.starMats.length; m += 2) {
            cg.starMats[m].opacity = Math.min(1, starAlpha);
            cg.starMats[m + 1].opacity = Math.min(1, haloAlpha);
          }

          const targetLineAlpha = isAimed
            ? 0.94
            : isDiscovered
            ? 0.82 * dn.starOpacity
            : isTelescope
            ? 0.14 * dn.starOpacity
            : 0.04 * dn.starOpacity;

          cg.lineMat.opacity += (targetLineAlpha - cg.lineMat.opacity) * 0.12;
        });
      }

      world.houseWindowMats.forEach((wMat) => {
        wMat.color.setHex(dn.isNightOrDusk ? 0xfde68a : 0x334155);
      });

      const totalLamps = world.streetLamps.length;
      const litQuota = dn.isNightOrDusk
        ? Math.floor(dn.duskLampProgress * totalLamps + 0.0001)
        : 0;

      world.streetLamps.forEach((lamp, idx) => {
        const shouldBeLit = idx < litQuota;
        if (shouldBeLit && !lamp.isLit) {
          lamp.isLit = true;
          lamp.glassMat.color.setHex(0xfef3c7);
          lamp.haloMat.opacity = 0.34;
          lamp.pointLight.intensity = idx === 0 ? 2.6 : 1.95;
          st.onLampIgnite?.(idx);
        } else if (!shouldBeLit && lamp.isLit) {
          lamp.isLit = false;
          lamp.glassMat.color.setHex(0x475569);
          lamp.haloMat.opacity = 0;
          lamp.pointLight.intensity = 0;
        } else if (lamp.isLit) {
          const baseInt = idx === 0 ? 2.55 : 1.9;
          lamp.pointLight.intensity = baseInt + Math.sin(elapsed * 5 + idx * 1.7) * 0.14;
        }
      });

      // (B) 8채 겨울 코티지 굴뚝 연기 피어오르는 애니메이션
      if (world.smokePuffs) {
        world.smokePuffs.forEach((sp) => {
          const cycle = (elapsed * 0.26 + sp.offset) % 1;
          sp.mesh.position.set(
            sp.originX + cycle * 1.45 + Math.sin(elapsed * 1.4 + sp.offset * 6) * 0.22,
            sp.originY + cycle * 3.5,
            sp.originZ + cycle * 0.65
          );
          const scale = 0.72 + cycle * 1.85;
          sp.mesh.scale.setScalar(scale);
          sp.mat.opacity = Math.sin(cycle * Math.PI) * 0.32;
        });
      }

      // (C) 눈사람 착용 아이템 가시성 업데이트
      const { smScarf, smHat, smBird, smLantern } = world.snowmanParts;
      smScarf.visible = st.snowmanGear.scarf;
      smHat.visible = st.snowmanGear.hat;
      smBird.visible = st.snowmanGear.bird;
      smLantern.visible = st.snowmanGear.lantern;

      // (D) 10개 스토리 경로 등불 점등 상태 업데이트
      world.trailLanterns.forEach((tl, idx) => {
        const isLit = Boolean(st.litLanterns[idx]);
        tl.bulbMat.color.setHex(isLit ? 0xfef08a : 0x334155);
        tl.light.intensity = isLit ? 2.2 + Math.sin(elapsed * 4 + idx) * 0.25 : 0;
      });

      // (E) 밤하늘 오로라 애니메이션
      const targetOp =
        st.auroraActive && dn.isNightOrDusk ? 0.36 + Math.sin(elapsed * 1.2) * 0.08 : 0;
      world.auroraMesh.material.opacity +=
        (targetOp - world.auroraMesh.material.opacity) * 0.04;
      world.auroraMesh.position.x = -6 + Math.sin(elapsed * 0.35) * 3.2;

      // (F) 입력 처리: 망원경 모드일 때는 WASD/방향키로 밤하늘 탐색, 일반 모드일 때는 캐릭터 이동
      let moveX = 0;
      let moveZ = 0;
      if (inp.forward) moveZ -= 1;
      if (inp.backward) moveZ += 1;
      if (inp.left) moveX -= 1;
      if (inp.right) moveX += 1;

      const joyMag = Math.hypot(inp.joyX, inp.joyY);
      const isJoystickMoving = joyMag > 0.08;
      if (isJoystickMoving) {
        moveX += inp.joyX;
        moveZ += inp.joyY;
      }

      const inputMag = Math.min(1, Math.hypot(moveX, moveZ));
      const isSprinting = inp.sprint || joyMag > 0.82;

      if (isTelescope) {
        p.isSprinting = false;
        p.walkCycle = 0;
        if (inputMag > 0.05) {
          const panSpeed = (0.72 / Math.max(1, st.telescopeZoom * 0.7)) * dt;
          p.scopeAzimuth = Math.max(
            -1.45,
            Math.min(1.45, (p.scopeAzimuth ?? -0.22) + moveX * panSpeed)
          );
          p.scopeElevation = Math.max(
            0.14,
            Math.min(1.18, (p.scopeElevation ?? 0.48) - moveZ * panSpeed)
          );
        }
      } else {
        p.isSprinting = isSprinting && inputMag > 0.05;
        const moveSpeed = (isSprinting ? 7.8 : 4.3) * inputMag;

        if (inputMag > 0.05) {
          const inputAngle = Math.atan2(moveX, moveZ);
          const moveYaw = normalizeAngle(p.camYaw + inputAngle);

          if (isFirstPerson) {
            p.yaw = normalizeAngle(p.camYaw + Math.PI);
          } else {
            const diff = normalizeAngle(moveYaw - p.yaw);
            p.yaw = normalizeAngle(p.yaw + diff * Math.min(1, dt * 14));
          }

          const rawNextX = p.x + Math.sin(moveYaw) * moveSpeed * dt;
          const rawNextZ = p.z + Math.cos(moveYaw) * moveSpeed * dt;

          const resolved = resolvePlayerCollisions(rawNextX, rawNextZ, 0.38);
          p.x = resolved.x;
          p.z = resolved.z;

          p.walkCycle += dt * (isSprinting ? 14.5 : 9.2);

          if (p.grounded) {
            const stepSign = Math.sign(Math.sin(p.walkCycle));
            if (stepSign !== 0 && stepSign !== lastStepSignRef.current) {
              lastStepSignRef.current = stepSign;
              st.onStepSound?.();
            }
          }
        } else {
          p.walkCycle = 0;
          if (isFirstPerson) {
            p.yaw = normalizeAngle(p.camYaw + Math.PI);
          }
        }

        const groundY = getTerrainHeight(p.x, p.z);
        if (inp.jumpPressed && p.grounded) {
          p.vy = 6.4;
          p.grounded = false;
          st.onStepSound?.();
        }
        inp.jumpPressed = false;

        if (!p.grounded) {
          p.vy -= 16.5 * dt;
          p.y += p.vy * dt;
          if (p.y <= groundY) {
            p.y = groundY;
            p.vy = 0;
            p.grounded = true;
          }
        } else {
          p.y = groundY;
        }
      }

      // (G) 내 캐릭터 관절 및 1인칭/망원경 가시성 업데이트
      const hideLocalAvatar = isFirstPerson || isTelescope;
      playerChar.root.visible = !hideLocalAvatar;
      playerChar.root.position.set(p.x, p.y, p.z);
      playerChar.root.rotation.y = p.yaw;
      if (!hideLocalAvatar) {
        animateHumanCharacter(playerChar, {
          isMoving: inputMag > 0.05,
          isSprinting,
          isGrounded: p.grounded,
          walkCycle: p.walkCycle,
          elapsed,
        });
        playerChar.headPivot.rotation.x = Math.min(0.18, p.camPitch * 0.65);
      }

      // (H) 동시 접속자 아바타 동기화 & 보간 애니메이션
      const activeRemoteIds = new Set(st.otherPlayers.map((op) => op.id));
      for (const [id, entry] of remoteRigs.entries()) {
        if (!activeRemoteIds.has(id)) {
          scene.remove(entry.rig.root);
          remoteRigs.delete(id);
        }
      }

      st.otherPlayers.forEach((op) => {
        let entry = remoteRigs.get(op.id);
        if (!entry) {
          const rig = createHumanCharacter({
            coatColor: hashColor(op.id),
            scarfColor: 0x38bdf8,
            hatColor: 0x0284c7,
          });
          const initOpY = getTerrainHeight(op.x, op.z);
          rig.root.position.set(op.x, initOpY, op.z);
          scene.add(rig.root);
          entry = {
            rig,
            cx: op.x,
            cy: initOpY,
            cz: op.z,
            cyaw: op.yaw,
            walkCycle: 0,
          };
          remoteRigs.set(op.id, entry);
        }

        const dx = op.x - entry.cx;
        const dz = op.z - entry.cz;
        const stepDist = Math.hypot(dx, dz);
        entry.cx += dx * Math.min(1, dt * 8);
        entry.cz += dz * Math.min(1, dt * 8);
        entry.cy = getTerrainHeight(entry.cx, entry.cz);

        const yawDiff = normalizeAngle(op.yaw - entry.cyaw);
        entry.cyaw = normalizeAngle(entry.cyaw + yawDiff * Math.min(1, dt * 10));

        const isRemoteMoving = stepDist > 0.03;
        if (isRemoteMoving) {
          entry.walkCycle += dt * (op.isSprinting ? 14 : 9);
        } else {
          entry.walkCycle = 0;
        }

        entry.rig.root.position.set(entry.cx, entry.cy, entry.cz);
        entry.rig.root.rotation.y = entry.cyaw;
        animateHumanCharacter(entry.rig, {
          isMoving: isRemoteMoving,
          isSprinting: op.isSprinting,
          isGrounded: true,
          walkCycle: entry.walkCycle,
          elapsed,
        });

        const domEl = remoteDomRefs.current[op.id];
        if (domEl) {
          const scr = projectToScreen(entry.cx, entry.cy + 2.38, entry.cz);
          if (scr && !isTelescope) {
            domEl.style.opacity = '1';
            domEl.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
          } else {
            domEl.style.opacity = '0';
          }
        }
      });

      // (I) 마을 NPC & 트리 별 회전
      world.npcs.forEach((npc, idx) => {
        npc.bodyPivot.position.y = Math.sin(elapsed * 2 + idx) * 0.025;
        npc.headPivot.rotation.y = Math.sin(elapsed * 1.1 + idx * 2) * 0.16;
      });
      world.starMesh.rotation.y = elapsed * 0.9;

      // (J) 스토리 모드 전용: 슬림 황금 별빛 셰브론 유영 & 목표 반딧불 표식
      // 제6장(망원경) 목표 표식은 밤 시간에만 표시
      const activeChap =
        STORY_CHAPTERS[Math.min(st.currentChapterIdx, STORY_CHAPTERS.length - 1)];
      const isNightLockedChapter =
        activeChap?.miniGameType === 'telescope-stars' && !dn.isNightTime;

      const showStoryGuide =
        !isTelescope &&
        !isNightLockedChapter &&
        st.gameMode === 'story' &&
        st.currentChapterIdx < STORY_CHAPTERS.length;

      if (showStoryGuide) {
        const tx = activeChap.targetCoords.x;
        const tz = activeChap.targetCoords.z;
        const dx = tx - p.x;
        const dz = tz - p.z;
        const horizDist = Math.hypot(dx, dz);

        if (world.guideArrow) {
          if (horizDist > 2.0) {
            const dirX = dx / horizDist;
            const dirZ = dz / horizDist;
            const arrowX = p.x + dirX * (isFirstPerson ? 1.85 : 1.45);
            const arrowZ = p.z + dirZ * (isFirstPerson ? 1.85 : 1.45);
            const arrowGroundY = getTerrainHeight(arrowX, arrowZ);
            const arrowY = arrowGroundY + 0.18 + Math.sin(elapsed * 3.0) * 0.035;

            world.guideArrow.visible = true;
            world.guideArrow.position.set(arrowX, arrowY, arrowZ);
            world.guideArrow.lookAt(tx, arrowY, tz);

            const pulse = (elapsed * 1.3) % 1;
            const { echoChevron, echoMat, auraRing, auraRingMat, motes } =
              world.guideArrow.userData;
            if (echoChevron && echoMat) {
              echoChevron.position.z = 0.18 + pulse * 0.34;
              echoMat.opacity = (1 - pulse) * 0.58;
            }
            if (auraRing && auraRingMat) {
              const rScale = 0.88 + Math.sin(elapsed * 2.5) * 0.12;
              auraRing.scale.setScalar(rScale);
              auraRingMat.opacity = 0.22 + Math.cos(elapsed * 2.5) * 0.08;
            }
            if (Array.isArray(motes)) {
              motes.forEach((m) => {
                const u = (elapsed * 0.95 + m.phase) % 1;
                m.mesh.position.set(
                  m.laneX * (1 - u * 0.65),
                  0.03 + Math.sin(u * Math.PI) * 0.08,
                  -0.15 + u * 0.85
                );
                m.mat.opacity = Math.sin(u * Math.PI) * 0.9;
                m.mesh.scale.setScalar(0.65 + Math.sin(u * Math.PI) * 0.65);
              });
            }
          } else {
            world.guideArrow.visible = false;
          }
        }

        if (world.guideOrb) {
          const gx = tx + Math.cos(elapsed * 2.4) * 0.55;
          const gz = tz + Math.sin(elapsed * 2.4) * 0.55;
          const gy =
            getTerrainHeight(tx, tz) + 2.6 + Math.sin(elapsed * 3) * 0.22;
          world.guideOrb.position.set(gx, gy, gz);
          world.guideOrb.visible = true;
        }
      } else {
        if (world.guideArrow) world.guideArrow.visible = false;
        if (world.guideOrb) world.guideOrb.visible = false;
      }

      // (K) UTC 동기화 산타할아버지 & 루돌프 썰매 밤하늘 비행 연출
      const sEv = st.santaEvent;
      if (sEv && syncedNow >= sEv.startedAt && syncedNow <= sEv.endsAt) {
        if (lastAnnouncedSantaCycleRef.current !== sEv.cycleId) {
          lastAnnouncedSantaCycleRef.current = sEv.cycleId;
          st.onSantaFlyStart?.(sEv);
        }
        const prog = (syncedNow - sEv.startedAt) / (sEv.endsAt - sEv.startedAt);
        const sx = -48 + prog * 96;
        const sy = 17.5 + Math.sin(prog * Math.PI) * 6.0;
        const sz = -16 + Math.cos(prog * Math.PI) * 11.0;

        const nextProg = Math.min(1, prog + 0.01);
        const nx = -48 + nextProg * 96;
        const ny = 17.5 + Math.sin(nextProg * Math.PI) * 6.0;
        const nz = -16 + Math.cos(nextProg * Math.PI) * 11.0;

        world.santaRig.root.visible = true;
        world.santaRig.root.position.set(sx, sy, sz);
        world.santaRig.root.lookAt(nx, ny, nz);
        animateSantaSleigh(world.santaRig, elapsed);
      } else {
        world.santaRig.root.visible = false;
      }

      // (L) 모든 접속자의 3D 풍등 동기화
      const activeLanternIds = new Set();
      st.lanterns.forEach((l) => {
        const ageMs = syncedNow - (l.createdAt || syncedNow);
        const ascentMs = l.ascentMs || 10000;
        const hoverMs = l.hoverMs || 10000;
        const fadeMs = l.fadeMs || 2500;
        const totalMs = ascentMs + hoverMs + fadeMs;

        if (ageMs < 0 || ageMs > totalMs) return;
        activeLanternIds.add(l.id);

        let entry = lanternMeshes.get(l.id);
        if (!entry) {
          const group = new THREE.Group();
          const bodyMat = new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0.94,
          });
          const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.19, 0.48, 12),
            bodyMat
          );
          const coreMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1,
          });
          const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), coreMat);
          core.position.y = -0.07;
          const light = new THREE.PointLight(0xf59e0b, 1.8, 9);
          group.add(body, core, light);
          scene.add(group);

          entry = {
            group,
            bodyMat,
            coreMat,
            light,
            phase: Math.random() * Math.PI * 2,
          };
          lanternMeshes.set(l.id, entry);
        }

        const startY = (l.y ?? 1.35) + 1.6;
        const targetY = l.targetY ?? 17.5;
        let currentY = targetY;
        let alpha = 1;

        if (ageMs < ascentMs) {
          const u = ageMs / ascentMs;
          const easeOut = 1 - Math.pow(1 - u, 2.4);
          currentY = startY + (targetY - startY) * easeOut;
        } else if (ageMs < ascentMs + hoverMs) {
          const hoverSec = (ageMs - ascentMs) / 1000;
          currentY = targetY + Math.sin(hoverSec * 1.4 + entry.phase) * 0.32;
        } else {
          const fadeU = (ageMs - ascentMs - hoverMs) / fadeMs;
          alpha = Math.max(0, 1 - fadeU);
          currentY = targetY + fadeU * 1.1;
        }

        const swayX = Math.sin(elapsed * 1.15 + entry.phase) * 0.55;
        const swayZ = Math.cos(elapsed * 0.95 + entry.phase) * 0.55;
        const lx = (l.x ?? 14.5) + swayX;
        const lz = (l.z ?? -13.5) + swayZ;

        entry.group.position.set(lx, currentY, lz);
        entry.group.rotation.y = elapsed * 0.4 + entry.phase;
        entry.bodyMat.opacity = 0.94 * alpha;
        entry.coreMat.opacity = alpha;
        entry.light.intensity = (1.65 + Math.sin(elapsed * 5 + entry.phase) * 0.25) * alpha;

        const domEl = lanternDomRefs.current[l.id];
        if (domEl) {
          const scr = projectToScreen(lx, currentY + 0.55, lz);
          if (scr && alpha > 0.05 && !isTelescope) {
            domEl.style.opacity = String(alpha);
            domEl.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
          } else {
            domEl.style.opacity = '0';
          }
        }
      });

      for (const [id, entry] of lanternMeshes.entries()) {
        if (!activeLanternIds.has(id)) {
          scene.remove(entry.group);
          lanternMeshes.delete(id);
        }
      }

      // (M) 피날레 별빛 폭죽 애니메이션
      if (p.cinematicTimer > 0) {
        p.cinematicTimer -= dt;
        p.camYaw = normalizeAngle(p.camYaw + dt * 0.65);
        world.burstMat.opacity = Math.min(0.95, p.cinematicTimer * 0.35);
        for (let i = 0; i < world.burstCount; i++) {
          world.burstPos[i * 3] += world.burstVel[i].vx * dt;
          world.burstPos[i * 3 + 1] += world.burstVel[i].vy * dt;
          world.burstPos[i * 3 + 2] += world.burstVel[i].vz * dt;
          world.burstVel[i].vy -= 3.2 * dt;
        }
        world.burstGeo.attributes.position.needsUpdate = true;
      } else {
        world.burstMat.opacity *= 0.92;
      }

      // (N) 시시때때로 자연스럽게 강약이 변하는 광역 3D 눈 내림 파티클
      const weatherWave =
        0.5 +
        0.32 * Math.sin(syncedNow * 0.00018) +
        0.18 * Math.sin(syncedNow * 0.00047 + 1.4);
      const dynamicFactor = Math.max(0.18, Math.min(1, weatherWave));
      const activeFlakes = Math.floor(480 + dynamicFactor * (world.maxSnow - 480));
      world.snowGeo.setDrawRange(0, activeFlakes);

      const speedMult = 0.68 + dynamicFactor * 0.85;
      const windX = 0.008 + dynamicFactor * 0.024;
      const posArr = world.snowGeo.attributes.position.array;
      for (let i = 0; i < activeFlakes; i++) {
        posArr[i * 3 + 1] -= world.snowSpeeds[i] * speedMult;
        posArr[i * 3] += Math.sin(elapsed + i) * 0.008 + windX;
        if (posArr[i * 3 + 1] < 0) {
          posArr[i * 3 + 1] = 27;
          posArr[i * 3] = (Math.random() - 0.5) * 110;
          posArr[i * 3 + 2] = (Math.random() - 0.5) * 110;
        }
      }
      world.snowGeo.attributes.position.needsUpdate = true;

      // (O) 카메라 제어: 망원경 광학 시점 vs 1인칭 시점 vs 3인칭 팔로우 시점
      const targetFov = isTelescope ? 54 / Math.max(1.2, st.telescopeZoom || 2.0) : 54;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 12);
        camera.updateProjectionMatrix();
      }

      if (isTelescope) {
        // 별빛 전망대 황동 망원경 접안렌즈에서 밤하늘을 직접 바라보는 광학 카메라
        const az = p.scopeAzimuth ?? -0.22;
        const el = p.scopeElevation ?? 0.48;
        camForwardVec.set(
          Math.sin(az) * Math.cos(el),
          Math.sin(el),
          -Math.cos(az) * Math.cos(el)
        );

        camera.position.lerp(TELESCOPE_EYE_POS, Math.min(1, dt * 16));
        camera.lookAt(
          camera.position.x + camForwardVec.x * 50,
          camera.position.y + camForwardVec.y * 50,
          camera.position.z + camForwardVec.z * 50
        );

        // 망원경 조준 레티클 내 별자리 포착 & 미관측 별자리 방향 안내 계산
        if (now - lastAimCheck > 90) {
          lastAimCheck = now;
          let aimedId = null;
          let minAngle = Infinity;

          if (dn.isNightTime && world.constellationGroups) {
            const thresholdRad = 0.145 / Math.sqrt(Math.max(1, (st.telescopeZoom || 2.0) * 0.6));
            world.constellationGroups.forEach((cg) => {
              toConstVec.copy(cg.worldCenter).sub(camera.position).normalize();
              const dot = Math.min(1, Math.max(-1, camForwardVec.dot(toConstVec)));
              const ang = Math.acos(dot);
              if (ang < thresholdRad && ang < minAngle) {
                minAngle = ang;
                aimedId = cg.id;
              }
            });
          }

          currentAimedRef.current = aimedId;

          // 다음 미관측 별자리 방향 힌트 계산
          let skyGuideHint = null;
          if (dn.isNightTime) {
            const nextUndiscovered = OBSERVATORY_CONSTELLATIONS.find(
              (c) => !st.discoveredConstellations.includes(c.id)
            );
            if (nextUndiscovered) {
              const dx = nextUndiscovered.skyCenter.x - TELESCOPE_EYE_POS.x;
              const dy = nextUndiscovered.skyCenter.y - TELESCOPE_EYE_POS.y;
              const dz = nextUndiscovered.skyCenter.z - TELESCOPE_EYE_POS.z;
              const targetAz = Math.atan2(dx, -dz);
              const targetEl = Math.atan2(dy, Math.hypot(dx, dz));
              const dAz = targetAz - az;
              const dEl = targetEl - el;

              const parts = [];
              if (dAz < -0.09) parts.push('왼쪽');
              else if (dAz > 0.09) parts.push('오른쪽');
              if (dEl > 0.08) parts.push('위쪽');
              else if (dEl < -0.08) parts.push('아래쪽');

              const relDir = parts.length > 0 ? `${parts.join(' ')} 하늘` : '바로 정면 근처';
              skyGuideHint = {
                targetId: nextUndiscovered.id,
                targetName: nextUndiscovered.name,
                directionText: `${nextUndiscovered.name} · ${relDir}`,
              };
            }
          }

          st.onTelescopeAimChange?.(aimedId, skyGuideHint);
        }
      } else {
        currentAimedRef.current = null;

        if ((p.alignTimer || 0) > 0) {
          p.alignTimer = Math.max(0, p.alignTimer - dt);
          const desiredYaw = normalizeAngle(p.yaw - Math.PI);
          const desiredPitch = isFirstPerson ? 0.0 : 0.26;
          p.camYaw = normalizeAngle(
            p.camYaw + normalizeAngle(desiredYaw - p.camYaw) * Math.min(1, dt * 12)
          );
          p.camPitch += (desiredPitch - p.camPitch) * Math.min(1, dt * 12);
        } else if (
          !isFirstPerson &&
          isJoystickMoving &&
          camPointerId === null &&
          p.cinematicTimer <= 0
        ) {
          const isStraightBackward = inp.joyY > 0.58 && Math.abs(inp.joyX) < 0.35;
          if (!isStraightBackward) {
            const desiredCamYaw = normalizeAngle(p.yaw - Math.PI);
            const yawDiff = normalizeAngle(desiredCamYaw - p.camYaw);
            p.camYaw = normalizeAngle(p.camYaw + yawDiff * Math.min(1, dt * 2.6));
          }
        }

        if (isFirstPerson) {
          const eyeX = p.x;
          const eyeY = p.y + 1.66;
          const eyeZ = p.z;

          const lookDist = 12;
          const lookX = eyeX - Math.sin(p.camYaw) * Math.cos(p.camPitch) * lookDist;
          const lookY = eyeY - Math.sin(p.camPitch) * lookDist;
          const lookZ = eyeZ - Math.cos(p.camYaw) * Math.cos(p.camPitch) * lookDist;

          camera.position.x += (eyeX - camera.position.x) * Math.min(1, dt * 18);
          camera.position.y += (eyeY - camera.position.y) * Math.min(1, dt * 18);
          camera.position.z += (eyeZ - camera.position.z) * Math.min(1, dt * 18);
          camera.lookAt(lookX, lookY, lookZ);
        } else {
          let targetCamX;
          let targetCamY;
          let targetCamZ;
          let lookTargetY;

          if (p.camPitch >= 0) {
            targetCamX = p.x + Math.sin(p.camYaw) * Math.cos(p.camPitch) * p.camDist;
            targetCamY = p.y + 1.45 + Math.sin(p.camPitch) * p.camDist;
            targetCamZ = p.z + Math.cos(p.camYaw) * Math.cos(p.camPitch) * p.camDist;
            lookTargetY = p.y + 1.35;
          } else {
            const skyFactor = Math.abs(p.camPitch) / 0.72;
            const horizDist = Math.max(2.6, p.camDist * (1 - skyFactor * 0.52));
            targetCamX = p.x + Math.sin(p.camYaw) * horizDist;
            targetCamZ = p.z + Math.cos(p.camYaw) * horizDist;
            const camGroundY = getTerrainHeight(targetCamX, targetCamZ);
            targetCamY = Math.max(camGroundY + 0.65, p.y + 1.45 - skyFactor * 0.65);
            lookTargetY = p.y + 1.35 + skyFactor * 11.5;
          }

          camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 10);
          camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 10);
          camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 10);
          camera.lookAt(p.x, lookTargetY, p.z);
        }
      }

      renderer.render(scene, camera);

      // (P) 내 캐릭터 머리 위 칭호 & 말풍선 투영
      if (playerBubbleDomRef.current) {
        if (isTelescope) {
          playerBubbleDomRef.current.style.opacity = '0';
        } else if (isFirstPerson) {
          const hasBubble = st.playerBubble && syncedNow < st.playerBubble.expiresAt;
          if (hasBubble) {
            playerBubbleDomRef.current.style.opacity = '1';
            playerBubbleDomRef.current.style.transform = `translate3d(${container.clientWidth * 0.5}px, ${container.clientHeight * 0.24}px, 0) translate(-50%, -50%)`;
          } else {
            playerBubbleDomRef.current.style.opacity = '0';
          }
        } else {
          const scr = projectToScreen(p.x, p.y + 2.38, p.z);
          if (scr) {
            playerBubbleDomRef.current.style.opacity = '1';
            playerBubbleDomRef.current.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
          } else {
            playerBubbleDomRef.current.style.opacity = '0';
          }
        }
      }

      // (Q) 근접 오브젝트/NPC 이름표 투영 및 최단 거리 판정
      let closest = null;
      let minDist = Infinity;

      LANDMARK_DEFINITIONS.forEach((lm) => {
        const dist = Math.hypot(p.x - lm.x, p.z - lm.z);
        const isNear = !isTelescope && dist <= lm.radius;
        if (isNear && dist < minDist) {
          minDist = dist;
          closest = lm.id;
        }

        const el = labelDomRefs.current[lm.id];
        if (el) {
          if (isNear) {
            const scr = projectToScreen(lm.x, lm.y, lm.z);
            if (scr) {
              el.style.opacity = '1';
              el.style.pointerEvents = 'auto';
              el.style.transform = `translate3d(${scr.x}px, ${scr.y}px, 0) translate(-50%, -100%)`;
            } else {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
            }
          } else {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          }
        }
      });

      if (now - lastNearestCheck > 130) {
        lastNearestCheck = now;
        st.onNearestTargetChange?.(closest);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeChapter =
    STORY_CHAPTERS[Math.min(currentChapterIdx, STORY_CHAPTERS.length - 1)];
  const syncedNow = Date.now() + serverTimeOffset;
  const hasActiveBubble = playerBubble && syncedNow < playerBubble.expiresAt;
  const isFirstPerson = cameraMode === 'first';

  return (
    <>
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {/* 1. 내 캐릭터 머리 위 칭호 + 실시간 말풍선 */}
        <div
          ref={playerBubbleDomRef}
          style={{ opacity: 0, transition: 'opacity 0.2s ease' }}
          className="absolute top-0 left-0 flex flex-col items-center"
        >
          {hasActiveBubble && (
            <div className="mb-1.5 max-w-[230px] px-3.5 py-2 rounded-2xl bg-slate-950/90 border border-amber-300/60 backdrop-blur-md text-xs sm:text-sm text-amber-50 font-serif-kr text-center shadow-[0_8px_24px_rgba(0,0,0,0.7)]">
              <div className="leading-snug break-keep">{playerBubble.text}</div>
              {!isFirstPerson && (
                <div className="w-2.5 h-2.5 bg-slate-950/90 border-r border-b border-amber-300/60 rotate-45 mx-auto -mb-3 mt-1" />
              )}
            </div>
          )}
          {!isFirstPerson && (
            <div className="px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-slate-700/70 backdrop-blur-sm text-[10px] text-center shadow">
              <span className="text-amber-300 font-medium mr-1">[{playerTitle}]</span>
              <span className="text-slate-100 font-semibold">{playerNickname}</span>
            </div>
          )}
        </div>

        {/* 2. 동시 접속자 머리 위 칭호 + 말풍선 */}
        {otherPlayers.map((op) => {
          const remoteBubbleValid = op.bubbleText && syncedNow < op.bubbleExpiresAt;
          return (
            <div
              key={op.id}
              ref={(el) => {
                remoteDomRefs.current[op.id] = el;
              }}
              style={{ opacity: 0, transition: 'opacity 0.2s ease' }}
              className="absolute top-0 left-0 flex flex-col items-center"
            >
              {remoteBubbleValid && (
                <div className="mb-1.5 max-w-[220px] px-3 py-1.5 rounded-2xl bg-slate-900/90 border border-sky-300/50 backdrop-blur-md text-xs text-sky-50 font-serif-kr text-center shadow-lg">
                  <div className="leading-snug break-keep">{op.bubbleText}</div>
                  <div className="w-2 h-2 bg-slate-900/90 border-r border-b border-sky-300/50 rotate-45 mx-auto -mb-2.5 mt-1" />
                </div>
              )}
              <div className="px-2.5 py-0.5 rounded-full bg-slate-950/70 border border-slate-700/60 backdrop-blur-sm text-[10px] text-center">
                <span className="text-sky-300 mr-1">[{op.title || '겨울밤 산책자'}]</span>
                <span className="text-slate-200">{op.nickname}</span>
              </div>
            </div>
          );
        })}

        {/* 3. 모든 유저의 3D 풍등 상공 소원 라벨 */}
        {lanterns.map((l) => (
          <div
            key={l.id}
            ref={(el) => {
              lanternDomRefs.current[l.id] = el;
            }}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 flex flex-col items-center max-w-[210px] px-2.5 py-1 rounded-xl bg-amber-950/75 border border-amber-400/40 backdrop-blur-sm text-center shadow-lg"
          >
            <span className="text-[9px] text-amber-300/85 font-sans">
              {l.sender || '산책자'}의 풍등
            </span>
            {l.text && (
              <span className="text-[11px] text-amber-50 font-serif-kr leading-tight break-keep">
                “{l.text}”
              </span>
            )}
          </div>
        ))}

        {/* 4. 사물/NPC 가까이 접근 시 떠오르는 이름표 */}
        {LANDMARK_DEFINITIONS.map((lm) => {
          const isQuestTarget =
            gameMode === 'story' &&
            currentChapterIdx < STORY_CHAPTERS.length &&
            activeChapter.targetId === lm.id;
          return (
            <button
              key={lm.id}
              ref={(el) => {
                labelDomRefs.current[lm.id] = el;
              }}
              onClick={() => onInteractTarget?.(lm.id)}
              style={{ opacity: 0, transition: 'opacity 0.2s ease' }}
              className={`absolute top-0 left-0 flex flex-col items-center px-3.5 py-2 rounded-2xl backdrop-blur-md border shadow-xl cursor-pointer active:scale-95 transition-transform ${
                isQuestTarget
                  ? 'bg-amber-950/90 border-amber-400/80 text-amber-100'
                  : 'bg-slate-950/85 border-slate-600/75 text-slate-100'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold font-serif-kr">
                {isQuestTarget && <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />}
                <span>{lm.title}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-amber-300/95 font-sans">
                {isMobileUI ? `터치하여 ${lm.actionLabel}` : `[E] 키 또는 클릭 · ${lm.actionLabel}`}
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}