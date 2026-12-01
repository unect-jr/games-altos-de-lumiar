# Frontend — direção visual, jogos e qualidade

## 1. Fonte visual
- **Não há Figma.** A direção de arte (seção 2) e o mapa (seção 5) são a fonte da verdade. A skill `frontend-design` ajuda no acabamento, mas **sem trocar** a identidade descrita aqui.
- Declare tudo em tokens `@theme` em `src/index.css` antes de codar as telas (cores, tipografia, raios, sombras, espaçamentos). Proibido valor "mágico" repetido nos componentes.
- Não use screenshots para conferir; o Nuno confere no navegador.
- **v2:** o produto final vai seguir a identidade do jogo que o cliente já usa no lodge. Enquanto os arquivos dele (logo, sprites, botões, fontes, música, narração) não chegarem em `public/marca/`, **mantenha esta direção de arte**. Nunca copie nem baixe peças do site do cliente.

## 2. Direção de arte
Tema: **Mata Atlântica ilustrada, calorosa e viva**, com acabamento de produto de verdade (não parecer template genérico).
- **Paleta (inspirada nas fotos do lodge):** verde-mata profundo (fundos e títulos), verde-folha (ações), creme de papel (superfícies), terracota do telhado, marrom-madeira do deck, azul-hortênsia e azul-neblina das montanhas, dourado do pasto; acentos tirados das aves: laranja-sabiá, azul-saíra, amarelo-canário e vermelho-tiê (usados com moderação). Feedback: acerto em verde com ícone ✓, "quase" em âmbar com ícone, nunca vermelho agressivo.
- **Tipografia:** títulos arredondados e amigáveis (ex.: Fredoka ou Baloo 2) e texto muito legível (ex.: Nunito ou Atkinson Hyperlegible), via Google Fonts, com fallback. Tamanhos generosos.
- **Textura e forma:** ilustração vetorial flat, cantos bem arredondados, textura de papel/grão sutil no fundo, folhagens como moldura (SVG simples). Botões grandes, "gordinhos", com sombra suave de profundidade.
- **Mapa do Passeio:** vista de cima, vetorial flat, tiles simples e coloridos (trilha de terra, mata, lago, rio, ponte, pedras, sede, pontos de observação). Mascote animado desenhado por código (seção 5).
- **Home:** usar uma foto do lodge (fornecida pelo cliente, em `public/lodge/`, em `.webp`) como destaque, com sobreposição escura/gradiente para o texto ficar legível.
- Tom: curioso, acolhedor, científico sem ser sério demais.

## 3. Estrutura
```
src/
  components/   ui/ (Button, AnswerButton, Modal, Toast, ProgressDots, SoundToggle...) e jogo (SilhouetteStage, BirdCard, AudioButton, EncounterSheet, DPad, Confetti)
  pages/        Inicio, Sites, Perfil, Menu, Passeio, Album, Ranking, Silhueta, Canto, Creditos (v2: Sites, Perfil, Menu, Ranking)
  layouts/      GameShell (cabeçalho: voltar, pontos, som)
  game/         map.ts (mapa em dados), engine.ts (loop, movimento), caminho.ts (BFS, v2), encontros.ts, tiles.ts, sprites.ts (mascote)
  quiz/         montarRodada.ts, pontuacao.ts (lógica compartilhada, pura e sem React)
  store/        Context + useReducer (progresso, dificuldade, som)
  data/         types.ts, aves.ts, sites.ts (v2), rankingDemo.ts (v2)
  lib/          audio.ts (player único), format.ts
public/aves/          imagens/<slug>.jpg, cantos/<slug>.mp3|wav, silhuetas/<slug>.png
public/marca/         identidade do cliente (quando chegar)
public/lodge/         fotos do lodge (cliente)
```
Componentes pequenos e tipados, um por arquivo. Lógica de quiz e de encontro ficam em módulos **puros** (sem React), fáceis de ler e de testar à mão.

## 4. Mobile/tablet primeiro
- Layout pensado para **tablet e celular**, retrato e paisagem. Desktop usa o mesmo layout centralizado com limite de largura.
- Alvos de toque ≥ 56 px; sem dependência de hover. `touch-action: none` e sem rolagem/zoom acidental dentro dos jogos; respeitar safe areas (`viewport-fit=cover`, `env(safe-area-inset-*)`).
- Jogos usam a altura inteira da tela (`dvh`), sem barra de rolagem.

## 5. Passeio (Canvas 2D, sem engine de jogo)
- Mapa como **grade de tiles** em `game/map.ts` (24 × 16). Tile base 32 px, escalado por `devicePixelRatio` e para caber na tela. **Os tiles são desenhados por código** (formas vetoriais simples com cores dos tokens), sem sprites nem imagens de mapa.
- **Mapa demonstrativo do Refúgio das Aves (v2).** Inventado para o protótipo, com os elementos das histórias (trilhas, pontos de observação, lago, rio, ponte, pedra); o mapa real virá do topógrafo. Use esta matriz como está (24 × 16; validada: todas as casas andáveis são alcançáveis a partir de `S`):
```
TTTTTTTTTTTTTTTTTTTTTTTT
TmmmmmmmmTTmmmmmmmmmmmmT
Tmmmmm1,,,,,,,,,,2mmmmmT
Tmmmmm,mmmmmmmmmm,mmmggT
T~~~mm,mmmmmmmmmm,gggggT
T~~~~~,..........,gggggT
T~~~~5,....HHHH..3gggggT
T~~~~~,....HHHH..,gggggT
T~~~~~,,,,,,S,,,,,jjjjjT
T.rr..,.....,....4jjjjjT
T.rr..,.....,.......jjjT
T.rr..,,,,,,,,,,,,,,,.gT
T6==,,,.......7ggggggggT
T.rrR.....mmmm....gggggT
TTrrTTTTmmmmmmTTTTTTTTTT
TTrrTTTTTTTTTTTTTTTTTTTT
```
  Legenda — **andáveis (só estes):** `,` trilha de terra, `=` ponte de madeira, `S` início (porta da sede), dígitos `1`–`7` pontos de observação. **Cenário (bloqueado):** `T` árvore/araucária, `m` mata, `~` lago, `r` rio, `R` pedra grande, `H` sede do lodge, `.` grama, `j` jardim de hortênsias, `g` campo.
  Pontos (dados em `src/data/sites.ts`; nomes **provisórios**, [PREENCHER] com os nomes do cliente):

  | Código | Tipo | Nome provisório | Habitats das aves | Pose do mascote |
  |---|---|---|---|---|
  | 1 | plataforma | Plataforma da Mata | mata | sobe na plataforma |
  | 2 | hide | Hide da Mata | mata | senta |
  | 3 | comedouro | Comedouro da Sede | comedouro, jardim | senta |
  | 4 | bebedouro | Bebedouro dos Beija-flores | jardim, comedouro | senta |
  | 5 | deck | Deck do Lago | agua | agacha olhando a água |
  | 6 | hide | Hide do Rio | agua, mata | senta |
  | 7 | plataforma | Mirante do Campo | campo | sobe na plataforma |

  Desenho: trilha em terra batida; ponte `=` em tábuas sobre o rio; rio `r` azul com correnteza leve; lago `~` com reflexos; sede `H` com telhado terracota e varanda; araucárias em `T`; mata `m` em verdes escuros; cada ponto com um desenho próprio (plataforma de madeira elevada, comedouro com frutas, bebedouro vermelho pendurado, hide de tábuas com janelinha, deck sobre a água) e uma bandeirinha discreta para ser fácil de achar.
- Movimento **por tile**: um passo por vez, com interpolação suave (~120–160 ms), **só sobre trilha, ponte, início e pontos**. A câmera acompanha o mascote.
- **Controles:** setas/WASD, **D-pad virtual** e **tocar no destino** (ponto ou trilha): o mascote vai sozinho pelo menor caminho (BFS em `game/caminho.ts`, módulo puro). Segurar a direção continua andando; qualquer comando novo cancela o caminho automático.
- **Encontros só nos pontos:** ao parar num ponto, mostra a plaquinha com o nome e sorteia se há ave (chance maior em comedouro/bebedouro; garantia após 2 pontos sem ave). A ave sai das aves cujos `habitats` cruzam os do ponto, ponderada pela raridade. Havendo ave: balão **"!"** animado sobre o mascote + botões **Binóculo** e **Deixar voar**. Binóculo: pose com binóculo, vinheta circular escurecendo a tela (~600 ms) e abre a identificação.
- **Identificação** (React por cima do Canvas, `EncounterSheet`): silhueta, botão de ouvir o canto como dica, opções; até 3 tentativas. Acerto: foto revelada, pontos, registro no Álbum + confete. Três erros: "A ave voou!" mostrando quem era. Depois, **card de curiosidade** com "Continuar passeio".
- Loop com `requestAnimationFrame` e estado do jogo em `ref` (React cuida só da UI); pausar quando a aba ficar oculta; limpar listeners e o loop ao sair da tela.
- **Mascote:** personagem animado desenhado por código no Canvas (não um boneco quadrado): 4 direções, ciclo de caminhada de 4 quadros, respiração quando parado e poses de ponto (subir, sentar, agachar, binóculo). Se o cliente enviar um personagem do jogo dele (Peter, Araçarinho), ele substitui este em `public/marca/`.

## 6. Áudio
- Um **player único** (`lib/audio.ts`): carregar o próximo canto antes da pergunta, parar o anterior ao trocar, parar ao sair da tela e ao ocultar a aba.
- Liberar o áudio no gesto inicial ("Toque para começar"). Controle de som (ligar/desligar) sempre visível; lembrar a escolha.
- Se o arquivo falhar ou o aparelho estiver mudo, mostrar aviso amigável e botão de tentar de novo, nunca travar o jogo.
- Enquanto toca, animação de "ondas/equalizador" no botão de ouvir.

## 7. Silhueta e revelação
- Silhueta: imagem com fundo transparente + `filter: brightness(0)` (ou máscara). Revelar: transição para a foto colorida (fade + leve escala).
- Acessibilidade: antes de revelar, `aria-label` genérico ("silhueta de uma ave"); o nome só entra no texto alternativo **depois** de revelado.

## 8. Animações (biblioteca `motion`, `import { motion } from "motion/react"`)
Objetivo: sensação viva e divertida **sem atrapalhar o jogo**. Só `motion`; **não** usar GSAP, Lenis nem 3D.
- Transição entre telas: fade + leve deslocamento, 200–300 ms.
- Opções de resposta: entrada em cascata; `whileTap` com escala 0.96; acerto com pulo suave e ✓, "quase" com balanço leve (sem vermelho forte).
- Revelação da ave: silhueta → cor, nome surge deslizando, ave "pula" levemente.
- Encontro: arbusto balança, ave entra voando (curva suave) e sai voando quando erra.
- Álbum: cartão novo "vira" para revelar; confete leve (feito à mão, poucas partículas) ao registrar ave; barra de progresso animada.
- Easing suave (ex.: `[0.22, 1, 0.36, 1]`), durações entre 150 e 450 ms. Animar só `transform` e `opacity` quando possível.
- Respeitar `prefers-reduced-motion`: envolver o app em `<MotionConfig reducedMotion="user">` e reduzir confete/balanço.

## 9. Acessibilidade e público infantil
- Texto curto e grande; contraste suficiente; **não depender só de cor** (ícone + texto no acerto/erro).
- Suporte a teclado em tudo (Tab, Enter, setas no Passeio); foco visível; `button` de verdade; `aria-label` em ícones.
- O jogo de Canto precisa de som: se o som estiver desligado, avisar e sugerir os outros jogos. Os botões de ouvir têm rótulo claro.
- Sem coleta de dados, sem links externos soltos nas telas das crianças, sem propaganda. Página **Créditos** acessível por um botão discreto (adultos).

## 10. Performance (aparelhos modestos e eventos)
- Imagens `.webp` otimizadas, áudio curto, `loading="lazy"` fora das telas de jogo; orçamento total de assets pequeno.
- Tudo local (nada de CDN de mídia em tempo de execução). Preparar para uso **offline** depois (PWA), mas não implementar agora.
- Canvas: redesenhar só o necessário; evitar alocações dentro do loop.

## 11. Ordem de implementação
A v1 seguiu os marcos 1–9 originais (tag `prototipo-v1`). **A ordem da v2 está em `docs/roadmap.md`**, que também guarda o estado de cada fase.

## 12. Deploy (Vercel)
- App estático (SPA). `vercel.json` (já criado na raiz) faz o React Router funcionar ao recarregar a página:
  `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- Build: `npm run build`, saída `dist/`, framework "Vite". Conectar o repositório do GitHub e deploy a cada `push` na `main`.
- Antes do deploy: `npm run build` e `npm run lint` sem erros; ajustar `<title>`, `lang="pt-BR"` e ícone; percorrer o fluxo completo (site → perfil → passeio → álbum → ranking) e os treinos em um celular/tablet de verdade (som incluído).

## 13. Checklist de pronto (por jogo)
- [ ] Usa só tokens do `@theme`; visual conforme a direção de arte.
- [ ] Conteúdo vem de `src/data/aves.ts`; nenhum fato inventado; créditos registrados.
- [ ] Funciona por toque e teclado; alvos grandes; sem rolagem acidental.
- [ ] Áudio liberado por gesto, com fallback de erro; som ligável/desligável.
- [ ] Erro gentil, sem punição; feedback não depende só de cor.
- [ ] Animações aplicadas e respeitando reduced motion.
- [ ] `npm run build` passa. (Conferência visual e sonora: Nuno.)