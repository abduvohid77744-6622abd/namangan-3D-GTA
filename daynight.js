import * as THREE from "three";

export function setupDayNight(scene) {
  let modeIndex = 0;

  const presets = [
    {
      name: "Shafaq (19:30)",
      sky: new THREE.Color(0xff6b8b),
      fog: new THREE.Color(0xc85a98),
      sunColor: 0xff9e6d,
      sunIntensity: 1.75,
      hemiSky: 0xff85a1,
      hemiGround: 0x2b193d,
      hemiIntensity: 0.95,
      isNight: true,
    },
    {
      name: "Neon Tun (23:15)",
      sky: new THREE.Color(0x090b1a),
      fog: new THREE.Color(0x11152c),
      sunColor: 0x6c8cff,
      sunIntensity: 0.28,
      hemiSky: 0x3b4275,
      hemiGround: 0x090a14,
      hemiIntensity: 0.45,
      isNight: true,
    },
    {
      name: "Kunduz (13:00)",
      sky: new THREE.Color(0x5ec8ff),
      fog: new THREE.Color(0x9be0ff),
      sunColor: 0xfff5e4,
      sunIntensity: 2.1,
      hemiSky: 0xdaf4ff,
      hemiGround: 0x3b5e3c,
      hemiIntensity: 1.0,
      isNight: false,
    },
  ];

  scene.background = presets[0].sky.clone();
  const fog = new THREE.FogExp2(presets[0].fog.getHex(), 0.0021);
  scene.fog = fog;

  const hemiLight = new THREE.HemisphereLight(
    presets[0].hemiSky,
    presets[0].hemiGround,
    presets[0].hemiIntensity,
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    presets[0].sunColor,
    presets[0].sunIntensity,
  );
  sunLight.position.set(140, 180, 110);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 550;
  const d = 220;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  function toggleTime() {
    modeIndex = (modeIndex + 1) % presets.length;
  }

  function update(dt) {
    const p = presets[modeIndex];
    const lerpSpeed = Math.min(1, dt * 3.5);

    scene.background.lerp(p.sky, lerpSpeed);
    fog.color.lerp(p.fog, lerpSpeed);

    sunLight.color.lerp(new THREE.Color(p.sunColor), lerpSpeed);
    sunLight.intensity = THREE.MathUtils.lerp(
      sunLight.intensity,
      p.sunIntensity,
      lerpSpeed,
    );

    hemiLight.color.lerp(new THREE.Color(p.hemiSky), lerpSpeed);
    hemiLight.groundColor.lerp(new THREE.Color(p.hemiGround), lerpSpeed);
    hemiLight.intensity = THREE.MathUtils.lerp(
      hemiLight.intensity,
      p.hemiIntensity,
      lerpSpeed,
    );

    return {
      isNight: p.isNight,
      timeLabel: p.name,
    };
  }

  return { toggleTime, update };
}
