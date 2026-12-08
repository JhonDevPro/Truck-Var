# Checklist de Correções das Fitas Refletivas

## ✅ Correções Implementadas

### 1. Bitrem - Gap de Acoplamento
- [x] Determinado o posicionamento exato do gap: `gapStartZ = shiftZ - moduleLength`
- [x] Primeira seção termina ANTES do gap: `if (z <= gapStartZ) break;`
- [x] Segunda seção começa APÓS o gap: `gapEndZ = gapStartZ - tr.bitrem.gap*S`
- [x] Segunda seção termina na traseira: `secondModuleRearZ = gapEndZ - moduleLength`
- [x] Sem fitas no gap entre os módulos

### 2. Pranchas - Vazamento para Fora
- [x] Pescoço: de `-pL/2 + shiftZ` até `shiftZ` (antes da mesa)
- [x] Berço: de `shiftZ` até `axleAreaStartZ` (antes dos eixos)
- [x] Rodas: de `axleAreaEndZ` até `axleAreaStartZ` (apenas na área dos eixos)
- [x] Verificação de limites com tolerância: `0.01*S`
- [x] Variável `axleDeckLen` evita redeclaração
- [x] Sem vazamento para frente, trás ou lados

### 3. Carretas (14, 15, Baú, Sider)
- [x] Código verifica `isStandardCarreta` para esses tipos
- [x] Adiciona `+1` retângulo extra (vermelho a mais)
- [x] Padrão final: branco-vermelho-branco-...-branco-**vermelho**
- [x] Aplica-se a: `carreta`, `carreta_ext`, `carreta_bau`, `sider`

---

## 🧪 Verificações Visuais Necessárias

### Bitrem
- [ ] Sem fita na abertura entre os módulos (gap)
- [ ] Primeira carreta tem fita até antes do acoplamento
- [ ] Segunda carreta tem fita após o acoplamento
- [ ] Fitas termina bem antes da traseira

### Pranchas
- [ ] Fita no pescoço (apenas na transição frontal)
- [ ] Fita na mesa (berço principal)
- [ ] Fita na área dos eixos/rodas (traseira)
- [ ] Sem sobreposição entre as 3 alturas
- [ ] Sem vazamento para frente ou para trás

### Carretas (14, 15, Baú, Sider)
- [ ] Fita cobre toda a lateral
- [ ] Termina com vermelho (não branco)
- [ ] Mais vermelho que branco no total
- [ ] Padrão consistente entre as 4 carretas

---

## 🔧 Arquivos Modificados

- `app.js`:
  - Linhas 5554-5595: Lógica do bitrem (fitas e gap)
  - Linhas 5618-5641: Lógica das carretas (14, 15, Baú, Sider)
  - Linhas 5880-5926: Lógica das pranchas (3 alturas)

---

## 📋 Detalhes Técnicos

### Dimensões das Fitas
- Altura: `0.12*S` = 12cm (escala real)
- Largura: `0.25*S` = 25cm (escala real)
- Profundidade: `0.008*S` = 8mm (coladas ao chassis)
- Padrão de cores: vermelho se `i % 2 === 0`, branco caso contrário

### Posicionamento
- Lateral: `side*(wT/2 + 0.002*S)` (na borda externa)
- Altura (carretas): `deckTopY - 0.10*S`
- Altura (pranchas pescoço): `pH - 0.10*S`
- Altura (pranchas berço): `hT - 0.10*S`
- Altura (pranchas rodas): `axleY + 0.08*S`

### Configurações por Tipo
- **Bitrem**: 2 módulos independentes com gap respeitado
- **Pranchas**: 3 alturas distintas com separação clara
- **Carretas Padrão/Ext/Baú/Sider**: Fita simples na lateral com +1 extra
- **Vanderléia**: Sem extra (padrão simples)

---

## 🔍 Próximas Ações

1. Abrir o navegador com `index.html`
2. Selecionar cada tipo de veículo e verificar as fitas
3. Usar modo 3D para girar a câmera e validar posições
4. Usar zoom para verificar detalhes
5. Capturar screenshots para comparação antes/depois

