const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'app.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function calculateMixedTubeFleet('),
    source.indexOf('function getMixedTubeMetrics(')), context);
vm.runInContext(source.slice(source.indexOf('function getTubePositions('),
    source.indexOf('function positionLoadAllocations(')), context);

const config = {
    widthMm: 1000, heightMm: 1000, firstSleeperMm: 100, layerSleeperMm: 100,
    trailerCapacityT: 10, perRow: 0, arrangement: 'retangular'
};

test('distribui todos os lotes por carreta, com transição mista e alturas por camada', () => {
    const result = context.calculateMixedTubeFleet(config, [
        { diameterMm: 200, quantity: 8, weightKg: 20 },
        { diameterMm: 400, quantity: 5, weightKg: 40 }
    ]);
    assert.equal(result.errors.length, 0);
    assert.deepEqual(Array.from(result.trucks, truck => truck.loaded), [4, 9]);
    const last = result.trucks[1];
    assert.equal(last.stackHeightMm, 800);
    assert.equal(last.rows[0].widthMm, 1000);
    assert.equal(last.rows[0].heightMm, 400);
    assert.equal(last.rows[1].heightMm, 200);
    assert.deepEqual(Array.from(last.rows[0].items, item => item.diameterMm), [200, 400, 200, 200]);
    const positions = context.getTubePositions({ mixed: true, rows: last.rows, loaded: last.loaded }, 100);
    assert.equal(positions[1].centerYMm, 300);
    assert.equal(positions[0].centerYMm, 200);
    assert.equal(positions[4].centerYMm, 800 - 100);
});

test('respeita o peso e recalcula a última carreta residual', () => {
    const result = context.calculateMixedTubeFleet({ ...config, trailerCapacityT: 0.6 }, [
        { diameterMm: 400, quantity: 3, weightKg: 300 },
        { diameterMm: 200, quantity: 3, weightKg: 100 }
    ]);
    assert.equal(result.errors.length, 0);
    assert.deepEqual(Array.from(result.trucks, truck => truck.loaded), [2, 4]);
    assert.ok(result.trucks.every(truck => truck.weightT <= 0.6));
    assert.equal(result.trucks[1].rows[0].items.filter(item => item.diameterMm === 400).length, 1);
});

test('centraliza os tubos maiores e respeita a largura em uma fileira mista', () => {
    const result = context.calculateMixedTubeFleet({ ...config, widthMm: 1600 }, [
        { diameterMm: 400, quantity: 2, weightKg: 1 },
        { diameterMm: 200, quantity: 4, weightKg: 1 }
    ]);
    const row = result.trucks[0].rows[0];
    assert.deepEqual(Array.from(row.items, item => item.diameterMm), [200, 200, 400, 400, 200, 200]);
    assert.equal(row.widthMm, 1600);
    const positions = context.getTubePositions({ mixed: true, rows: [row], loaded: 6 }, 6);
    assert.equal(positions[0].xMm - 100, -800);
    assert.equal(positions[5].xMm + 100, 800);
});

test('respeita limite por fileira e arranjo piramidal', () => {
    const result = context.calculateMixedTubeFleet({ ...config, heightMm: 2000, perRow: 3, arrangement: 'piramidal' }, [
        { diameterMm: 200, quantity: 9, weightKg: 1 }
    ]);
    assert.deepEqual(Array.from(result.trucks, truck => truck.loaded), [6, 3]);
    assert.deepEqual(Array.from(result.trucks[0].rows, row => row.items.length), [3, 2, 1]);
});

test('não apresenta sucesso para tubos impossíveis, quantidades inválidas ou peso desconhecido', () => {
    for (const batch of [
        { diameterMm: 1100, quantity: 1, weightKg: 1 },
        { diameterMm: 200, quantity: 1.5, weightKg: 1 },
        { diameterMm: 200, quantity: 1, weightKg: 10001 }
    ]) {
        assert.ok(context.calculateMixedTubeFleet(config, [batch]).errors.length);
    }
    const result = context.calculateMixedTubeFleet(config, [{ diameterMm: 200, quantity: 1, weightKg: null }]);
    assert.equal(result.trucks[0].weightT, null);
});
