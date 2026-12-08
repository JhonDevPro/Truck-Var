# 🚪 Portas da Carreta Baú - Atualização v2 (Design Realista)

## ✅ O que foi alterado

### ❌ Removido
- Painel interior preto (innerPanelY)
- Travessas horizontais (3 por porta)
- Puxadores centrais duplos no meio das portas

### ✅ Adicionado
- **Barras verticais de travamento** (5 por porta)
- **Alças/maçanetas laterais** (2 por porta - superior e inferior)
- **Dobradiças laterais** (3 por porta)
- **Fita refletiva de aviso** (vermelho-branco diagonal na base)

---

## 🔧 Especificações Técnicas

### 1. Barras Verticais de Travamento
**Propósito:** Sistema de trancamento vertical das portas

| Propriedade | Valor | Descrição |
|-------------|-------|-----------|
| Quantidade | 5 | Por porta |
| Cor | 0x1a1a1a | Preto metalizado |
| Metalness | 0.6 | Brilhante |
| Roughness | 0.4 | Ligeiramente fosco |
| Altura | 95% da porta | ~1.9m |
| Espessura | 0.016m | Cilíndrica |
| Profundidade | 0.008m | Muito fina (relevo) |
| Distribuição | Uniforme | Espaçadas ao longo da largura |

**Visual:** Barras pretas verticais distribuídas uniformemente pelas portas, simulando o sistema real de trancamento.

---

### 2. Alças/Maçanetas Laterais
**Propósito:** Puxadores para abrir/fechar as portas

| Propriedade | Valor | Descrição |
|-------------|-------|-----------|
| Quantidade | 2 | Por porta (superior + inferior) |
| Tipo | Cilindro Horizontal | Estilo alça |
| Cor | 0x222222 | Cinza muito escuro/preto |
| Metalness | 0.7 | Muito brilhante |
| Roughness | 0.3 | Muito polido |
| Raio | 0.0225m | (handleSize * 0.5) |
| Comprimento | 0.08m | (handleBarLength) |
| Posição Horizontal | Lateral externa | Fora das portas |
| Posição Vertical | Superior + Média | 1 no topo, 1 no meio |

**Visual:** Duas alças cilíndricas metalizadas em cada porta, posicionadas nas laterais externas (esquerda da porta esquerda, direita da porta direita).

---

### 3. Dobradiças Laterais
**Propósito:** Articulações das portas

| Propriedade | Valor | Descrição |
|-------------|-------|-----------|
| Quantidade | 3 | Por porta |
| Posição | Superior, Central, Inferior | Distribuídas |
| Cor | 0x1a1a1a | Preto metalizado |
| Metalness | 0.8 | Máximo brilho |
| Roughness | 0.3 | Muito polido |
| Tamanho | 0.08 x 0.055 x 0.04m | Largura x Altura x Profundidade |
| Localização | Lateral externa | Fora da porta |

**Visual:** Três pequenos retângulos pretos metalizados em cada lado das portas, simulando as dobradiças reais.

---

### 4. Fita Refletiva de Aviso
**Propósito:** Aviso de segurança (padrão legal de caminhões)

| Propriedade | Valor | Descrição |
|-------------|-------|-----------|
| Padrão | Vermelho-Branco | Alternado |
| Segmentos | 12 | 6 vermelhos + 6 brancos |
| Altura | 0.14m | Fita horizontal |
| Largura | 95% do baú | ~2.4m |
| Cores | 0xff0000 / 0xffffff | Vermelho / Branco |
| Posição | Base das portas | Abaixo das portas |
| Profundidade | 0.025m | Muito fina (decorativa) |

**Visual:** Faixa horizontal de aviso com padrão xadrez vermelho-branco abaixo das portas, seguindo regulamentações de segurança.

---

## 📐 Coordenadas de Referência

```
Porta Esquerda:
├─ Centro X: -doorW/2
├─ Centro Y: deckY + doorH/2
└─ Centro Z: rearZ - doorT/2

Porta Direita:
├─ Centro X: doorW/2
├─ Centro Y: deckY + doorH/2
└─ Centro Z: rearZ - doorT/2

Alças Esquerda:
├─ Posição X: -doorW/2 - 0.02*S
├─ Posição Y (superior): doorCenterY + doorH/2 - 0.3*S
└─ Posição Y (inferior): doorCenterY - 0.3*S

Alças Direita:
├─ Posição X: doorW/2 + 0.02*S
├─ Posição Y (superior): doorCenterY + doorH/2 - 0.3*S
└─ Posição Y (inferior): doorCenterY - 0.3*S

Dobradiças:
├─ Posição X (esquerda): -doorW - 0.04*S
├─ Posição X (direita): doorW + 0.04*S
├─ Posição Y: Distribuída verticalmente (3 posições)
└─ Posição Z: doorZ - 0.02*S

Fita Refletiva:
├─ Posição Y: deckY - 0.25*S
├─ Posição Z: doorZ - 0.03*S
└─ Largura: Distribuída horizontalmente (12 segmentos)
```

---

## 🎨 Paleta de Cores

| Componente | Hex | RGB | Uso |
|------------|-----|-----|-----|
| Painéis | 0xd0d0d0 | 208,208,208 | Branco acinzentado (corpo) |
| Barras | 0x1a1a1a | 26,26,26 | Preto metalizado |
| Alças | 0x222222 | 34,34,34 | Cinza muito escuro |
| Dobradiças | 0x1a1a1a | 26,26,26 | Preto metalizado |
| Fita Vermelha | 0xff0000 | 255,0,0 | Vermelho puro |
| Fita Branca | 0xffffff | 255,255,255 | Branco puro |

---

## 🖼️ Referências Visuais

As portas foram projetadas para corresponder às imagens fornecidas:

1. **Painel da Porta:** Branco acinzentado uniforme (sem divisões horizontais)
2. **Barras Verticais:** 5 barras pretas distribuídas uniformemente
3. **Alças Laterais:** Cilindros pretos nos lados (superior e inferior)
4. **Dobradiças:** Pretas metalizadas nas laterais
5. **Fita de Aviso:** Vermelho-branco na base (abaixo das portas)

---

## 🔄 Fluxo de Renderização

Quando `currentTrailer.tipo === 'carreta_bau'`:

1. Renderiza painel branco acinzentado (esquerdo e direito)
2. Renderiza 5 barras verticais pretas (esquerdo e direito)
3. Renderiza 2 alças cilíndricas (esquerdo e direito)
4. Renderiza 3 dobradiças (esquerdo e direito)
5. Renderiza fita refletiva vermelho-branca (base)

Total de geometrias adicionadas: **~30 meshes** (portas + barras + alças + dobradiças + fita)

---

## 📊 Comparação com Versão Anterior

| Aspecto | V1 (Anterior) | V2 (Atual) |
|--------|---------------|-----------|
| Travessas | Horizontais (3) | Verticais (5) ✅ |
| Puxadores | Centrais (2) | Laterais (2) ✅ |
| Painel Interior | Preto escuro | Nenhum (realista) ✅ |
| Fita de Aviso | Não | Sim ✅ |
| Realismo | Básico | Alto ✅ |
| Geometrias | ~20 | ~30 |

---

## 🧪 Teste Visual

Para validar as portas:

1. Abra http://localhost:8000
2. Clique em "Carreta"
3. Selecione "Carreta Baú Branco Acinzentado (15m)"
4. Rotacione para ver a traseira
5. Verifique:
   - ✓ Barras verticais pretas nas portas
   - ✓ Alças cilíndricas nos lados
   - ✓ Dobradiças pretas distribuídas
   - ✓ Fita vermelho-branca na base
   - ✓ Sem painel interior preto

---

## 🚀 Localização no Código

**Arquivo:** `app.js`
**Função:** `drawTrailerRearDetails(width, deckY, rearZ)`
**Linhas:** 4687-4790
**Escopo:** Renderizado apenas para `carreta_bau_15`

---

**Data de Atualização:** 2024  
**Versão:** 2.0 (Design Realista)  
**Status:** ✅ Implementado e Validado
