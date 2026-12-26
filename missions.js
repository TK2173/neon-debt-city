import * as THREE from 'three';

export class StorySystem {
    constructor(scene) {
        this.scene = scene;
        this.step = 0;
        this.money = 0;

        this.speakerEl = document.getElementById('speaker');
        this.dialogueEl = document.getElementById('dialogue');
        this.objectiveEl = document.getElementById('objective');
        this.moneyEl = document.getElementById('money-badge');

        // Неоновый луч-маркер цели на карте
        const beaconGeo = new THREE.CylinderGeometry(2.5, 2.5, 40, 16, 1, true);
        const beaconMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide
        });
        this.beacon = new THREE.Mesh(beaconGeo, beaconMat);
        this.beacon.visible = false;
        this.scene.add(this.beacon);

        this.missions = [
            {
                speaker: "ЕЛЕНА (ПО РАЦИИ)",
                text: "Марко, люди Карлоса уже ищут нас по всему району. Прыгай в тачку, нужно забрать первый кейс!",
                obj: "ЦЕЛЬ: Сядь в спорткар",
                target: null
            },
            {
                speaker: "МАРКО",
                text: "Я за рулем. Скидывай координаты тайника, пока на хвост не сели копы.",
                obj: "ЦЕЛЬ: Доберись до оранжевого маяка у клуба",
                target: new THREE.Vector3(60, 0, -60),
                reward: 5000
            },
            {
                speaker: "ЕЛЕНА (ПО РАЦИИ)",
                text: "Отлично, $5,000 в багажнике! Но нас засекли камеры — гони к северному складу, там переждем.",
                obj: "ЦЕЛЬ: Отвези кейс на северный склад",
                target: new THREE.Vector3(-80, 0, -100),
                reward: 10000
            },
            {
                speaker: "НЕИЗВЕСТНЫЙ НОМЕР (СМС)",
                text: "Думали, сможете сбежать из Сан-Марко с моими деньгами? Встретимся в центре, Марко...",
                obj: "ГЛАВА 1 ЗАВЕРШЕНА • Свободная езда по городу",
                target: null
            }
        ];
    }

    applyStep(idx) {
        this.step = idx;
        const m = this.missions[idx];
        this.speakerEl.textContent = m.speaker;
        this.dialogueEl.textContent = m.text;
        this.objectiveEl.textContent = m.obj;

        if (m.target) {
            this.beacon.position.set(m.target.x, 20, m.target.z);
            this.beacon.visible = true;
        } else {
            this.beacon.visible = false;
        }
    }

    update(playerPos, carPos, isDriving, dt) {
        if (this.beacon.visible) {
            this.beacon.rotation.y += dt * 2.0;
        }

        // Шаг 0: Игрок садится в машину
        if (this.step === 0 && isDriving) {
            this.applyStep(1);
            return;
        }

        // Шаги с чекпоинтами
        const current = this.missions[this.step];
        if (current && current.target) {
            const activePos = isDriving ? carPos : playerPos;
            const dist = Math.hypot(activePos.x - current.target.x, activePos.z - current.target.z);
            if (dist < 5.5) {
                this.money += current.reward || 0;
                this.moneyEl.textContent = `$${this.money.toLocaleString()} / $50,000`;
                this.applyStep(this.step + 1);
            }
        }
    }
}
