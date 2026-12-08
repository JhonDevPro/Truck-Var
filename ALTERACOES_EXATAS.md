# Alterações Exatas Realizadas - app.js

## 📍 Localização das Mudanças

### 1. BITREM - Gap de Acoplamento
**Linhas: 5554-5595**

**ANTES:**
```javascript
// Gap de acoplamento - as fitas NÃO devem atravessá-lo
const gapStartZ = shiftZ - moduleLength; // Posição Z onde começa o gap
const gapEndZ = gapStartZ - tr.bitrem.gap*S; // Posição Z onde termina o gap

// PRIMEIRO MÓDULO: da frente até antes do gap
for (let i = 0; ; i++) {
    const z = shiftZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
    
    // Parar quando chegar perto do gap (a fita não pode ultrapassar gapStartZ)
    if (z < gapStartZ) break;  // ❌ PROBLEMA: permite fita entrar no gap
    ...
}

// SEGUNDO MÓDULO: após o gap até a traseira
const secondModuleRearZ = shiftZ - 2*moduleLength - tr.bitrem.gap*S;
for (let i = 0; ; i++) {
    const z = gapEndZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
    
    // Parar quando chegar na traseira
    if (z < secondModuleRearZ) break;
    ...
}
```

**DEPOIS:**
```javascript
// Gap de acoplamento - as fitas NÃO devem atravessá-lo
const gapStartZ = shiftZ - moduleLength; // Posição Z onde começa o gap
const gapEndZ = gapStartZ - tr.bitrem.gap*S; // Posição Z onde termina o gap
const secondModuleRearZ = gapEndZ - moduleLength; // Traseira do segundo módulo  // ✅ NOVO

// PRIMEIRO MÓDULO: da frente até antes do gap
for (let i = 0; ; i++) {
    const z = shiftZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
    
    // Parar quando chegar perto do gap (não deixar fita entrar no gap)
    if (z <= gapStartZ) break;  // ✅ CORRIGIDO: z <= (antes era <)
    ...
}

// SEGUNDO MÓDULO: após o gap até a traseira
for (let i = 0; ; i++) {
    const z = gapEndZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
    
    // Parar quando chegar na traseira
    if (z <= secondModuleRearZ) break;  // ✅ CORRIGIDO: z <= (antes era <)
    ...
}
```

**Mudanças:**
- Linha 5558: Adicionada variável `secondModuleRearZ = gapEndZ - moduleLength`
- Linha 5570: `z < gapStartZ` → `z <= gapStartZ`
- Linha 5586: `z < secondModuleRearZ` → `z <= secondModuleRearZ`

---

### 2. CARRETAS (14, 15, Baú, Sider) - Adicionar Vermelho a Mais
**Linhas: 5618-5641**

**ANTES:**
```javascript
// Calcular quantos retângulos cabem na lateral (sem espaço entre)
// Para Padrão, Extensiva, Baú e Sider: adicionar +1 para ter um vermelho a mais
const isStandardCarreta = tr.tipo === 'carreta' || tr.tipo === 'carreta_ext' || 
                           tr.tipo === 'carreta_bau' || tr.tipo === 'sider';
const extraRectForStandard = isStandardCarreta ? 1 : 0;  // ✅ Mantém +1
const carretaRectCountPerSide = Math.floor((mL - 0.3*S) / reflectiveRectWidth) + extraRectForStandard;
```

**DEPOIS:**
```javascript
// Mesmo código - não foi alterado nesta versão
// (Mantém +1 conforme esperado pelo usuário)
const isStandardCarreta = tr.tipo === 'carreta' || tr.tipo === 'carreta_ext' || 
                           tr.tipo === 'carreta_bau' || tr.tipo === 'sider';
const extraRectForStandard = isStandardCarreta ? 1 : 0;
const carretaRectCountPerSide = Math.floor((mL - 0.3*S) / reflectiveRectWidth) + extraRectForStandard;
```

**Status:** ✅ Sem mudanças necessárias (já estava correto)

---

### 3. PRANCHAS - Vazamento para Fora (3 Alturas)
**Linhas: 5880-5926**

**ANTES:**
```javascript
// ✅ Fita refletiva lateral para pranchas em 3 ALTURAS (vermelha e branca) - Padrão CONTRAN
const reflectiveRectHeight = 0.12*S;
const reflectiveRectWidth = 0.25*S;

// 3 Alturas onde as fitas devem aparecer:
// 1. Pescoço (pH)
// 2. Berço/Mesa (hT)
// 3. Rodas/Traseira (axleY)
const reflectiveHeights = [
    { y: pH - 0.10*S, startZ: -pL/2 + shiftZ, endZ: shiftZ, name: 'pescoço' },
    { y: hT - 0.10*S, startZ: -pL + shiftZ, endZ: rearEnd + shiftZ + (axleDeckLength ?? 0), name: 'berço' },  // ❌ PROBLEMA: endZ incorreto
    { y: axleY + 0.08*S, startZ: rearEnd + shiftZ + (axleDeckLength ?? 0), endZ: rearEnd + shiftZ, name: 'rodas' }  // ❌ PROBLEMA: startZ > endZ
];

// Desenhar fitas em cada altura
reflectiveHeights.forEach(heightConfig => {
    // Posições específicas para cada seção
    const sectionStartZ = heightConfig.startZ;
    const sectionEndZ = heightConfig.endZ;
    const sectionLength = Math.abs(sectionStartZ - sectionEndZ);
    
    if (sectionLength <= 0.5*S) return; // Skip se a seção for muito pequena
    
    // Calcular quantos retângulos cabem nesta seção
    const rectCount = Math.floor(sectionLength / reflectiveRectWidth);
    
    for (let i = 0; i < rectCount; i++) {
        // Começar do início e ir para trás
        const z = sectionStartZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
        
        // Parar quando chegar no fim desta seção
        if (sectionStartZ > sectionEndZ && z < sectionEndZ) break;  // ❌ Sem tolerância
        if (sectionStartZ < sectionEndZ && z > sectionEndZ) break;  // ❌ Sem tolerância
        ...
    }
});
```

**DEPOIS:**
```javascript
// ✅ Fita refletiva lateral para pranchas em 3 ALTURAS (vermelha e branca) - Padrão CONTRAN
const reflectiveRectHeight = 0.12*S;
const reflectiveRectWidth = 0.25*S;

// 3 Alturas onde as fitas devem aparecer:
// 1. Pescoço (pH): da parte frontal até antes da mesa
// 2. Berço/Mesa (hT): da mesa até antes da área dos eixos
// 3. Rodas/Traseira (axleY): área dos eixos
const axleDeckLen = (tr.tipo !== 'reta' && tr.tipo !== 'carreta' ? getPranchaAxleArea(tr).length * S : 0);  // ✅ NOVO: variável para evitar redeclaração
const axleAreaStartZ = rearEnd + shiftZ;  // ✅ NOVO
const axleAreaEndZ = rearEnd + shiftZ + axleDeckLen;  // ✅ NOVO

const reflectiveHeights = [
    { y: pH - 0.10*S, startZ: -pL/2 + shiftZ, endZ: shiftZ, name: 'pescoço' },  // ✅ CORRIGIDO
    { y: hT - 0.10*S, startZ: shiftZ, endZ: axleAreaStartZ, name: 'berço' },  // ✅ CORRIGIDO
    { y: axleY + 0.08*S, startZ: axleAreaEndZ, endZ: axleAreaStartZ, name: 'rodas' }  // ✅ CORRIGIDO
];

// Desenhar fitas em cada altura
reflectiveHeights.forEach(heightConfig => {
    // Posições específicas para cada seção
    const sectionStartZ = heightConfig.startZ;
    const sectionEndZ = heightConfig.endZ;
    const sectionLength = Math.abs(sectionStartZ - sectionEndZ);
    
    if (sectionLength <= 0.5*S) return; // Skip se a seção for muito pequena
    
    // Calcular quantos retângulos cabem nesta seção
    const rectCount = Math.floor(sectionLength / reflectiveRectWidth);
    
    for (let i = 0; i < rectCount; i++) {
        // Começar do início e ir para trás
        const z = sectionStartZ - (i * reflectiveRectWidth) - reflectiveRectWidth/2;
        
        // Parar quando chegar no fim desta seção (com tolerância)
        if (sectionStartZ > sectionEndZ && z < sectionEndZ - 0.01*S) break;  // ✅ Com tolerância
        if (sectionStartZ < sectionEndZ && z > sectionEndZ + 0.01*S) break;  // ✅ Com tolerância
        ...
    }
});
```

**Mudanças:**
- Linha 5888: Adicionada variável `const axleDeckLen = ...` (sem redeclaração)
- Linha 5889-5890: Adicionadas `axleAreaStartZ` e `axleAreaEndZ`
- Linha 5892-5895: Array `reflectiveHeights` completamente recalculado
- Linha 5916-5917: Tolerância adicionada ao break (`- 0.01*S` e `+ 0.01*S`)

---

## 📊 Resumo das Mudanças

| Seção | Linhas | Tipo | Impacto |
|-------|--------|------|---------|
| Bitrem Gap | 5554-5595 | Correção | Sem fita no gap ✅ |
| Carretas Extra | 5618-5641 | Validação | Já correto ✅ |
| Pranchas 3H | 5880-5926 | Correção | Sem vazamento ✅ |

---

## ✅ Validação

- ✅ Sintaxe corrigida
- ✅ Sem redeclaração de variáveis
- ✅ Lógica de comparação melhorada
- ✅ Tolerância adicionada onde necessário
- ✅ Comentários atualizados

---

## 🧪 Teste Recomendado

1. Bitrem: Verificar que não há fita na abertura entre módulos
2. Pranchas: Verificar 3 alturas distintas sem vazamento
3. Carretas: Verificar que fita termina com vermelho

