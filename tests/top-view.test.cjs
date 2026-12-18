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
const context = vm.createContext({ getCargoRotation: carga => carga.rotacao || 0, getLoadAreaCenterX: () => 0 });
vm.runInContext(
    section('function getDeckTransitionLength(', 'function getPranchaReflectiveSections(') +
    section('function getStackCount(', 'function applyStackingPositions(') +
    section('function getTopViewCargoPlacements(', 'function drawTopView('),
    context
);
const load = (overrides = {}) => ({
    carga: { comp: 1.3, larg: 0.7, alt: 1, qtd: 5, camadas: 2 },
    originalCarga: { rotacao: 0 },
    compositionIndex: 0,
    grid: { pecasNaBase: 3, maxCols: 2, centerX: 0, gap: 0.02, camadas: 2 },
    startOffset: 0.1, stackBaseHeight: 0, splitCoils: false,
    ...overrides
});
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('vista superior segue colunas, fileira parcial e camadas usadas no 3D', () => {
    const positions = context.getTopViewCargoPlacements({ tipo: 'caminhao' }, 'mesa', true, [load()]);
    assert.equal(positions.length, 3);
    const lastRow = positions.find(item => item.offset > 1);
    near(lastRow.offset, 1.42);
    near(lastRow.x, 0);
    assert.equal(lastRow.layers, 1);
    const first = positions.filter(item => item.offset < 1);
    near(first[0].x, -0.36);
    near(first[1].x, 0.36);
    assert.equal(first[0].layers, 2);
    near(first[0].length, 1.3);
    near(first[0].width, 0.7);
});

test('mantém offsets entre módulos e ordena peças empilhadas pela altura', () => {
    const base = load({
        carga: { comp: 2, larg: 1, alt: 1, qtd: 2, camadas: 1 },
        grid: { pecasNaBase: 2, maxCols: 1, centerX: 0, gap: 0.02, camadas: 1, rowOffsets: [0.2, 7.7] },
        startOffset: 0.2
    });
    const upper = load({
        carga: { comp: 1, larg: 1, alt: 0.5, qtd: 1, camadas: 1 },
        grid: { pecasNaBase: 1, maxCols: 1, centerX: 0, gap: 0.02, camadas: 1, rowOffsets: [0.2] },
        startOffset: 0.2, stackBaseHeight: 1, compositionIndex: 1
    });
    const positions = context.getTopViewCargoPlacements({ tipo: 'carreta' }, 'mesa', true, [upper, base]);
    assert.deepEqual(Array.from(positions, item => item.offset), [0.2, 7.7, 0.2]);
    assert.equal(positions[2].load.compositionIndex, 1);
});

test('prancha separa corretamente mesa e eixos para bobinas e carga sobre eixos', () => {
    const tr = { tipo: 'rebaixada', pescoco: 3.6, mesa: 7, h: 0.9 };
    const split = load({
        carga: { comp: 4, larg: 2, alt: 1, qtd: 1, camadas: 1 },
        grid: { pecasNaBase: 1, maxCols: 1, centerX: 0, gap: 0.5, camadas: 1 },
        splitCoils: true, mesaStartOffset: 0.2, eixoStartOffset: 0.3
    });
    const positions = context.getTopViewCargoPlacements(tr, 'mesa', false, [split]);
    near(positions[0].offset, 5);
    near(positions[1].offset, 12.9);
    near(positions[0].length, 2);
    const axle = context.getTopViewCargoPlacements(tr, 'eixos', false, [load({ startOffset: 0.2 })]);
    near(axle.find(item => item.offset < 14).offset, 12.8);
});

test('vista superior não corta cargas que ultrapassam a carroceria', () => {
    function node() {
        return {
            attributes: {}, children: [], style: {},
            classList: { add() {}, remove() {} },
            setAttribute(name, value) { this.attributes[name] = value; },
            appendChild(child) { this.children.push(child); },
            append(...children) { this.children.push(...children); },
            replaceChildren() { this.children = []; }
        };
    }
    const svg = node(), legend = node(), description = node();
    const elements = { topView: svg, top_view_legend: legend, top_view_description: description, top_view_scroll: { clientWidth: 500 } };
    const carga = { type: 'caixa', comp: 3, larg: 1 };
    const placements = [-2, 9].map(offset => ({
        load: { carga, compositionIndex: 0 }, x: 0, offset, length: 3, width: 1, layers: 1
    }));
    const drawingContext = vm.createContext({
        document: {
            getElementById: id => elements[id],
            createElementNS: () => node(),
            createElement: () => node()
        },
        activeCargaTab: 'geral',
        getLoadSequenceMetrics: () => ({ loads: [] }),
        getTopViewCargoPlacements: () => placements,
        usesSideGates: () => false,
        getDeckTransitionLength: () => 0,
        getCargoLabel: () => 'Caixa',
        renderTopViewScene: () => {}
    });
    vm.runInContext(section('function drawTopView(', 'function draw2D('), drawingContext);
    drawingContext.drawTopView({ tipo: 'caminhao', mesa: 8, w: 2.4 }, 'mesa', true);
    const rectangles = svg.children.filter(child => child.children.some(n => n.attributes.width));
    assert.equal(rectangles.length, 2);
    rectangles.forEach(group => {
        const rect = group.children.find(child => child.attributes.width);
        assert.ok(Number(rect.attributes.x) >= 0);
        assert.ok(Number(rect.attributes.x) + Number(rect.attributes.width) <= Number(svg.attributes.width));
    });
});

test('abrir e fechar a vista superior ajusta o espaço sem afetar as outras abas', () => {
    const classes = new Set();
    const visual = { classList: { toggle(name, active) { active ? classes.add(name) : classes.delete(name); } } };
    const panels = Object.fromEntries(['side', 'rear', 'top'].map(name => [name, {
        classList: { toggle(className, inactive) { this.inactive = inactive; } }
    }]));
    const tabs = ['side', 'rear', 'top'].map(name => ({
        dataset: { secondary: name },
        setAttribute(name, value) { this[name] = value; },
        addEventListener(name, callback) { this.click = callback; }
    }));
    let redraws = 0;
    const tabContext = vm.createContext({
        document: {
            querySelector: () => visual,
            querySelectorAll: () => tabs,
            getElementById: id => panels[id.replace('secondary_panel_', '')]
        },
        requestAnimationFrame: callback => callback(),
        draw2D: () => { redraws++; },
        currentTrailer: {}, inputs: { posicao: { value: 'mesa' } },
        isMesaOnlyVehicle: () => true
    });
    vm.runInContext(section("document.querySelectorAll('[data-secondary]').forEach", 'function setMainViewDirection('), tabContext);
    tabs[2].click();
    assert.ok(classes.has('top-view-active'));
    assert.equal(tabs[2]['aria-selected'], 'true');
    assert.equal(panels.top.classList.inactive, false);
    tabs[0].click();
    assert.equal(classes.has('top-view-active'), false);
    assert.equal(tabs[0]['aria-selected'], 'true');
    assert.equal(panels.top.classList.inactive, true);
    assert.equal(redraws, 2);
});

test('câmera superior alinha o modelo 3D às coordenadas do diagrama e restaura a cena', () => {
    const scene = { background: 'tema' };
    const grid = { visible: true };
    const image = { setAttribute(name, value) { this[name] = value; } };
    const classes = new Set();
    const svg = { classList: { add: name => classes.add(name), remove: name => classes.delete(name) } };
    let camera;
    class Camera {
        constructor() {
            camera = this;
            this.position = { set: (x, y, z) => { this.x = x; this.y = y; this.z = z; } };
            this.up = { set() {} };
        }
        lookAt() {}
        updateProjectionMatrix() {}
    }
    class Renderer {
        constructor() { this.domElement = { toDataURL: () => 'data:image/png;base64,test' }; }
        setSize() {}
        render() {
            assert.equal(scene.background, null);
            assert.equal(grid.visible, false);
        }
    }
    const drawingContext = vm.createContext({
        THREE: { WebGLRenderer: Renderer, OrthographicCamera: Camera },
        scene, sceneGrid: grid, topViewRenderer: null, topViewCamera: null,
        topViewLayout: { width: 600, height: 300, left: 160, centerY: 150, scale: 40, image, svg }
    });
    vm.runInContext(section('function renderTopViewScene(', 'function getTopViewCargoPlacements('), drawingContext);
    drawingContext.renderTopViewScene();
    near(300 + (camera.z - 4.5) * 40 / 3, 160);
    near(camera.right - camera.left, 600 * 3 / 40);
    assert.equal(image.href, 'data:image/png;base64,test');
    assert.ok(classes.has('top-view-rendered'));
    assert.equal(scene.background, 'tema');
    assert.equal(grid.visible, true);
});

test('acomoda caixas e paletes de medidas diferentes sem sobreposição', () => {
    const make = (type, comp, larg, qtd) => ({
        carga: { type, comp, larg, qtd },
        clearance: 0.1,
        grid: { pecasNaBase: qtd, camadas: 1, gap: 0.02, availableWidth: 2.44 }
    });
    const loads = [make('caixa', 1.33, 0.71, 6), make('palete_caixas', 1.37, 1.31, 2),
        make('caixa', 1.37, 0.78, 1), make('caixa', 0.70, 0.68, 1)];
    const result = context.packMixedBoxes({ tipo: 'caminhao', mesa: 8.2 }, true, loads, 'mesa');
    assert.equal(result.valid, true);
    const pieces = loads.flatMap(load => load.grid.placements.map(item => ({
        ...item, length: load.carga.comp, width: load.carga.larg
    })));
    assert.equal(pieces.length, 10);
    pieces.forEach((a, i) => {
        assert.ok(a.offset >= 0 && a.offset + a.length <= 8.2 + 1e-9);
        assert.ok(Math.abs(a.x) + a.width / 2 <= 1.22 + 1e-9);
        pieces.slice(i + 1).forEach(b => {
            const separated = a.offset + a.length <= b.offset + 1e-9 ||
                b.offset + b.length <= a.offset + 1e-9 ||
                a.x + a.width / 2 <= b.x - b.width / 2 + 1e-9 ||
                b.x + b.width / 2 <= a.x - a.width / 2 + 1e-9;
            assert.ok(separated);
        });
    });
    assert.ok(result.totalComp < 6);
});

test('distribuição mista respeita os pisos separados do bitrem', () => {
    const make = (comp, larg, qtd) => ({
        carga: { type: 'caixa', comp, larg, qtd },
        clearance: 0.1,
        grid: { pecasNaBase: qtd, camadas: 1, gap: 0.02, availableWidth: 2.4 }
    });
    const loads = [make(1.8, 1, 4), make(1.8, 1, 4)];
    const result = context.packMixedBoxes({
        tipo: 'carreta', mesa: 8, bitrem: { moduleLength: 4, gap: 0.5 }
    }, true, loads, 'mesa');
    assert.equal(result.valid, true);
    for (const load of loads) {
        for (const placement of load.grid.placements) {
            assert.ok(placement.offset + load.carga.comp <= 4 + 1e-9 ||
                placement.offset >= 4.5 - 1e-9);
            assert.ok(placement.offset + load.carga.comp <= 8.5 + 1e-9);
        }
    }
});

test('rejeita rapidamente distribuição cuja área já ultrapassa os pisos', () => {
    const make = qtd => ({
        carga: { type: 'palete_caixas', comp: 1, larg: 1, qtd },
        clearance: 0,
        grid: { pecasNaBase: qtd, camadas: 1, gap: 0.02, availableWidth: 2 }
    });
    const result = context.packMixedBoxes({ tipo: 'caminhao', mesa: 4 }, true, [make(5), make(5)], 'mesa');
    assert.equal(result.valid, false);
});
