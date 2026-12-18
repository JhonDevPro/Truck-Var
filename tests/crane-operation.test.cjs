const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const model = fs.readFileSync(path.join(root, 'caminhões', 'guindaste_sany_stc1100t6.glb'));
const gltf = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)).toString('utf8'));

function setup() {
    const start = source.indexOf('const CRANE_OUTRIGGERS =');
    const end = source.indexOf('function craneHookPoint(', start);
    assert.ok(start >= 0 && end > start);
    class Vector {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        clone() { return new Vector(this.x, this.y, this.z); }
        copy(other) { this.x = other.x; this.y = other.y; this.z = other.z; return this; }
        add(other) { this.x += other.x; this.y += other.y; this.z += other.z; return this; }
        applyQuaternion(quaternion) {
            const x = this.x * Math.cos(quaternion.angle) - this.y * Math.sin(quaternion.angle);
            this.y = this.x * Math.sin(quaternion.angle) + this.y * Math.cos(quaternion.angle);
            this.x = x;
            return this;
        }
    }
    class Quaternion {
        invert() { this.angle = -this.angle; return this; }
    }
    const context = vm.createContext({
        THREE: { Vector3: Vector, Quaternion, MathUtils: { degToRad: degrees => degrees * Math.PI / 180 } }
    });
    vm.runInContext(source.slice(start, end), context);
    const objects = new Map(gltf.nodes.filter(node => node.name).map(node => {
        const translation = node.matrix ? node.matrix.slice(12, 15) : node.translation || [0, 0, 0];
        return [node.name, {
            position: new Vector(...translation),
            rotation: new Vector(),
            scale: new Vector(1, 1, 1)
        }];
    }));
    const parts = context.createCraneRig({ getObjectByName: name => objects.get(name) });
    parts.guindaste_moitao.object.parent = {
        updateWorldMatrix() {},
        getWorldQuaternion(quaternion) {
            quaternion.angle = Math.PI / 72 + parts.lanca_secao_1.object.rotation.z;
            return quaternion;
        }
    };
    return { context, parts };
}

test('modelo fornecido contém todas as peças exigidas pelo guindaste', () => {
    const { parts } = setup();
    assert.ok(parts.lanca_secao_6);
    assert.ok(parts.guindaste_moitao);
});

test('remove somente a placa do estepe e afasta as faixas laterais sobrepostas', () => {
    const binaryOffset = 20 + model.readUInt32LE(12) + 8;
    function readAccessor(index) {
        const accessor = gltf.accessors[index];
        const view = gltf.bufferViews[accessor.bufferView];
        const offset = binaryOffset + (view.byteOffset || 0) + (accessor.byteOffset || 0);
        const length = accessor.count * (accessor.type === 'VEC3' ? 3 : 1);
        return Array.from({ length }, (_, i) => accessor.componentType === 5126
            ? model.readFloatLE(offset + i * 4) : model.readUInt32LE(offset + i * 4));
    }
    class Geometry {
        constructor(indices, positions) {
            this.indices = indices;
            this.positions = positions;
            this.index = { count: indices.length, getX: i => this.indices[i] };
        }
        clone() { return new Geometry([...this.indices], [...this.positions]); }
        getAttribute() {
            return {
                count: this.positions.length / 3,
                getX: i => this.positions[i * 3],
                getY: i => this.positions[i * 3 + 1],
                getZ: i => this.positions[i * 3 + 2],
                setZ: (i, z) => { this.positions[i * 3 + 2] = z; }
            };
        }
        setIndex(indices) { this.indices = indices; this.index.count = indices.length; }
    }
    function mesh(name) {
        const node = gltf.nodes.find(item => item.name === name);
        const primitive = gltf.meshes[node.mesh].primitives[0];
        return { geometry: new Geometry(readAccessor(primitive.indices), readAccessor(primitive.attributes.POSITION)) };
    }
    const deck = mesh('guindaste_deck_branco');
    const strips = mesh('guindaste_cubos_faixas');
    const originalDeck = deck.geometry;
    const originalStrips = strips.geometry;
    const originalStripPositions = [...originalStrips.positions];
    const context = vm.createContext({});
    const start = source.indexOf('function fixCraneBodyGeometry(');
    const end = source.indexOf('function addCraneVisualDetails(', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end), context);
    context.fixCraneBodyGeometry({
        getObjectByName: name => ({ guindaste_deck_branco: deck, guindaste_cubos_faixas: strips })[name]
    });

    assert.equal(deck.geometry.indices.length, originalDeck.indices.length - 36);
    assert.deepEqual(Array.from(deck.geometry.indices), originalDeck.indices.slice(0, -36));
    const changed = strips.geometry.positions.filter((value, i) => value !== originalStrips.positions[i]);
    assert.equal(changed.length, 16);
    changed.forEach(value => assert.ok(Math.abs(Math.abs(value) - 1.38) < 0.001 ||
        Math.abs(Math.abs(value) - 1.42) < 0.001));
    assert.deepEqual(originalStrips.positions, originalStripPositions);
});

test('patolas abrem para lados opostos e a lança estende cinco seções', () => {
    const { context, parts } = setup();
    const values = { patolas: 4, pes: 0.5, giro: 90, elevacao: 30, tele: 25, gancho: 6 };
    context.applyCranePose(parts, values);
    assert.equal(parts.patola_dianteira_dir.object.position.z, 1.8);
    assert.equal(parts.patola_dianteira_esq.object.position.z, -1.8);
    assert.equal(parts.patola_dianteira_dir_estagio2.object.position.z, 2.2);
    assert.equal(parts.patola_dianteira_esq_estagio2.object.position.z, -2.2);
    assert.equal(parts.patola_pe_dianteira_dir.object.position.y, parts.patola_pe_dianteira_dir.position.y - 0.5);
    for (let index = 2; index <= 6; index++) {
        const part = parts[`lanca_secao_${index}`];
        assert.equal(part.object.position.x, part.position.x + 5);
    }
    const angle = Math.PI / 72 + Math.PI / 6;
    assert.ok(Math.abs(parts.guindaste_moitao.object.position.x - (parts.guindaste_moitao.position.x - 6 * Math.sin(angle))) < 1e-9);
    assert.ok(Math.abs(parts.guindaste_moitao.object.position.y - (parts.guindaste_moitao.position.y - 6 * Math.cos(angle))) < 1e-9);
    context.applyCranePose(parts, values);
    assert.equal(parts.patola_dianteira_dir.object.position.z, 1.8);
});

test('moitão desce verticalmente com diferentes inclinações da lança', () => {
    const { context, parts } = setup();
    for (const elevation of [0, 30, 78]) {
        context.applyCranePose(parts, { patolas: 0, pes: 0, giro: 45, elevacao: elevation, tele: 0, gancho: 10 });
        const hook = parts.guindaste_moitao;
        const x = hook.object.position.x - hook.position.x;
        const y = hook.object.position.y - hook.position.y;
        const angle = Math.PI / 72 + elevation * Math.PI / 180;
        assert.ok(Math.abs(x * Math.cos(angle) - y * Math.sin(angle)) < 1e-9);
        assert.ok(Math.abs(x * Math.sin(angle) + y * Math.cos(angle) + 10) < 1e-9);
    }
});

test('cilindros visuais acompanham a elevação sem se desconectar da lança', () => {
    class Vector {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        clone() { return new Vector(this.x, this.y, this.z); }
        copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
        length() { return Math.hypot(this.x, this.y, this.z); }
        normalize() { const n = this.length(); this.x /= n; this.y /= n; this.z /= n; return this; }
        addScaledVector(v, n) { this.x += v.x * n; this.y += v.y * n; this.z += v.z * n; return this; }
        applyMatrix4(m) {
            const x = this.x * Math.cos(m.angle) - this.y * Math.sin(m.angle) + 0.75;
            this.y = this.x * Math.sin(m.angle) + this.y * Math.cos(m.angle) + 1.62;
            this.x = x;
            return this;
        }
    }
    class Quaternion {
        setFromUnitVectors(up, direction) { this.direction = direction.clone(); return this; }
        copy(other) { this.direction = other.direction.clone(); return this; }
    }
    const component = () => ({
        position: new Vector(), quaternion: new Quaternion(),
        scale: { set(x, y, z) { this.x = x; this.y = y; this.z = z; } }
    });
    const cylinders = [-1, 1].map(side => {
        const barrel = component(), rod = component();
        return { userData: { side }, getObjectByName: name => name === 'barrel' ? barrel : rod };
    });
    const boom = { matrix: { angle: 0 }, updateMatrix() {} };
    const context = vm.createContext({ THREE: { Vector3: Vector, Quaternion } });
    const start = source.indexOf('function updateCraneHydraulics(');
    const end = source.indexOf('function loadCraneModel(', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end), context);
    for (const angle of [0, Math.PI / 3]) {
        boom.matrix.angle = angle;
        context.updateCraneHydraulics({ hydraulics: cylinders, lanca_secao_1: { object: boom } });
        cylinders.forEach(assembly => {
            const barrel = assembly.getObjectByName('barrel');
            const rod = assembly.getObjectByName('rod');
            const base = barrel.position.clone().addScaledVector(barrel.quaternion.direction, -barrel.scale.y / 2);
            const tip = rod.position.clone().addScaledVector(rod.quaternion.direction, rod.scale.y / 2);
            assert.ok(base.sub(new Vector(-1.6, 0.42, assembly.userData.side * 0.55)).length() < 1e-9);
            assert.ok(tip.sub(new Vector(2.6, -0.48, assembly.userData.side * 0.55).applyMatrix4(boom.matrix)).length() < 1e-9);
        });
    }
});

test('quatro cintas ligam o gancho aos cantos superiores da carga', () => {
    class Vector {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        clone() { return new Vector(this.x, this.y, this.z); }
        copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
        add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
        multiplyScalar(n) { this.x *= n; this.y *= n; this.z *= n; return this; }
        divideScalar(n) { return this.multiplyScalar(1 / n); }
        length() { return Math.hypot(this.x, this.y, this.z); }
    }
    class Box {
        setFromObject(object) { this.min = object.min; this.max = object.max; return this; }
        isEmpty() { return false; }
    }
    const context = vm.createContext({ THREE: { Vector3: Vector, Box3: Box } });
    const start = source.indexOf('function updateCraneSlings(');
    const end = source.indexOf('function updateCraneOperation(', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end), context);
    const corners = [[-2, -3], [-2, 3], [2, -3], [2, 3]];
    const children = corners.map(() => ({
        position: new Vector(),
        scale: { set(x, y, z) { this.y = y; } },
        quaternion: { setFromUnitVectors(up, direction) { this.direction = direction.clone(); } }
    }));
    const operation = { attached: { object: { min: new Vector(-2, 0, -3), max: new Vector(2, 2, 3) } }, sling: { children } };
    const hook = new Vector(0.5, 6, 0);
    context.updateCraneSlings(operation, hook);
    children.forEach((strap, index) => {
        const half = strap.quaternion.direction.clone().multiplyScalar(strap.scale.y / 2);
        const top = strap.position.clone().add(half);
        const bottom = strap.position.clone().sub(half);
        assert.ok(top.sub(hook).length() < 1e-9);
        assert.ok(bottom.sub(new Vector(corners[index][0], 2, corners[index][1])).length() < 1e-9);
    });
});

test('os controles oferecem o curso total do modelo', () => {
    for (const [id, max] of [['patolas', '4.4'], ['pes', '0.55'], ['giro', '180'], ['elevacao', '78'], ['tele', '40'], ['gancho', '30']]) {
        assert.match(html, new RegExp(`id="crane_${id}"[^>]*max="${max}"`));
    }
});

test('alcance horizontal calcula extensão e giro e rejeita posições fora do curso', () => {
    const start = source.indexOf('function solveCraneHorizontal(');
    const end = source.indexOf('function findCraneReach(', start);
    assert.ok(start >= 0 && end > start);
    const context = vm.createContext({ THREE: { MathUtils: { radToDeg: radians => radians * 180 / Math.PI } } });
    vm.runInContext(source.slice(start, end), context);
    const solve = context.solveCraneHorizontal;
    const base = { x: 0, z: 10 };
    const extension = { x: 0, z: 1 };
    const reach = solve(base, extension, { x: -15, z: 0 }, 40);
    assert.ok(Math.abs(reach.tele - 5) < 1e-9);
    assert.ok(Math.abs(reach.giro - 90) < 1e-9);
    assert.equal(solve(base, extension, { x: -55, z: 0 }, 40), null);
    assert.equal(solve(base, extension, { x: -5, z: 0 }, 40), null);
});

test('comparador inclui o guindaste e mantém o modo automático disponível', () => {
    const start = source.indexOf('const FLEET_YARD_MODELS =');
    const end = source.indexOf('];', start);
    assert.ok(start >= 0 && end > start);
    assert.match(source.slice(start, end), /\['guindaste',\s*'Guindaste'\]/);
    assert.match(html, /id="crane_auto"/);
});
