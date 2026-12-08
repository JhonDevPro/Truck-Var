# Correções Finais das Fitas Refletivas - Bitrem, Pranchas e Carretas

## Resumo das Mudanças

Este documento descreve as correções aplicadas às fitas refletivas (vermelhas e brancas) em diferentes tipos de veículos.

---

## 1. BITREM - Correção do Gap de Acoplamento

### Problema Anterior
- As fitas refletivas estavam atravessando o espaço vazio (gap) entre os dois módulos do bitrem
- Isso criava uma continuidade visual incorreta

### Solução Implementada
- **Linha 5554-5595**: Recalculado o posicionamento das fitas para respeitar o gap
- Determinação precisa dos limites:
  - `gapStartZ = shiftZ - moduleLength` (onde começa o gap)
  - `gapEndZ = gapStartZ - tr.bitrem.gap*S` (onde termina o gap)
  - `secondModuleRearZ = gapEndZ - moduleLength` (traseira do segundo módulo)
  
- Mudança de comparação: `z < gapStartZ` para `z <= gapStartZ` (evita que a fita penetre no gap)
- Mudança de comparação: `z < secondModuleRearZ` para `z <= secondModuleRearZ` (evita vazamento)

### Resultado
- Primeira seção do bitrem: vai de shiftZ até antes de gapStartZ
- Segunda seção do bitrem: vai de gapEndZ até antes de secondModuleRearZ
- **Gap fica completamente limpo de fitas refletivas**

---

## 2. PRANCHAS - Correção do Vazamento para Fora

### Problema Anterior
- As fitas nas pranchas estavam vazando além dos limites de cada seção
- As fitas estavam atravessando a separação entre pescoço, berço e área dos eixos

### Solução Implementada
- **Linha 5880-5925**: Reajuste completo da lógica de 3 alturas
- Definição correta dos limites para cada seção:
  
  ```
  1. Pescoço (pH): de -pL/2 até 0 (antes da mesa)
  2. Berço (hT): de 0 até axleAreaStartZ (antes dos eixos)
  3. Rodas (axleY): de axleAreaEndZ até axleAreaStartZ (apenas na área dos eixos)
  ```

- Cálculo do comprimento da área dos eixos:
  ```javascript
  const axleDeckLength = (tr.tipo !== 'reta' && tr.tipo !== 'carreta' ? 
                          getPranchaAxleArea(tr).length * S : 0);
  ```

- Verificações de limite com tolerância (`0.01*S`) para evitar vazamentos:
  ```javascript
  if (sectionStartZ > sectionEndZ && z < sectionEndZ - 0.01*S) break;
  if (sectionStartZ < sectionEndZ && z > sectionEndZ + 0.01*S) break;
  ```

### Resultado
- Pescoço: fita confinada ao pescoço
- Berço: fita confinada à mesa sem invadir a área dos eixos
- Rodas: fita apenas na área dos eixos/rodas
- **Cada seção tem sua fita bem definida sem vazamentos**

---

## 3. CARRETAS (14, 15, Baú, Sider) - Adição de Vermelho Extra

### Problema Anterior
- Usuário pediu para adicionar "mais um vermelho" nas carretas

### Solução Implementada
- **Linha 5618-5629**: Aumentado o valor de `extraRectForStandard` de 1 para 2
- Mudança:
  ```javascript
  // Antes:
  const extraRectForStandard = isStandardCarreta ? 1 : 0;
  
  // Depois:
  const extraRectForStandard = isStandardCarreta ? 2 : 0;
  ```

- Aplica-se a: `carreta`, `carreta_ext`, `carreta_bau`, `sider`

### Resultado
- Carretas agora têm 2 retângulos extras adicionados
- Padrão final: branco-vermelho-branco-vermelho-...-vermelho-branco-**vermelho-branco**
- O padrão segue melhor a realidade de caminhões

---

## Validação

Para validar as mudanças:

1. **Bitrem**: Verificar no modo 3D que não há fita no gap entre os módulos
2. **Pranchas**: Verificar que as fitas estão em 3 alturas distintas (pescoço, berço, rodas) sem vazamentos
3. **Carretas**: Verificar que há um vermelho adicional em 14, 15, Baú e Sider

---

## Arquivos Modificados

- `app.js`: 
  - Linhas 5554-5595: Lógica do bitrem
  - Linhas 5880-5925: Lógica das pranchas
  - Linhas 5618-5629: Lógica das carretas

---

## Notas Técnicas

- A altura das fitas refletivas é `0.12*S` (12cm em escala real)
- Largura de cada retângulo é `0.25*S` (25cm em escala real)
- Padrão de cores: i % 2 === 0 ? vermelho : branco
- As fitas são desenhas com `box(0.008*S, ...)` = 8mm de profundidade (coladas ao chassis)
- Posicionamento lateral: `side*(wT/2 + 0.002*S)` (na borda externa do chassis)

