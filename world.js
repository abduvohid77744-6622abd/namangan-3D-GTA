import * as THREE from "three";

export const WORLD_LIMIT = 430;

function createWindowTexture(baseHex, glowHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 256);

  for (let y = 12; y < 244; y += 22) {
    for (let x = 10; x < 118; x += 22) {
      const lit = Math.random() > 0.35;
      ctx.fillStyle = lit ? glowHex : "#141824";
      ctx.fillRect(x, y, 13, 14);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createNeonSignTexture(text, bgColor, textColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = textColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = textColor;
  ctx.font = "bold 48px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);

  return new THREE.CanvasTexture(canvas);
}

export function buildWorld(scene) {
  const streetLights = [];
  const trafficLights = [];
  const colliders = [];

  function addBoxCollider(x, z, halfW, halfD) {
    colliders.push({
      minX: x - halfW,
      maxX: x + halfW,
      minZ: z - halfD,
      maxZ: z + halfD,
    });
  }

  // 1. Namangan shahar zamini
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 1000),
    new THREE.MeshStandardMaterial({ color: 0x242836, roughness: 0.88 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 2. Bobur Bog'i
  const park = new THREE.Mesh(
    new THREE.BoxGeometry(110, 0.2, 110),
    new THREE.MeshStandardMaterial({ color: 0x2b6e3f, roughness: 0.85 }),
  );
  park.position.set(0, 0.1, 0);
  park.receiveShadow = true;
  scene.add(park);

  const pathMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.7,
  });
  const pathH = new THREE.Mesh(new THREE.BoxGeometry(108, 0.24, 8), pathMat);
  const pathV = new THREE.Mesh(new THREE.BoxGeometry(8, 0.24, 108), pathMat);
  scene.add(pathH, pathV);

  // Favvora
  const fountainBase = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 13, 1.1, 32),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8 }),
  );
  fountainBase.position.y = 0.55;
  fountainBase.castShadow = true;
  scene.add(fountainBase);
  addBoxCollider(0, 0, 12.6, 12.6);

  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 1.2, 32),
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x006688,
      roughness: 0.15,
    }),
  );
  fountainWater.position.y = 0.6;
  scene.add(fountainWater);

  const jet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 2.2, 7.5, 16),
    new THREE.MeshStandardMaterial({
      color: 0x80f5ff,
      emissive: 0x00b8d4,
      transparent: true,
      opacity: 0.78,
    }),
  );
  jet.position.y = 4.2;
  scene.add(jet);

  // 2.5 SIZNING UYINGIZ VA GARAJINGIZ (x: 34, z: 34)
  const homeYard = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.25, 26),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }),
  );
  homeYard.position.set(34, 0.12, 34);
  homeYard.receiveShadow = true;
  scene.add(homeYard);

  // Uy binosi (orqa-chap qismda)
  const houseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11, 7.5, 10),
    new THREE.MeshStandardMaterial({
      map: createWindowTexture("#2a1f3d", "#00f0ff"),
      roughness: 0.45,
      metalness: 0.25,
    }),
  );
  houseMesh.position.set(29, 3.75, 29);
  houseMesh.castShadow = true;
  houseMesh.receiveShadow = true;
  scene.add(houseMesh);
  addBoxCollider(29, 29, 5.5, 5.0);

  // Uy tomida "MENING UYIM" neon peshtaxtasi
  const myHomeSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 2.1),
    new THREE.MeshBasicMaterial({
      map: createNeonSignTexture("MENING UYIM", "#160b29", "#00f0ff"),
    }),
  );
  myHomeSign.position.set(29, 8.6, 34.1);
  scene.add(myHomeSign);

  // Garaj binosi (uy yonida, ochiq oldi bilan)
  const garageWallMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
  });
  const garageRoof = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.5, 14),
    garageWallMat,
  );
  garageRoof.position.set(41.5, 4.3, 31);
  garageRoof.castShadow = true;

  const garageBack = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 4.1, 0.5),
    garageWallMat,
  );
  garageBack.position.set(41.5, 2.05, 24.2);

  const garageLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 4.1, 13.6),
    garageWallMat,
  );
  garageLeft.position.set(35.2, 2.05, 31);
  addBoxCollider(35.2, 31, 0.35, 6.8);

  const garageRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 4.1, 13.6),
    garageWallMat,
  );
  garageRight.position.set(47.8, 2.05, 31);
  addBoxCollider(47.8, 31, 0.35, 6.8);

  addBoxCollider(41.5, 24.2, 6.3, 0.35);
  scene.add(garageRoof, garageBack, garageLeft, garageRight);

  const garageSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.7),
    new THREE.MeshBasicMaterial({
      map: createNeonSignTexture("VIP GARAJ", "#1f0c2e", "#ff5ebc"),
    }),
  );
  garageSign.position.set(41.5, 5.2, 38.1);
  scene.add(garageSign);

  // 3. Shohko'chalar + Zebra + Svetoforlar
  const roadCoords = [-320, -190, -75, 75, 190, 320];
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x161822,
    roughness: 0.58,
    metalness: 0.15,
  });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  roadCoords.forEach((coord) => {
    const roadX = new THREE.Mesh(new THREE.BoxGeometry(840, 0.16, 22), roadMat);
    roadX.position.set(0, 0.08, coord);
    roadX.receiveShadow = true;
    scene.add(roadX);

    const roadZ = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 840), roadMat);
    roadZ.position.set(coord, 0.08, 0);
    roadZ.receiveShadow = true;
    scene.add(roadZ);

    for (let p = -400; p <= 400; p += 24) {
      const dashX = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.2, 0.45),
        lineMat,
      );
      dashX.position.set(p, 0.11, coord);
      scene.add(dashX);

      const dashZ = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.2, 10),
        lineMat,
      );
      dashZ.position.set(coord, 0.11, p);
      scene.add(dashZ);
    }
  });

  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.7,
  });
  [-190, -75, 75, 190].forEach((ix) => {
    [-190, -75, 75, 190].forEach((iz) => {
      for (let s = -8; s <= 8; s += 3.2) {
        const z1 = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 0.21, 1.4),
          zebraMat,
        );
        z1.position.set(ix + 13.5, 0.11, iz + s);
        const z2 = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.21, 3.2),
          zebraMat,
        );
        z2.position.set(ix + s, 0.11, iz + 13.5);
        scene.add(z1, z2);
      }

      const sx = ix + 12.2;
      const sz = iz + 12.2;
      const tPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8),
        poleMat,
      );
      tPole.position.set(sx, 3.1, sz);
      scene.add(tPole);
      addBoxCollider(sx, sz, 0.35, 0.35);

      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.35, 0.5),
        poleMat,
      );
      box.position.set(sx, 5.6, sz);
      scene.add(box);

      const redLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff2244 }),
      );
      redLight.position.set(sx, 5.95, sz + 0.26);

      const greenLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x00ff88 }),
      );
      greenLight.position.set(sx, 5.25, sz + 0.26);

      scene.add(redLight, greenLight);
      trafficLights.push({ redLight, greenLight });
    });
  });

  // 4. Ko'cha chiroqlari
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
  for (let i = -300; i <= 300; i += 60) {
    [-75, 75, -190, 190].forEach((r) => {
      const px = i;
      const pz = r - 12.5;

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 9, 8),
        poleMat,
      );
      pole.position.set(px, 4.5, pz);
      scene.add(pole);
      addBoxCollider(px, pz, 0.4, 0.4);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        bulbMat,
      );
      bulb.position.set(px, 9, pz);
      scene.add(bulb);

      const ptLight = new THREE.PointLight(0xffb86c, 0, 38);
      ptLight.position.set(px, 8.6, pz);
      scene.add(ptLight);
      streetLights.push(ptLight);
    });
  }

  // 5. Kvartal trotuarlari, oynali binolar va neon bannerlar
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0x8d99ae,
    roughness: 0.78,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.65,
  });

  const windowTextures = [
    createWindowTexture("#24293e", "#ffd166"),
    createWindowTexture("#1e293b", "#00f0ff"),
    createWindowTexture("#2d223c", "#ff79c6"),
  ];

  const neonSigns = [
    createNeonSignTexture("NAMANGAN PLAZA", "#120a24", "#00f0ff"),
    createNeonSignTexture("CHORSU MARKET", "#1c0b2b", "#ff5ebc"),
    createNeonSignTexture("VICE MOTORS", "#0c1b2a", "#ffbe0b"),
    createNeonSignTexture("BOBUR PARK 3D", "#10241c", "#50fa7b"),
  ];

  const blocks = [
    [-255, -255],
    [-132, -255],
    [0, -255],
    [132, -255],
    [255, -255],
    [-255, -132],
    [-132, -132],
    [132, -132],
    [255, -132],
    [-255, 0],
    [-132, 0],
    [132, 0],
    [255, 0],
    [-255, 132],
    [-132, 132],
    [132, 132],
    [255, 132],
    [-255, 255],
    [-132, 255],
    [0, 255],
    [132, 255],
    [255, 255],
  ];

  blocks.forEach(([bx, bz], idx) => {
    const blockSize = Math.abs(bx) === 255 || Math.abs(bz) === 255 ? 84 : 92;
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize, 0.28, blockSize),
      sidewalkMat,
    );
    sidewalk.position.set(bx, 0.14, bz);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(blockSize + 0.6, 0.32, blockSize + 0.6),
      curbMat,
    );
    curb.position.set(bx, 0.12, bz);
    curb.receiveShadow = true;
    scene.add(curb);

    const offsets = [
      [-22, -20, 26, 24, 20 + (idx % 4) * 11],
      [22, 18, 28, 26, 26 + ((idx + 1) % 5) * 12],
      [-18, 22, 22, 20, 15 + ((idx + 2) % 3) * 8],
    ];

    offsets.forEach(([ox, oz, w, d, h], bIdx) => {
      const x = bx + ox;
      const z = bz + oz;

      // Sizning uyingiz turgan joyda boshqa bino qo'ymaymiz
      if (Math.hypot(x - 34, z - 34) < 30) return;

      const winTex = windowTextures[(idx + bIdx) % windowTextures.length];

      const frontWalk = new THREE.Mesh(
        new THREE.BoxGeometry(w + 7, 0.34, 5.5),
        pathMat,
      );
      frontWalk.position.set(x, 0.17, z + d / 2 + 2.75);
      frontWalk.receiveShadow = true;
      scene.add(frontWalk);

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          map: winTex,
          roughness: 0.45,
          metalness: 0.25,
        }),
      );
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      if ((idx + bIdx) % 3 === 0) {
        const signTex = neonSigns[(idx + bIdx) % neonSigns.length];
        const banner = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 3.6),
          new THREE.MeshBasicMaterial({ map: signTex }),
        );
        banner.position.set(x, Math.min(h - 3, 12), z + d / 2 + 0.15);
        scene.add(banner);
      }

      addBoxCollider(x, z, w / 2, d / 2);
    });
  });

  // 6. Silliq daraxtlar
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.8,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2d8a4e,
    roughness: 0.7,
  });

  function addTree(tx, tz) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.46, 4.2, 12),
      trunkMat,
    );
    trunk.position.set(tx, 2.1, tz);
    trunk.castShadow = true;

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(2.7, 16, 16),
      leafMat,
    );
    crown.scale.set(1.1, 0.88, 1.1);
    crown.position.set(tx, 5.4, tz);
    crown.castShadow = true;

    scene.add(trunk, crown);
    addBoxCollider(tx, tz, 0.8, 0.8);
  }

  for (let i = -45; i <= 45; i += 18) {
    if (Math.abs(i) > 15) {
      addTree(i, -45);
      addTree(i, 45);
      addTree(-45, i);
      addTree(45, i);
    }
  }

  // Shahar chegarasi devori
  const borderMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
  const walls = [
    [0, -WORLD_LIMIT, WORLD_LIMIT * 2, 10, 4],
    [0, WORLD_LIMIT, WORLD_LIMIT * 2, 10, 4],
    [-WORLD_LIMIT, 0, 4, 10, WORLD_LIMIT * 2],
    [WORLD_LIMIT, 0, 4, 10, WORLD_LIMIT * 2],
  ];
  walls.forEach(([wx, wz, ww, wh, wd]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), borderMat);
    wall.position.set(wx, wh / 2, wz);
    scene.add(wall);
    addBoxCollider(wx, wz, ww / 2, wd / 2);
  });

  function getDistrictName(pos) {
    if (Math.hypot(pos.x - 34, pos.z - 34) < 22)
      return "Mening Uyim & VIP Garaj";
    if (Math.abs(pos.x) < 65 && Math.abs(pos.z) < 65)
      return "Markaz • Bobur Bog'i";
    if (pos.x < -120 && pos.z < -120) return "Chorsu • Eski Shahar";
    if (pos.x > 120 && pos.z < -120) return "Davlatobod • Yangi Namangan";
    if (pos.z > 130) return "Afsonalar Vodiysi Yo'nalishi";
    return "Alisher Navoiy Shohko'chasi";
  }

  function updateWorld(elapsed, isNight) {
    jet.scale.y = 0.92 + Math.sin(elapsed * 6) * 0.12;
    jet.rotation.y = elapsed * 1.5;

    const targetIntensity = isNight ? 18 : 0;
    for (let i = 0; i < streetLights.length; i++) {
      streetLights[i].intensity = targetIntensity;
    }

    const isGreen = Math.floor(elapsed / 6) % 2 === 0;
    for (let i = 0; i < trafficLights.length; i++) {
      trafficLights[i].greenLight.visible = isGreen;
      trafficLights[i].redLight.visible = !isGreen;
    }
  }

  return { updateWorld, getDistrictName, colliders, roadCoords };
}
