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
const vehicles = JSON.parse(vm.runInNewContext(
    `${section('const bdVeiculos = {', '\n};\n\nfunction isMesaOnlyVehicle')}\nJSON.stringify(bdVeiculos)`
));
const context = vm.createContext({
    inputs: { posicao: { value: 'mesa' } },
    composicaoCargas: [],
    cargasTransbordo: [],
    getLoadGap: () => 0.02,
    usesSideGates: () => false,
    getLoadAreaCenterX: () => 0,
    getLoadStartClearance: () => 0.2,
    requiresLoadLockClearance: () => false
});
vm.runInContext(
    section('function getPranchaLoadStart', 'const inputs =') +
    section('function getCarretaAxleLayout', 'function getTubeMetrics') +
    section('function positionLoadAllocations', 'const lashingEquipment ='),
    context
);
const {
    getPranchaAxleArea,
    getPranchaLandingGearGeometry,
    getPranchaReflectiveSections,
    getLoadSequenceMetrics
} = context;
const low = { tipo: 'rebaixada', w: 3, h: 0.9, pescoco: 3.6, mesa: 7, eixos: 3, cap: 45 };
const straight = { ...low, tipo: 'reta', h: 1, mesa: 12.55 };
const cargo = (comp, type = 'caixa', extra = {}) => ({
    type, comp, larg: 3, alt: 1, peso: 1, qtd: 1, camadas: 1, ...extra
});
function sequence(tr, pos, loads) {
    context.inputs.posicao.value = pos;
    context.composicaoCargas = loads;
    return getLoadSequenceMetrics(tr, false);
}

test('carga sobre os eixos respeita a plataforma traseira, não o pescoço', () => {
    const area = getPranchaAxleArea(low);
    const fits = sequence(low, 'eixos', [cargo(3)]);
    assert.equal(fits.loads.length, 1);
    assert.equal(area.length, 3);
    assert.ok(Math.abs(area.start - 7.8) < 1e-9);
    assert.ok(fits.loads[0].inEixos);
    assert.equal(sequence(low, 'eixos', [cargo(3.01)]).loads.length, 0);
    assert.equal(context.cargasTransbordo[0].qtd, 1);
    assert.equal(sequence(low, 'mesa', [cargo(7)]).loads.length, 1);
});

test('todas as pranchas mantêm área de carga com pelo menos 3 x 3 m', () => {
    const planks = Object.entries(vehicles).filter(([id]) => id.startsWith('prancha_'));
    assert.ok(planks.length > 0);
    for (const [id, trailer] of planks) {
        assert.ok(trailer.w >= 3, `${id} tem largura abaixo de 3 m`);
        assert.ok(trailer.mesa >= 3, `${id} tem mesa abaixo de 3 m`);
        assert.ok(getPranchaAxleArea(trailer).length >= 3, `${id} tem plataforma dos eixos abaixo de 3 m`);
    }
});

test('par de bobinas ocupa mesa e eixos e respeita ambas as áreas', () => {
    const fit = sequence(low, 'mesa', [cargo(4, 'bobina_lado_2')]);
    assert.equal(fit.loads.length, 1);
    assert.equal(fit.loads[0].splitCoils, true);
    assert.ok(fit.mesaComp <= low.mesa);
    assert.ok(fit.eixoComp <= getPranchaAxleArea(low).length);
    assert.equal(sequence(low, 'mesa', [cargo(5, 'bobina_lado_2')]).loads.length, 0);
});

test('na prancha reta a área dos eixos não é contada duas vezes', () => {
    const area = getPranchaAxleArea(straight);
    assert.equal(area.height, 1);
    const fit = sequence(straight, 'mesa', [cargo(4, 'bobina_frente_2')]);
    assert.equal(fit.loads.length, 1);
    assert.ok(fit.mesaComp <= area.start);
    assert.equal(sequence(straight, 'mesa', [
        cargo(9.4), cargo(4, 'bobina_frente_2')
    ]).loads.length, 1);
    assert.equal(context.cargasTransbordo[0].type, 'bobina_frente_2');
    assert.equal(sequence(straight, 'mesa', [cargo(12.55)]).loads.length, 1);
});

test('pés de desengate ficam acima do chão e abaixo do assoalho do pescoço', () => {
    const gear = getPranchaLandingGearGeometry(1.58, 0.1);
    assert.ok(gear.footBottom > 0);
    assert.ok(gear.legTop < 1.58 - 0.1);
});

test('fitas laterais acompanham as alturas e transições de cada tipo de prancha', () => {
    const sections = getPranchaReflectiveSections(low);
    assert.equal(sections.length, 5);
    assert.equal(sections[0].startY, 1.58);
    assert.equal(sections[1].startY, 1.58);
    assert.equal(sections[1].endY, low.h);
    assert.equal(sections[2].startY, low.h);
    assert.equal(sections[3].endY, low.h + 0.2);
    assert.equal(sections[4].startY, low.h + 0.2);
    assert.equal(sections[4].endZ, sections[3].endZ - getPranchaAxleArea(low).length);

    const straightSections = getPranchaReflectiveSections(straight);
    assert.equal(straightSections.length, 2);
    assert.equal(straightSections[1].startZ, -straight.pescoco);
    assert.equal(straightSections[1].startY, straight.h);

    for (const [id, trailer] of Object.entries(vehicles).filter(([id]) => id.startsWith('prancha_'))) {
        const trailerSections = getPranchaReflectiveSections(trailer, 3);
        assert.equal(trailerSections.length, trailer.tipo === 'reta' ? 2 : 5, id);
        trailerSections.forEach((section, index) => {
            assert.ok(section.startZ > section.endZ, `${id} section ${index} has invalid bounds`);
            if (index > 0) {
                assert.equal(section.startZ, trailerSections[index - 1].endZ, `${id} has a section gap`);
            }
        });
        const deckSection = trailerSections[trailer.tipo === 'reta' ? 1 : 2];
        assert.equal(deckSection.startY, trailer.h * 3, `${id} ignores its configured deck height`);
    }
});

test('as pranchas Step respeitam os comprimentos próprios sobre os eixos', () => {
    for (const length of [3, 4]) {
        const step = { ...low, mesaEixos: length };
        assert.equal(getPranchaAxleArea(step).length, length);
        assert.equal(sequence(step, 'eixos', [cargo(length)]).loads.length, 1);
        assert.equal(sequence(step, 'eixos', [cargo(length + 0.01)]).loads.length, 0);
    }
});
