#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Verificar se app.js existe
const appJsPath = path.join(__dirname, 'app.js');
if (!fs.existsSync(appJsPath)) {
    console.error('❌ app.js não encontrado');
    process.exit(1);
}

// Ler o arquivo
const content = fs.readFileSync(appJsPath, 'utf8');

// Contadores
let braceCount = 0;
let bracketCount = 0;
let parenCount = 0;
let errors = [];
let warnings = [];

// Verificar balanceamento de chaves/parênteses
const lines = content.split('\n');
lines.forEach((line, idx) => {
    // Ignorar comentários
    const cleanLine = line.replace(/\/\/.*$/, '').replace(/\/\*.*\*\//g, '');
    
    for (let char of cleanLine) {
        if (char === '{') braceCount++;
        if (char === '}') braceCount--;
        if (char === '[') bracketCount++;
        if (char === ']') bracketCount--;
        if (char === '(') parenCount++;
        if (char === ')') parenCount--;
    }
});

if (braceCount !== 0) errors.push(`❌ Desbalanceamento de chaves: ${braceCount}`);
if (bracketCount !== 0) errors.push(`❌ Desbalanceamento de colchetes: ${bracketCount}`);
if (parenCount !== 0) errors.push(`❌ Desbalanceamento de parênteses: ${parenCount}`);

// Verificar se as funções críticas existem
const checksNeeded = [
    { name: 'reflectiveRectHeight', line: 'const reflectiveRectHeight = 0.12*S;' },
    { name: 'reflectiveRectWidth', line: 'const reflectiveRectWidth = 0.25*S;' },
    { name: 'gapStartZ', line: 'const gapStartZ' },
    { name: 'gapEndZ', line: 'const gapEndZ' },
    { name: 'secondModuleRearZ', line: 'const secondModuleRearZ' },
    { name: 'axleDeckLen', line: 'const axleDeckLen' },
    { name: 'reflectiveHeights', line: 'const reflectiveHeights = [' },
    { name: 'isStandardCarreta', line: 'const isStandardCarreta' },
];

checksNeeded.forEach(check => {
    if (!content.includes(check.line)) {
        warnings.push(`⚠️ Verificação: ${check.name} - procurando por "${check.line}"`);
    }
});

// Resultados
console.log('\n📋 Validação de Sintaxe - app.js\n');
console.log('=' .repeat(50));

if (errors.length === 0) {
    console.log('✅ Nenhum erro de sintaxe encontrado');
} else {
    console.log('❌ ERROS ENCONTRADOS:');
    errors.forEach(e => console.log('  ' + e));
}

if (warnings.length === 0) {
    console.log('✅ Todas as verificações passaram');
} else {
    console.log('⚠️ AVISOS:');
    warnings.forEach(w => console.log('  ' + w));
}

console.log('=' .repeat(50));
console.log('\n📊 Resumo:');
console.log(`  Total de linhas: ${lines.length}`);
console.log(`  Tamanho do arquivo: ${(content.length / 1024).toFixed(2)} KB`);
console.log(`  Chaves abertas: ${braceCount}`);
console.log(`  Colchetes abertos: ${bracketCount}`);
console.log(`  Parênteses abertos: ${parenCount}`);

if (errors.length > 0) {
    process.exit(1);
} else {
    console.log('\n✅ Validação concluída com sucesso!');
    process.exit(0);
}
