const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function cargoCorrugatedSurface(');
const end = source.indexOf('function cylinderAlongZ(', start);
assert.ok(start >= 0 && end > start, 'Gerador de superfície corrugada não encontrado');

class BufferGeometry {
    setAttribute(name, attribute) { this[name] = attribute; }
    setIndex(indices) { this.indices = indices; }
    computeVertexNormals() {}
}

const context = vm.createContext({
    THREE: {
        BufferGeometry,
        Float32BufferAttribute: class {
            constructor(values) { this.array = values; }
        }
    },
    baseItem: {},
    mesh: (geometry, material) => ({ geometry, material })
});
vm.runInContext(source.slice(start, end), context);

test('superfície corrugada cobre toda a parede com sulcos e triângulos válidos', () => {
    const surface = context.cargoCorrugatedSurface(
        8,
        (along, raised, across) => [raised * 0.1, across * 2, along * 6],
        'wall'
    );
    const { array } = surface.geometry.position;
    const vertices = [];
    for (let i = 0; i < array.length; i += 3) vertices.push(array.slice(i, i + 3));

    assert.equal(Math.min(...vertices.map(vertex => vertex[0])), 0);
    assert.equal(Math.max(...vertices.map(vertex => vertex[0])), 0.1);
    assert.equal(Math.min(...vertices.map(vertex => vertex[1])), 0);
    assert.equal(Math.max(...vertices.map(vertex => vertex[1])), 2);
    assert.equal(Math.min(...vertices.map(vertex => vertex[2])), 0);
    assert.equal(Math.max(...vertices.map(vertex => vertex[2])), 6);
    assert.ok(surface.geometry.indices.length > 0);
    assert.equal(surface.geometry.indices.length % 3, 0);
    assert.ok(surface.geometry.indices.every(index => index >= 0 && index < vertices.length));
});
