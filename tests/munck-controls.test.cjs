const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

class Vector {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    clone() { return new Vector(this.x, this.y, this.z); }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
    distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
    applyQuaternion(q) {
        const x = this.x * Math.cos(q.angle) - this.y * Math.sin(q.angle);
        this.y = this.x * Math.sin(q.angle) + this.y * Math.cos(q.angle);
        this.x = x;
        return this;
    }
}

class Quaternion {
    constructor() { this.angle = 0; }
    invert() { this.angle = -this.angle; return this; }
}

function setup() {
    const elements = new Map();
    const element = id => {
        if (!elements.has(id)) elements.set(id, {
            value: '0', disabled: false, textContent: '', children: [], listeners: {},
            addEventListener(type, fn) { this.listeners[type] = fn; },
            appendChild(child) { this.children.push(child); },
            replaceChildren() { this.children = []; },
            click() { this.listeners.click(); }
        });
        return elements.get(id);
    };
    const context = vm.createContext({
        document: { getElementById: element, createElement: () => ({}) },
        THREE: {
            Vector3: Vector, Quaternion,
            MathUtils: { degToRad: degrees => degrees * Math.PI / 180 },
            Box3: class {
                setFromObject(object) { this.object = object; return this; }
                isEmpty() { return false; }
                getCenter(target) { return target.copy(this.object.center()); }
                get min() { return { y: this.object.center().y - 0.5 }; }
                get max() { return { y: this.object.center().y + 0.5 }; }
            }
        },
        loadGroup: { worldToLocal: p => p },
        getCargoLabel: () => 'Caixa'
    });
    vm.runInContext(source.slice(source.indexOf('const munckControls ='),
        source.indexOf('function frameVehicleView(')), context);
    const equipmentStart = source.indexOf('const MUNCK_ARM_PART_NAMES =');
    const equipmentEnd = source.indexOf('// Remodela um caminhão 3D:', equipmentStart);
    assert.ok(equipmentStart >= 0 && equipmentEnd > equipmentStart);
    vm.runInContext(source.slice(equipmentStart, equipmentEnd), context);
    vm.runInContext(`
        this.makeRig = angle => {
            const names = ['patola_dir', 'patola_esq', 'patola_pe_dir', 'patola_pe_esq',
                'munck_giro', 'munck_braco', 'munck_lanca', 'munck_telescopica', 'munck_gancho'];
            const parts = Object.fromEntries(names.map(name => [name, {
                position: new THREE.Vector3(), rotation: {y: 0, z: 0},
                object: { position: new THREE.Vector3(), rotation: {y: 0, z: 0} }
            }]));
            const hook = parts.munck_gancho.object;
            hook.parent = {
                updateWorldMatrix() {},
                getWorldQuaternion(q) { q.angle = angle; return q; }
            };
            hook.center = () => hook.position.clone();
            return { parts, cable: { geometry: {
                attributes: { position: { setXYZ() {} } }, computeBoundingSphere() {}
            } } };
        };
        this.useRig = rig => { munckRig = rig; };
        this.addCargo = (object, lashing) => registerMunckCargo(object, { type: 'caixa' }, lashing);
        this.isAttached = () => !!munckAttached;
    `, context);
    return { context, element };
}

test('a lança intermediária é alongada sem alterar a geometria original e o braço fica amarelo', () => {
    const { context } = setup();
    const makeMaterial = () => {
        const material = {
            color: { value: 0, setHex(value) { this.value = value; } },
            emissive: { value: 0, setHex(value) { this.value = value; } },
            vertexColors: true,
            metalness: 0.8,
            roughness: 0.2,
            emissiveIntensity: 0,
            needsUpdate: false
        };
        material.clone = makeMaterial;
        return material;
    };
    const makeMesh = name => {
        const geometry = {
            scales: [],
            clone() { return { ...this, scales: [] }; },
            scale(...values) { this.scales.push(values); },
            computeBoundingBox() {},
            computeBoundingSphere() {}
        };
        return { name, isMesh: true, geometry, material: makeMaterial() };
    };
    const boom = makeMesh('munck_braco');
    const lanca = makeMesh('munck_lanca');
    const telescopica = makeMesh('munck_telescopica');
    const gancho = makeMesh('munck_gancho');
    const root = { traverse: callback => [boom, lanca, telescopica, gancho].forEach(callback) };
    const originalLancaGeometry = lanca.geometry;

    context.prepareMunckEquipment(root);

    assert.notEqual(lanca.geometry, originalLancaGeometry);
    assert.deepEqual(lanca.geometry.scales, [[1.25, 1, 1]]);
    for (const part of [boom, lanca, telescopica]) {
        assert.equal(part.material.color.value, 0xffc107);
        assert.equal(part.material.vertexColors, false);
        assert.equal(part.material.needsUpdate, true);
    }
    assert.equal(gancho.material.color.value, 0);
});

test('patolas e articulações seguem os comandos e gancho desce na vertical mesmo com braço girado', () => {
    const { context } = setup();
    const rig = context.makeRig(Math.PI / 2);
    const values = { patolas: 1, pes: 0.4, giro: 90, braco: 20, lanca: 30, tele: 1, gancho: 2 };
    context.applyMunckPose(rig, values);
    assert.equal(rig.parts.patola_dir.object.position.z, 1);
    assert.equal(rig.parts.patola_esq.object.position.z, -1);
    assert.equal(rig.parts.patola_pe_dir.object.position.y, -0.4);
    assert.equal(rig.parts.munck_telescopica.object.position.x, 1);
    assert.ok(Math.abs(rig.parts.munck_gancho.object.rotation.z + 50 * Math.PI / 180) < 1e-10);
    const worldDown = rig.parts.munck_gancho.object.position.clone().applyQuaternion({ angle: Math.PI / 2 });
    assert.ok(Math.abs(worldDown.x) < 1e-10);
    assert.ok(Math.abs(worldDown.y + 2) < 1e-10);
    context.applyMunckPose(rig, values);
    assert.ok(Math.abs(rig.parts.munck_gancho.object.position.x + 2) < 1e-10);
});

test('só prende peça próxima e sem amarração; ela acompanha o gancho até ser solta', () => {
    const { context, element } = setup();
    const rig = context.makeRig(0);
    context.useRig(rig);
    const object = {
        position: new Vector(10, -1, 0),
        center() { return this.position.clone(); },
        getWorldPosition(target) { return target.copy(this.position); }
    };
    context.addCargo(object, null);
    const attach = element('munck_attach');
    const release = element('munck_release');
    attach.click();
    assert.equal(context.isAttached(), false);
    assert.match(element('munck_status').textContent, /Aproxime/);
    object.position.x = 0;
    attach.click();
    assert.equal(context.isAttached(), true);
    element('munck_gancho').value = '0.5';
    element('munck_gancho').listeners.input();
    assert.equal(object.position.y, -1.5);
    release.click();
    element('munck_gancho').value = '1';
    element('munck_gancho').listeners.input();
    assert.equal(object.position.y, -1.5);
    assert.equal(context.isAttached(), false);
    context.resetMunckCargo();
    context.useRig(rig);
    context.addCargo(object, { equipment: 'chain_grade_8' });
    attach.click();
    assert.equal(context.isAttached(), false);
    assert.match(element('munck_status').textContent, /amarração/);
});
