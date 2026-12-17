const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
function section(start, end) {
    const from = source.indexOf(start), to = source.indexOf(end, from);
    assert.ok(from >= 0 && to > from);
    return source.slice(from, to);
}

const context = vm.createContext({
    LOAD_TYPES: [{ value: 'caixa' }],
    generalCargoByType: new Map(),
    CAB_MODELS: { cab: {} },
    bdVeiculos: { truck: { tipo: 'caminhao' } },
    isValidCargoRotation: value => value === undefined || [0, 90].includes(value),
    validLashing: value => value?.version === 2,
    validLegacyLashing: () => false,
    captureVehicleState: () => context.current,
    restoreVehicleState: state => { context.restored = state; },
    renderPlanVehicles: () => {},
    planVehicles: [],
    activePlanVehicle: 0
});
vm.runInContext(
    section('function capturePlanState(', 'function restoreVehicleState(') +
    section('function splitVehicleCargo(', "document.getElementById('plan_add_vehicle').addEventListener"),
    context
);

function vehicle(qtd = 1) {
    return {
        version: 1, activeTab: 'cargas', vehicleTab: 'caminhao',
        trailer: { cavalinho: 'cab', caminhao: 'truck', posicao: 'mesa', tampas: 'com' },
        cargo: { type: 'caixa', items: [{ type: 'caixa', comp: 1, larg: 1, alt: 1, peso: 1, qtd }] },
        tubes: {}
    };
}

test('divide quantidades sem perder amarração ou alterar os itens originais', () => {
    const items = [
        { type: 'caixa', qtd: 6, lashing: { version: 2 } },
        { type: 'caixa', qtd: 3 }
    ];
    const result = context.splitVehicleCargo(items, [4, 0]);
    assert.deepEqual(Array.from(result.kept, item => item.qtd), [4]);
    assert.deepEqual(Array.from(result.moved, item => item.qtd), [2, 3]);
    assert.equal(result.kept[0].lashing, items[0].lashing);
    assert.equal(result.moved[0].lashing, items[0].lashing);
    assert.equal(items[0].qtd, 6);
});

test('sinaliza quando a carga de apoio não acompanha uma carga empilhada', () => {
    const items = [{ qtd: 1 }, { qtd: 2, colocarSobreAnterior: true }];
    const result = context.splitVehicleCargo(items, [1, 1]);
    assert.equal(result.kept[1].colocarSobreAnterior, true);
    assert.equal(result.moved[0].colocarSobreAnterior, false);
    assert.equal(result.stackingChanged, true);
});

test('mantém o formato antigo e restaura planos com vários veículos', () => {
    const first = vehicle(4), second = vehicle(2);
    context.current = first;
    context.planVehicles = [];
    assert.equal(context.capturePlanState(), first);
    context.validatePlanState(first);
    context.planVehicles = [first, second];
    context.activePlanVehicle = 1;
    context.current = second;
    const saved = context.capturePlanState();
    assert.equal(saved.version, 2);
    assert.equal(saved.vehicles.length, 2);
    context.restorePlanState(saved);
    assert.equal(context.activePlanVehicle, 1);
    assert.equal(context.restored.cargo.items[0].qtd, 2);
    assert.throws(() => context.validatePlanState({ ...saved, activeVehicle: 2 }), /veículos inválidos/);
    assert.throws(() => context.validatePlanState({ ...saved, vehicles: [first, { ...second, version: 2 }] }), /veículos inválidos/);
});
