import * as THREE from "three";
import { createSmoothHumanMesh } from "./player.js";

export function setupPolice(scene, vehicles, player, audio) {
  let wantedLevel = 0;
  let wantedTimer = 0;

  // Mashinadan tushib o'q otuvchi politsiyachi xodim
  const copHuman = createSmoothHumanMesh({
    shirtColor: 0x2563eb,
    jacketColor: 0x0f172a,
    pantsColor: 0x0f172a,
  });
  copHuman.group.visible = false;
  scene.add(copHuman.group);

  let copOnFoot = false;
  let copShootCooldown = 0;
  const copBullets = [];

  function spawnCopBullet(fromPos, targetPos) {
    const dir = new THREE.Vector3().subVectors(targetPos, fromPos);
    dir.y = 0;
    if (dir.lengthSq() < 0.001) return;
    dir.normalize();

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xff3355 }),
    );
    mesh.position.set(fromPos.x, 1.35, fromPos.z);
    scene.add(mesh);

    copBullets.push({
      mesh,
      dir,
      life: 1.2,
      speed: 75,
    });
  }

  function updatePolice(
    dt,
    elapsed,
    targetPos,
    speedKmh,
    activeCar,
    firedShot,
    killedPedestrian,
  ) {
    // 1. Qoida: Odam o'ldirilsa darhol 3 yulduzli qidiruv!
    if (killedPedestrian) {
      wantedLevel = 3;
      wantedTimer = 25;
    } else if (firedShot) {
      wantedLevel = Math.min(3, Math.max(wantedLevel, 2));
      wantedTimer = 18;
    } else if (speedKmh > 125 && (!activeCar || !activeCar.isPolice)) {
      wantedLevel = Math.max(wantedLevel, speedKmh > 180 ? 2 : 1);
      wantedTimer = 14;
    } else if (wantedTimer > 0) {
      wantedTimer -= dt;
      if (wantedTimer <= 0) {
        wantedLevel = 0;
        copOnFoot = false;
        copHuman.group.visible = false;
      }
    }

    // Politsiya o'qlarini yangilash
    if (copShootCooldown > 0) copShootCooldown -= dt;
    for (let i = copBullets.length - 1; i >= 0; i--) {
      const b = copBullets[i];
      b.mesh.position.addScaledVector(b.dir, b.speed * dt);
      b.life -= dt;

      const distToPlayer = b.mesh.position.distanceTo(
        new THREE.Vector3(targetPos.x, 1.2, targetPos.z),
      );
      if (distToPlayer < 0.85) {
        const respawned = player.takeDamage(25);
        if (respawned) {
          wantedLevel = 0;
          copOnFoot = false;
          copHuman.group.visible = false;
        }
        scene.remove(b.mesh);
        copBullets.splice(i, 1);
        continue;
      }

      if (b.life <= 0) {
        scene.remove(b.mesh);
        copBullets.splice(i, 1);
      }
    }

    const copCar = vehicles.cars.find((c) => c.isPolice && c !== activeCar);

    if (wantedLevel > 0 && copCar) {
      const toPlayer = new THREE.Vector3().subVectors(
        targetPos,
        copCar.mesh.position,
      );
      toPlayer.y = 0;
      const dist = toPlayer.length();

      if (!copOnFoot) {
        if (dist > 9) {
          toPlayer.normalize();
          const chaseSpeed = wantedLevel >= 2 ? 36 : 28;
          const nx = copCar.mesh.position.x + toPlayer.x * chaseSpeed * dt;
          const nz = copCar.mesh.position.z + toPlayer.z * chaseSpeed * dt;
          const rad = copCar.radius || 2.15;

          const blockedX =
            vehicles.hitsObstacle(nx, copCar.mesh.position.z, rad) ||
            vehicles.hitsOtherCar(copCar, nx, copCar.mesh.position.z);
          const blockedZ =
            vehicles.hitsObstacle(copCar.mesh.position.x, nz, rad) ||
            vehicles.hitsOtherCar(copCar, copCar.mesh.position.x, nz);

          if (!blockedX) copCar.mesh.position.x = nx;
          if (!blockedZ) copCar.mesh.position.z = nz;
          copCar.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        } else if (wantedLevel >= 2 || dist < 16) {
          // Politsiyachi mashinadan tushadi!
          copOnFoot = true;
          copHuman.group.visible = true;
          copHuman.group.position.set(
            copCar.mesh.position.x - 2.2,
            0,
            copCar.mesh.position.z,
          );
        }
      } else {
        // Piyoda politsiyachi yaqinlashib o'q otadi
        const dirToPlayer = new THREE.Vector3().subVectors(
          targetPos,
          copHuman.group.position,
        );
        dirToPlayer.y = 0;
        const copDist = dirToPlayer.length();

        if (copDist > 0.01) {
          dirToPlayer.normalize();
          copHuman.group.rotation.y = Math.atan2(dirToPlayer.x, dirToPlayer.z);
        }

        if (copDist > 8.5) {
          const stepX = copHuman.group.position.x + dirToPlayer.x * 6.5 * dt;
          const stepZ = copHuman.group.position.z + dirToPlayer.z * 6.5 * dt;
          if (!player.hitsObstacle(stepX, copHuman.group.position.z))
            copHuman.group.position.x = stepX;
          if (!player.hitsObstacle(copHuman.group.position.x, stepZ))
            copHuman.group.position.z = stepZ;

          copHuman.leftLeg.rotation.x = Math.sin(elapsed * 12) * 0.55;
          copHuman.rightLeg.rotation.x = -Math.sin(elapsed * 12) * 0.55;
        } else {
          copHuman.leftLeg.rotation.x = 0;
          copHuman.rightLeg.rotation.x = 0;
        }

        copHuman.rightArm.rotation.x = -Math.PI / 2;

        if (copDist < 34 && copShootCooldown <= 0) {
          copShootCooldown = 0.75;
          spawnCopBullet(copHuman.group.position, targetPos);
          if (audio) audio.playShot(false);
        }
      }

      const flash = Math.sin(elapsed * 18) > 0;
      if (copCar.sirens) {
        copCar.sirens[0].visible = flash;
        copCar.sirens[1].visible = !flash;
      }
    }

    return {
      wantedLevel,
      mesh: copOnFoot ? copHuman.group : copCar ? copCar.mesh : null,
    };
  }

  return { updatePolice };
}
