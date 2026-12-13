import * as THREE from "three";
import { WORLD_LIMIT } from "./namangan-3d-city/world.js";

function createSmoothCarBody(length, width, height, radius, material) {
  const shape = new THREE.Shape();
  const hw = width / 2 - radius;
  const hl = length / 2 - radius;

  shape.moveTo(-hw, -hl - radius);
  shape.lineTo(hw, -hl - radius);
  shape.quadraticCurveTo(hw + radius, -hl - radius, hw + radius, -hl);
  shape.lineTo(hw + radius, hl);
  shape.quadraticCurveTo(hw + radius, hl + radius, hw, hl + radius);
  shape.lineTo(-hw, hl + radius);
  shape.quadraticCurveTo(-hw - radius, hl + radius, -hw - radius, hl);
  shape.lineTo(-hw - radius, -hl);
  shape.quadraticCurveTo(-hw - radius, -hl - radius, -hw, -hl - radius);

  const extrudeSettings = {
    steps: 1,
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 5,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function setupVehicles(scene, player, colliders, audio) {
  const cars = [];
  const smokeParticles = [];
  let activeCar = null;

  function buildVehicleMesh(type, bodyColor) {
    const group = new THREE.Group();

    const paintMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      metalness: type === "porsche_gold" ? 0.88 : 0.72,
      roughness: type === "porsche_gold" ? 0.14 : 0.18,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b132b,
      metalness: 0.92,
      roughness: 0.06,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.12,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.55,
    });

    let redSiren = null;
    let blueSiren = null;
    const wheelMeshes = [];

    if (type === "moto") {
      // SPORT MOTO (Mototsikl)
      const frame = createSmoothCarBody(1.85, 0.46, 0.34, 0.14, paintMat);
      frame.position.set(0, 0.58, 0);
      const seat = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, 0.55, 6, 12),
        blackMat,
      );
      seat.rotation.x = Math.PI / 2;
      seat.position.set(0, 0.88, -0.22);
      const handlebar = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.03, 0.68, 6, 12),
        chromeMat,
      );
      handlebar.rotation.z = Math.PI / 2;
      handlebar.position.set(0, 1.05, 0.45);
      const headLamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xe0f7ff }),
      );
      headLamp.position.set(0, 0.92, 0.95);

      group.add(frame, seat, handlebar, headLamp);

      const mWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 20);
      [0.72, -0.72].forEach((wz) => {
        const w = new THREE.Mesh(mWheelGeo, blackMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(0, 0.36, wz);
        group.add(w);
        wheelMeshes.push(w);
      });
    } else if (type === "bugatti") {
      // 1-MASHINA: BUGATTI CHIRON
      const chassis = createSmoothCarBody(4.95, 2.08, 0.38, 0.36, paintMat);
      chassis.position.y = 0.32;

      const sideArc = createSmoothCarBody(
        2.5,
        2.16,
        0.36,
        0.34,
        new THREE.MeshStandardMaterial({
          color: 0x111827,
          metalness: 0.7,
          roughness: 0.25,
        }),
      );
      sideArc.position.set(0, 0.34, -0.15);

      const cabin = createSmoothCarBody(2.1, 1.56, 0.36, 0.3, glassMat);
      cabin.position.set(0, 0.72, -0.18);

      // Taqa shaklidagi old panjara
      const horseshoe = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.16, 0.34, 6, 12),
        chromeMat,
      );
      horseshoe.position.set(0, 0.52, 2.52);

      // Orqa spoyler
      const wing = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.04, 1.55, 6, 12),
        blackMat,
      );
      wing.rotation.z = Math.PI / 2;
      wing.position.set(0, 0.88, -2.35);

      group.add(chassis, sideArc, cabin, horseshoe, wing);
    } else if (type === "porsche_gold") {
      // 2-MASHINA: PORSCHE 911 (GOLD / OLTIN RANG)
      const chassis = createSmoothCarBody(4.55, 1.94, 0.42, 0.34, paintMat);
      chassis.position.y = 0.34;

      const roofCurve = createSmoothCarBody(2.35, 1.54, 0.4, 0.32, paintMat);
      roofCurve.position.set(0, 0.74, -0.22);

      const glass = createSmoothCarBody(2.25, 1.58, 0.28, 0.3, glassMat);
      glass.position.set(0, 0.78, -0.22);

      // Dumaloq klassik Porsche faralar
      [-0.64, 0.64].forEach((fx) => {
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0xfffbeb }),
        );
        lamp.position.set(fx, 0.62, 2.24);
        group.add(lamp);
      });

      group.add(chassis, roofCurve, glass);
    } else if (type === "damas") {
      const lowerBody = createSmoothCarBody(3.75, 1.66, 0.62, 0.25, paintMat);
      lowerBody.position.y = 0.36;
      const upperCabin = createSmoothCarBody(3.25, 1.54, 0.66, 0.28, paintMat);
      upperCabin.position.set(0, 0.98, -0.14);
      const glassBand = createSmoothCarBody(3.32, 1.58, 0.42, 0.26, glassMat);
      glassBand.position.set(0, 1.06, -0.12);
      group.add(lowerBody, upperCabin, glassBand);
    } else {
      const isMalibu = type === "malibu";
      const width = isMalibu ? 2.02 : 1.88;
      const length = isMalibu ? 4.85 : 4.45;

      const chassis = createSmoothCarBody(length, width, 0.44, 0.34, paintMat);
      chassis.position.y = 0.38;
      const cabin = createSmoothCarBody(
        length * 0.52,
        width * 0.8,
        isMalibu ? 0.42 : 0.48,
        0.32,
        paintMat,
      );
      cabin.position.set(0, 0.82, -0.16);
      const windows = createSmoothCarBody(
        length * 0.54,
        width * 0.83,
        isMalibu ? 0.32 : 0.37,
        0.3,
        glassMat,
      );
      windows.position.set(0, 0.85, -0.16);
      group.add(chassis, cabin, windows);

      if (type === "police") {
        const stripe = createSmoothCarBody(
          length * 0.96,
          width + 0.04,
          0.16,
          0.34,
          new THREE.MeshStandardMaterial({ color: 0x0055ff }),
        );
        stripe.position.y = 0.52;
        const sirenBase = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.06, 0.85, 6, 12),
          blackMat,
        );
        sirenBase.rotation.z = Math.PI / 2;
        sirenBase.position.set(0, 1.38, -0.16);

        redSiren = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.065, 0.32, 6, 12),
          new THREE.MeshBasicMaterial({ color: 0xff0033 }),
        );
        redSiren.rotation.z = Math.PI / 2;
        redSiren.position.set(-0.24, 1.43, -0.16);

        blueSiren = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.065, 0.32, 6, 12),
          new THREE.MeshBasicMaterial({ color: 0x0099ff }),
        );
        blueSiren.rotation.z = Math.PI / 2;
        blueSiren.position.set(0.24, 1.43, -0.16);

        group.add(stripe, sirenBase, redSiren, blueSiren);
      }
    }

    if (type !== "moto") {
      const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 24);
      const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 16);
      const wheelX = type === "damas" ? 0.88 : 1.02;
      const wheelZ = type === "damas" ? 1.25 : 1.52;

      [
        [-wheelX, 0.4, wheelZ],
        [wheelX, 0.4, wheelZ],
        [-wheelX, 0.4, -wheelZ],
        [wheelX, 0.4, -wheelZ],
      ].forEach(([wx, wy, wz]) => {
        const tire = new THREE.Mesh(wheelGeo, blackMat);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(wx, wy, wz);

        const rim = new THREE.Mesh(rimGeo, chromeMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, wy, wz);

        group.add(tire, rim);
        wheelMeshes.push(tire);
      });
    }

    const zFront = type === "moto" ? 0.95 : 2.35;
    const headLightL = new THREE.SpotLight(0xffffff, 0, 55, Math.PI / 5, 0.4);
    headLightL.position.set(-0.5, 0.72, zFront);
    headLightL.target.position.set(-0.5, 0.2, zFront + 15);
    group.add(headLightL, headLightL.target);

    const headLightR = new THREE.SpotLight(0xffffff, 0, 55, Math.PI / 5, 0.4);
    headLightR.position.set(0.5, 0.72, zFront);
    headLightR.target.position.set(0.5, 0.2, zFront + 15);
    group.add(headLightR, headLightR.target);

    return {
      mesh: group,
      lights: [headLightL, headLightR],
      sirens: redSiren ? [redSiren, blueSiren] : null,
      wheels: wheelMeshes,
    };
  }

  // Garajdagi 2 ta mashina + 1 ta moto + shahar mashinalari
  const spawnConfigs = [
    {
      name: "Bugatti Chiron (Garaj #1)",
      type: "bugatti",
      color: 0x0ea5e9,
      x: 39.2,
      z: 30,
      rot: 0,
      maxSpeed: 72,
      ai: false,
      isPolice: false,
      radius: 2.25,
    },
    {
      name: "Porsche 911 Gold (Garaj #2)",
      type: "porsche_gold",
      color: 0xd4af37,
      x: 44.2,
      z: 30,
      rot: 0,
      maxSpeed: 66,
      ai: false,
      isPolice: false,
      radius: 2.15,
    },
    {
      name: "Sport Moto (Garaj Moto)",
      type: "moto",
      color: 0xff2a85,
      x: 41.6,
      z: 35.5,
      rot: 0,
      maxSpeed: 58,
      ai: false,
      isPolice: false,
      radius: 1.2,
    },

    {
      name: "Chevrolet Malibu 2 Turbo",
      type: "malibu",
      color: 0x11131a,
      x: 10,
      z: 32,
      rot: 0,
      maxSpeed: 60,
      ai: false,
      isPolice: false,
      radius: 2.2,
    },
    {
      name: "Chevrolet Gentra (Oq)",
      type: "gentra",
      color: 0xf8fafc,
      x: -14,
      z: 75,
      rot: Math.PI / 2,
      maxSpeed: 45,
      ai: false,
      isPolice: false,
      radius: 2.1,
    },
    {
      name: "O‘zbekiston YPX (Lacetti)",
      type: "police",
      color: 0xffffff,
      x: -24,
      z: 34,
      rot: 0.4,
      maxSpeed: 54,
      ai: false,
      isPolice: true,
      radius: 2.15,
    },
    {
      name: "Chevrolet Damas",
      type: "damas",
      color: 0xf1f5f9,
      x: 75,
      z: -30,
      rot: 0,
      maxSpeed: 35,
      ai: false,
      isPolice: false,
      radius: 1.85,
    },
    {
      name: "Chevrolet Cobalt (Kumush)",
      type: "cobalt",
      color: 0x94a3b8,
      x: -190,
      z: -75,
      rot: Math.PI / 2,
      maxSpeed: 44,
      ai: true,
      isPolice: false,
      radius: 2.1,
    },
    {
      name: "Chevrolet Nexia-3 (Qora)",
      type: "nexia",
      color: 0x1e293b,
      x: 190,
      z: 75,
      rot: -Math.PI / 2,
      maxSpeed: 43,
      ai: true,
      isPolice: false,
      radius: 2.1,
    },
    {
      name: "YPX Patrul Ekipaji",
      type: "police",
      color: 0xffffff,
      x: -75,
      z: -75,
      rot: 0,
      maxSpeed: 54,
      ai: false,
      isPolice: true,
      radius: 2.15,
    },
  ];

  spawnConfigs.forEach((cfg) => {
    const built = buildVehicleMesh(cfg.type, cfg.color);
    built.mesh.position.set(cfg.x, 0, cfg.z);
    built.mesh.rotation.y = cfg.rot;
    scene.add(built.mesh);

    cars.push({
      name: cfg.name,
      type: cfg.type,
      mesh: built.mesh,
      lights: built.lights,
      sirens: built.sirens,
      wheels: built.wheels,
      speed: 0,
      maxSpeed: cfg.maxSpeed,
      isAI: cfg.ai,
      isPolice: cfg.isPolice,
      radius: cfg.radius,
    });
  });

  function spawnDriftSmoke(car) {
    const backPos = new THREE.Vector3((Math.random() - 0.5) * 1.3, 0.25, -1.6)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), car.mesh.rotation.y)
      .add(car.mesh.position);

    const smoke = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.45,
      }),
    );
    smoke.position.copy(backPos);
    scene.add(smoke);
    smokeParticles.push({ mesh: smoke, life: 0.45 });
  }

  function toggleEnterExit(playerMesh) {
    if (activeCar) {
      const candidateOffsets = [
        new THREE.Vector3(-2.6, 0, 0),
        new THREE.Vector3(2.6, 0, 0),
        new THREE.Vector3(0, 0, -3.0),
        new THREE.Vector3(0, 0, 3.0),
      ];

      let placed = false;
      for (const off of candidateOffsets) {
        const rotated = off
          .clone()
          .applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            activeCar.mesh.rotation.y,
          );
        const testPos = activeCar.mesh.position.clone().add(rotated);
        if (!player.hitsObstacle(testPos.x, testPos.z)) {
          playerMesh.position.copy(testPos);
          placed = true;
          break;
        }
      }

      if (!placed) playerMesh.position.copy(activeCar.mesh.position);
      playerMesh.position.y = 0;
      playerMesh.visible = true;
      activeCar = null;
      return;
    }

    const nearest = getNearestCar(playerMesh.position, 5.5);
    if (nearest) {
      activeCar = nearest;
      activeCar.isAI = false;
      playerMesh.visible = false;
    }
  }

  function getNearestCar(pos, maxDist = 5.5) {
    let best = null;
    let bestDist = maxDist;
    for (let i = 0; i < cars.length; i++) {
      const d = pos.distanceTo(cars[i].mesh.position);
      if (d < bestDist) {
        bestDist = d;
        best = cars[i];
      }
    }
    return best;
  }

  function hitsObstacle(nx, nz, carRadius) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        nx + carRadius > c.minX &&
        nx - carRadius < c.maxX &&
        nz + carRadius > c.minZ &&
        nz - carRadius < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  function hitsOtherCar(currentCar, nx, nz) {
    for (let i = 0; i < cars.length; i++) {
      const other = cars[i];
      if (other === currentCar) continue;
      const minDist = (currentCar.radius || 2.1) + (other.radius || 2.1);
      const dist = Math.hypot(
        nx - other.mesh.position.x,
        nz - other.mesh.position.z,
      );
      if (dist < minDist) return true;
    }
    return false;
  }

  function updateVehicles(dt, keys, isNight, elapsed) {
    const flash = Math.sin(elapsed * 16) > 0;

    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const s = smokeParticles[i];
      s.life -= dt;
      s.mesh.position.y += dt * 1.1;
      s.mesh.scale.multiplyScalar(1.04);
      s.mesh.material.opacity = Math.max(0, s.life);
      if (s.life <= 0) {
        scene.remove(s.mesh);
        smokeParticles.splice(i, 1);
      }
    }

    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      const radius = car.radius || 2.1;

      const lightPower = isNight ? 14 : 0;
      car.lights[0].intensity = lightPower;
      car.lights[1].intensity = lightPower;

      if (car.sirens) {
        const sirenActive = car === activeCar || isNight;
        car.sirens[0].visible = sirenActive ? flash : true;
        car.sirens[1].visible = sirenActive ? !flash : true;
      }

      if (car === activeCar) {
        let throttle = 0;
        let steer = 0;
        if (keys["KeyW"] || keys["ArrowUp"]) throttle += 1;
        if (keys["KeyS"] || keys["ArrowDown"]) throttle -= 1;
        if (keys["KeyA"] || keys["ArrowLeft"]) steer += 1;
        if (keys["KeyD"] || keys["ArrowRight"]) steer -= 1;

        const isTurbo = keys["ShiftLeft"] || keys["ShiftRight"];
        const isBrake = keys["Space"];
        const topSpeed = isTurbo ? car.maxSpeed * 1.35 : car.maxSpeed;
        const accel = isTurbo ? 50 : 32;

        if (throttle > 0) {
          car.speed = Math.min(topSpeed, car.speed + accel * dt);
        } else if (throttle < 0) {
          car.speed = Math.max(-topSpeed * 0.45, car.speed - 34 * dt);
        } else {
          car.speed *= Math.pow(0.25, dt);
        }

        if (isBrake) {
          car.speed *= Math.pow(0.05, dt);
          if (Math.abs(car.speed) > 10 && steer !== 0) {
            spawnDriftSmoke(car);
          }
        }

        if (Math.abs(car.speed) > 0.6) {
          const dirSign = car.speed >= 0 ? 1 : -1;
          const turnRate =
            car.type === "moto" ? (isBrake ? 3.5 : 2.8) : isBrake ? 2.9 : 2.1;
          car.mesh.rotation.y += steer * turnRate * dirSign * dt;

          // Moto burilishda biroz yonboshlaydi
          if (car.type === "moto") {
            car.mesh.rotation.z = THREE.MathUtils.lerp(
              car.mesh.rotation.z,
              -steer * 0.25,
              dt * 8,
            );
          }
        } else if (car.type === "moto") {
          car.mesh.rotation.z = THREE.MathUtils.lerp(
            car.mesh.rotation.z,
            0,
            dt * 8,
          );
        }

        const vx = Math.sin(car.mesh.rotation.y) * car.speed * dt;
        const vz = Math.cos(car.mesh.rotation.y) * car.speed * dt;

        const nextX = THREE.MathUtils.clamp(
          car.mesh.position.x + vx,
          -WORLD_LIMIT + 6,
          WORLD_LIMIT - 6,
        );
        const nextZ = THREE.MathUtils.clamp(
          car.mesh.position.z + vz,
          -WORLD_LIMIT + 6,
          WORLD_LIMIT - 6,
        );

        const blockedX =
          hitsObstacle(nextX, car.mesh.position.z, radius) ||
          hitsOtherCar(car, nextX, car.mesh.position.z);
        const blockedZ =
          hitsObstacle(car.mesh.position.x, nextZ, radius) ||
          hitsOtherCar(car, car.mesh.position.x, nextZ);

        if (!blockedX) car.mesh.position.x = nextX;
        if (!blockedZ) car.mesh.position.z = nextZ;

        if (blockedX || blockedZ) {
          if (Math.abs(car.speed) > 12) audio.playCrash();
          car.speed = -car.speed * 0.2;
        }
      } else if (car.isAI) {
        car.speed = 16;
        const vx = Math.sin(car.mesh.rotation.y) * car.speed * dt;
        const vz = Math.cos(car.mesh.rotation.y) * car.speed * dt;
        const nextX = car.mesh.position.x + vx;
        const nextZ = car.mesh.position.z + vz;

        if (
          Math.abs(nextX) > 330 ||
          Math.abs(nextZ) > 330 ||
          hitsObstacle(nextX, nextZ, radius) ||
          hitsOtherCar(car, nextX, nextZ)
        ) {
          car.mesh.rotation.y += Math.PI / 2;
        } else {
          car.mesh.position.set(nextX, 0, nextZ);
        }
      } else {
        car.speed *= Math.pow(0.1, dt);
      }
    }

    return activeCar;
  }

  return {
    cars,
    toggleEnterExit,
    getNearestCar,
    updateVehicles,
    hitsObstacle,
    hitsOtherCar,
  };
}
