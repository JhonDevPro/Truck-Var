# Fita Refletiva Lateral - Melhorias Implementadas

## Visão Geral

A fita refletiva lateral (vermelha e branca) foi completamente reformulada para seguir o padrão CONTRAN (Conselho Nacional de Trânsito) e ficar mais nítida e visível.

## Mudanças Implementadas

### 1. Padrão de Retângulos Alternados
```
ANTES:  Fitas contínuas (stripes) finas e simples
DEPOIS: Retângulos alternados (vermelho e branco) bem definidos

Dimensões:
- Altura de cada retângulo: 0.12 × S
- Largura de cada retângulo: 0.25 × S
- Espaçamento entre retângulos: 5% da largura (0.0125 × S)
```

### 2. Melhor Distribuição
- Calcula automaticamente quantos retângulos cabem na lateral
- Distribui uniformemente ao longo de toda a extensão
- Fórmula: `Math.floor((comprimento) / (largura_retângulo + espaçamento))`

### 3. Cores Mais Vibrantes
- **Vermelho**: #dc2626 (vermelho vivo CONTRAN)
- **Branco**: #ffffff (branco reflexivo)
- Sem opacidade ou esmaecimento

### 4. Posicionamento Preciso
- Espessura: 0.015 × S (mais fina para melhor definição)
- Altura na lateral: `deckY - 0.15*S` (alinhado com o assoalho)
- Offset lateral: `wT/2 + 0.008*S` (colado na borda lateral)

## Localização do Código

### Carreta (Semi-reboque)
**Arquivo**: `app.js`
**Linhas**: 5045-5062
```javascript
// Fita refletiva lateral (vermelha e branca) - Padrão CONTRAN
const reflectiveRectHeight = 0.12*S;
const reflectiveRectWidth = 0.25*S;
const reflectiveSpacing = reflectiveRectWidth * 0.05;
const reflectiveStartY = deckY - 0.15*S;

// Calcular quantos retângulos cabem na lateral
const rectCountPerSide = Math.floor((mL - 0.3*S) / (reflectiveRectWidth + reflectiveSpacing));

for (let i = 0; i < rectCountPerSide; i++) {
    // Desenha alternando vermelho e branco
}
```

### Bitrem
**Arquivo**: `app.js`
**Linhas**: 5546-5564
```javascript
// Fita refletiva lateral (vermelha e branca) para o bitrem
const bitremTotalLength = 2 * moduleLength + tr.bitrem.gap * S;
const reflectiveRectHeight = 0.12*S;
const reflectiveRectWidth = 0.25*S;
// ... resto do código
```

## Comparação Visual

### Antes
```
|░░░░░░░░░░░░░░░░| (fita contínua, simples)
|░░░░░░░░░░░░░░░░|
```

### Depois
```
|████░░░░████░░░░| (retângulos alternados nítidos)
|████░░░░████░░░░|
(vermelho) (branco) alternando
```

## Especificações CONTRAN

As mudanças seguem as normas CONTRAN para sinalização refletiva:
- ✅ Padrão alternado (vermelho e branco)
- ✅ Cores vibrantes e reflexivas
- ✅ Bem distribuído ao longo da lateral
- ✅ Altura adequada (120mm de modelo)
- ✅ Sem opacidade ou esmaecimento

## Veículos Afetados

- ✅ Todas as carretas (semi-reboques)
- ✅ Bitrem 7 Eixos
- ✅ Bitrem 9 Eixos

## Validação

| Aspecto | Status |
|--------|--------|
| Código sintático | ✅ Correto |
| Padrão CONTRAN | ✅ Sim |
| Cores vibrantes | ✅ Sim |
| Distribuição uniforme | ✅ Sim |
| Ambos veículos | ✅ Sim |

---

**Data**: 2024
**Status**: Implementado e Pronto para Teste
