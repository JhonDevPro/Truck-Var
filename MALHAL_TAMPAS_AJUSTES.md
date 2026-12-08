# Ajustes de Geometria e Cores - Malhal e Tampas Laterais

## Mudanças Implementadas

### 1. ✅ Cor da Borda do Malhal
**Anterior**: Azul escuro (#004085) - `blueDark`
**Novo**: Grafite/Chumbo escuro (#1A202C) - `graphiteDark`

Mudança feita na linha 4570:
```javascript
const graphiteDark = mat(0x1a202c, 0.65, 0.2);
```

**Propriedades do novo material**:
- Cor: #1A202C (grafite escuro)
- Roughness: 0.65 (semi-fosco)
- Metalness: 0.2 (leve reflexo metálico)
- Combina perfeitamente com os sarrafos das tampas laterais

---

### 2. ✅ Detalhes Superiores do Malhal
**Função modificada**: `drawFrontHoodDetails()` (linhas 4804-4839)

**Mudanças**:
- Borda agora usa `graphiteDark` em vez de `blueDark`
- Sarrafos horizontais e verticais agora usam `graphiteDark` (grafite escuro)
- Padrão de sarrafos idêntico ao das tampas laterais
- Dimensões dos sarrafos:
  - Altura: `railHeight = 0.075 × S`
  - Largura (horizontal): `width × 0.95`
  - Largura (vertical): `postWidth = 0.09 × S`

**Código atualizado**:
```javascript
const outlineColor = graphiteDark;  // Mudado de blueDark
const railHeight = 0.075*S;
const postWidth = 0.09*S;

// Sarrafos horizontais (grafite escuro)
for (let i = 1; i < horzRailCount; i++) {
    const railY = deckY + (height * i / horzRailCount);
    box(width*0.95, railHeight, thickness*1.3, outlineColor, 0, railY, frontZ - thickness/2 - 0.01*S);
}

// Sarrafos verticais (grafite escuro)
for (let i = 1; i < vertRailCount; i++) {
    const railX = -width/2 + (width * i / vertRailCount);
    box(postWidth, height*0.9, thickness*1.3, outlineColor, railX, midY, frontZ - thickness/2 - 0.01*S);
}
```

---

### 3. ✅ Correção de Z-Fighting nas Tampas Laterais
**Função modificada**: `drawTrailerSideboardDetails()` (linhas 4838-4878)

**Problema original**:
- Geometrias das tampas e dos sarrafos estavam coplanares
- Isso causava artefatos visuais (linhas brancas e escuras alternadas serrilhadas)
- Dois polígonos disputando a mesma face

**Solução implementada**:
1. **Offset Z**: Adicionado `detailOffset = 0.015 × S`
   - Sarrafos laterais: `centerZ + side × detailOffset`
   - Sarrafos frontais/traseiros: `z + end × detailOffset`
   - Isso separa fisicamente as geometrias, evitando z-fighting

2. **Cor unificada**: Mudou de `mat(0x64748b...)` para `graphiteDark`
   - Agora combina perfeitamente com o malhal frontal
   - Cor consistente em toda a carreta

**Código atualizado**:
```javascript
function drawTrailerSideboardDetails(width,length,deckY,height,thickness,centerZ,includeSides) {
    const railMat = graphiteDark;  // Mudado de mat(0x64748b...)
    const detailOffset = 0.015*S;  // NOVO: Evita z-fighting
    
    // Aplicação do offset
    box(thickness*1.35,railHeight,length,railMat,side*sideX,y,centerZ+side*detailOffset);
    // ...
    box(width,railHeight,thickness*1.35,railMat,0,y,z+end*detailOffset);
}
```

---

## Assoalho de Madeira

✅ **NÃO FOI MODIFICADO**
- Continuou intacto conforme solicitado
- Mantém a textura e cor original (#d4a373)
- Função `drawWoodDeckSegment()` não foi alterada

---

## Localização das Mudanças no Código

| Componente | Arquivo | Linhas | Mudança |
|-----------|---------|--------|---------|
| Cor graphiteDark | app.js | 4570 | Definição da nova cor |
| Malhal frontal | app.js | 4804-4839 | Cor e sarrafos atualizados |
| Tampas laterais | app.js | 4838-4878 | Cor, offset e z-fighting |

---

## Comparação Visual

### Antes
```
Malhal frontal:  Contorno azul (#004085)
Tampas laterais: Sarrafos acinzentados (#64748b)
Borda:           Z-fighting visível (linhas serrilhadas)
```

### Depois
```
Malhal frontal:  Contorno grafite (#1A202C) + sarrafos grafite
Tampas laterais: Sarrafos grafite (#1A202C) com offset
Borda:           Z-fighting eliminado (linha limpa)
Integração:      Visual coeso e profissional
```

---

## Cores Utilizadas

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Grafite Escuro | #1A202C | 26,32,44 | Borda e sarrafos do malhal e tampas |
| Madeira | #d4a373 | 212,163,115 | Assoalho (inalterado) |
| Branco | #f8f9fa | 248,249,250 | Painel principal das tampas |

---

## Propriedades do Material Grafite

```javascript
const graphiteDark = mat(0x1a202c, 0.65, 0.2);
// Cor: #1A202C (grafite escuro)
// Roughness: 0.65 (acabamento semi-fosco, realista)
// Metalness: 0.2 (leve reflexo metálico, como ferro/aço)
```

---

## Validação

✅ Sintaxe JavaScript correta
✅ Parênteses e chaves balanceados
✅ Cores definidas corretamente
✅ Material com propriedades realistas
✅ Z-fighting eliminado com offset
✅ Assoalho mantido intacto
✅ Código commitável

---

**Data**: 2024
**Status**: Implementado e Pronto para Teste
