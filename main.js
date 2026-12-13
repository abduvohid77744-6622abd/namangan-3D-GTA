import * as THREE from "three";
import { setupAudio } from "./audio.js";
import { setupDayNight } from "./daynight.js";
import { buildWorld } from "./world.js";
import { setupPlayer, HOME_SPAWN } from "../player.js";
import { setupPedestrians } from "./pedestrians.js";
import { setupVehicles } from "../vehicles.js";
import { setupPolice } from "./police.js";
import { setupMissionsAndMap } from "./missions.js";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  62,
  window.innerWidth / window.innerHeight,
  0.1,
  900,
);
camera.position.set(HOME_SPAWN.x, 10, HOME_SPAWN.z - 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.id = "game-canvas";
document.body.appendChild(renderer.domElement);

const audio = setupAudio();
const dayNight = setupDayNight(scene);
const world = buildWorld(scene);
const player = setupPlayer(scene, world.colliders, audio);
const pedestrians = setupPedestrians(scene, world.colliders);
const vehicles = setupVehicles(scene, player, world.colliders, audio);
const police = setupPolice(scene, vehicles, player, audio);
const missionsAndMap = setupMissionsAndMap(scene, audio);

const keys = {};
let activeCarRef = null;
let isLeftMouseDown = false;

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if (e.code === "KeyF") {
    vehicles.toggleEnterExit(player.mesh);
  }
  if (e.code === "KeyV" && !activeCarRef) {
    player.cycleWeapon();
  }
  if (e.code === "KeyT") {
    dayNight.toggleTime();
  }
  if (e.code === "KeyM") {
    audio.toggleMute();
  }
  if (e.code === "KeyR" && activeCarRef) {
    activeCarRef.mesh.position.y = 0.5;
    activeCarRef.speed = 0;
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// Sensorli tugmalarni klaviatura holatiga ulash
function bindHoldButton(id, keyCode, onDownExtra = null, onUpExtra = null) {
  const el = document.getElementById(id);
  if (!el) return;

  const press = (e) => {
    e.preventDefault();
    keys[keyCode] = true;
    if (onDownExtra) onDownExtra();
  };

  const release = (e) => {
    e.preventDefault();
    keys[keyCode] = false;
    if (onUpExtra) onUpExtra();
  };

  el.addEventListener("touchstart", press, { passive: false });
  el.addEventListener("touchend", release, { passive: false });
  el.addEventListener("touchcancel", release, { passive: false });
  el.addEventListener("mousedown", press);
  el.addEventListener("mouseup", release);
  el.addEventListener("mouseleave", release);
}

bindHoldButton("btn-up", "KeyW");
bindHoldButton("btn-down", "KeyS");
bindHoldButton("btn-left", "KeyA");
bindHoldButton("btn-right", "KeyD");
bindHoldButton("btn-turbo", "ShiftLeft");
bindHoldButton("btn-jump", "Space");
bindHoldButton(
  "btn-aim",
  null,
  () => {
    if (!activeCarRef) player.setAiming(true);
  },
  () => {
    player.setAiming(false);
  },
);
bindHoldButton(
  "btn-fire",
  null,
  () => {
    if (!activeCarRef) {
      isLeftMouseDown = true;
      player.shoot();
    }
  },
  () => {
    isLeftMouseDown = false;
  },
);

const btnEnter = document.getElementById("btn-enter");
if (btnEnter) {
  const onEnter = (e) => {
    e.preventDefault();
    vehicles.toggleEnterExit(player.mesh);
  };
  btnEnter.addEventListener("touchstart", onEnter, { passive: false });
  btnEnter.addEventListener("click", onEnter);
}

const btnWeapon = document.getElementById("btn-weapon");
if (btnWeapon) {
  const onWeapon = (e) => {
    e.preventDefault();
    if (!activeCarRef) player.cycleWeapon();
  };
  btnWeapon.addEventListener("touchstart", onWeapon, { passive: false });
  btnWeapon.addEventListener("click", onWeapon);
}

const btnTime = document.getElementById("btn-time");
if (btnTime) {
  const onTime = (e) => {
    e.preventDefault();
    dayNight.toggleTime();
  };
  btnTime.addEventListener("touchstart", onTime, { passive: false });
  btnTime.addEventListener("click", onTime);
}

window.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("mousedown", (e) => {
  if (activeCarRef || e.target.closest("#mobile-controls")) return;
  if (e.button === 2) {
    player.setAiming(true);
  } else if (e.button === 0) {
    isLeftMouseDown = true;
    player.shoot();
  }
});

window.addEventListener("mouseup", (e) => {
  if (e.button === 2) {
    player.setAiming(false);
  } else if (e.button === 0) {
    isLeftMouseDown = false;
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const actionPrompt = document.getElementById("action-prompt");
const districtLabel = document.getElementById("district-label");
const modeLabel = document.getElementById("mode-label");
const weaponLabel = document.getElementById("weapon-label");
const speedLabel = document.getElementById("speed-label");
const timeLabel = document.getElementById("time-label");
const wantedLabel = document.getElementById("wanted-label");
const crosshair = document.getElementById("crosshair");

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const { isNight, timeLabel: currentTimeStr } = dayNight.update(dt);
  timeLabel.textContent = currentTimeStr;

  world.updateWorld(elapsed, isNight);
  const activeCar = vehicles.updateVehicles(dt, keys, isNight, elapsed);
  activeCarRef = activeCar;

  let activePos;
  let speedKmh = 0;
  let firedShot = false;
  let killedPedestrian = false;

  if (!activeCar) {
    const walkInfo = player.updatePlayer(
      dt,
      keys,
      isLeftMouseDown,
      pedestrians,
    );
    activePos = player.mesh.position;
    speedKmh = walkInfo.isMoving ? Math.round(walkInfo.speed * 3.2) : 0;
    firedShot = walkInfo.firedThisFrame;
    killedPedestrian = walkInfo.killedPedestrian;
    weaponLabel.textContent = `Qurol: ${walkInfo.weaponName} (${walkInfo.health} HP)`;

    if (walkInfo.isAiming) {
      crosshair.style.display = "block";
      const aimOffset = new THREE.Vector3(-0.75, 1.85, -3.4).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.mesh.rotation.y,
      );
      const desiredCam = activePos.clone().add(aimOffset);
      camera.position.lerp(desiredCam, 0.22);

      const lookTarget = new THREE.Vector3(0, 1.55, 18)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), player.mesh.rotation.y)
        .add(activePos);
      camera.lookAt(lookTarget);
    } else {
      crosshair.style.display = "none";
      const backOffset = new THREE.Vector3(0, 4.4, -7.8).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.mesh.rotation.y,
      );
      const desiredCam = activePos.clone().add(backOffset);
      camera.position.lerp(desiredCam, 0.14);
      camera.lookAt(activePos.x, activePos.y + 1.5, activePos.z);
    }

    const nearCar = vehicles.getNearestCar(activePos, 5.5);
    if (nearCar) {
      actionPrompt.style.display = "block";
      actionPrompt.innerHTML = `"${nearCar.name}" ga o'tirish uchun <b>[F]</b> ni bosing`;
    } else {
      actionPrompt.style.display = "none";
    }

    modeLabel.textContent = "Holat: Piyoda";
  } else {
    crosshair.style.display = "none";
    activePos = activeCar.mesh.position;
    speedKmh = Math.abs(Math.round(activeCar.speed * 3.6));
    weaponLabel.textContent = "Qurol: Rulda";

    const speedZoom = Math.min(4.5, speedKmh * 0.02);
    const backOffset = new THREE.Vector3(
      0,
      5.4 + speedZoom * 0.4,
      -11.5 - speedZoom,
    ).applyAxisAngle(new THREE.Vector3(0, 1, 0), activeCar.mesh.rotation.y);
    const desiredCam = activeCar.mesh.position.clone().add(backOffset);
    camera.position.lerp(desiredCam, 0.14);
    camera.lookAt(activePos.x, activePos.y + 1.4, activePos.z);

    actionPrompt.style.display = "block";
    actionPrompt.innerHTML = `"${activeCar.name}" dan tushish uchun <b>[F]</b> ni bosing`;
    modeLabel.textContent = `Transport: ${activeCar.name}`;
  }

  pedestrians.updatePedestrians(dt, activePos, firedShot || speedKmh > 65);

  districtLabel.textContent = world.getDistrictName(activePos);
  speedLabel.textContent = `${speedKmh} km/s`;

  const policeInfo = police.updatePolice(
    dt,
    elapsed,
    activePos,
    speedKmh,
    activeCar,
    firedShot,
    killedPedestrian,
  );

  if (policeInfo.wantedLevel > 0) {
    wantedLabel.textContent = `Qidiruv: ${"★".repeat(policeInfo.wantedLevel)} (Qoida!)`;
    wantedLabel.classList.add("active");
  } else {
    wantedLabel.textContent = "Qidiruv: —";
    wantedLabel.classList.remove("active");
  }

  missionsAndMap.updateMissions(dt, activePos);
  missionsAndMap.drawMinimap(activePos, vehicles.cars, activeCar, policeInfo);

  renderer.render(scene, camera);
}

animate();
