import * as THREE from "three";
import { createSmoothHumanMesh } from "./player.js";

export function setupPedestrians(scene, colliders) {
  const npcs = [];
  const outfits = [
    { shirtColor: 0x00f0ff, jacketColor: 0x334155, pantsColor: 0x1e293b },
    { shirtColor: 0xffbe0b, jacketColor: 0x475569, pantsColor: 0x0f172a },
    { shirtColor: 0x06d6a0, jacketColor: 0x2b2d42, pantsColor: 0x1d3557 },
    { shirtColor: 0xff5ebc, jacketColor: 0x3d348b, pantsColor: 0x22223b },
    { shirtColor: 0xf97316, jacketColor: 0x1e293b, pantsColor: 0x334155 },
    { shirtColor: 0x38bdf8, jacketColor: 0x1e1b4b, pantsColor: 0x0f172a },
  ];

  // 36 ta keng taqsimlangan nuqta
  const spawnSpots = [
    [16, 12],
    [-18, 14],
    [24, -18],
    [-22, -20],
    [10, -24],
    [-12, 24],
    [62, 42],
    [-62, -40],
    [88, 60],
    [-88, 60],
    [64, -64],
    [-64, 64],
    [140, -62],
    [-140, 62],
    [62, 160],
    [-62, -160],
    [175, 62],
    [-175, -62],
    [205, -175],
    [-205, 175],
    [175, -205],
    [-175, 205],
    [295, 62],
    [-295, -62],
    [62, 295],
    [-62, -295],
    [120, 120],
    [-120, -120],
    [120, -120],
    [-120, 120],
    [240, -120],
    [-240, 120],
    [-120, 240],
    [120, -240],
    [280, 280],
    [-280, -280],
  ];

  spawnSpots.forEach(([sx, sz], idx) => {
    const human = createSmoothHumanMesh(outfits[idx % outfits.length]);
    human.group.position.set(sx, 0, sz);
    human.group.rotation.y = (idx * Math.PI) / 3;
    scene.add(human.group);

    npcs.push({
      ...human,
      hp: 100,
      alive: true,
      walkPhase: idx * 1.2,
      panicTimer: 0,
    });
  });

  function isBlocked(nx, nz) {
    if (Math.abs(nx) > 395 || Math.abs(nz) > 395) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        nx + 0.5 > c.minX &&
        nx - 0.5 < c.maxX &&
        nz + 0.5 > c.minZ &&
        nz - 0.5 < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  function checkBulletHit(bulletPos, damage) {
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      if (!npc.alive) continue;

      const dx = bulletPos.x - npc.group.position.x;
      const dz = bulletPos.z - npc.group.position.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < 0.75 && bulletPos.y >= 0.2 && bulletPos.y <= 2.2) {
        npc.hp -= damage;
        npc.panicTimer = 5.0;
        if (npc.hp <= 0) {
          npc.alive = false;
          npc.group.visible = false;
          return { hit: true, killed: true };
        }
        return { hit: true, killed: false };
      }
    }
    return null;
  }

  function updatePedestrians(dt, dangerPos, isPanic) {
    for (let i = 0; i < npcs.length; i++) {
      const npc = npcs[i];
      if (!npc.alive) continue;

      const distDanger = npc.group.position.distanceTo(dangerPos);

      if (isPanic && distDanger < 38) {
        npc.panicTimer = 4.5;
        const away = new THREE.Vector3().subVectors(
          npc.group.position,
          dangerPos,
        );
        npc.group.rotation.y = Math.atan2(away.x, away.z);
      }

      if (npc.panicTimer > 0) npc.panicTimer -= dt;
      const speed = npc.panicTimer > 0 ? 7.6 : 2.4;

      const vx = Math.sin(npc.group.rotation.y) * speed * dt;
      const vz = Math.cos(npc.group.rotation.y) * speed * dt;
      const nx = npc.group.position.x + vx;
      const nz = npc.group.position.z + vz;

      if (isBlocked(nx, nz)) {
        npc.group.rotation.y += Math.PI * 0.65;
      } else {
        npc.group.position.set(nx, 0, nz);
      }

      npc.walkPhase += dt * (npc.panicTimer > 0 ? 14 : 6);
      npc.leftLeg.rotation.x = Math.sin(npc.walkPhase) * 0.5;
      npc.rightLeg.rotation.x = -Math.sin(npc.walkPhase) * 0.5;
      npc.leftArm.rotation.x = -Math.sin(npc.walkPhase) * 0.4;
      npc.rightArm.rotation.x = Math.sin(npc.walkPhase) * 0.4;
    }
  }

  return { updatePedestrians, checkBulletHit };
}
