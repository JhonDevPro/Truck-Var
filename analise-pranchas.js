// Verificar as dimensões das pranchas disponíveis
const pranhas_config = {
    "prancha_reb_6_3": { tipo: "rebaixada", w: 3.00, h: 1.10, pescoco: 3.50, mesa: 6.30, compTotal: 14.50, eixos: 3, cap: 45 },
    "prancha_reb_7_0": { tipo: "rebaixada", w: 3.00, h: 0.70, pescoco: 3.80, mesa: 7.00, compTotal: 16.70, eixos: 3, cap: 45 },
    "prancha_reb_6_0": { tipo: "rebaixada", w: 3.20, h: 0.90, pescoco: 3.60, transicao: 1.40, mesa: 6.00, areaCargaTotal: 11.00, compTotal: 14.60, eixos: 3, cap: 45 },
    "prancha_reta_12_5": { tipo: "reta", w: 3.20, h: 1.00, pescoco: 3.60, mesa: 12.55, compTotal: 18.00, eixos: 3, cap: 40 },
};

// Escala padrão
const S = 1.0;
const reflectiveRectWidth = 0.25*S;

console.log("Análise de Pranchas - Fitas Refletivas\n");
console.log("=" .repeat(70));

for (const [key, tr] of Object.entries(pranhas_config)) {
    const pL = tr.pescoco * S;
    const mL = tr.mesa * S;
    const hT = tr.h * S;
    const pH = 1.58 * S;
    
    // Seção Pescoço
    const pescocoStartZ = -pL/2;
    const pescocoEndZ = 0;
    const pescocoLength = Math.abs(pescocoStartZ - pescocoEndZ);
    const pescocoRects = Math.floor(pescocoLength / reflectiveRectWidth);
    
    // Seção Berço
    const berçoStartZ = 0;
    const berçoEndZ = -pL - 1.40*S - mL; // Aproximado para rearEnd
    const berçoLength = Math.abs(berçoStartZ - berçoEndZ);
    const berçoRects = Math.floor(berçoLength / reflectiveRectWidth);
    
    console.log(`\n📋 ${key}`);
    console.log(`   Tipo: ${tr.tipo}`);
    console.log(`   Largura: ${tr.w}m, Altura: ${tr.h}m`);
    console.log(`   Pescoço: ${tr.pescoco}m, Mesa: ${tr.mesa}m`);
    console.log("");
    console.log(`   Pescoço:`);
    console.log(`     Comprimento: ${pescocoLength.toFixed(2)}m (${(pescocoLength/S).toFixed(2)} no código)`);
    console.log(`     Retângulos esperados: ${pescocoRects}`);
    console.log(`     Altura Y: ${pH.toFixed(2)} - 0.12 = ${(pH - 0.12).toFixed(2)}`);
    console.log("");
    console.log(`   Berço:`);
    console.log(`     Comprimento: ${berçoLength.toFixed(2)}m`);
    console.log(`     Retângulos esperados: ${berçoRects}`);
    console.log(`     Altura Y: ${hT.toFixed(2)} - 0.12 = ${(hT - 0.12).toFixed(2)}`);
    console.log("");
    console.log(`   Rodas:`);
    console.log(`     Altura Y: 0.49 + 0.12 = 0.61`);
}

console.log("\n" + "=" .repeat(70));
console.log("ℹ️  Largura de cada retângulo: 0.25m");
console.log("ℹ️  Altura de cada retângulo: 0.12m");
console.log("ℹ️  Profundidade de cada retângulo: 0.008m (colada ao chassis)");
