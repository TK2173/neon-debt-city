import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1f0c38);
scene.fog = new THREE.FogExp2(0x3a144d, 0.0085);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xff7e5f, 0x1a0b2e, 1.1));
const sunLight = new THREE.DirectionalLight(0xff9966, 2.0);
sunLight.position.set(60, 45, -80);
sunLight.castShadow = true;
scene.add(sunLight);

const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(35, 32),
    new THREE.MeshBasicMaterial({ color: 0xff5e62, fog: false })
);
sunDisc.position.set(80, 35, -220);
scene.add(sunDisc);

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x14141f, roughness: 0.7 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const gridHelper = new THREE.GridHelper(400, 20, 0x00f3ff, 0x2a1b47);
gridHelper.position.y = 0.02;
scene.add(gridHelper);

const neonColors = [0x00f3ff, 0xff007f, 0xffaa00, 0x9d00ff];
const colliders = [];

function createPalm(px, pz) {
    const palm = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.35, 6, 7),
        new THREE.MeshStandardMaterial({ color: 0x3d2817 })
    );
    trunk.position.y = 3;
    palm.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x00c875 });
    for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 4), leafMat);
        leaf.position.y = 6;
        leaf.rotation.z = Math.PI / 2.6;
        leaf.rotation.y = (i * Math.PI * 2) / 5;
        palm.add(leaf);
    }
    palm.position.set(px, 0, pz);
    scene.add(palm);
}

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
for (let x = -140; x <= 140; x += 40) {
    for (let z = -140; z <= 140; z += 40) {
        if (Math.abs(x) < 25 && Math.abs(z) < 25) continue;
        const h = 14 + Math.random() * 38;
        const w = 14 + Math.random() * 6;
        const d = 14 + Math.random() * 6;
        const neon = neonColors[Math.floor(Math.random() * neonColors.length)];

        const b = new THREE.Mesh(boxGeo, new THREE.MeshStandardMaterial({ color: 0x161229, roughness: 0.4, metalness: 0.6 }));
        b.scale.set(w, h, d);
        b.position.set(x, h / 2, z);
        b.castShadow = true;
        scene.add(b);

        const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.6, d + 0.3), new THREE.MeshBasicMaterial({ color: neon }));
        trim.position.set(x, h - 1, z);
        scene.add(trim);

        colliders.push({ minX: x - w / 2 - 1, maxX: x + w / 2 + 1, minZ: z - d / 2 - 1, maxZ: z + d / 2 + 1 });
        if (Math.random() > 0.35) createPalm(x + w / 2 + 2.5, z + d / 2 + 2.5);
    }
}

const player = new THREE.Group();
const bodyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.0, 4, 8), new THREE.MeshStandardMaterial({ color: 0x00f3ff }));
bodyMesh.position.y = 0.95;
player.add(bodyMesh);
player.position.set(-4, 0, 4);
scene.add(player);

const car = new THREE.Group();
const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 4.4), new THREE.MeshStandardMaterial({ color: 0xff0055, metalness: 0.7, roughness: 0.2 }));
chassis.position.y = 0.65;
car.add(chassis);

const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 2.2), new THREE.MeshStandardMaterial({ color: 0x111118, metalness: 0.9, roughness: 0.1 }));
cabin.position.set(0, 1.25, -0.2);
car.add(cabin);

const underglow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.5), new THREE.MeshBasicMaterial({ color: 0x00f3ff, side: THREE.DoubleSide }));
underglow.rotation.x = Math.PI / 2;
underglow.position.y = 0.12;
car.add(underglow);
scene.add(car);
