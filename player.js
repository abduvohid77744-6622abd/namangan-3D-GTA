import * as THREE from "three";
import { WORLD_LIMIT } from "./world.js";

export const HOME_SPAWN = { x: 34, y: 0, z: 42 };

export function createSmoothHumanMesh({
  shirtColor = 0xff2a85,
  jacketColor = 0x1e293b,
  pantsColor = 0x263859,
  skinColor = 0xe6b48a,
} = {}) {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.55,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1b1716,
    roughness: 0.75,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: jacketColor,
    roughness: 0.5,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.45,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: pantsColor,
    roughness: 0.65,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
  });

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.66;

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.155, 24, 24),
    skinMat,
  );
  skull.scale.set(0.92, 1.08, 0.98);
  skull.castShadow = true;
  headGroup.add(skull);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.162, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hair.position.set(0, 0.02, -0.01);
  hair.rotation.x = -0.15;
  headGroup.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const leftEye = new THREE.Mesh(
    new THREE.SphereGeometry(0.019, 10, 10),
    eyeMat,
  );
  leftEye.position.set(-0.052, 0.02, 0.145);
  const rightEye = new THREE.Mesh(
    new THREE.SphereGeometry(0.019, 10, 10),
    eyeMat,
  );
  rightEye.position.set(0.052, 0.02, 0.145);
  headGroup.add(leftEye, rightEye);

  const neck = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.06, 0.08, 8, 16),
    skinMat,
  );
  neck.position.y = 1.48;
  group.add(neck, headGroup);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.19, 0.36, 12, 24),
    jacketMat,
  );
  torso.scale.set(1.15, 1, 0.68);
  torso.position.y = 1.18;
  torso.castShadow = true;
  group.add(torso);

  const innerShirt = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.34, 8, 16),
    shirtMat,
  );
  innerShirt.position.set(0, 1.18, 0.06);
  group.add(innerShirt);

  const pelvis = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.165, 0.1, 10, 20),
    pantsMat,
  );
  pelvis.scale.set(1.12, 1, 0.72);
  pelvis.position.y = 0.85;
  group.add(pelvis);

  function createSmoothArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.26, 1.38, 0);

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.058, 0.2, 8, 16),
      jacketMat,
    );
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.046, 0.2, 8, 16),
      skinMat,
    );
    forearm.position.y = -0.38;
    forearm.castShadow = true;

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 12, 12),
      skinMat,
    );
    hand.position.y = -0.53;

    shoulderPivot.add(upperArm, forearm, hand);
    group.add(shoulderPivot);
    return shoulderPivot;
  }

  const leftArm = createSmoothArm(-1);
  const rightArm = createSmoothArm(1);

  function createSmoothLeg(side) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.105, 0.78, 0);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.078, 0.26, 8, 16),
      pantsMat,
    );
    thigh.position.y = -0.19;
    thigh.castShadow = true;

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.064, 0.26, 8, 16),
      pantsMat,
    );
    shin.position.y = -0.51;
    shin.castShadow = true;

    const shoe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.12, 8, 14),
      shoeMat,
    );
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.73, 0.04);
    shoe.castShadow = true;

    hipPivot.add(thigh, shin, shoe);
    group.add(hipPivot);
    return hipPivot;
  }

  const leftLeg = createSmoothLeg(-1);
  const rightLeg = createSmoothLeg(1);

  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

export function setupPlayer(scene, colliders, audio) {
  const human = createSmoothHumanMesh({
    shirtColor: 0xff2a85,
    jacketColor: 0x1e293b,
    pantsColor: 0x263859,
  });
  const { group, leftArm, rightArm, leftLeg, rightLeg } = human;

  const gunMetal = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.85,
    roughness: 0.2,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x7c3f1d,
    roughness: 0.55,
  });
  const tacticalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.7,
    roughness: 0.3,
  });

  // 1. Pistolet (Makarov & Deagle)
  const pistolGroup = new THREE.Group();
  const pBarrel = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.022, 0.18, 6, 12),
    gunMetal,
  );
  pBarrel.rotation.x = Math.PI / 2;
  pBarrel.position.set(0, -0.53, 0.12);
  const pGrip = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.02, 0.08, 6, 12),
    gunMetal,
  );
  pGrip.position.set(0, -0.58, 0.03);
  pGrip.rotation.x = 0.25;
  pistolGroup.add(pBarrel, pGrip);
  pistolGroup.visible = false;
  rightArm.add(pistolGroup);

  // 2. AK-47 Avtomat
  const rifleGroup = new THREE.Group();
  const rBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.03, 0.34, 6, 12),
    gunMetal,
  );
  rBody.rotation.x = Math.PI / 2;
  rBody.position.set(0, -0.53, 0.18);
  const rBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.3, 10),
    gunMetal,
  );
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, -0.52, 0.48);
  const rStock = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.028, 0.16, 6, 12),
    woodMat,
  );
  rStock.rotation.x = Math.PI / 2;
  rStock.position.set(0, -0.55, -0.09);
  const rMag = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.022, 0.12, 6, 12),
    gunMetal,
  );
  rMag.position.set(0, -0.62, 0.22);
  rMag.rotation.x = 0.35;
  rifleGroup.add(rBody, rBarrel, rStock, rMag);
  rifleGroup.visible = false;
  rightArm.add(rifleGroup);

  // 3. Taktik M4 / Snayper
  const sniperGroup = new THREE.Group();
  const sBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.028, 0.42, 6, 12),
    tacticalMat,
  );
  sBody.rotation.x = Math.PI / 2;
  sBody.position.set(0, -0.53, 0.22);
  const sBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10),
    gunMetal,
  );
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, -0.52, 0.56);
  const sScope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.18, 10),
    gunMetal,
  );
  sScope.rotation.x = Math.PI / 2;
  sScope.position.set(0, -0.47, 0.18);
  sniperGroup.add(sBody, sBarrel, sScope);
  sniperGroup.visible = false;
  rightArm.add(sniperGroup);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd166 }),
  );
  muzzleFlash.position.set(0, -0.52, 0.68);
  muzzleFlash.visible = false;
  rightArm.add(muzzleFlash);

  // Har yangilanganda uyda paydo bo'lish
  group.position.set(HOME_SPAWN.x, HOME_SPAWN.y, HOME_SPAWN.z);
  scene.add(group);

  const weapons = [
    { name: "Qo'lsiz", fireRate: 0, speed: 0, isHeavy: false },
    { name: "Makarov Pistolet", fireRate: 0.28, speed: 135, isHeavy: false },
    { name: "Desert Eagle .50", fireRate: 0.42, speed: 160, isHeavy: true },
    { name: "AK-47 Avtomat", fireRate: 0.11, speed: 150, isHeavy: true },
    { name: "Taktik M4 / Snayper", fireRate: 0.18, speed: 185, isHeavy: true },
  ];

  let currentWeaponIdx = 0;
  let isAiming = false;
  let fireCooldown = 0;
  let flashTimer = 0;
  let health = 100;
  const bullets = [];
  const sparks = [];

  function applyWeaponVisuals() {
    pistolGroup.visible = currentWeaponIdx === 1 || currentWeaponIdx === 2;
    rifleGroup.visible = currentWeaponIdx === 3;
    sniperGroup.visible = currentWeaponIdx === 4;
    if (currentWeaponIdx === 0) isAiming = false;
  }

  function cycleWeapon() {
    currentWeaponIdx = (currentWeaponIdx + 1) % weapons.length;
    applyWeaponVisuals();
  }

  function setAiming(state) {
    isAiming = currentWeaponIdx === 0 ? false : state;
  }

  function spawnSpark(pos) {
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff9f1c,
        transparent: true,
        opacity: 0.9,
      }),
    );
    spark.position.copy(pos);
    scene.add(spark);
    sparks.push({ mesh: spark, life: 0.18 });
  }

  function shoot() {
    if (currentWeaponIdx === 0 || fireCooldown > 0) return false;

    const w = weapons[currentWeaponIdx];
    fireCooldown = w.fireRate;
    flashTimer = 0.06;
    muzzleFlash.visible = true;

    audio.playShot(w.isHeavy);

    const startPos = new THREE.Vector3(0, 1.32, 0.78)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), group.rotation.y)
      .add(group.position);

    const dir = new THREE.Vector3(
      Math.sin(group.rotation.y),
      0,
      Math.cos(group.rotation.y),
    ).normalize();

    const bulletMesh = new THREE.Mesh(
      new THREE.SphereGeometry(w.isHeavy ? 0.095 : 0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: w.isHeavy ? 0xff7b00 : 0xffe600 }),
    );
    bulletMesh.position.copy(startPos);
    scene.add(bulletMesh);

    bullets.push({
      mesh: bulletMesh,
      dir,
      life: 1.15,
      speed: w.speed,
      damage: w.isHeavy ? 100 : 50,
    });

    return true;
  }

  function takeDamage(amount) {
    health = Math.max(0, health - amount);
    if (health <= 0) {
      respawnAtHome();
      return true; // Qahramon halok bo'lib uyda qayta tug'ildi
    }
    return false;
  }

  function respawnAtHome() {
    health = 100;
    group.position.set(HOME_SPAWN.x, HOME_SPAWN.y, HOME_SPAWN.z);
    group.rotation.y = Math.PI;
    group.visible = true;
  }

  const PLAYER_RADIUS = 0.52;

  function hitsObstacle(nx, nz) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        nx + PLAYER_RADIUS > c.minX &&
        nx - PLAYER_RADIUS < c.maxX &&
        nz + PLAYER_RADIUS > c.minZ &&
        nz - PLAYER_RADIUS < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  function hitsBulletObstacle(bx, bz) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (bx > c.minX && bx < c.maxX && bz > c.minZ && bz < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  let velocityY = 0;
  let isGrounded = true;
  let walkCycle = 0;

  function updatePlayer(dt, keys, isMouseDown, pedestrians) {
    if (fireCooldown > 0) fireCooldown -= dt;
    if (flashTimer > 0) {
      flashTimer -= dt;
      if (flashTimer <= 0) muzzleFlash.visible = false;
    }

    let firedThisFrame = false;
    let killedPedestrian = false;

    if (isMouseDown && currentWeaponIdx > 0) {
      firedThisFrame = shoot();
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.mesh.position.addScaledVector(b.dir, b.speed * dt);
      b.life -= dt;

      let hitSomething = hitsBulletObstacle(
        b.mesh.position.x,
        b.mesh.position.z,
      );

      // Piyodaga tegishini tekshirish
      if (!hitSomething && pedestrians) {
        const hitNpc = pedestrians.checkBulletHit(b.mesh.position, b.damage);
        if (hitNpc) {
          hitSomething = true;
          if (hitNpc.killed) {
            killedPedestrian = true;
          }
        }
      }

      if (b.life <= 0 || hitSomething) {
        if (hitSomething) spawnSpark(b.mesh.position);
        scene.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      s.mesh.scale.multiplyScalar(1.08);
      s.mesh.material.opacity = Math.max(0, s.life * 5);
      if (s.life <= 0) {
        scene.remove(s.mesh);
        sparks.splice(i, 1);
      }
    }

    let moveForward = 0;
    let turn = 0;

    if (keys["KeyW"] || keys["ArrowUp"]) moveForward += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) moveForward -= 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) turn += 1;
    if (keys["KeyD"] || keys["ArrowRight"]) turn -= 1;

    group.rotation.y += turn * (isAiming ? 2.1 : 3.0) * dt;

    const isSprinting = (keys["ShiftLeft"] || keys["ShiftRight"]) && !isAiming;
    const speed = isAiming ? 5.5 : isSprinting ? 16 : 8.5;
    const isMoving = moveForward !== 0;

    if (isMoving) {
      const dirX = Math.sin(group.rotation.y) * moveForward;
      const dirZ = Math.cos(group.rotation.y) * moveForward;

      const nextX = THREE.MathUtils.clamp(
        group.position.x + dirX * speed * dt,
        -WORLD_LIMIT + 4,
        WORLD_LIMIT - 4,
      );
      const nextZ = THREE.MathUtils.clamp(
        group.position.z + dirZ * speed * dt,
        -WORLD_LIMIT + 4,
        WORLD_LIMIT - 4,
      );

      if (!hitsObstacle(nextX, group.position.z)) group.position.x = nextX;
      if (!hitsObstacle(group.position.x, nextZ)) group.position.z = nextZ;

      walkCycle += dt * (isSprinting ? 14 : 9);
      leftLeg.rotation.x = Math.sin(walkCycle) * 0.65;
      rightLeg.rotation.x = -Math.sin(walkCycle) * 0.65;

      if (currentWeaponIdx === 0) {
        leftArm.rotation.x = -Math.sin(walkCycle) * 0.55;
        rightArm.rotation.x = Math.sin(walkCycle) * 0.55;
      }
    } else {
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      if (currentWeaponIdx === 0) {
        leftArm.rotation.x = 0;
        rightArm.rotation.x = 0;
      }
    }

    if (currentWeaponIdx > 0) {
      rightArm.rotation.x =
        isAiming || isMouseDown ? -Math.PI / 2 : -Math.PI / 3.2;
      leftArm.rotation.x =
        isAiming && currentWeaponIdx >= 3 ? -Math.PI / 2.4 : 0;
    }

    if (keys["Space"] && isGrounded) {
      velocityY = 9.2;
      isGrounded = false;
    }

    if (!isGrounded) {
      velocityY -= 24 * dt;
      group.position.y += velocityY * dt;
      if (group.position.y <= 0) {
        group.position.y = 0;
        velocityY = 0;
        isGrounded = true;
      }
    }

    return {
      isMoving,
      speed: isMoving ? speed : 0,
      weaponName: weapons[currentWeaponIdx].name,
      isAiming,
      firedThisFrame,
      killedPedestrian,
      health,
    };
  }

  return {
    mesh: group,
    updatePlayer,
    cycleWeapon,
    setAiming,
    shoot,
    hitsObstacle,
    takeDamage,
    respawnAtHome,
  };
}
