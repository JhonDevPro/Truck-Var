# Calculadora de Cargas Especiais — Felka

## Instalar como aplicativo

O workflow **Publish PWA and build Android APK** publica a versão web no GitHub Pages e cria um APK de depuração em cada push para `main` ou execução manual. O APK abre a versão publicada do site; mudanças na interface e nas cargas chegam ao aplicativo após a publicação web, sem reinstalar o APK. O ícone do PWA, do iOS e do APK usa o logo em `assets/truck-var-logo.png`.

1. No GitHub, habilite **Settings → Pages → Build and deployment → Source: GitHub Actions**. Não use “Deploy from a branch”: ele publica o repositório sem os modelos compactados e pode sobrescrever a publicação preparada pelo workflow.
2. Aguarde o workflow terminar. A URL do PWA aparece no resumo do job `publish-pwa`.
3. Android: abra essa URL no Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**. Para instalar o APK, baixe `cargas-felka-android-apk` em **Actions → execução do workflow → Artifacts** e autorize a instalação dessa origem no Android.
4. iPhone/iPad: abra a URL no Safari, toque em **Compartilhar → Adicionar à Tela de Início**.

O APK precisa de conexão à internet para abrir o site e receber as atualizações. Ações que alterem o código nativo ou os metadados do aplicativo ainda exigem gerar e distribuir um APK novo. O pacote Android não inclui os modelos 3D; eles são carregados pelo site publicado.

O PWA mantém os arquivos principais, as bibliotecas do Three.js e os modelos 3D compactados em cache após o primeiro carregamento online. Ao abrir o sistema, a composição inicial é o Scania S-730 com a carreta padrão de 14 m. Os modelos selecionados são baixados sob demanda; Scania e chassi da carreta são pré-carregados para agilizar a composição e a animação da frota. A publicação compacta os GLBs de cargas gerais durante o build.

## Supabase e planejamentos na nuvem

O app usa o projeto Supabase Truck-Var para autenticação por e-mail e armazenamento privado dos planejamentos de cargas e tubos. A chave `sb_publishable_...` configurada no cliente é pública por definição; não coloque chaves `sb_secret_...` ou senhas do banco no código.

Para habilitar o banco em um projeto Supabase:

1. Abra **SQL Editor**, execute o conteúdo de [`supabase/migrations/20261105000000_create_saved_plans.sql`](./supabase/migrations/20261105000000_create_saved_plans.sql) e confirme que a tabela `public.saved_plans` foi criada.
2. Em **Authentication → Providers → Email**, habilite o provedor de e-mail. A criação de conta pode exigir confirmação do endereço.
3. Em **Authentication → URL Configuration**, configure o URL publicado do app como **Site URL** e permita-o em **Redirect URLs**. Para testes locais, adicione também o URL local usado pelo servidor de desenvolvimento.
4. No app, crie uma conta ou entre; use **Salvar planejamento** para armazenar, **Carregar** para recuperar e **Excluir** para remover seus próprios registros.

A tabela aplica Row Level Security (RLS): cada conta só pode consultar, alterar ou excluir seus próprios planejamentos. A interface funciona sem login, mas a sincronização exige a migração e uma conexão à internet.

## Interface e tema

Use **Escuro/Claro** na barra superior para alternar o tema; a preferência fica salva neste navegador. **Entrar** abre os controles da conta. Em telas largas, as colunas de configuração e análise têm rolagem independente e podem ser recolhidas; em telas menores, o conteúdo é organizado em uma coluna.

Na vista 3D, use **Expandir**, **Resetar vista**, **Frente**, **Lateral** e **Topo** para ajustar a apresentação. As vistas de perfil, corte traseiro e superior ficam em abas abaixo dela. As câmeras permanecem acima do chão durante a órbita e o deslocamento.

O seletor **Motorista** inicia com **Motorista Jhon**, disponível nos caminhões e nos cavalinhos que já exibiam motoristas, com os cotovelos levemente flexionados em direção ao volante. Os modelos **Cavalinho atual** e **Tractor Cab Burnout 3** continuam sem motorista na visualização. Os dois motoristas anteriores e a opção sem motorista continuam disponíveis; planejamentos salvos mantêm a seleção registrada.

Na VUC Honda, o motorista, o volante, os instrumentos e os pedais ficam à esquerda do veículo, sem espelhar a carroceria original.

O Bitruck usa carroceria de 8,6 m, piso de cálculo de 8,8 m (incluindo 0,2 m de folga) e capacidade informada de 22 t. As demais dimensões são aproximadas; confirme a capacidade útil e os limites por eixo do veículo real antes do transporte.

O caminhão Munck usa a mesma área de carga do Truck (8,2 m no cálculo, incluindo a folga) e capacidade de transporte informada de 10 t. Em **Comandos do Munck**, ajuste patolas, giro, braços, extensão e gancho; aproxime o gancho do topo de uma peça sem amarração para prendê-la e movimentá-la. Soltar altera somente a visualização; alterações na carga ou no veículo restauram as posições do planejamento. A simulação não verifica capacidade de içamento, tabela de carga, estabilidade, colisões ou amarração; confirme essas condições no equipamento real com profissional habilitado.

Em **Simular Operação**, o guindaste fica ao lado do veículo e as peças alocadas começam no chão. Selecione uma peça e use **Iniciar operação automática** para acompanhar a chegada dos veículos, a abertura das patolas e o içamento até a posição planejada. A animação pode ser interrompida para continuar manualmente; se a peça permanecer presa, solte-a antes de reiniciar. Quando o alcance calculado não for suficiente, use os comandos manuais ou escolha outra peça. Também é possível operar manualmente os controles de patolas, giro, lança e gancho: centralize o gancho entre 1 e 5 m acima da peça para prendê-la com quatro cintas ilustrativas, movimentá-la e soltá-la sobre o veículo. A cena não altera o planejamento e, por enquanto, não aceita a aba Tubos. As cintas ligam o gancho aos cantos superiores aproximados da peça, sem representar pontos reais de içamento. Não há simulação física nem verificação de capacidade, tabela de carga, estabilidade, colisões, amarração ou apoio; uma peça solta permanece onde foi deixada. A operação real deve ser planejada e validada por profissional habilitado.

## Planejamento de cargas e tubos

A aba **Vista superior** mostra os modelos vistos de cima, as posições calculadas para as peças alocadas, suas medidas orientadas e uma legenda. Arraste a barra horizontal quando a carroceria não couber na tela. Em pilhas, a projeção mais alta pode encobrir peças inferiores, que continuam listadas na legenda; cargas de transbordo não aparecem na carroceria. A vista representa o planejamento, não a movimentação visual temporária do Munck.

Caixas e paletes de medidas diferentes podem ser organizados lado a lado, respeitando a orientação escolhida, as folgas e os módulos do veículo. O arranjo é aproximado e não necessariamente encontra todas as combinações possíveis. Por enquanto, a distribuição mista lado a lado é aplicada quando todas as cargas alocadas são caixas ou paletes sem posicionamento especial ou sobre outra carga; nos demais casos, permanecem as regras anteriores de organização, inclusive locks e cargas concentradas. Confira o espaço e a estabilidade no veículo real.

Quando não houver espaço para todas as peças, use **Adicionar veículo** no aviso de transbordo: as peças alocadas ficam no veículo atual e as excedentes passam para o novo, inicialmente do mesmo modelo. Escolha outro modelo se necessário e use **Veículos no plano** para alternar entre eles. Uma peça que não caiba continuará indicada para transbordo. Se uma carga empilhada for separada de seu apoio, revise o empilhamento após a transferência. A distribuição considera espaço, não limita automaticamente o peso; sobrepeso continua sendo sinalizado.

O plano começa com um veículo. Para retirar os adicionais, selecione o veículo e use **Remover veículo selecionado**; após confirmação, suas cargas e configurações também são removidas. Pelo menos um veículo permanece no plano.

**Imprimir Plano de Carga** prepara as vistas 3D, diagramas 2D, vista superior e análise de cada veículo. Na janela de impressão do navegador, escolha **Salvar como PDF**. O plano pode ocupar mais de uma página por veículo; revise os avisos, a capacidade, AET e a amarração antes do transporte. Planejamentos salvos na nuvem incluem os veículos do plano; a aba de tubos mantém seu fluxo de distribuição próprio.

Em **Carreta**, os bitrens de 7 e 9 eixos usam dois módulos de 7 m ou 13 m, respectivamente, com 0,50 m ilustrativo de engate entre eles. O grupo intermediário de dois ou três eixos é centralizado na articulação, parcialmente sob os pisos, e o outro fica na traseira do segundo módulo. O comprimento mostrado é dos dois semirreboques, sem o cavalinho; a área de carga soma somente os pisos. A contagem pressupõe um cavalinho de três eixos, mas o modelo de cavalinho escolhido pode ter outra configuração. Cada peça deve caber em um módulo; cargas que não couberem são indicadas para transbordo. Informe a capacidade útil total do conjunto no campo exibido para habilitar a verificação de peso; ela é salva com o planejamento.

Cada módulo de 7 m tem locks ilustrativos para dois contêineres de 10 pés ou um de 20 pés; o módulo de 13 m usa o padrão 1-2-2-2-1 das carretas de 14 e 15 m, centralizado no piso, para até quatro de 10 pés, dois de 20 pés ou um de 40 pés. As cargas compatíveis são posicionadas nessas estações.

Os chassis dos bitrens são desenhados por código, com vigas, apoios e para-lamas contínuos. Chassis, engate, eixos e posições são representações aproximadas, não projetos de engenharia. A configuração de dois módulos de 13 m é apenas ilustrativa e não implica autorização para circulação. Confira dimensões reais, compatibilidade dos engates e locks, distribuição de peso por eixo e exigências legais com profissional habilitado.

Na área de cargas, as abas **Cargas** e **Tubos** mantêm os planejamentos separados. Tubos são planejados somente para carretas de 14 m ou 15 m; o comprimento é definido automaticamente como 13 m ou 14 m, respectivamente. O cálculo usa o diâmetro externo efetivo, a largura útil e a altura informadas para estimar tubos por camada, camadas, capacidade, peso e viagens. A aba também mostra o arranjo na carroceria em 3D e o corte frontal, com opção para ilustrar quatro cintas e redes drapeadas e presas nas duas pontas; revise as dimensões, os dormentes e a amarração antes do transporte.

As cintas e as redes usam o contorno externo aproximado da pilha, inclusive nos arranjos piramidais e mistos. O desenho representa uma envoltória tensionada, que pode passar sobre espaços entre tubos; não é simulação física nem comprova contato, fixação ou segurança.

Em **Carga Mista**, adicione até 100.000 tubos por operação em até 1.000 lotes com diâmetro, quantidade e peso unitário. O diâmetro externo real, quando informado, prevalece sobre o nominal. Os lotes são ordenados por diâmetro, e cada carreta é preenchida até atingir um limite de largura, altura, fileiras ou peso informado; as fileiras mistas são centralizadas e usam a altura do maior tubo. O plano lista cada carreta e suas fileiras da base ao topo; a vista frontal compara a primeira e a última quando diferem. A impressão permite salvar o plano em PDF. **Copiar link dos tubos** compartilha os parâmetros de tubos e da carreta, sem incluir os demais dados da conta ou cargas; qualquer pessoa com o link poderá vê-los. Planejamentos salvos na nuvem também preservam os lotes, e os antigos continuam no modo único.

Pesos omitidos tornam o peso total e a verificação do limite incompletos; o cálculo só limita o peso conhecido. Tubos menores em fileiras mistas podem não tocar o dormente superior: a figura não dimensiona calços nem garante apoio, estabilidade, centro de massa ou amarração. Um profissional habilitado deve conferir o plano e os apoios reais antes do transporte.

Nas pranchas, o pescoço é reservado ao estepe ilustrativo; selecione a mesa ou a área sobre os eixos para as cargas. Pares de bobinas são distribuídos entre essas duas áreas. Na prancha reta, a área dos eixos faz parte da mesa e não pode ser contada duas vezes. Nas demais, a área dos eixos e a mesa são separadas por uma transição, portanto a soma exibida não representa uma superfície contínua. O modelo usa 3,15 m sobre os eixos na reta, 3 m e 4 m nas Step de três e quatro eixos, respectivamente, e 2,35 m nas demais; a transição traseira de 0,80 m não é área de carga. Essas medidas e alturas são aproximações visuais, não especificações dos veículos. Confira medidas, apoios, capacidade por eixo, obstáculos e fixação no veículo real. Planejamentos antigos salvos com cargas no pescoço são abertos com a posição alterada para os eixos e devem ser revisados, inclusive quanto ao transbordo.

Quando a primeira carga cabe na área selecionada apenas reduzindo a folga inicial, a prévia mostra a carga e emite um aviso. Uma carga de 4 m, por exemplo, pode ocupar toda a mesa de 4 m; a representação não garante que o transporte seja viável. O Coração de Mãe fechado e o equipamento no modelo aberto são ilustrações. As inscrições dos containers desenhados são fictícias; a tara e o peso bruto aparecem sem valores e devem ser conferidos no equipamento real.

Em **Adicionar Amarração**, selecione a carga, o acessório, a quantidade por peça e o arranjo visual. A prévia só é aplicada à composição ao selecionar **Salvar amarração**; para guardá-la na nuvem, use também **Salvar planejamento**. No arranjo em X, cada par de peças forma um cruzamento; uma quantidade ímpar deixa uma diagonal isolada. Amarrações antigas permanecem salvas sem desenho até que o operador escolha um novo arranjo; ao salvar, os dados antigos da amarração são substituídos. Não há cálculo ou validação de amarração: o desenho é esquemático e não garante contato, ângulos, pontos de ancoragem ou ausência de interseções, especialmente em modelos GLB, cargas agrupadas e empilhadas. As amarras aparecem também em **Animar Transporte**, cuja cena atual não simula curvas, articulação ou frenagem. A amarração na aba **Tubos** continua separada e ilustrativa. Um profissional habilitado deve validar o plano real e os requisitos legais aplicáveis.

Nas bobinas e no vaso de pressão nativos, as amarras acompanham aproximadamente o contorno cilíndrico; modelos GLB e outras cargas continuam usando um contorno simplificado.

A aba **Cargas Gerais** lista os modelos GLB em `cargas/` e permite adicioná-los à mesma composição das cargas existentes. Modelos com “container” no nome recebem as medidas de referência dos containers Dry de 10, 20 ou 40 pés; sem tamanho no nome, usa-se 20 pés. Modelos com “palet” ou “pallet” no nome recebem 1,20 × 1,20 × 1,40 m e 100 kg. Os pesos dos containers devem ser informados. Confira e ajuste esses valores para a carga real antes do transporte. O peso das cargas pode ser informado em kg (padrão) ou toneladas. Os modelos são redimensionados para as medidas informadas, com sua dimensão horizontal mais longa orientada no comprimento do veículo; os arquivos que trazem rotação horizontal recebem correções específicas antes do redimensionamento. Os modelos identificados como escuros recebem ajuste de materiais na visualização, sem alterar os arquivos GLB ou os modelos já claros. São baixados sob demanda e a publicação web inclui a pasta de cargas.
Nas carretas convencionais, os modelos de cargas gerais com “container” ou “cesta” no nome usam a mesma distância mínima de 1,40 m do malhal aplicada às cargas tradicionais desses tipos. Nos bitrens, as estações de locks de cada módulo determinam a posição das cargas compatíveis. A posição é uma referência visual; confira a compatibilidade com os locks do veículo real.
Para incluir novos arquivos, adicione também os nomes à lista `GENERAL_CARGO_FILES` em `app.js`. O build web gera automaticamente os arquivos `.glb.gz` correspondentes.

## Caminhões

A opção **Comparar Frota (3D)** abre o Pátio da Frota sem alterar o planejamento. A cena reúne nove veículos, incluindo os dois bitrens, a VUC Honda e as pranchas reta e rebaixada com mesa de 7 m, com o cavalinho selecionado nas composições, grade de 1 metro, controles de órbita e repetição da animação. As dimensões dos modelos são aproximadas: o cadastro não informa o comprimento total dos caminhões ou das composições com cavalinho. Confira as medidas reais antes de utilizá-las no planejamento.

**Animar Transporte** mostra o veículo e as cargas da visualização atual em uma estrada cercada por grama e montanhas, sob céu azul, com movimento contínuo e giro das rodas dos cavalinhos, caminhões e utilitários. A câmera gira lentamente e também pode ser controlada arrastando ou usando a roda do mouse; fechar a animação não altera o planejamento.

A aba **Caminhões** do seletor de veículos usa caminhões com carroceria própria, sem cavalinho. As medidas informadas são internas; a largura externa soma 3 cm de cada lado e o piso real é 20 cm mais longo que o informado, para dar folga às cargas:

| Veículo | Carroceria útil (C × L interna) | Piso real (C × L externa) | Altura do solo ao piso | Capacidade |
| --- | --- | --- | --- | --- |
| Truck | 8 m × 2,44 m | 8,20 m × 2,50 m | 1,50 m | 12 t |
| Toco | 6 m × 2,44 m | 6,20 m × 2,50 m | 1,50 m | 8 t |
| VUC / F350 (Chevrolet, Honda ou Mercedes-Benz) | 4 m × 2 m | 4,20 m × 2,06 m | 1,10 m | 1 t |
| Utilitário Saveiro | 1,6 m × 1 m | 1,80 m × 1,06 m | 0,80 m | 400 kg |

No Truck e no Toco, **Com tampas laterais** limita a carga a 2,44 m e **Sem tampas laterais** libera os 2,50 m; o malhal (frente) e a tampa traseira sempre aparecem, assim como a sinalização vermelha e branca colada na lateral, na linha do assoalho. No Truck, containers ficam a 1 m do malhal para deixar livre a área dos locks. As paredes dos VUC e do Saveiro fazem parte do modelo 3D e sempre limitam a carga à largura interna.

O sobrepeso é indicado como atenção operacional e, sozinho, não marca a operação como AET obrigatória.

Os modelos 3D ficam em `caminhões/`. Ao carregar, cada modelo é remodelado para que a carroceria tenha exatamente as medidas acima (veja `RIGID_VEHICLE_MODELS` em `app.js`), recebe a cor padrão branca com detalhes em cinza escuro e uma luz interna na cabine. O Truck e o Toco usam a logo Iveco em `assets/iveco-logo.png`, inclusive no Pátio da Frota 3D. Para trocar um modelo ou ajustar as medidas, edite as entradas `caminhao_*` de `bdVeiculos` e a configuração do modelo correspondente. O comando `npm run build:web` publica os modelos compactados em `modelos/*.glb.gz` e os originais como alternativa para navegadores sem descompressão ou falhas no download compactado. O site carrega apenas o veículo escolhido.