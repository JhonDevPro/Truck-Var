const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function drawTrailerSideboardDetails(');
const end = source.indexOf('function drawStraightSuspension(', start);
assert.ok(start >= 0 && end > start);
const boxes = [];
const railMaterial = {};
const context = vm.createContext({
    S: 3,
    graphiteDark: railMaterial,
    box: (w, h, d, material, x, y, z) => boxes.push({ w, h, d, material, x, y, z })
});
vm.runInContext(source.slice(start, end), context);

test('bordas superiores escuras cobrem os painéis sem faces coplanares', () => {
    const width = 7.5, length = 42, deckY = 4.5, height = 2.4, thickness = 0.09, centerZ = -10;
    for (const includeSides of [true, false]) {
        boxes.length = 0;
        context.drawTrailerSideboardDetails(width, length, deckY, height, thickness, centerZ, includeSides);
        const topRails = boxes.filter(box => box.material === railMaterial &&
            Math.abs(box.h - 0.225) < 1e-9 &&
            box.y + box.h / 2 > deckY + height);
        const sideRails = topRails.filter(box => box.d === length);
        assert.equal(sideRails.length, includeSides ? 2 : 0);
        sideRails.forEach(box => assert.ok(box.w > thickness));
        const endRails = topRails.filter(box => box.w === width);
        assert.equal(endRails.length, 2);
        endRails.forEach(box => {
            const panelZ = centerZ + Math.sign(box.z - centerZ) * (length / 2 - thickness / 2);
            assert.ok(Math.abs(box.z - panelZ) + thickness / 2 < box.d / 2);
        });
    }
});
