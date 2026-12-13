import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function loadGlbModel(url, { scale = 1, rotY = 0, x = 0, z = 0 } = {}) {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.scale.set(scale, scale, scale);
        root.rotation.y = rotY;

        root.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        root.position.set(x, 0, z);
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        if (!box.isEmpty()) {
          root.position.y -= box.min.y;
        }

        resolve({
          scene: root,
          animations: gltf.animations || [],
        });
      },
      undefined,
      (err) => reject(err),
    );
  });
}
