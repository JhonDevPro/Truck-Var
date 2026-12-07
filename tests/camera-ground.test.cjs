const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function limitOrbitToGround(');
const end = source.indexOf('function initThreeJS(', start);
assert.ok(start >= 0 && end > start, 'Limite de câmera não encontrado');
const context = vm.createContext({});
vm.runInContext(source.slice(start, end), context);

function setup(cameraY, targetY) {
    const camera = { position: { y: cameraY } };
    const orbit = {
        target: { y: targetY },
        addEventListener(event, callback) {
            assert.equal(event, 'change');
            this.onChange = callback;
        }
    };
    context.limitOrbitToGround(orbit, camera);
    return { camera, orbit };
}

test('órbita impede descida além do horizonte e eleva câmera e alvo juntos', () => {
    const { camera, orbit } = setup(-2, -4);
    assert.equal(orbit.maxPolarAngle, Math.PI / 2);
    orbit.onChange();
    assert.ok(Math.abs(orbit.target.y - 0.2) < 1e-9);
    assert.ok(Math.abs((camera.position.y - orbit.target.y) - 2) < 1e-9);
});

test('movimentos acima do chão não são alterados', () => {
    const { camera, orbit } = setup(4, 1);
    orbit.onChange();
    assert.equal(camera.position.y, 4);
    assert.equal(orbit.target.y, 1);
});

test('deslocar o alvo abaixo do chão preserva a distância até a câmera', () => {
    const { camera, orbit } = setup(4, -1);
    orbit.onChange();
    assert.ok(Math.abs(orbit.target.y - 0.2) < 1e-9);
    assert.ok(Math.abs((camera.position.y - orbit.target.y) - 5) < 1e-9);
});
