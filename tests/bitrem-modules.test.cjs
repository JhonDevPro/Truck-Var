const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
function section(start, end) {
    const from = source.indexOf(start);
    const to = source.indexOf(end, from);
    assert.ok(from >= 0 && to > from);
    return source.slice(from, to);
}
const context = vm.createContext({
    isContainerLoad: type => type.startsWith('container'),
    requiresLoadLockClearance: () => false,
    getLoadStartClearance: () => 0.2,
    getLoadGap: () => 0.02,
    usesSideGates: () => false,
    getLoadAreaCenterX: () => 0,
    getOrientedCargoDimensions: cargo => ({ comp: cargo.comp, larg: cargo.larg }),
    inputs: { posicao: { value: 'mesa' } },
    composicaoCargas: [],
    cargasTransbordo: [],
    generalCargoByType: new Map()
});
vm.runInContext(
    section('const CARRETA_CONTAINER_LOCK_LAYOUT =', 'function getPranchaLoadStart(') +
    section('function getBitremAxleOffsets(', 'function getGridMetrics(') +
    section('function getGridMetrics(', 'function getStackCount(') +
    section('function getStackCount(', 'function applyStackingPositions(') +
    section('function applyStackingPositions(', 'function calculateMixedTubeFleet(') +
    section('function positionLoadAllocations(', 'const lashingEquipment ='),
    context
);
const trailer = (length, axles) => ({
    tipo: 'carreta', w: 2.5, w_util: 2.44, cap: NaN, mesa: length * 2 + 0.5,
    eixos: axles * 2, bitrem: { moduleLength: length, gap: 0.5, axlesPerModule: axles }
});
const cargo = (length, count = 1, type = 'container_dry') => ({
    type, comp: length, larg: 2.4, alt: 2.4, peso: 2.5, qtd: count, camadas: 1
});
function position(tr, loads) {
    context.composicaoCargas = loads;
    return context.getLoadSequenceMetrics(tr, true);
}

test('grupo intermediário é centrado na articulação e grupo traseiro fica no segundo módulo', () => {
    for (const [moduleLength, axles] of [[7, 2], [13, 3]]) {
        const tr = trailer(moduleLength, axles);
        const middle = Array.from(context.getBitremAxleOffsets(tr.bitrem, 0));
        const rear = Array.from(context.getBitremAxleOffsets(tr.bitrem, 1));
        assert.equal(middle.length, axles);
        assert.equal(rear.length, axles);
        assert.ok(Math.abs((middle[0] + middle[axles - 1]) / 2 + tr.bitrem.gap / 2) < 1e-9);
        assert.ok(middle[0] < -tr.bitrem.gap && middle[axles - 1] > 0);
        assert.ok(rear[0] >= 0.48 && rear[0] <= 0.8);
        assert.ok(rear[axles - 1] + 0.48 < moduleLength);
        for (const offsets of [middle, rear]) {
            for (let i = 1; i < offsets.length; i++) {
                assert.ok(offsets[i] - offsets[i - 1] >= 0.96);
            }
        }
    }
});

test('para-lama contínuo cobre os eixos sem atravessar os pneus', () => {
    for (const axles of [[0, 1.2], [0, 1.2, 2.4]]) {
        const profile = context.getBitremFenderProfile(axles, 0.48, 0.48, 1);
        assert.ok(profile[0].z < axles[0] - 0.48);
        assert.ok(profile[profile.length - 1].z > axles[axles.length - 1] + 0.48);
        assert.ok(Math.max(...profile.map(point => point.y)) - Math.min(...profile.map(point => point.y)) > 0.2);
        profile.forEach((point, index) => {
            if (index) assert.ok(point.z - profile[index - 1].z <= 0.061);
            axles.forEach(axle => {
                const dz = point.z - axle;
                if (Math.abs(dz) <= 0.48) {
                    assert.ok(point.y > 0.48 + Math.sqrt(0.48 ** 2 - dz ** 2));
                }
            });
        });
    }
});

test('dois contêineres cabem em módulos separados, sem atravessar o engate', () => {
    for (const [moduleLength, containerLength, axles] of [[7, 6.06, 2], [13, 12.19, 3]]) {
        const tr = trailer(moduleLength, axles);
        const result = position(tr, [cargo(containerLength, 2)]);
        assert.equal(result.loads[0].carga.qtd, 2);
        const offsets = result.loads[0].grid.rowOffsets;
        assert.equal(offsets.length, 2);
        assert.ok(offsets[0] >= 0 && offsets[0] + containerLength <= moduleLength);
        assert.ok(offsets[1] >= moduleLength + 0.5 && offsets[1] + containerLength <= tr.mesa);
        assert.equal(context.cargasTransbordo.length, 0);
    }
});

test('carga maior que um módulo e terceiro contêiner seguem para transbordo', () => {
    const tr = trailer(7, 2);
    const fullLength = position(tr, [cargo(7, 1, 'caixa')]);
    assert.equal(fullLength.loads[0].startOffset, 0);
    assert.equal(position(tr, [cargo(7.1)]).loads.length, 0);
    assert.equal(context.cargasTransbordo[0].qtd, 1);
    const result = position(tr, [cargo(6.06, 3)]);
    assert.equal(result.loads[0].carga.qtd, 2);
    assert.equal(context.cargasTransbordo[0].qtd, 1);
});

test('dois contêineres menores podem compartilhar o módulo de 13 m', () => {
    const result = position(trailer(13, 3), [cargo(6.06, 2)]);
    const offsets = result.loads[0].grid.rowOffsets;
    assert.ok(offsets[0] + 6.06 <= offsets[1]);
    assert.ok(offsets[1] + 6.06 <= 13);
});

test('locks dos bitrens têm estações utilizáveis dentro de cada piso', () => {
    for (const [length, axles, stationCount, first] of [[7, 2, 3, 0.45], [13, 3, 5, 0.4]]) {
        const tr = trailer(length, axles);
        const offsets = Array.from(context.getCarretaContainerLockOffsets(tr, true));
        assert.equal(offsets.length, 2 * stationCount - 2);
        assert.ok(Math.abs(offsets[0] - first - 0.08) < 1e-9);
        assert.ok(Math.abs(offsets[offsets.length - 1] - (length - first - 0.08)) < 1e-9);
        assert.ok(offsets.every(offset => offset > 0 && offset < length));
    }
});

test('contêineres de 10 e 20 pés ocupam os locks dos dois módulos de 7 m', () => {
    const tr = trailer(7, 2);
    const tens = position(tr, [cargo(2.831, 4, 'container_dry_10')]);
    const tenOffsets = tens.loads[0].grid.rowOffsets;
    assert.equal(tenOffsets.length, 4);
    for (let i = 0; i < 4; i++) {
        const moduleStart = i < 2 ? 0 : 7.5;
        const station = i % 2;
        assert.ok(Math.abs(tenOffsets[i] - (moduleStart + 0.45 + station * 3.05 + (3.05 - 2.831) / 2)) < 1e-9);
    }
    const twenties = position(tr, [cargo(5.896, 2, 'container_dry_20')]);
    const twentyOffsets = twenties.loads[0].grid.rowOffsets;
    assert.equal(twentyOffsets.length, 2);
    assert.ok(Math.abs(twentyOffsets[0] - (0.45 + (6.1 - 5.896) / 2)) < 1e-9);
    assert.ok(Math.abs(twentyOffsets[1] - twentyOffsets[0] - 7.5) < 1e-9);
    assert.equal(context.cargasTransbordo.length, 0);
});

test('locks do módulo de 13 m acomodam um contêiner de 40 ou dois de 20 pés', () => {
    const tr = trailer(13, 3);
    const forties = position(tr, [cargo(12.035, 2, 'container_dry_40')]);
    const fortyOffsets = forties.loads[0].grid.rowOffsets;
    assert.equal(fortyOffsets.length, 2);
    assert.ok(Math.abs(fortyOffsets[0] - (0.4 + (12.2 - 12.035) / 2)) < 1e-9);
    assert.ok(Math.abs(fortyOffsets[1] - fortyOffsets[0] - 13.5) < 1e-9);
    const twenties = position(tr, [cargo(5.896, 4, 'container_dry_20')]);
    const twentyOffsets = twenties.loads[0].grid.rowOffsets;
    assert.equal(twentyOffsets.length, 4);
    assert.ok(Math.abs(twentyOffsets[1] - twentyOffsets[0] - 6.1) < 1e-9);
    assert.ok(Math.abs(twentyOffsets[2] - twentyOffsets[0] - 13.5) < 1e-9);
    assert.equal(context.cargasTransbordo.length, 0);
    const tens = position(tr, [cargo(2.831, 8, 'container_dry_10')]);
    const tenOffsets = tens.loads[0].grid.rowOffsets;
    assert.equal(tenOffsets.length, 8);
    assert.ok(Math.abs(tenOffsets[3] - tenOffsets[0] - 9.15) < 1e-9);
    assert.ok(Math.abs(tenOffsets[4] - tenOffsets[0] - 13.5) < 1e-9);
    assert.equal(context.cargasTransbordo.length, 0);
});

test('contêineres mistos avançam ao próximo módulo quando não há locks suficientes', () => {
    const result = position(trailer(7, 2), [
        cargo(2.831, 1, 'container_dry_10'),
        cargo(5.896, 1, 'container_dry_20')
    ]);
    assert.ok(result.loads[0].startOffset < 7);
    assert.ok(Math.abs(result.loads[1].startOffset - (7.5 + 0.45 + (6.1 - 5.896) / 2)) < 1e-9);
    assert.equal(context.cargasTransbordo.length, 0);
});

test('cargas variadas respeitam limites dos módulos e suporte ao empilhar', () => {
    const tr = trailer(7, 2);
    const result = position(tr, [cargo(4, 1, 'caixa'), cargo(4, 1, 'caixa')]);
    assert.ok(result.loads[0].startOffset + 4 <= 7);
    assert.ok(result.loads[1].startOffset >= 7.5);
    const stacked = { ...cargo(5, 1, 'caixa'), colocarSobreAnterior: true };
    const stackResult = position(tr, [cargo(4, 1, 'caixa'), stacked]);
    assert.equal(stackResult.loads.length, 1);
    assert.equal(context.cargasTransbordo[0].qtd, 1);
});
