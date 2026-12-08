# Como Visualizar as Mudanças do Malhal Frontal

## Visualização Local (Recomendado)

### 1. Iniciar o Servidor Local
```bash
cd "C:\Projeto Truck Var"
python -m http.server 8000
```

### 2. Abrir no Navegador
```
http://localhost:8000
```

### 3. Interagir com o Modelo 3D
1. Selecione um tipo de carreta no menu (ex: "Carreta 14/15")
2. O modelo 3D será carregado automaticamente
3. Use o mouse para girar a vista:
   - **Clique + Arraste**: Rotacionar
   - **Roda do mouse**: Zoom
   - **Roda + Shift**: Pan

### 4. Verificar o Malhal Frontal
- **Vista Frontal**: Vire a câmera para ver o malhal de frente
  - Deve parecer mais alto e integrado com a tampa
  - Deve ter contorno azul escuro nas bordas
  - Deve ter frisos horizontais em cinza para dar relevo

- **Vista Lateral**: Vire para ver o perfil
  - Altura notavelmente maior (cerca de 2x anterior)
  - Frisos e detalhes verticais visíveis

## Mudanças Visuais Esperadas

### Antes
- Malhal frontal: Altura baixa (tampH * 1.5)
- Aparência: Peça separada, desconectada da tampa
- Detalhes: Nenhum

### Depois
- Malhal frontal: Altura aumentada (tampH * 2.0)
- Aparência: Integrado visualmente com a tampa
- Contorno: Azul escuro nas bordas
- Detalhes: Frisos horizontais e verticais em cinza-claro
- Efeito: Parece estar "colado" na tampa, não solto

## Testar Ambos os Veículos

### Carreta (Semi-reboque)
1. No menu "Veículo", selecione qualquer carreta
2. O malhal frontal será renderizado com as novas características

### Bitrem
1. No menu "Veículo", selecione "Bitrem 7 Eixos" ou "Bitrem 9 Eixos"
2. Observe o primeiro módulo (módulo 0)
3. O malhal frontal terá características similares às da carreta

## Problemas Comuns

### A página não carrega?
- Verificar se o Python está instalado: `python --version`
- Verificar se a porta 8000 está disponível
- Tentar porta diferente: `python -m http.server 8001`

### O modelo 3D não aparece?
- Verificar console do navegador (F12 > Console)
- Procurar por mensagens de erro de carregamento de GLB
- Verificar se os arquivos .glb estão em C:\Projeto Truck Var\

### As cores ou detalhes não aparecem?
- Limpar cache do navegador (Ctrl + F5)
- Verificar console para erros de materiais/texturas
- Confirmar que app.js foi atualizado corretamente

## Arquivos Modificados

- **app.js**: Contém toda a lógica de renderização 3D
  - Função adicionada: `drawFrontHoodDetails()` (linha 4804)
  - Chamadas adicionadas: Linhas 5522 (bitrem) e 5698 (carreta)

## Referência de Cores

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Branco (Tampa) | #f8f9fa | 248,249,250 | Malhal base |
| Azul Escuro | #004085 | 0,64,133 | Contorno |
| Cinza Claro | #c0c8d0 | 192,200,208 | Frisos e detalhes |

---

**Última Atualização**: 2024
**Versão**: 1.0
