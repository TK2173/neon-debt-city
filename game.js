import * as THREE from 'three';
import { StorySystem } from './missions.js';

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

const story = new StorySystem(scene);
const input = { joyX: 0, joyY: 0, gas: false, brake: false, drift: false };
let isDriving = false;
let carSpeed = 0;
let carHeading = 0;

const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let joyTouchId = null;

function handleJoy(cx, cy) {
    const r = joyZone.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    if (dist > 45) { dx = (dx / dist) * 45; dy = (dy / dist) * 45; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.joyX = dx / 45;
    input.joyY = dy / 45;
}

joyZone.addEventListener('touchstart', e => {
    e.preventDefault();
    joyTouchId = e.changedTouches[0].identifier;
    handleJoy(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
}, { passive: false });

joyZone.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) handleJoy(t.clientX, t.clientY);
    }
}, { passive: false });

const resetJoy = () => {
    joyTouchId = null;
    joyKnob.style.transform = 'translate(0px, 0px)';
    input.joyX = 0;
    input.joyY = 0;
};
joyZone.addEventListener('touchend', resetJoy);
joyZone.addEventListener('touchcancel', resetJoy);

const btnAction = document.getElementById('btn-action');
const btnGas = document.getElementById('btn-gas');
const btnBrake = document.getElementById('btn-brake');
const btnDrift = document.getElementById('btn-drift');
const statusText = document.getElementById('status-text');
const speedText = document.getElementById('speedometer');

const bindHold = (el, prop) => {
    el.addEventListener('touchstart', e => { e.preventDefault(); input[prop] = true; }, { passive: false });
    el.addEventListener('touchend', e => { e.preventDefault(); input[prop] = false; }, { passive: false });
    el.addEventListener('mousedown', () => input[prop] = true);
    el.addEventListener('mouseup', () => input[prop] = false);
};
bindHold(btnGas, 'gas');
bindHold(btnBrake, 'brake');
bindHold(btnDrift, 'drift');

function toggleVehicle() {
    if (!isDriving) {
        if (player.position.distanceTo(car.position) < 4.5) {
            isDriving = true;
            player.visible = false;
            statusText.textContent = "САН-МАРКО • ЗА РУЛЕМ";
            btnAction.textContent = "ВЫЙТИ";
            btnGas.style.display = "flex";
            btnBrake.style.display = "flex";
            btnDrift.style.display = "flex";
            speedText.style.display = "block";
        }
    } else {
        isDriving = false;
        player.visible = true;
        const exitOffset = new THREE.Vector3(-2.3, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), carHeading);
        player.position.copy(car.position).add(exitOffset);
        statusText.textContent = "САН-МАРКО • ПЕШКОМ";
        btnAction.innerHTML = "СЕСТЬ<br>В АВТО";
        btnGas.style.display = "none";
        btnBrake.style.display = "none";
        btnDrift.style.display = "none";
        speedText.style.display = "none";
    }
}
btnAction.addEventListener('click', toggleVehicle);

const keys = {};
window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyE' || e.code === 'KeyF') toggleVehicle();
});
window.addEventListener('keyup', e => keys[e.code] = false);

function checkCollision(x, z, r) {
    for (const c of colliders) {
        if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
    }
    return false;
}

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const moveX = input.joyX + (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    const moveY = input.joyY + (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0);
    const gas = input.gas || keys['KeyW'] || keys['ArrowUp'];
    const brake = input.brake || keys['KeyS'] || keys['ArrowDown'];
    const drift = input.drift || keys['Space'];

    if (!isDriving) {
        const nextX = player.position.x + moveX * 9.0 * dt;
        const nextZ = player.position.z + moveY * 9.0 * dt;
        if (!checkCollision(nextX, player.position.z, 0.5)) player.position.x = nextX;
        if (!checkCollision(player.position.x, nextZ, 0.5)) player.position.z = nextZ;
        if (Math.hypot(moveX, moveY) > 0.1) player.rotation.y = Math.atan2(moveX, moveY);

        btnAction.style.opacity = player.position.distanceTo(car.position) < 4.5 ? "1" : "0.4";
        camera.position.lerp(new THREE.Vector3(player.position.x, 6.5, player.position.z + 9.5), 0.12);
        camera.lookAt(player.position.x, 1.2, player.position.z);
    } else {
        if (gas) carSpeed = Math.min(carSpeed + 26.0 * dt, 42.0);
        else if (brake) carSpeed = Math.max(carSpeed - 36.0 * dt, -14.0);
        else carSpeed *= 0.985;
        if (drift) carSpeed *= 0.97;

        const turnRate = (drift ? 2.9 : 2.0) * (Math.abs(carSpeed) > 1.0 ? Math.sign(carSpeed) : 0);
        carHeading += (-moveX) * turnRate * dt;
        car.rotation.y = carHeading;

        const vx = Math.sin(carHeading) * carSpeed * dt;
        const vz = Math.cos(carHeading) * carSpeed * dt;
        if (!checkCollision(car.position.x + vx, car.position.z + vz, 1.6)) {
            car.position.x += vx;
            car.position.z += vz;
        } else {
            carSpeed = -carSpeed * 0.35;
        }

        speedText.textContent = `${Math.round(Math.abs(carSpeed) * 3.2)} КМ/Ч`;
        const camOffset = new THREE.Vector3(0, 4.5, -9.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), carHeading);
        camera.position.lerp(car.position.clone().add(camOffset), 0.14);
        camera.lookAt(car.position.x, 1.3, car.position.z);
    }

    story.update(player.position, car.position, isDriving, dt);
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
animate();
