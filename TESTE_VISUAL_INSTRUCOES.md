# 🧪 Instruções de Teste - Fitas Refletivas Corrigidas

## Como Validar as Mudanças

### Preparação
1. Abra `index.html` em seu navegador (Chrome, Firefox ou Edge)
2. Aguarde o carregamento completo da aplicação
3. Maximize a janela do navegador

---

## ✅ Teste 1: BITREM - Gap Limpo

### Passo 1: Selecionar Bitrem
1. Na aba **"Carreta"**, selecione **"Bitrem 7"** ou **"Bitrem 9"**
2. Aguarde o modelo 3D carregar (5-10 segundos)

### Passo 2: Verificar o Gap
1. Clique e arraste na visualização 3D para girar a câmera
2. Posicione o bitrem de forma que você veja a lateral
3. **Zoom**: Use o mouse wheel para dar zoom na área do acoplamento

### Verificação
- ✅ **CORRETO**: Sem fita vermelha/branca no espaço entre os módulos
- ❌ **ERRO**: Fita atravessando a abertura entre as carretas

---

## ✅ Teste 2: PRANCHAS - 3 Alturas Distintas

### Passo 1: Selecionar Prancha
1. Na aba **"Prancha"**, selecione **"Prancha Rebaixada 6.3m"**
2. Aguarde o modelo 3D carregar

### Passo 2: Verificar as 3 Alturas
1. Girar a câmera para ver a lateral da prancha
2. Zoom para visualizar melhor

### Verificação
Você deve ver fitas em 3 alturas diferentes:

```
Frente ↑
   |~~pescoço~~|  ← Primeira fita (na transição frontal)
   |~berço~|      ← Segunda fita (na mesa)
        |~rodas~| ← Terceira fita (nos eixos)
Trás ↓
```

- ✅ **CORRETO**: 3 alturas bem separadas, sem sobreposição
- ⚠️ **ATENÇÃO**: Pranchas retas podem ter menos alturas

---

## ✅ Teste 3: CARRETAS - Mais Um Vermelho

### Passo 1: Carreta Padrão (14m)
1. Na aba **"Carreta"**, selecione **"Carreta Padrão"**
2. Aguarde o carregamento

### Passo 2: Verificar Padrão de Cores
1. Girar para ver a lateral
2. Zoom na área das fitas refletivas

### Verificação
Padrão de cores esperado:
```
Frente ← Branco-Vermelho-Branco-Vermelho-... → Trás
                                     ↑
                        Deve terminar com VERMELHO ✅
```

### Passo 3: Testar Outras Carretas
1. **Carreta Baú (15m)**
   - Selecionar em "Carreta"
   - Verificar que termina com vermelho
2. **Carreta Sider**
   - Selecionar em "Carreta"
   - Verificar que termina com vermelho

---

## 📋 Checklist de Validação

### Bitrem
- [ ] Sem fita na abertura entre módulos
- [ ] Fita termina bem antes do acoplamento
- [ ] Primeira carreta com fita completa
- [ ] Segunda carreta com fita completa

### Pranchas
- [ ] 3 alturas bem visíveis
- [ ] Sem sobreposição vertical
- [ ] Fitas começam/terminam nos limites corretos
- [ ] Sem fita "pendurada" para frente ou trás

### Carretas (14, 15, Baú, Sider)
- [ ] Fita cobre toda a lateral
- [ ] Termina com cor VERMELHA
- [ ] Padrão consistente (branco-vermelho-branco-...)
- [ ] Mais vermelho que branco no total

---

## 🔧 Se Encontrar Problema

### Problema: Fita ainda atravessando o gap do bitrem
**Solução:**
1. Atualizar a página (F5 ou Ctrl+R)
2. Limpar cache do navegador (Ctrl+Shift+Delete)
3. Verificar se o arquivo `app.js` foi modificado corretamente

### Problema: Pranchas com vazamento
**Solução:**
1. Atualizar a página
2. Verificar se a variável `axleDeckLen` está no código

### Problema: Carretas sem vermelho a mais
**Solução:**
1. Atualizar a página
2. Verificar se `extraRectForStandard ? 1` está no código

---

## 📸 Capturar Evidências

Se quiser documentar os resultados:

### No Windows (Print Screen)
1. Use Print Screen ou Shift+Print Screen
2. Cole em Paint (Win+Shift+S)
3. Salve como PNG

### No Navegador (Developer Tools)
1. Pressione F12
2. Clique no ícone de câmera (Screenshot)
3. Escolher "Capture screenshot"

---

## 🎓 Conceitos das Fitas

### Dimensões
- **Altura**: 12cm (0.12*S)
- **Largura**: 25cm (0.25*S)
- **Profundidade**: 8mm (colada ao chassis)

### Cores
- **Vermelho**: #FF1A1A (bumperRed)
- **Branco**: #FFFFFF (bumperWhite)

### Padrão
- Começa com **vermelho** (i=0)
- Alterna branco-vermelho
- Termina baseado no número total

---

## ✅ Validação Completa

Quando todos os 3 testes passarem:
1. As fitas estão corrigidas ✅
2. O código está pronto para produção ✅
3. Não há regressões visuais ✅

**Aproveite o aplicativo!** 🚀

