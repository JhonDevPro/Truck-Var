const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'app.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function getTubeLashingContours('),
    source.indexOf('function positionLoadAllocations(')), context);

function distanceToSegment(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1,
        ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared)) : 0;
    return Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy);
}

test('rede na ponta de um tubo acompanha o círculo, sem cantos de caixa', () => {
    const positions = [{ xMm: 0, centerYMm: 650, diameterMm: 1000, layer: 0 }];
    const contours = context.getTubeLashingContours(positions, 1, 0, 0.04);
    const minX = contours.upper[0].x;
    const maxX = contours.upper[contours.upper.length - 1].x;
    const x = minX + (maxX - minX) * 0.1;
    const topAtSide = context.getTubeContourHeight(contours.upper, x, true);
    const topAtCenter = context.getTubeContourHeight(contours.upper, 0, true);
    const bottomAtSide = context.getTubeContourHeight(contours.lower, x, false);
    const bottomAtCenter = context.getTubeContourHeight(contours.lower, 0, false);
    assert.ok(topAtSide < topAtCenter - 0.1);
    assert.ok(bottomAtSide > bottomAtCenter + 0.1);
});

test('cintas acompanham a envoltória sem atravessar tubos em arranjos retangulares, piramidais e mistos', () => {
    const arrangements = [
        [
            { xMm: -200, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: 200, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: -200, centerYMm: 900, diameterMm: 400, layer: 1 },
            { xMm: 200, centerYMm: 900, diameterMm: 400, layer: 1 }
        ],
        [
            { xMm: -400, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: 0, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: 400, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: -200, centerYMm: 900, diameterMm: 400, layer: 1 },
            { xMm: 200, centerYMm: 900, diameterMm: 400, layer: 1 },
            { xMm: 0, centerYMm: 1450, diameterMm: 400, layer: 2 }
        ],
        [
            { xMm: -300, centerYMm: 250, diameterMm: 200, layer: 0 },
            { xMm: 0, centerYMm: 350, diameterMm: 400, layer: 0 },
            { xMm: 300, centerYMm: 250, diameterMm: 200, layer: 0 },
            { xMm: 0, centerYMm: 800, diameterMm: 200, layer: 1 }
        ]
    ];
    for (const positions of arrangements) {
        const contours = context.getTubeLashingContours(positions, 1, 0, 0.04);
        const profile = context.getTubeLashingProfile(contours, { x: -1.3, y: 0.06 }, { x: 1.3, y: 0.06 });
        const minX = contours.upper[0].x;
        const maxX = contours.upper[contours.upper.length - 1].x;
        for (let column = 0; column <= 40; column++) {
            const x = minX + (maxX - minX) * column / 40;
            const top = context.getTubeContourHeight(contours.upper, x, true);
            const bottom = context.getTubeContourHeight(contours.lower, x, false);
            assert.ok(Number.isFinite(top) && Number.isFinite(bottom) && top >= bottom - 1e-8);
        }
        for (let i = 1; i < profile.length; i++) {
            for (const pipe of positions) {
                const center = { x: pipe.xMm / 1000, y: pipe.centerYMm / 1000 };
                assert.ok(distanceToSegment(center, profile[i - 1], profile[i]) >= pipe.diameterMm / 2000,
                    `a cinta atravessa o tubo na camada ${pipe.layer}`);
            }
        }
    }
});
