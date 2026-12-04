import * as THREE from 'three';
import { ORNAMENT_TYPES, OBSERVATORY_CONSTELLATIONS } from '../data/christmasContent';
import { createHumanCharacter, createSantaSleighRig } from './characterBuilder';

// 해질녘 "토도도독" 순차 점등될 마을 전역 16개 주철 가로등 좌표 (순서대로 점화)
export const STREET_LAMP_COORDS = [
  { x: -4.5, z: 4.5 },    // 1. 눈사람 옆 광장 서쪽
  { x: 3.8, z: 8.2 },     // 2. 광장 남동쪽 입구
  { x: -3.2, z: 14.5 },   // 3. 정문 산책로 서쪽
  { x: 3.2, z: 19.5 },    // 4. 시계탑 정문 앞
  { x: 9.2, z: 12.0 },    // 5. 남동쪽 겨울 골목 초입
  { x: 16.5, z: 15.5 },   // 6. 겨울 골목 카페 광장
  { x: 11.2, z: 4.5 },    // 7. 우체통 동쪽 산책로
  { x: 9.6, z: -2.5 },    // 8. 소원 정자 언덕 초입
  { x: 11.6, z: -8.2 },   // 9. 소원 정자 언덕 중턱
  { x: 4.2, z: -9.5 },    // 10. 트리 북동쪽 뒷길
  { x: -4.8, z: -9.5 },   // 11. 트리 북서쪽 뒷길
  { x: -13.5, z: -12.5 }, // 12. 별빛 전망대 오르막 초입
  { x: -19.2, z: -17.5 }, // 13. 별빛 전망대 언덕 길
  { x: -12.2, z: -4.8 },  // 14. 달빛 연못 북쪽 다리 입구
  { x: -14.8, z: 5.5 },   // 15. 달빛 연못 남서쪽 길
  { x: -18.5, z: 13.5 },  // 16. 얼어붙은 개울 다리 옆
];

// 10장 스토리 진행에 따라 하나씩 켜지는 10개의 스토리 경로 등불 좌표
const STORY_LANTERN_COORDS = [
  { x: -1.6, z: 22.8 },  // 제1장: 자정의 시계탑 정문
  { x: 5.8, z: 4.8 },    // 제2장: 붉은 우체통
  { x: -2.2, z: 6.4 },   // 제3장: 눈사람 하얀
  { x: -19.2, z: 10.6 }, // 제4장: 얼어붙은 개울 다리
  { x: -8.0, z: -5.2 },  // 제5장: 달빛 연못 악사 유성
  { x: -20.5, z: -18.8 },// 제6장: 북서쪽 별빛 전망대
  { x: 14.2, z: 12.6 },  // 제7장: 겨울 골목 카페 광장
  { x: 11.8, z: -9.8 },  // 제8장: 북동쪽 소원 정자
  { x: 1.9, z: 7.6 },    // 제9장: 중앙 광장 벤치
  { x: 0.0, z: 3.6 },    // 제10장: 중앙 크리스마스 트리
];

// 트리 가지 위 24개 3D 오너먼트 슬롯 좌표
const TREE_ORNAMENT_SLOTS = Array.from({ length: 24 }, (_, idx) => {
  const u = idx / 24;
  const angle = idx * 2.39996;
  const y = 2.05 + u * 5.65;
  const radius = (1 - u * 0.84) * 2.72;
  return {
    x: Math.cos(angle) * radius,
    y,
    z: Math.sin(angle) * radius,
  };
});

/**
 * 지면(눈밭) 전용 높이 계산:
 * - 북동쪽 소원 정자 언덕 (14.5, -13.5) -> 높이 1.35m
 * - 북서쪽 별빛 전망대 언덕 (-24.0, -22.0) -> 높이 2.2m
 * - 외곽 외진 설원 완만한 눈언덕
 */
function getSnowGroundHeight(x, z) {
  const distPavilion = Math.hypot(x - 14.5, z - -13.5);
  if (distPavilion < 7.8) {
    if (distPavilion <= 2.7) return 1.35;
    const ratio = 1 - (distPavilion - 2.7) / (7.8 - 2.7);
    return Math.pow(ratio, 1.5) * 1.35;
  }

  const distOverlook = Math.hypot(x - -24.0, z - -22.0);
  if (distOverlook < 9.6) {
    if (distOverlook <= 3.6) return 2.2;
    const ratio = 1 - (distOverlook - 3.6) / (9.6 - 3.6);
    return Math.pow(ratio, 1.55) * 2.2;
  }

  const distCenter = Math.hypot(x, z);
  if (distCenter > 31.0) {
    const outerRatio = Math.min(1, (distCenter - 31.0) / 14.0);
    const wave = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.5 + 0.5;
    return outerRatio * outerRatio * (0.45 + wave * 0.85);
  }

  return 0;
}

/**
 * 플레이어 및 오브젝트 지형 고도(Y) 계산 (눈밭 언덕 + 두 개의 아치형 나무 다리 상단)
 */
export function getTerrainHeight(x, z) {
  if (x >= -10.1 && x <= -7.9 && z >= -3.8 && z <= 3.8) {
    const progress = (z + 3.8) / 7.6;
    return Math.sin(progress * Math.PI) * 0.85 + 0.06;
  }

  if (x >= -22.5 && x <= -20.5 && z >= 9.8 && z <= 17.2) {
    const progress = (z - 9.8) / 7.4;
    return Math.sin(progress * Math.PI) * 0.68 + 0.06;
  }

  return getSnowGroundHeight(x, z);
}

// 외곽 다층 침엽수 좌표 생성기
const FOREST_TREES = (() => {
  const trees = [];
  const total = 96;
  for (let i = 0; i < total; i++) {
    const ang = (i / total) * Math.PI * 2 + (i % 5) * 0.025;
    const dist = 33.5 + (i % 5) * 3.4;
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;

    if (Math.abs(tx) < 4.5 && tz > 22) continue;
    if (Math.hypot(tx - 14.5, tz + 13.5) < 8.5) continue;
    if (Math.hypot(tx + 24.0, tz + 22.0) < 10.2) continue;

    trees.push({
      x: tx,
      z: tz,
      scale: 0.9 + (i % 4) * 0.24,
    });
  }
  return trees;
})();

// 겨울 코티지(집) 8채 좌표
const VILLAGE_HOUSES = [
  { x: -16.5, z: 19.5, rot: 0.55, w: 4.0, d: 3.4, wallColor: 0x1e293b, roofColor: 0x7f1d1d },
  { x: 14.5, z: 21.0, rot: -0.55, w: 4.2, d: 3.5, wallColor: 0x292524, roofColor: 0x14532d },
  { x: 22.5, z: 14.5, rot: -1.15, w: 4.4, d: 3.6, wallColor: 0x1e293b, roofColor: 0x7c2d12 },
  { x: 24.5, z: 4.5, rot: -1.55, w: 3.9, d: 3.3, wallColor: 0x172554, roofColor: 0x7f1d1d },
  { x: 25.5, z: -6.5, rot: -1.85, w: 4.1, d: 3.4, wallColor: 0x1e293b, roofColor: 0x1e3a8a },
  { x: -24.5, z: -4.5, rot: 1.55, w: 4.0, d: 3.4, wallColor: 0x292524, roofColor: 0x7f1d1d },
  { x: -12.5, z: -24.5, rot: 0.25, w: 4.2, d: 3.4, wallColor: 0x1e293b, roofColor: 0x14532d },
  { x: 5.5, z: -25.5, rot: -0.2, w: 4.3, d: 3.5, wallColor: 0x172554, roofColor: 0x7c2d12 },
];

// 눈 덮인 바위 군락 좌표
const SNOW_BOULDERS = [
  { x: -13.5, z: 3.8, r: 0.72 },
  { x: -14.3, z: 4.4, r: 0.48 },
  { x: -5.2, z: -3.6, r: 0.62 },
  { x: 8.2, z: -6.5, r: 0.65 },
  { x: -16.5, z: -13.5, r: 0.78 },
  { x: -27.5, z: -17.5, r: 0.85 },
  { x: -26.5, z: 11.5, r: 0.75 },
  { x: 19.5, z: -18.5, r: 0.82 },
];

// 정적 원형 충돌체 목록
const CIRCLE_COLLIDERS = (() => {
  const list = [
    { x: 0, z: 0, r: 1.85 },
    { x: -3.2, z: 5.2, r: 0.74 },
    { x: 5.2, z: 6.2, r: 0.44 },
    { x: 4.1, z: 5.8, r: 0.44 },
    { x: -9.5, z: -6.5, r: 0.44 },
    { x: 14.5, z: -13.5, r: 0.44 },
    { x: -2.55, z: 24.5, r: 0.62 },
    { x: 2.55, z: 24.5, r: 0.62 },
    { x: -24.0, z: -22.5, r: 0.55 },
    { x: 2.4, z: 11.8, r: 0.25 },
    { x: -11.5, z: -9.2, r: 0.25 },
    { x: 15.8, z: 13.8, r: 0.58 },
    { x: 18.2, z: 11.6, r: 0.58 },
  ];

  STREET_LAMP_COORDS.forEach((lp) => {
    list.push({ x: lp.x, z: lp.z, r: 0.28 });
  });

  STORY_LANTERN_COORDS.forEach((tl) => {
    list.push({ x: tl.x, z: tl.z, r: 0.22 });
  });

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    list.push({
      x: 14.5 + Math.cos(ang) * 2.1,
      z: -13.5 + Math.sin(ang) * 2.1,
      r: 0.24,
    });
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    if (Math.abs(ang - Math.PI * 0.25) < 0.45) continue;
    list.push({
      x: -24.0 + Math.cos(ang) * 3.25,
      z: -22.0 + Math.sin(ang) * 3.25,
      r: 0.24,
    });
  }

  SNOW_BOULDERS.forEach((b) => {
    list.push({ x: b.x, z: b.z, r: b.r * 0.92 });
  });

  FOREST_TREES.forEach((t) => {
    list.push({ x: t.x, z: t.z, r: 0.78 * t.scale });
  });

  return list;
})();

// 회전된 사각 박스(OBB) 충돌체 목록
const OBB_COLLIDERS = (() => {
  const boxes = [
    { x: 3.0, z: 6.8, rot: -0.35, halfW: 0.96, halfD: 0.38 },
    { x: -5.8, z: 8.8, rot: 0.55, halfW: 0.96, halfD: 0.38 },
    { x: 13.5, z: 16.5, rot: -0.75, halfW: 0.96, halfD: 0.38 },
    { x: -6.8, z: 24.5, rot: 0, halfW: 3.4, halfD: 0.24 },
    { x: 6.8, z: 24.5, rot: 0, halfW: 3.4, halfD: 0.24 },
  ];

  VILLAGE_HOUSES.forEach((h) => {
    boxes.push({
      x: h.x,
      z: h.z,
      rot: h.rot,
      halfW: h.w * 0.52,
      halfD: h.d * 0.52,
    });
  });

  return boxes;
})();

/**
 * 다중 패스 물리 충돌 해결
 */
export function resolvePlayerCollisions(rawX, rawZ, playerRadius = 0.38) {
  let x = rawX;
  let z = rawZ;

  const distOrigin = Math.hypot(x, z);
  if (distOrigin > 43.5) {
    x = (x / distOrigin) * 43.5;
    z = (z / distOrigin) * 43.5;
  }

  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < CIRCLE_COLLIDERS.length; i++) {
      const col = CIRCLE_COLLIDERS[i];
      const minDist = col.r + playerRadius;
      const dx = x - col.x;
      const dz = z - col.z;
      const d = Math.hypot(dx, dz);
      if (d < minDist) {
        if (d > 0.0001) {
          x = col.x + (dx / d) * minDist;
          z = col.z + (dz / d) * minDist;
        } else {
          z = col.z + minDist;
        }
      }
    }

    for (let i = 0; i < OBB_COLLIDERS.length; i++) {
      const box = OBB_COLLIDERS[i];
      const cos = Math.cos(-box.rot);
      const sin = Math.sin(-box.rot);
      const relX = x - box.x;
      const relZ = z - box.z;
      const localX = relX * cos - relZ * sin;
      const localZ = relX * sin + relZ * cos;

      const clampedX = Math.max(-box.halfW, Math.min(box.halfW, localX));
      const clampedZ = Math.max(-box.halfD, Math.min(box.halfD, localZ));

      const diffX = localX - clampedX;
      const diffZ = localZ - clampedZ;
      const dist = Math.hypot(diffX, diffZ);

      if (dist < playerRadius) {
        let pushLocalX = 0;
        let pushLocalZ = 0;
        if (dist > 0.0001) {
          const overlap = playerRadius - dist;
          pushLocalX = (diffX / dist) * overlap;
          pushLocalZ = (diffZ / dist) * overlap;
        } else {
          const penX = box.halfW - Math.abs(localX);
          const penZ = box.halfD - Math.abs(localZ);
          if (penX < penZ) {
            pushLocalX = (localX >= 0 ? 1 : -1) * (penX + playerRadius);
          } else {
            pushLocalZ = (localZ >= 0 ? 1 : -1) * (penZ + playerRadius);
          }
        }

        const wCos = Math.cos(box.rot);
        const wSin = Math.sin(box.rot);
        x += pushLocalX * wCos - pushLocalZ * wSin;
        z += pushLocalX * wSin + pushLocalZ * wCos;
      }
    }

    const inMainBridgeCorridor =
      z >= -4.8 && z <= 4.8 && x >= -10.35 && x <= -7.65;
    if (inMainBridgeCorridor) {
      if (x < -9.72) x = -9.72;
      if (x > -8.28) x = -8.28;
    } else {
      const pondDx = x - -9.0;
      const pondDz = z - 0;
      const pondDist = Math.hypot(pondDx, pondDz);
      const pondMinR = 4.35 + playerRadius;
      if (pondDist < pondMinR && pondDist > 0.0001) {
        x = -9.0 + (pondDx / pondDist) * pondMinR;
        z = (pondDz / pondDist) * pondMinR;
      }
    }

    const inCreekBridgeCorridor =
      z >= 9.5 && z <= 17.5 && x >= -22.75 && x <= -20.25;
    if (inCreekBridgeCorridor) {
      if (x < -22.15) x = -22.15;
      if (x > -20.85) x = -20.85;
    } else {
      const creekDx = x - -21.5;
      const creekDz = z - 13.5;
      const creekDist = Math.hypot(creekDx, creekDz);
      const creekMinR = 3.55 + playerRadius;
      if (creekDist < creekMinR && creekDist > 0.0001) {
        x = -21.5 + (creekDx / creekDist) * creekMinR;
        z = 13.5 + (creekDz / creekDist) * creekMinR;
      }
    }
  }

  return { x, z };
}

/**
 * 중앙 크리스마스 트리에 방문자 로그 기반 3D 유리 오너먼트 동기화
 */
export function syncTreeOrnaments(ornamentGroup, logs = []) {
  if (!ornamentGroup) return;

  while (ornamentGroup.children.length > 0) {
    const child = ornamentGroup.children[0];
    ornamentGroup.remove(child);
  }

  const capMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.75,
    roughness: 0.25,
  });

  const visibleLogs = logs.slice(0, TREE_ORNAMENT_SLOTS.length);
  visibleLogs.forEach((log, idx) => {
    const slot = TREE_ORNAMENT_SLOTS[idx];
    const meta = ORNAMENT_TYPES.find((t) => t.id === log.type) || ORNAMENT_TYPES[0];

    const itemGroup = new THREE.Group();
    itemGroup.position.set(slot.x, slot.y, slot.z);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 14, 14),
      new THREE.MeshStandardMaterial({
        color: meta.hex,
        emissive: meta.hex,
        emissiveIntensity: 0.38,
        roughness: 0.18,
        metalness: 0.25,
      })
    );

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.07, 8), capMat);
    cap.position.y = 0.18;

    itemGroup.add(sphere, cap);
    ornamentGroup.add(itemGroup);
  });
}

/**
 * 스토리 모드 전용: 슬림한 유선형 황금 별빛 셰브론(Starlight Chevron) & 유영하는 별빛 입자
 * (+Z 방향이 목표 방향)
 */
function createAtmosphericGuideArrow() {
  const root = new THREE.Group();

  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(0, 0.42);
  chevronShape.lineTo(0.28, -0.06);
  chevronShape.lineTo(0.17, -0.14);
  chevronShape.lineTo(0, 0.11);
  chevronShape.lineTo(-0.17, -0.14);
  chevronShape.lineTo(-0.28, -0.06);
  chevronShape.closePath();

  const chevronGeo = new THREE.ExtrudeGeometry(chevronShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  chevronGeo.rotateX(Math.PI / 2);

  const goldLeafMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    metalness: 0.6,
    roughness: 0.2,
    transparent: true,
    opacity: 0.92,
  });

  const mainChevron = new THREE.Mesh(chevronGeo, goldLeafMat);
  mainChevron.position.y = 0.01;

  const echoMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const echoChevron = new THREE.Mesh(chevronGeo, echoMat);
  echoChevron.scale.set(0.68, 1, 0.68);
  echoChevron.position.set(0, 0.015, 0.26);

  const auraRingMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.345, 36), auraRingMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = -0.02;

  const motes = [];
  const moteGeo = new THREE.OctahedronGeometry(0.032, 0);
  for (let i = 0; i < 4; i++) {
    const mMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const mMesh = new THREE.Mesh(moteGeo, mMat);
    root.add(mMesh);
    motes.push({
      mesh: mMesh,
      mat: mMat,
      phase: i * 0.25,
      laneX: (i % 2 === 0 ? 1 : -1) * (0.06 + (i % 3) * 0.035),
    });
  }

  const guideLight = new THREE.PointLight(0xfbbf24, 0.9, 3.6, 1.6);
  guideLight.position.set(0, 0.18, 0.15);

  root.add(mainChevron, echoChevron, auraRing, guideLight);
  root.userData.echoChevron = echoChevron;
  root.userData.echoMat = echoMat;
  root.userData.auraRing = auraRing;
  root.userData.auraRingMat = auraRingMat;
  root.userData.motes = motes;

  return root;
}

// 정교한 다층 눈 덮인 침엽수 생성 헬퍼
function createLayeredPineTree(scale = 1.0) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0e, roughness: 0.92 });
  const pinePalette = [0x064e3b, 0x065f46, 0x047857];
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.3, 8), trunkMat);
  trunk.position.y = 0.65;
  group.add(trunk);

  const layers = [
    { y: 1.85, r: 1.55, h: 1.8 },
    { y: 2.95, r: 1.2, h: 1.6 },
    { y: 3.95, r: 0.82, h: 1.35 },
  ];
  layers.forEach((ly, idx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(ly.r, ly.h, 10),
      new THREE.MeshStandardMaterial({ color: pinePalette[idx], roughness: 0.85 })
    );
    cone.position.y = ly.y;

    const snowTip = new THREE.Mesh(
      new THREE.ConeGeometry(ly.r * 0.56, ly.h * 0.46, 10),
      snowCapMat
    );
    snowTip.position.y = ly.y + ly.h * 0.28;

    group.add(cone, snowTip);
  });

  group.scale.setScalar(scale);
  return group;
}

// 정교한 유럽풍 겨울 목조 코티지 생성 헬퍼
function createWinterCottage(cfg, windowMatsList, smokePuffsList) {
  const hg = new THREE.Group();
  hg.position.set(cfg.x, 0, cfg.z);
  hg.rotation.y = cfg.rot;

  const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wallColor, roughness: 0.84 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x291509, roughness: 0.88 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roofColor, roughness: 0.75 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.14, 0.35, cfg.d + 0.14), stoneMat);
  plinth.position.y = 0.175;

  const wall = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, 2.8, cfg.d), wallMat);
  wall.position.y = 1.65;
  hg.add(plinth, wall);

  const hw = cfg.w / 2;
  const hd = cfg.d / 2;
  [
    [-hw, -hd],
    [hw, -hd],
    [-hw, hd],
    [hw, hd],
  ].forEach(([cx, cz]) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.85, 0.16), timberMat);
    beam.position.set(cx, 1.65, cz);
    hg.add(beam);
  });

  const roofRadius = Math.hypot(hw + 0.3, hd + 0.3);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(roofRadius, 1.9, 4), roofMat);
  roof.position.y = 3.95;
  roof.rotation.y = Math.PI / 4;

  const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(roofRadius * 0.94, 1.45, 4), snowMat);
  roofSnow.position.y = 4.22;
  roofSnow.rotation.y = Math.PI / 4;
  hg.add(roof, roofSnow);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.65, 0.56), stoneMat);
  chimney.position.set(hw * 0.55, 4.35, -hd * 0.35);
  hg.add(chimney);

  const worldChimneyPos = new THREE.Vector3(hw * 0.55, 5.25, -hd * 0.35);
  worldChimneyPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), cfg.rot);
  worldChimneyPos.x += cfg.x;
  worldChimneyPos.z += cfg.z;

  for (let s = 0; s < 4; s++) {
    const puffMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), puffMat);
    puff.position.copy(worldChimneyPos);
    smokePuffsList.push({
      mesh: puff,
      mat: puffMat,
      originX: worldChimneyPos.x,
      originY: worldChimneyPos.y,
      originZ: worldChimneyPos.z,
      offset: s * 0.25,
    });
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.65, 0.12), timberMat);
  door.position.set(-hw * 0.32, 1.15, hd + 0.04);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.055, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 })
  );
  wreath.position.set(-hw * 0.32, 1.45, hd + 0.12);

  const porchLightBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  porchLightBulb.position.set(-hw * 0.32 + 0.56, 1.85, hd + 0.16);
  hg.add(door, wreath, porchLightBulb);

  const winMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  windowMatsList.push(winMat);

  const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.92), winMat);
  frontWin.position.set(hw * 0.36, 1.68, hd + 0.03);
  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.02, 0.05), timberMat);
  frontFrame.position.set(hw * 0.36, 1.68, hd + 0.01);

  const sideWin1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.85), winMat);
  sideWin1.rotation.y = Math.PI / 2;
  sideWin1.position.set(hw + 0.03, 1.68, 0);

  const sideWin2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.85), winMat);
  sideWin2.rotation.y = -Math.PI / 2;
  sideWin2.position.set(-hw - 0.03, 1.68, 0);

  hg.add(frontFrame, frontWin, sideWin1, sideWin2);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3 - row; col++) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.72, 6),
        timberMat
      );
      log.rotation.x = Math.PI / 2;
      log.position.set(hw + 0.22, 0.42 + row * 0.16, -hd * 0.45 + col * 0.19 + row * 0.09);
      hg.add(log);
    }
  }

  return hg;
}

/**
 * 3D 겨울밤/낮 순환 확장 마을 월드 전체 구축
 */
export function buildChristmasWorld(scene) {
  const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e293b, 0.78);
  scene.add(hemiLight);

  const sunDirLight = new THREE.DirectionalLight(0xfffbeb, 0.0);
  sunDirLight.position.set(-34, 48, 28);
  scene.add(sunDirLight);

  const moonDirLight = new THREE.DirectionalLight(0xbae6fd, 0.95);
  moonDirLight.position.set(28, 42, -32);
  scene.add(moonDirLight);

  const starCount = 1400;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const r = 105 + Math.random() * 20;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 5;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 0.42,
    transparent: true,
    opacity: 0.85,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // 밤하늘 3D 실제 별자리 그룹 (밤 시간에만 출현 & 황동 망원경으로 관측)
  const constellationGroups = OBSERVATORY_CONSTELLATIONS.map((c) => {
    const group = new THREE.Group();
    group.position.set(c.skyCenter.x, c.skyCenter.y, c.skyCenter.z);
    group.lookAt(-24.0, 4.0, -22.0);

    const starMats = [];
    const starMeshes = [];
    const localStarVecs = [];

    c.stars.forEach((s) => {
      const sMat = new THREE.MeshBasicMaterial({
        color: c.starHex,
        transparent: true,
        opacity: 0,
      });
      const sMesh = new THREE.Mesh(
        new THREE.SphereGeometry(s.size * 0.42, 12, 12),
        sMat
      );
      sMesh.position.set(s.x, s.y, s.z);

      const haloMat = new THREE.MeshBasicMaterial({
        color: c.lineHex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(
        new THREE.SphereGeometry(s.size * 0.95, 10, 10),
        haloMat
      );
      sMesh.add(haloMesh);

      group.add(sMesh);
      starMats.push(sMat, haloMat);
      starMeshes.push(sMesh);
      localStarVecs.push(new THREE.Vector3(s.x, s.y, s.z));
    });

    const linePoints = [];
    c.edges.forEach(([idxA, idxB]) => {
      const a = localStarVecs[idxA];
      const b = localStarVecs[idxB];
      if (a && b) {
        linePoints.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: c.lineHex,
      transparent: true,
      opacity: 0,
    });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lineSegments);

    scene.add(group);
    group.updateMatrixWorld(true);

    const worldCenter = new THREE.Vector3(c.skyCenter.x, c.skyCenter.y, c.skyCenter.z);

    return {
      id: c.id,
      name: c.name,
      starColor: c.starColor,
      group,
      worldCenter,
      starMeshes,
      starMats,
      lineMat,
    };
  });

  const moonGroup = new THREE.Group();
  moonGroup.position.set(36, 40, -64);
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  const moonShadow = new THREE.Mesh(
    new THREE.SphereGeometry(3.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0x030712 })
  );
  moonShadow.position.set(1.35, 0.85, 0.85);
  moonGroup.add(moonDisc, moonShadow);
  scene.add(moonGroup);

  const auroraGeo = new THREE.PlaneGeometry(82, 15, 36, 4);
  const auroraMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.position.set(-6, 26, -38);
  auroraMesh.rotation.x = 0.28;
  scene.add(auroraMesh);

  const groundGeo = new THREE.PlaneGeometry(160, 160, 180, 180);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const vx = gPos.getX(i);
    const vz = gPos.getZ(i);
    gPos.setY(i, getSnowGroundHeight(vx, vz));
  }
  groundGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.9,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  scene.add(ground);

  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(2.1, 6.2, 48),
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.88,
      transparent: true,
      opacity: 0.55,
    })
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.015;
  scene.add(plazaRing);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const pathPoints = [
    [0, 26.0], [0, 23.2], [0, 20.4], [0, 17.6], [0, 14.8], [0, 12.0], [0, 9.2], [0, 6.6],
    [2.4, 6.0], [4.6, 6.2],
    [-1.5, 5.4], [-3.2, 5.2], [-5.6, 4.8], [-7.8, 4.3],
    [-9.0, -4.5], [-9.4, -6.2], [-11.8, -9.0], [-14.5, -12.0],
    [-17.2, -15.0], [-19.6, -17.6], [-21.6, -19.6],
    [2.6, 3.2], [5.4, 0.2], [8.2, -3.4], [10.8, -7.2], [12.8, -10.4],
    [4.5, 9.2], [7.8, 11.4], [11.2, 13.2], [14.6, 14.8], [17.8, 16.0],
    [-6.5, 11.0], [-10.5, 12.2], [-14.5, 13.0], [-18.2, 13.4],
  ];
  pathPoints.forEach(([px, pz], idx) => {
    const py = getSnowGroundHeight(px, pz) + 0.025;
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68 + (idx % 3) * 0.09, 0.76, 0.05, 12),
      stoneMat
    );
    stone.position.set(px, py, pz);
    scene.add(stone);
  });

  const iceMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.14,
    metalness: 0.65,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });

  // 메인 달빛 연못 & 아치형 나무 다리
  const pondMesh = new THREE.Mesh(new THREE.CircleGeometry(4.4, 36), iceMat);
  pondMesh.rotation.x = -Math.PI / 2;
  pondMesh.position.set(-9.0, 0.02, 0);
  scene.add(pondMesh);

  const bridgeGroup = new THREE.Group();
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const bz = -3.8 + u * 7.6;
    const by = Math.sin(u * Math.PI) * 0.85;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.32), woodMat);
    plank.position.set(-9.0, by, bz);
    bridgeGroup.add(plank);

    if (i % 6 === 0) {
      [-1.02, 1.02].forEach((side) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), woodMat);
        post.position.set(-9.0 + side, by + 0.42, bz);
        bridgeGroup.add(post);
      });
    }
  }
  scene.add(bridgeGroup);

  // 남서쪽 얼어붙은 개울 & 두 번째 아치형 나무 다리
  const creekMesh = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), iceMat);
  creekMesh.rotation.x = -Math.PI / 2;
  creekMesh.position.set(-21.5, 0.02, 13.5);
  scene.add(creekMesh);

  const creekBridgeGroup = new THREE.Group();
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const bz = 9.8 + u * 7.4;
    const by = Math.sin(u * Math.PI) * 0.68;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.32), woodMat);
    plank.position.set(-21.5, by, bz);
    creekBridgeGroup.add(plank);

    if (i % 5 === 0) {
      [-0.92, 0.92].forEach((side) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.8, 0.11), woodMat);
        post.position.set(-21.5 + side, by + 0.4, bz);
        creekBridgeGroup.add(post);
      });
    }
  }
  scene.add(creekBridgeGroup);

  // 북동쪽 언덕 위 소원 풍등 정자
  const pavilionGroup = new THREE.Group();
  pavilionGroup.position.set(14.5, 1.35, -13.5);
  const pavFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 0.16, 8), woodMat);
  pavFloor.position.y = -0.06;
  pavilionGroup.add(pavFloor);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 8), woodMat);
    pillar.position.set(Math.cos(ang) * 2.1, 1.3, Math.sin(ang) * 2.1);
    pavilionGroup.add(pillar);
  }
  const pavRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.1, 1.3, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  pavRoof.position.y = 3.15;
  const pavSnowCap = new THREE.Mesh(
    new THREE.ConeGeometry(3.15, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 })
  );
  pavSnowCap.position.y = 3.5;
  pavilionGroup.add(pavRoof, pavSnowCap);
  scene.add(pavilionGroup);

  // 북서쪽 별빛 전망대 테라스 & 황동 천체 망원경
  const overlookGroup = new THREE.Group();
  overlookGroup.position.set(-24.0, 2.2, -22.0);
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.6, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
  );
  deck.position.y = -0.06;
  overlookGroup.add(deck);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    if (Math.abs(ang - Math.PI * 0.25) < 0.45) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.95, 8), woodMat);
    post.position.set(Math.cos(ang) * 3.25, 0.48, Math.sin(ang) * 3.25);
    overlookGroup.add(post);
  }

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.78,
    roughness: 0.25,
  });
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.36, 1.15, 8), woodMat);
  tripod.position.set(0, 0.58, -0.5);
  const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.35, 12), brassMat);
  scopeTube.position.set(0, 1.32, -0.5);
  scopeTube.rotation.x = 0.65;
  scopeTube.rotation.y = 0.65;
  overlookGroup.add(tripod, scopeTube);
  scene.add(overlookGroup);

  // 남쪽 자정의 시계탑 정문 아치 & 통나무 울타리
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 24.5);
  const stonePillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const ironArchMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.6,
    roughness: 0.4,
  });

  [-2.55, 2.55].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.4, 0.85), stonePillarMat);
    pillar.position.set(px, 2.2, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.7, 4), stonePillarMat);
    cap.position.set(px, 4.75, 0);
    cap.rotation.y = Math.PI / 4;
    gateGroup.add(pillar, cap);
  });

  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.42, 0.48), ironArchMat);
  archBeam.position.set(0, 4.25, 0);

  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.28, 24), brassMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 4.65, 0);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  clockFace.position.set(0, 4.65, 0.15);
  const clockFaceBack = clockFace.clone();
  clockFaceBack.rotation.y = Math.PI;
  clockFaceBack.position.set(0, 4.65, -0.15);

  const handHour = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.44, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  handHour.position.set(0, 4.82, 0.17);
  gateGroup.add(archBeam, clockRim, clockFace, clockFaceBack, handHour);
  scene.add(gateGroup);

  [-6.8, 6.8].forEach((fx) => {
    const fenceGroup = new THREE.Group();
    fenceGroup.position.set(fx, 0, 24.5);
    for (let p = -3; p <= 3; p += 1.5) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), woodMat);
      post.position.set(p, 0.52, 0);
      fenceGroup.add(post);
    }
    [0.35, 0.78].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.1, 0.08), woodMat);
      rail.position.set(0, ry, 0);
      fenceGroup.add(rail);
    });
    scene.add(fenceGroup);
  });

  // 마을 안내 나무 이정표 & 남동쪽 겨울 골목 야외 카페 테이블
  const signPositions = [
    { x: 2.4, z: 11.8, rot: -0.4 },
    { x: -11.5, z: -9.2, rot: 0.75 },
  ];
  signPositions.forEach((sp) => {
    const sg = new THREE.Group();
    sg.position.set(sp.x, getSnowGroundHeight(sp.x, sp.z), sp.z);
    sg.rotation.y = sp.rot;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 8), woodMat);
    pole.position.y = 1.1;
    const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.08), woodMat);
    board1.position.set(0.25, 1.85, 0);
    board1.rotation.y = 0.25;
    const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 0.08), woodMat);
    board2.position.set(-0.22, 1.52, 0);
    board2.rotation.y = -0.35;
    sg.add(pole, board1, board2);
    scene.add(sg);
  });

  [
    { x: 15.8, z: 13.8 },
    { x: 18.2, z: 11.6 },
  ].forEach((tb) => {
    const tg = new THREE.Group();
    tg.position.set(tb.x, 0, tb.z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.85, 10), ironArchMat);
    stem.position.y = 0.425;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 16), woodMat);
    top.position.y = 0.86;
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.22, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lantern.position.y = 1.01;
    tg.add(stem, top, lantern);
    scene.add(tg);
  });

  // 10개의 스토리 경로 등불
  const trailLanterns = STORY_LANTERN_COORDS.map((pos) => {
    const py = getSnowGroundHeight(pos.x, pos.z);
    const g = new THREE.Group();
    g.position.set(pos.x, py, pos.z);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 1.45, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    post.position.y = 0.72;
    g.add(post);

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), bulbMat);
    bulb.position.y = 1.56;
    g.add(bulb);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.22, 4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a })
    );
    cap.position.y = 1.82;
    cap.rotation.y = Math.PI / 4;
    g.add(cap);

    const light = new THREE.PointLight(0xfbbf24, 0, 7.5, 1.6);
    light.position.y = 1.6;
    g.add(light);

    scene.add(g);
    return { bulbMat, light };
  });

  // 해질녘 "토도도독" 순차 점등되는 16개의 마을 주철 가로등
  const ironPoleMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.55,
    roughness: 0.45,
  });
  const capDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

  const streetLamps = STREET_LAMP_COORDS.map((coord, idx) => {
    const py = getSnowGroundHeight(coord.x, coord.z);
    const lampGroup = new THREE.Group();
    lampGroup.position.set(coord.x, py, coord.z);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 4.2, 12), ironPoleMat);
    pole.position.y = 2.1;

    const glassMat = new THREE.MeshBasicMaterial({ color: 0x475569 });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.5, 6), glassMat);
    glass.position.y = 4.25;

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 6), capDarkMat);
    hood.position.y = 4.62;

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), haloMat);
    halo.position.y = 4.25;

    const pointLight = new THREE.PointLight(0xfbbf24, 0, idx === 0 ? 14 : 11, 1.5);
    pointLight.position.y = 4.15;

    lampGroup.add(pole, glass, hood, halo, pointLight);
    scene.add(lampGroup);

    return { glassMat, haloMat, pointLight, isLit: false };
  });

  // 가로등 아래 3D 눈사람 '하얀'
  const snowmanGroup = new THREE.Group();
  snowmanGroup.position.set(-3.2, 0, 5.2);
  snowmanGroup.rotation.y = 0.5;
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

  const sBottom = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 20), snowMat);
  sBottom.position.y = 0.55;
  const sMid = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), snowMat);
  sMid.position.y = 1.38;
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 20), snowMat);
  sHead.position.y = 2.04;
  snowmanGroup.add(sBottom, sMid, sHead);

  const carrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.32, 10),
    new THREE.MeshStandardMaterial({ color: 0xea580c })
  );
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 2.03, 0.42);
  snowmanGroup.add(carrot);

  [-0.11, 0.11].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), coalMat);
    eye.position.set(ex, 2.11, 0.3);
    snowmanGroup.add(eye);
  });

  [-1, 1].forEach((dir) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.72, 6), woodMat);
    arm.position.set(dir * 0.68, 1.48, 0);
    arm.rotation.z = dir * -0.95;
    snowmanGroup.add(arm);
  });

  const smScarf = new THREE.Group();
  const smCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.08, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.85 })
  );
  smCollar.rotation.x = Math.PI / 2;
  smCollar.position.y = 1.75;
  const smTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.55, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.85 })
  );
  smTail.position.set(0.22, 1.46, 0.28);
  smScarf.add(smCollar, smTail);
  snowmanGroup.add(smScarf);

  const smHat = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), coalMat);
  brim.position.y = 2.34;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.42, 20), coalMat);
  crown.position.y = 2.55;
  smHat.add(brim, crown);
  snowmanGroup.add(smHat);

  const smBird = new THREE.Group();
  const birdBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xea580c })
  );
  birdBody.position.set(-0.92, 1.76, 0);
  smBird.add(birdBody);
  snowmanGroup.add(smBird);

  const smLantern = new THREE.Group();
  const lOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lOrb.position.set(0.95, 1.55, 0.1);
  const lLight = new THREE.PointLight(0xf59e0b, 1.5, 6);
  lLight.position.set(0.95, 1.55, 0.1);
  smLantern.add(lOrb, lLight);
  snowmanGroup.add(smLantern);

  scene.add(snowmanGroup);

  // 붉은 철제 우체통 & 공원 벤치 3개
  const postboxGroup = new THREE.Group();
  postboxGroup.position.set(5.2, 0, 6.2);
  const pbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.9, 12), coalMat);
  pbPost.position.y = 0.45;
  const pbBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.78, 18),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.25 })
  );
  pbBody.position.y = 1.22;
  const pbTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  pbTop.position.y = 1.61;
  postboxGroup.add(pbPost, pbBody, pbTop);
  scene.add(postboxGroup);

  [
    { x: 3.0, z: 6.8, rot: -0.35 },
    { x: -5.8, z: 8.8, rot: 0.55 },
    { x: 13.5, z: 16.5, rot: -0.75 },
  ].forEach((b) => {
    const benchGroup = new THREE.Group();
    benchGroup.position.set(b.x, 0, b.z);
    benchGroup.rotation.y = b.rot;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.62), woodMat);
    seat.position.y = 0.52;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.52, 0.1), woodMat);
    back.position.set(0, 0.82, -0.26);
    benchGroup.add(seat, back);
    scene.add(benchGroup);
  });

  // 중앙 0시의 크리스마스 트리 & 리본 선물 상자 & 동적 오너먼트 그룹
  const treeGroup = new THREE.Group();
  treeGroup.position.set(0, 0, 0);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.68, 2.2, 14),
    new THREE.MeshStandardMaterial({ color: 0x291206, roughness: 0.9 })
  );
  trunk.position.y = 1.1;
  treeGroup.add(trunk);

  const pineColors = [0x064e3b, 0x065f46, 0x047857, 0x064e3b, 0x059669];
  const tiers = [
    { y: 2.6, r: 3.1, h: 2.5 },
    { y: 4.1, r: 2.55, h: 2.3 },
    { y: 5.5, r: 2.0, h: 2.1 },
    { y: 6.75, r: 1.45, h: 1.85 },
    { y: 7.85, r: 0.92, h: 1.5 },
  ];
  tiers.forEach((tier, idx) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r, tier.h, 18),
      new THREE.MeshStandardMaterial({ color: pineColors[idx], roughness: 0.82 })
    );
    cone.position.y = tier.y;
    treeGroup.add(cone);
  });

  const giftSpecs = [
    { x: 1.15, z: 0.95, w: 0.65, h: 0.52, d: 0.65, box: 0xdc2626, rib: 0xfbbf24 },
    { x: -1.25, z: 0.85, w: 0.58, h: 0.64, d: 0.58, box: 0x1d4ed8, rib: 0xf8fafc },
    { x: 0.85, z: -1.25, w: 0.62, h: 0.48, d: 0.55, box: 0x15803d, rib: 0xfbbf24 },
    { x: -0.95, z: -1.15, w: 0.52, h: 0.44, d: 0.52, box: 0xb45309, rib: 0xfef3c7 },
    { x: 1.45, z: -0.25, w: 0.46, h: 0.42, d: 0.46, box: 0x7e22ce, rib: 0xfbbf24 },
    { x: -1.42, z: -0.18, w: 0.48, h: 0.46, d: 0.48, box: 0xbe123c, rib: 0xf8fafc },
  ];
  giftSpecs.forEach((g) => {
    const gg = new THREE.Group();
    gg.position.set(g.x, g.h / 2, g.z);
    gg.rotation.y = g.x * 0.8;
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(g.w, g.h, g.d),
      new THREE.MeshStandardMaterial({ color: g.box, roughness: 0.6 })
    );
    const ribMat = new THREE.MeshStandardMaterial({ color: g.rib, metalness: 0.4, roughness: 0.3 });
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(g.w + 0.03, g.h + 0.02, 0.08), ribMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, g.h + 0.02, g.d + 0.03), ribMat);
    gg.add(boxMesh, rib1, rib2);
    treeGroup.add(gg);
  });

  const starMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  starMesh.position.y = 8.95;
  const starLight = new THREE.PointLight(0xfbbf24, 3.0, 18, 1.4);
  starLight.position.y = 8.95;
  treeGroup.add(starMesh, starLight);

  for (let i = 0; i < 56; i++) {
    const u = i / 56;
    const angle = u * Math.PI * 10;
    const y = 1.8 + u * 6.4;
    const radius = (1 - u * 0.85) * 2.85;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xfde68a })
    );
    bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    treeGroup.add(bulb);
  }

  const ornamentGroup = new THREE.Group();
  treeGroup.add(ornamentGroup);
  scene.add(treeGroup);

  // 마을 NPC 3명 (은하, 유성, 온기)
  const npcEunha = createHumanCharacter({
    coatColor: 0x7f1d1d,
    scarfColor: 0xfbbf24,
    hatColor: 0x991b1b,
  });
  npcEunha.root.position.set(4.1, 0, 5.8);
  npcEunha.root.rotation.y = -0.6;
  scene.add(npcEunha.root);

  const npcYuseong = createHumanCharacter({
    coatColor: 0x1e3a8a,
    scarfColor: 0x38bdf8,
    hatColor: 0x1d4ed8,
  });
  npcYuseong.root.position.set(-9.5, 0, -6.5);
  npcYuseong.root.rotation.y = 0.4;
  scene.add(npcYuseong.root);

  const npcOngi = createHumanCharacter({
    coatColor: 0x422006,
    scarfColor: 0xf59e0b,
    hatColor: 0x78350f,
  });
  npcOngi.root.position.set(14.5, 1.35, -13.5);
  npcOngi.root.rotation.y = -0.7;
  scene.add(npcOngi.root);

  // 스토리 모드 전용 슬림 황금 별빛 셰브론 & 목표 지점 반딧불 표식
  const guideArrow = createAtmosphericGuideArrow();
  scene.add(guideArrow);

  const guideOrb = new THREE.Group();
  const orbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  const orbLight = new THREE.PointLight(0xfbbf24, 1.6, 6);
  guideOrb.add(orbMesh, orbLight);
  scene.add(guideOrb);

  // 다층 침엽수림, 눈 덮인 바위 군락 & 겨울 코티지 8채
  FOREST_TREES.forEach((ft) => {
    const tree = createLayeredPineTree(ft.scale);
    tree.position.set(ft.x, getSnowGroundHeight(ft.x, ft.z), ft.z);
    scene.add(tree);
  });

  const boulderMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  SNOW_BOULDERS.forEach((b) => {
    const bg = new THREE.Group();
    const by = getSnowGroundHeight(b.x, b.z);
    bg.position.set(b.x, by, b.z);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(b.r, 1), boulderMat);
    rock.scale.set(1.15, 0.72, 1.0);
    rock.position.y = b.r * 0.35;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(b.r * 0.85, 10, 8), snowMat);
    cap.scale.set(1.1, 0.35, 0.95);
    cap.position.y = b.r * 0.62;
    bg.add(rock, cap);
    scene.add(bg);
  });

  const houseWindowMats = [];
  const smokePuffs = [];
  VILLAGE_HOUSES.forEach((hc) => {
    const cottage = createWinterCottage(hc, houseWindowMats, smokePuffs);
    scene.add(cottage);
  });
  smokePuffs.forEach((sp) => scene.add(sp.mesh));

  // 광역 3D 눈송이 파티클 시스템
  const maxSnow = 2600;
  const snowPositions = new Float32Array(maxSnow * 3);
  const snowSpeeds = new Float32Array(maxSnow);
  for (let i = 0; i < maxSnow; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 110;
    snowPositions[i * 3 + 1] = Math.random() * 28;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 110;
    snowSpeeds[i] = 0.03 + Math.random() * 0.055;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowPointsMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 0.16,
    transparent: true,
    opacity: 0.85,
  });
  const snowSystem = new THREE.Points(snowGeo, snowPointsMat);
  scene.add(snowSystem);

  // 피날레 별빛 폭죽 파티클
  const burstCount = 160;
  const burstPos = new Float32Array(burstCount * 3);
  const burstVel = [];
  for (let i = 0; i < burstCount; i++) {
    burstPos[i * 3] = 0;
    burstPos[i * 3 + 1] = 9;
    burstPos[i * 3 + 2] = 0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    const spd = 2.5 + Math.random() * 4.5;
    burstVel.push({
      vx: Math.sin(phi) * Math.cos(theta) * spd,
      vy: Math.cos(phi) * spd + 1.5,
      vz: Math.sin(phi) * Math.sin(theta) * spd,
    });
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.25,
    transparent: true,
    opacity: 0,
  });
  const burstSystem = new THREE.Points(burstGeo, burstMat);
  scene.add(burstSystem);

  // 산타할아버지 & 루돌프 썰매 리그
  const santaRig = createSantaSleighRig();
  scene.add(santaRig.root);

  return {
    hemiLight,
    sunDirLight,
    moonDirLight,
    moonGroup,
    starMat,
    constellationGroups,
    auroraMesh,
    streetLamps,
    houseWindowMats,
    smokePuffs,
    trailLanterns,
    snowmanParts: { smScarf, smHat, smBird, smLantern },
    starMesh,
    ornamentGroup,
    npcs: [npcEunha, npcYuseong, npcOngi],
    guideArrow,
    guideOrb,
    snowSystem,
    snowGeo,
    snowSpeeds,
    maxSnow,
    burstSystem,
    burstGeo,
    burstPos,
    burstVel,
    burstMat,
    burstCount,
    santaRig,
  };
}