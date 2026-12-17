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

test('ajusta Jhon sobre o banco do Bitruck, Truck, Munck e Toco sem alterar outros motoristas ou veículos', () => {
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
    vm.runInContext(source.slice(source.indexOf('function getPositionedDriverLayout('),
        source.indexOf('// A cabine recebe escalas')), context);
    const layout = { x: 0.68, y: 2.25, z: 1.4, wheel: { y: 2.35, z: 1.05 } };
    const place = (driverId, vehicleId) => {
        const root = { add(driver) { this.driver = driver; } };
        context.addRigidVehicleDriver(root, { id: driverId }, vehicleId, layout);
        return { position: root.driver.position, baked: bakedLayout };
    };
    for (const vehicle of ['bitruck', 'truck', 'munck', 'toco']) {
        const jhon = place('motorista_jhon', vehicle);
        assert.ok(jhon.position.y > layout.y);
        assert.ok(jhon.position.z > 10 - layout.z);
        assert.equal(jhon.baked.y, jhon.position.y);
        assert.ok(Math.abs(jhon.baked.z - (10 - jhon.position.z)) < 1e-10);
        assert.equal(jhon.baked.wheel, layout.wheel);
        assert.equal(place('motorista_1', vehicle).baked, layout);
        assert.equal(place('motorista_2', vehicle).baked, layout);
    }
    for (const vehicle of ['vuc_honda', 'saveiro']) {
        assert.ok(place('motorista_jhon', vehicle).position.z > 10 - layout.z);
        assert.equal(place('motorista_1', vehicle).baked, layout);
    }
    assert.equal(layout.y, 2.25);
    assert.equal(layout.z, 1.4);
});

test('aproxima Jhon do volante na cabine Scania, sem alterar os outros motoristas', () => {
    let bakedLayout;
    let placed;
    const context = vm.createContext({
        THREE: {
            Box3: class { setFromObject() { return { max: { z: 10 } }; } },
            Vector3: class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } },
            Quaternion: class {},
            Matrix4: class {
                compose(position) { placed = position; return this; }
                copy() { return this; }
                invert() { return this; }
                multiply() { return this; }
                decompose() {}
            }
        },
        getVehicleDriver(rig, vehicleId, layout) {
            bakedLayout = layout;
            return { position: {}, quaternion: {}, scale: {} };
        }
    });
    vm.runInContext(source.slice(source.indexOf('const DRIVER_MODELS ='),
        source.indexOf('const driverRigPromises =')), context);
    vm.runInContext(source.slice(source.indexOf('function getPositionedDriverLayout('),
        source.indexOf('function loadRigidVehicle(')), context);
    const layout = { x: 0.6, y: 2, z: 1.3, wheel: {} };
    const cab = { matrixWorld: {}, updateMatrixWorld() {}, add() {} };
    context.addCabDriver(cab, { id: 'motorista_jhon' }, 'scania_s_730', layout, 1);
    assert.ok(bakedLayout.z < layout.z);
    assert.equal(placed.z, 10 - bakedLayout.z);
    context.addCabDriver(cab, { id: 'motorista_1' }, 'scania_s_730', layout, 1);
    assert.equal(bakedLayout, layout);
    assert.equal(placed.z, 10 - layout.z);
});

test('baixa os cotovelos de Jhon mantendo os mesmos pontos de pegada dos outros motoristas', () => {
    class Vector {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        clone() { return new Vector(this.x, this.y, this.z); }
        addScaledVector(v, scale) {
            this.x += v.x * scale; this.y += v.y * scale; this.z += v.z * scale;
            return this;
        }
    }
    let grips = [];
    const context = vm.createContext({
        THREE: {
            Vector3: Vector,
            MathUtils: { degToRad: degrees => degrees * Math.PI / 180 },
            Group: class { constructor() { this.userData = {}; } }
        },
        DRIVER_MODEL: { height: 1.72 },
        reachDriverHand(rig, side, target, pole) { grips.push({ side, target, pole }); }
    });
    vm.runInContext(source.slice(source.indexOf('const DRIVER_MODELS ='),
        source.indexOf('const driverRigPromises =')), context);
    vm.runInContext(source.slice(source.indexOf('function bakeDriver('),
        source.indexOf('function getVehicleDriver(')), context);
    const hand = { rotateY() {}, updateMatrixWorld() {} };
    const rig = id => ({
        id, standingHeight: 1.72, skinned: [], applyPose() {},
        source: { updateMatrixWorld() {} },
        bones: { Hips: { getWorldPosition: () => new Vector() }, LeftHand: hand, RightHand: hand }
    });
    const layout = { y: 1, z: 1.4, wheel: { y: 1.3, z: 1, tilt: 35, radius: 0.2 } };
    context.bakeDriver(rig('motorista_jhon'), layout);
    const jhon = grips;
    grips = [];
    context.bakeDriver(rig('motorista_1'), layout);
    for (let i = 0; i < 2; i++) {
        assert.deepEqual(jhon[i].target, grips[i].target);
        assert.ok(jhon[i].pole.z < grips[i].pole.z);
        assert.equal(jhon[i].pole.y, -1);
        assert.equal(Math.sign(jhon[i].pole.x), i === 0 ? 1 : -1);
    }
});

test('adapta somente a cabine da Honda para direção à esquerda', () => {
    class Geometry {
        constructor() {
            this.x = -0.312;
            this.attributes = { position: { count: 3 } };
            this.setIndex([0, 1, 2]);
        }
        clone() { return new Geometry(); }
        applyMatrix4(matrix) { this.x *= matrix.scaleX; return this; }
        translate(x) { this.x += x; return this; }
        setIndex(values) {
            this.index = {
                values, count: values.length,
                getX(i) { return this.values[i]; },
                setX(i, value) { this.values[i] = value; }
            };
        }
    }
    const context = vm.createContext({
        THREE: { Matrix4: class { makeScale(x) { this.scaleX = x; return this; } } },
        VEHICLE_BODY_WHITE: 0xffffff,
        VEHICLE_DETAIL_GRAY: 0x333333
    });
    vm.runInContext(source.slice(source.indexOf('const RIGID_VEHICLE_MODELS ='),
        source.indexOf('const cabModelPromises =')) + '\nthis.models = RIGID_VEHICLE_MODELS;', context);
    vm.runInContext(source.slice(source.indexOf('function prepareRigidVehicleGeometry('),
        source.indexOf('// Remodela um caminhão 3D:')), context);
    const honda = context.models.vuc_honda;
    const mesh = name => ({
        name, geometry: new Geometry(),
        matrixWorld: { scaleX: 1, determinant: () => 1 }
    });
    assert.ok(honda.driver.x > 0);
    for (const name of ['STEER_HR_SUB0_MAINBODY_DASH_0', 'STEER_HR_SUB1_EMBLEM_0',
        'METERUNIT_2_MAINBODY_METER_0', 'PEDAL_2_MAINBODY_METER10_0']) {
        const result = context.prepareRigidVehicleGeometry(mesh(name), honda);
        assert.ok(Math.abs(result.x - 0.312) < 1e-10);
        assert.deepEqual(result.index.values, [0, 1, 2]);
    }
    const dashboard = context.prepareRigidVehicleGeometry(mesh('INT_DASH1_SUB0_MAINBODY_DASH6_0'), honda);
    assert.equal(dashboard.x, 0.312);
    assert.deepEqual(dashboard.index.values, [0, 2, 1]);
    for (const cfg of [honda, context.models.truck]) {
        const body = context.prepareRigidVehicleGeometry(mesh('BODY_HONDA_EMBLEM'), cfg);
        assert.equal(body.x, -0.312);
        assert.deepEqual(body.index.values, [0, 1, 2]);
    }
});
