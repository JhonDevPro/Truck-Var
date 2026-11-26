const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'app.js'), 'utf8');

class Rotation {
    constructor(angle = 0) { this.angle = angle; }
    clone() { return new Rotation(this.angle); }
    invert() { this.angle = -this.angle; return this; }
    multiply(other) { this.angle += other.angle; return this; }
    copy(other) { this.angle = other.angle; return this; }
}

function setup() {
    const clips = new WeakMap();
    const context = vm.createContext({
        glbClips: clips,
        DRIVER_MODEL: { poseTime: 1 },
        THREE: {
            Box3: class { setFromObject() { return this; } getSize() { return { y: 1.8 }; } },
            Vector3: class {},
            AnimationMixer: class {
                constructor(model) { this.model = model; }
                clipAction() { return { play() {} }; }
                setTime() {
                    this.model.nodes.filter(node => node.isBone).forEach(node => {
                        node.quaternion.angle = node.seatedAngle;
                    });
                }
            }
        }
    });
    vm.runInContext(source.slice(source.indexOf('function prepareDriverRig('),
        source.indexOf('function aimDriverBone(')), context);
    const names = ['Hips', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm',
        'RightHand', 'LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg'];
    const model = (legacy, omit = '') => {
        const material = { transparent: true };
        const nodes = names.filter(name => name !== omit).map(name => ({
            isBone: true, name: legacy ? `mixamorig:${name}_01` : name,
            quaternion: new Rotation(legacy ? 0.1 : 0.2),
            seatedAngle: name.endsWith('Leg') ? 0.7 : 0.1
        }));
        nodes.push({ isSkinnedMesh: true, material });
        return { nodes, material, updateMatrixWorld() {}, traverse(callback) { nodes.forEach(callback); } };
    };
    return { context, clips, model };
}

test('transfere postura sentada e restaura a pose antes de cada veículo', () => {
    const { context, clips, model } = setup();
    const reference = model(true);
    clips.set(reference, [{}]);
    const referenceRig = context.prepareDriverRig(reference);
    const avatar = model(false);
    const rig = context.prepareDriverRig(avatar, referenceRig);
    rig.applyPose();
    assert.ok(Math.abs(rig.bones.LeftUpLeg.quaternion.angle - 0.8) < 1e-10);
    rig.bones.LeftUpLeg.quaternion.angle = 5;
    rig.applyPose();
    assert.ok(Math.abs(rig.bones.LeftUpLeg.quaternion.angle - 0.8) < 1e-10);
    assert.equal(avatar.material.transparent, true);
    assert.equal(reference.material.transparent, false);
});

test('não aceita modelo sem ossos necessários para sentar', () => {
    const { context, clips, model } = setup();
    const reference = model(true);
    clips.set(reference, [{}]);
    const referenceRig = context.prepareDriverRig(reference);
    assert.throws(() => context.prepareDriverRig(model(false, 'LeftLeg'), referenceRig), /ossos necessários/);
});

test('ajusta Jhon sobre o banco do Truck e Toco sem alterar outros motoristas ou veículos', () => {
    let bakedLayout;
    const context = vm.createContext({
        THREE: { Box3: class { setFromObject() { return { max: { z: 10 } }; } } },
        getVehicleDriver(rig, vehicleId, layout) {
            bakedLayout = layout;
            return { position: { set(x, y, z) { this.x = x; this.y = y; this.z = z; } } };
        }
    });
    vm.runInContext(source.slice(source.indexOf('const DRIVER_MODELS ='),
        source.indexOf('const driverRigPromises =')), context);
    vm.runInContext(source.slice(source.indexOf('function addRigidVehicleDriver('),
        source.indexOf('// A cabine recebe escalas')), context);
    const layout = { x: 0.68, y: 2.25, z: 1.4, wheel: { y: 2.35, z: 1.05 } };
    const place = (driverId, vehicleId) => {
        const root = { add(driver) { this.driver = driver; } };
        context.addRigidVehicleDriver(root, { id: driverId }, vehicleId, layout);
        return { position: root.driver.position, baked: bakedLayout };
    };
    for (const vehicle of ['truck', 'toco']) {
        const jhon = place('motorista_jhon', vehicle);
        assert.ok(jhon.position.y > layout.y);
        assert.ok(jhon.position.z > 10 - layout.z);
        assert.equal(jhon.baked.y, jhon.position.y);
        assert.ok(Math.abs(jhon.baked.z - (10 - jhon.position.z)) < 1e-10);
        assert.equal(jhon.baked.wheel, layout.wheel);
        assert.equal(place('motorista_1', vehicle).baked, layout);
        assert.equal(place('motorista_2', vehicle).baked, layout);
    }
    assert.equal(place('motorista_jhon', 'saveiro').baked, layout);
    assert.equal(layout.y, 2.25);
    assert.equal(layout.z, 1.4);
});
