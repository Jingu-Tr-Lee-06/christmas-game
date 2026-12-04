import * as THREE from 'three';

/**
 * 3D 인간형 캐릭터 생성 (플레이어, 동시 접속자, 마을 NPC 공용)
 */
export function createHumanCharacter({
  coatColor = 0x1e293b,
  scarfColor = 0xdc2626,
  hatColor = 0x991b1b,
  skinColor = 0xfde6d8,
  hasAuraLight = false,
} = {}) {
  const root = new THREE.Group();

  // 발밑 부드러운 접지 그림자 원반
  const shadowGeo = new THREE.CircleGeometry(0.45, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x020617,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x291509, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.8 });

  // 다리 관절 피벗
  const createLeg = (xOffset) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.72, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.48, 12), pantsMat);
    thigh.position.y = -0.24;
    legPivot.add(thigh);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.22, 0.28), bootMat);
    boot.position.set(0, -0.58, 0.04);
    legPivot.add(boot);

    return legPivot;
  };

  const leftLeg = createLeg(-0.15);
  const rightLeg = createLeg(0.15);
  bodyPivot.add(leftLeg, rightLeg);

  // 상체 겨울 코트
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.76, 16), coatMat);
  torso.position.y = 1.08;
  bodyPivot.add(torso);

  // 금장 코트 단추
  const btnMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.6,
    roughness: 0.3,
  });
  [1.22, 1.05, 0.88].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), btnMat);
    btn.position.set(0, by, 0.27);
    bodyPivot.add(btn);
  });

  // 목도리 칼라 & 뒤로 펄럭이는 목도리 자락
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.075, 10, 20), scarfMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.46;
  bodyPivot.add(collar);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.05), scarfMat);
  scarfTail.position.set(0.14, 1.24, -0.22);
  scarfTail.rotation.x = 0.22;
  bodyPivot.add(scarfTail);

  // 팔 관절 피벗
  const createArm = (xOffset) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.38, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.48, 12), coatMat);
    sleeve.position.y = -0.24;
    armPivot.add(sleeve);

    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), scarfMat);
    mitten.position.y = -0.5;
    armPivot.add(mitten);

    return armPivot;
  };

  const leftArm = createArm(-0.33);
  const rightArm = createArm(0.33);
  bodyPivot.add(leftArm, rightArm);

  // 머리 & 겨울 비니 모자
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.68, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 18), skinMat);
  headPivot.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
  leftEye.position.set(-0.075, 0.02, 0.2);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), eyeMat);
  rightEye.position.set(0.075, 0.02, 0.2);
  headPivot.add(leftEye, rightEye);

  const beanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.232, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hatMat
  );
  beanie.position.y = 0.02;
  beanie.rotation.x = -0.15;
  headPivot.add(beanie);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.042, 10, 22), scarfMat);
  rim.rotation.x = Math.PI / 2 - 0.15;
  rim.position.set(0, 0.04, -0.02);
  headPivot.add(rim);

  const pom = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  pom.position.set(0, 0.26, -0.06);
  headPivot.add(pom);

  bodyPivot.add(headPivot);

  if (hasAuraLight) {
    const auraLight = new THREE.PointLight(0xffedd5, 1.35, 8.5, 1.6);
    auraLight.position.set(0.35, 1.1, 0.35);
    root.add(auraLight);
  }

  return {
    root,
    bodyPivot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headPivot,
    scarfTail,
  };
}

/**
 * 인간형 캐릭터 걷기 / 달리기 / 점프 / 대기 프로시저럴 애니메이션
 */
export function animateHumanCharacter(
  rig,
  { isMoving = false, isSprinting = false, isGrounded = true, walkCycle = 0, elapsed = 0 }
) {
  if (!rig) return;

  if (isMoving && isGrounded) {
    const swing = Math.sin(walkCycle) * (isSprinting ? 0.78 : 0.52);
    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    rig.leftArm.rotation.x = -swing * 0.85;
    rig.rightArm.rotation.x = swing * 0.85;
    rig.bodyPivot.position.y = Math.abs(Math.cos(walkCycle)) * 0.07;
    rig.bodyPivot.rotation.x = isSprinting ? 0.14 : 0.05;
    rig.scarfTail.rotation.x =
      0.25 + (isSprinting ? 0.48 : 0.2) + Math.sin(elapsed * 8) * 0.08;
  } else if (!isGrounded) {
    rig.leftLeg.rotation.x = 0.36;
    rig.rightLeg.rotation.x = -0.26;
    rig.leftArm.rotation.x = -0.45;
    rig.rightArm.rotation.x = -0.45;
    rig.scarfTail.rotation.x = 0.52;
  } else {
    rig.leftLeg.rotation.x *= 0.85;
    rig.rightLeg.rotation.x *= 0.85;
    rig.leftArm.rotation.x *= 0.85;
    rig.rightArm.rotation.x *= 0.85;
    rig.bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.02;
    rig.bodyPivot.rotation.x *= 0.85;
    rig.scarfTail.rotation.x = 0.22 + Math.sin(elapsed * 2.4) * 0.04;
  }
}

/**
 * 밤하늘을 날아다니는 산타할아버지 & 루돌프 썰매 3D 모델 생성
 */
export function createSantaSleighRig() {
  const root = new THREE.Group();
  root.visible = false;

  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.75,
    roughness: 0.25,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
  const brownMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

  // 1. 썰매 본체 & 금빛 썰매 날 (+Z 방향이 전방)
  const sleighGroup = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 1.85), redMat);
  body.position.y = 0.48;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.1, 1.92), goldMat);
  trim.position.y = 0.78;
  sleighGroup.add(body, trim);

  [-0.52, 0.52].forEach((rx) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.35), goldMat);
    runner.position.set(rx, 0.08, 0.12);
    const tip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16, Math.PI), goldMat);
    tip.rotation.y = Math.PI / 2;
    tip.position.set(rx, 0.28, 1.28);
    sleighGroup.add(runner, tip);
  });

  // 2. 선물 보따리
  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
  );
  sack.position.set(0, 0.95, -0.45);
  sleighGroup.add(sack);

  // 3. 산타할아버지
  const santa = new THREE.Group();
  santa.position.set(0, 0.85, 0.25);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.68, 14), redMat);
  torso.position.y = 0.32;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde6d8 })
  );
  head.position.y = 0.82;
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 12), whiteMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.68, 0.14);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.44, 14), redMat);
  hat.position.set(0, 1.08, -0.04);
  hat.rotation.x = -0.25;
  const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
  hatPom.position.set(0, 1.28, -0.14);
  santa.add(torso, head, beard, hat, hatPom);
  sleighGroup.add(santa);

  root.add(sleighGroup);

  // 4. 앞장서 달리는 루돌프 2마리 & 빛나는 빨간 코
  const reindeers = [];
  [2.5, 4.1].forEach((zPos, idx) => {
    const rGroup = new THREE.Group();
    rGroup.position.set(0, 0.42, zPos);

    const rBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.88), brownMat);
    rBody.position.y = 0.32;
    const rNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.44, 10), brownMat);
    rNeck.position.set(0, 0.62, 0.36);
    rNeck.rotation.x = 0.35;
    const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), brownMat);
    rHead.position.set(0, 0.82, 0.48);

    // 뿔
    [-0.09, 0.09].forEach((ax) => {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 6), goldMat);
      antler.position.set(ax, 1.02, 0.44);
      antler.rotation.z = ax * 1.8;
      rGroup.add(antler);
    });

    // 선두 루돌프의 빛나는 빨간 코
    if (idx === 1) {
      const redNose = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xff2a2a })
      );
      redNose.position.set(0, 0.82, 0.66);
      rGroup.add(redNose);
    }

    rGroup.add(rBody, rNeck, rHead);
    root.add(rGroup);
    reindeers.push(rGroup);
  });

  // 금빛 고삐 연결선
  const reinLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 3.8), goldMat);
  reinLine.position.set(0, 0.92, 2.2);
  root.add(reinLine);

  // 산타 썰매 주변을 감싸는 따뜻한 황금 후광 라이트
  const santaLight = new THREE.PointLight(0xfef08a, 3.5, 22, 1.3);
  santaLight.position.set(0, 1.2, 1.5);
  root.add(santaLight);

  return {
    root,
    sleighGroup,
    reindeers,
  };
}

/**
 * 산타 썰매 비행 중 루돌프 도약 & 썰매 흔들림 애니메이션
 */
export function animateSantaSleigh(santaRig, elapsed) {
  if (!santaRig || !santaRig.root.visible) return;
  santaRig.sleighGroup.rotation.z = Math.sin(elapsed * 3.5) * 0.06;
  santaRig.reindeers.forEach((r, idx) => {
    r.position.y = 0.42 + Math.sin(elapsed * 7.5 + idx * 1.1) * 0.16;
    r.rotation.x = Math.cos(elapsed * 7.5 + idx * 1.1) * 0.12;
  });
}