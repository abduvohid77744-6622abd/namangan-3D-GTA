import * as THREE from "three";

export function setupMissionsAndMap(scene, audio) {
  const missionEl = document.getElementById("mission-text");
  const scoreEl = document.getElementById("score-label");
  const minimapCanvas = document.getElementById("minimap");
  const ctx = minimapCanvas.getContext("2d");

  let score = 0;
  let currentMissionIdx = 0;

  const missions = [
    {
      title: "Missiya 1: Bobur bog'i favvorasi yonidagi neon nuqtaga boring",
      x: 0,
      z: 18,
      reward: 500,
    },
    {
      title:
        "Missiya 2: Malibu yoki YPX mashinasiga [F] bilan o'tirib Chorsuga yeting",
      x: -190,
      z: -190,
      reward: 1200,
    },
    {
      title:
        "Missiya 3: Alisher Navoiy shohko'chasi bo'ylab Davlatobodga o'ting",
      x: 190,
      z: -190,
      reward: 1800,
    },
    {
      title:
        "Missiya 4: Afsonalar Vodiysi yo'nalishidagi nazorat nuqtasini oling",
      x: 190,
      z: 320,
      reward: 2500,
    },
    {
      title: "Erkin rejim: Butun Namangan bo'ylab sayr qiling!",
      x: 0,
      z: -75,
      reward: 1000,
    },
  ];

  const ringGeo = new THREE.CylinderGeometry(5.5, 5.5, 18, 24, 1, true);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });
  const beacon = new THREE.Mesh(ringGeo, ringMat);
  beacon.position.set(missions[0].x, 9, missions[0].z);
  scene.add(beacon);

  function updateMissionUI() {
    const m = missions[currentMissionIdx];
    missionEl.textContent = m.title;
    scoreEl.textContent = `$${score}`;
    beacon.position.set(m.x, 9, m.z);
  }

  updateMissionUI();

  function updateMissions(dt, playerPos) {
    beacon.rotation.y += dt * 2;
    const m = missions[currentMissionIdx];
    const dist = Math.hypot(playerPos.x - m.x, playerPos.z - m.z);

    if (dist < 8.5) {
      score += m.reward;
      if (audio) audio.playMissionComplete();
      currentMissionIdx = (currentMissionIdx + 1) % missions.length;
      updateMissionUI();
    }
  }

  function drawMinimap(playerPos, cars, activeCar, policeInfo) {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 0.28;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0d1326";
    ctx.fillRect(0, 0, w, h);

    const roadCoords = [-320, -190, -75, 75, 190, 320];
    ctx.strokeStyle = "#2b3556";
    ctx.lineWidth = 5;

    roadCoords.forEach((rc) => {
      const rx = cx + (rc - playerPos.x) * scale;
      const rz = cy + (rc - playerPos.z) * scale;

      ctx.beginPath();
      ctx.moveTo(0, rz);
      ctx.lineTo(w, rz);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, h);
      ctx.stroke();
    });

    ctx.fillStyle = "rgba(43, 110, 63, 0.7)";
    ctx.fillRect(
      cx + (-55 - playerPos.x) * scale,
      cy + (-55 - playerPos.z) * scale,
      110 * scale,
      110 * scale,
    );

    cars.forEach((c) => {
      if (c === activeCar) return;
      const mx = cx + (c.mesh.position.x - playerPos.x) * scale;
      const mz = cy + (c.mesh.position.z - playerPos.z) * scale;
      ctx.fillStyle = c.isPolice ? "#3b82f6" : "#ffbe0b";
      ctx.fillRect(mx - 2.5, mz - 2.5, 5, 5);
    });

    if (policeInfo && policeInfo.mesh) {
      const px = cx + (policeInfo.mesh.position.x - playerPos.x) * scale;
      const pz = cy + (policeInfo.mesh.position.z - playerPos.z) * scale;
      ctx.fillStyle = "#ff3b5c";
      ctx.beginPath();
      ctx.arc(px, pz, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    const m = missions[currentMissionIdx];
    const tx = cx + (m.x - playerPos.x) * scale;
    const tz = cy + (m.z - playerPos.z) * scale;
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.arc(tx, tz, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return { updateMissions, drawMinimap };
}
