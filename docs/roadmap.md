# Roadmap — Protótipo v2 (Passeio nas trilhas)

> **Leia este arquivo no começo de toda sessão** (depois do `CLAUDE.md`). Ele diz onde paramos e o que vem agora.
> Ao terminar uma fase: marque os checkboxes, preencha o **Registro** no fim do arquivo, faça o commit e sugira `/clear`.

## 1. Contexto em 30 segundos
- O **protótipo v1** (Silhueta, Canto, Passeio em tiles, Álbum e Créditos) foi apresentado e o cliente gostou.
- A equipe de Produtos levantou as histórias do produto final em `docs/historias.md` (HU 01 a HU 14).
- O cliente quer, acima de tudo, o **modo Passeio**: um mascote anda pelas **trilhas reais** de um site do lodge, para nos **pontos de observação**, avista aves com o **binóculo**, identifica cada ave pela silhueta e pelo canto e a registra no álbum.
- **Isto continua sendo um PROTÓTIPO.** O objetivo é mostrar ao cliente, de forma jogável e bonita, como o produto final vai funcionar. Não é para fazer tudo: o que depende de material do cliente, de backend ou de decisão de plataforma fica **simulado** ou **de fora**.
- Prazo de referência: **reunião com o cliente até 04/12/2026**.
- Decisão: **reaproveitar este repositório** (stack, áudio, quiz, álbum, dados, engine de tiles). Nada de recomeçar do zero. A v1 está marcada com a tag `prototipo-v1`.

## 2. Escopo do protótipo por história

| HU | No protótipo | Como |
|---|---|---|
| 01 Seleção do site | ✅ Entra | Os 3 sites aparecem. Só o **Refúgio das Aves** é jogável (mapa demonstrativo); Ninho e Recanto mostram "Em breve". |
| 02 Perfil e público | ✅ Entra | Apelido (opcional) + "Criança" ou "Observador adulto". Fica só no aparelho (`localStorage`). O público define a dificuldade inicial. |
| 03 Mapa real | 🟡 Simulado | Mapa **demonstrativo** com trilhas, plataforma, comedouro, bebedouro, hide, deck do lago, rio, ponte e pedra. Nomes provisórios. O mapa real depende do topógrafo. |
| 04 Localização real | ❌ Fora | Só o modo "caminhada virtual". Citar na apresentação como evolução. |
| 05 Mascote animado | ✅ Entra | Mascote desenhado por código com ciclo de caminhada; anda **só pelas trilhas**; toque num ponto do mapa para ir até ele (além do D-pad e do teclado). |
| 06 Interação com pontos | ✅ Simplificado | Uma pose por tipo de ponto (sobe na plataforma, senta no comedouro/hide, olha a água no deck) + nome do ponto ao chegar. |
| 07 Sinal e binóculo | ✅ Entra | Balão "!" sobre o mascote, botão **Binóculo**, animação de observar, revelação da ave; botão "Deixar voar" para ignorar. |
| 08 Identificação | ✅ Entra | Reaproveita o `EncounterSheet`: silhueta + canto como dica + opções; **até 3 tentativas**; ao acertar, pontos e foto. |
| 09 Curiosidade | ✅ Entra | Card com a `curiosidade` que já existe. Hábito alimentar: **pendente** (o cliente envia). |
| 10 Álbum, conquistas, ranking | 🟡 Parcial | Álbum filtrado pelo site + conquistas simples. **Ranking local** com jogadores fictícios (sem backend). |
| 11 Aves por ponto | 🟡 Simulado | Aves de cada ponto saem dos `habitats` das 12 aves atuais. A lista real do cliente substitui depois. |
| 12 Raridade | ✅ Entra | A raridade já existe; agora ela também vale mais pontos (rara > incomum > comum). |
| 13 Dificuldade e modo adulto | ✅ Entra | Fácil/Médio/Difícil já existem. Adulto começa no Médio. Sem timer (o passeio termina quando o jogador quiser). |
| 14 Web e aplicativo | ❌ Fora | Decisão da reunião. O protótipo é a versão web. |

Os jogos **Silhueta** e **Canto** da v1 continuam no app como "Treinos", num lugar secundário do menu.

## 3. Fluxo de telas (v2)
`Toque para começar` → **Escolha o site** → **Seu perfil** (apelido + público) → **Menu do site** → Passeio · Álbum · Ranking · Treinos · Créditos.
Passeio: andar pelas trilhas → chegar ao ponto → "!" → Binóculo → identificação → curiosidade → voltar ao passeio. "Encerrar passeio" → resumo → ranking.

## 4. Fases (uma por sessão, um commit por fase)

Ordem de prioridade: as fases 3 a 5 são o coração da demo. Se faltar tempo, as fases 6 e 7 podem ser enxutas.

### Fase 0 — Documentação ✅
- [x] Formatar `docs/historias.md`.
- [x] Criar este roadmap.
- [x] Atualizar `CLAUDE.md`, `docs/produto.md` e `docs/frontend.md` para a v2.

### Fase 1 — Dados e estado
Ler: `docs/produto.md` §6 e §8.
- [x] `data/types.ts`: `Publico` (`'crianca' | 'adulto'`), `Perfil`, `TipoPonto` (`'plataforma' | 'comedouro' | 'bebedouro' | 'hide' | 'deck'`), `PontoObservacao` (id, código no mapa, tipo, nome, habitats), `Site` (id, nome, jogável, pontos).
- [x] `data/sites.ts`: os 3 sites; só o Refúgio é jogável, com os 7 pontos da tabela do `docs/frontend.md` §5.
- [x] Função pura `avesDoPonto(ponto)` (aves cujos `habitats` cruzam os do ponto) e sorteio ponderado pela raridade (reaproveitar `PESO_RARIDADE` de `game/encontros.ts`).
- [x] Pontos por raridade em `quiz/pontuacao.ts` (comum 10, incomum 15, rara 25; mantém o bônus de sequência).
- [x] Store: perfil, site atual e "partida" (aves vistas e pontos do passeio atual). Persistência opcional com try/catch.
- [x] `npm run build`.

### Fase 2 — Entrada: site, perfil e menu
Ler: `docs/frontend.md` §2, §3 e §4.
- [x] Rotas novas: `/sites`, `/perfil`, `/menu`, `/ranking`. `Inicio` continua com "Toque para começar" e leva a `/sites`.
- [x] Tela **Escolha o site**: 3 cartões grandes (foto do lodge quando houver); "Em breve" nos não jogáveis.
- [x] Tela **Seu perfil**: apelido opcional (teclado na tela do aparelho; sem validação chata), dois cartões grandes "Criança" e "Observador adulto".
- [x] **Menu do site**: Passeio em destaque; Álbum, Ranking, Treinos (Silhueta/Canto) e Créditos menores. Mostrar apelido e site, com opção de trocar.
- [x] `npm run build`.

### Fase 3 — Mapa do site (trilhas e pontos)
Ler: `docs/frontend.md` §5.
- [x] Trocar a matriz de `game/map.ts` pela nova (24 × 16) com a legenda nova; só trilha, ponte, início e pontos são andáveis.
- [x] Desenhar em `game/tiles.ts`: rio, ponte, pedra, e um ícone/desenho por tipo de ponto (plataforma de madeira, comedouro, bebedouro vermelho, hide de madeira, deck).
- [x] Encontros **deixam de ser por tile de mato**: só acontecem nos pontos (fase 5).
- [x] Toque/clique num ponto ou trilha → o mascote caminha até lá pelo menor caminho (BFS em módulo puro `game/caminho.ts`). D-pad e teclado continuam.
- [x] Ao chegar num ponto: plaquinha com o nome do ponto.
- [x] `npm run build`.

### Fase 4 — Mascote animado
Ler: `docs/frontend.md` §5 (Mascote).
- [x] Trocar o explorador em `game/sprites.ts` por um **mascote animado** (desenhado por código): 4 direções, ciclo de caminhada de 4 quadros, respiração parado.
- [x] Poses por ponto: subir (plataforma), sentar (comedouro/hide/bebedouro), agachar olhando a água (deck); pose com binóculo.
- [x] Transições suaves entre andar e parar.
- [x] `npm run build`.

### Fase 5 — Avistamento, binóculo e identificação
Ler: `docs/produto.md` §6 (Passeio) e `docs/frontend.md` §5 e §8.
- [x] Ao chegar num ponto: chance de ave (maior no comedouro/bebedouro; garantia após 2 pontos sem ave). Balão "!" sobre o mascote.
- [x] Botões grandes: **Binóculo** e **Deixar voar**. Binóculo → pose + vinheta circular de binóculo → abre a identificação.
- [x] `EncounterSheet`: até 3 tentativas fixas, canto como dica, foto ao acertar, pontos por raridade. Errar 3 vezes: "A ave voou!" e mostra quem era (gentil).
- [x] **Card de curiosidade** depois da resposta, com botão "Continuar passeio".
- [x] Registrar no álbum (com o site) e na partida. Não repetir a mesma ave no mesmo ponto em seguida.
- [x] `npm run build`.

### Fase 6 — Álbum, conquistas, ranking e fim do passeio
- [x] Álbum mostra as aves do site, destacando as identificadas e a raridade.
- [x] Conquistas simples (ex.: primeira ave, 3 pontos visitados, primeira rara, todas as aves de água). Toast ao ganhar.
- [x] Botão "Encerrar passeio" → resumo (aves vistas, pontos, conquistas).
- [x] **Ranking local**: `data/rankingDemo.ts` com 6 a 8 apelidos fictícios + o jogador, ordenado por aves identificadas e pontos. Aviso discreto: "Ranking de demonstração".
- [x] `npm run build`.

### Fase 7 — Polimento, demo e deploy
- [x] Revisar animações, estados de erro de áudio/imagem, acessibilidade e textos.
- [x] `npm run build` + `npm run lint` sem erros; atualizar `docs/frontend.md` §12 se algo mudar.
- [x] Roteiro curto da demo (5 min) no fim deste arquivo.
- [x] Deploy na Vercel (feito pelo Nuno).

### Fase 8 — Identidade do cliente *(só se chegarem os arquivos)*
- [ ] Aplicar logo, cores, fontes e peças do jogo atual do cliente (botões, placas, tábuas) a partir de `public/marca/`.
- [ ] Música de fundo e narração do Peter, com volumes separados e respeitando o "Toque para começar".
  - [x] Estrutura pronta: `data/marca.ts` (caminhos, hoje `null`), `lib/trilhaSonora.ts` (música em loop, narração por momento, volumes separados, música abaixa durante canto/narração) e controles "Sons" no menu (só aparecem com arquivo). Falta só o cliente enviar os áudios para `public/marca/audio/`.

### Fase 9 — Cinematográfico (no estilo do jogo do Peter)
Referência: https://quizpassarinheiro.pages.dev (só como referência; arte e áudio dele só se o cliente enviar).
- [x] Base: utilitários `madeira` e `titulo-jogo`, Fredoka em tudo, `Placa` (pendurada, balançando), botões e cartões de madeira, sons de interface sintetizados (`lib/sfx.ts`, sem arquivos).
- [x] Cena: `Paisagem` (céu, sol com raios, nuvens, serra, vale com sede e rio animado, árvores balançando, parallax com o dedo/mouse), `Particulas` (pólen e folhas, rajada), `CortinaFolhas` entre telas.
- [x] Abertura: abre do preto, faixas de cinema, placa caindo e balançando, passarinho chega voando e pousa; ao tocar, ele decola e a câmera entra no vale.
- [x] Narrador: balão com texto letra a letra em toda `narrar()` (com ou sem áudio), boca segue o volume da fala; textos provisórios em `data/marca.ts` (`falas`, `narrador`).
- [x] Passeio: câmera suave com zoom (ponto, ave, binóculo), sombras de nuvens, brilhos na água, luz e vinheta; a ave chega voando (silhueta + sombra), pousa e só então aparece o "!"; faixas de cinema; foco do binóculo; ave vai embora ao terminar.
- [x] Identificação: entrada com mola, revelação com raios de luz e "tchan".
- [ ] Trocar o provisório pela arte do cliente (Peter, Araçarinho, menino/menina, vale, placas, aves), música e falas, quando chegarem.

### Fase 10 — Arte própria cartoon (pedido do Nuno: "tudo muito feio")
Arte nossa em SVG (contorno grosso, sombreado em 2 tons, brilho), em `public/arte/`. Troca fácil quando a arte do cliente chegar.
- [x] Bug: mapa escuro e sem mascote no começo (dt negativo no 1º quadro quebrava o loop do Canvas).
- [x] Passeio: sprites do mapa (`public/arte/mapa/`: 3 árvores, 2 moitas, pedra, sede, plataforma, comedouro, bebedouro, hide, marcador) carregados por `game/arte.ts`; chão orgânico em `tiles.ts` (trilha contínua, lago/rio com areia e contorno, vitórias-régias, campo, jardim, ponte e deck de tábuas); objetos ordenados pela base.
- [x] Mascote com contorno de adesivo, cabeça e olhos maiores, roupa laranja (contraste com a grama).
- [x] HUD do Passeio, botões, placas e painéis de madeira com a mesma linguagem (utilitários `painel`, `botao-cartoon`, `selo`, `palco`, `fundo-campo` em `index.css`).
- [x] Telas de entrada (início, sites, perfil, menu) com ilustrações (`public/arte/ui/`, `public/arte/sites/`, componente `Arte`).
- [x] Quiz (identificação), álbum e ranking.

## 5. Pendências do cliente (bloqueiam o produto final, não o protótipo)
- [ ] Mapas do topógrafo dos 3 sites (trilhas, coordenadas e nomes corrigidos com o André).
- [ ] Lista de aves por ponto de observação e raridade de cada uma (HU 11/12).
- [ ] Fotos, cantos, silhuetas e curiosidades (com hábito alimentar) das aves novas, **com créditos e licença**.
- [ ] Arquivos da identidade do jogo atual (logo, sprites, botões, fontes, cores), música e narração, **enviados pelo cliente**. Não baixar do site dele.
- [ ] Mascote: usar um personagem do jogo atual (Peter, Araçarinho, crianças) ou criar um novo?
- [ ] Créditos das mídias atuais (`midia.creditos` está vazio).

## 6. Dúvidas para o time
- Qual site deve ser o jogável na demo? (padrão adotado: **Refúgio das Aves**, porque as 12 aves estão na lista dele).
- Os jogos Silhueta e Canto continuam visíveis como "Treinos" ou somem da demo?

## 7. Registro de sessões
| Data | Fase | O que foi feito | Commit |
|---|---|---|---|
| 30/11/2026 | 0 | Histórias formatadas, roadmap criado, docs atualizados para a v2 | — (sem commit ainda) |
| 30/11/2026 | 1 | Tipos v2, `sites.ts` (3 sites, 7 pontos do Refúgio), `avesDoPonto` + `sortearAveDoPonto`, `PONTOS_RARIDADE`, store com perfil/site/partida (perfil e site no `localStorage`; público define a dificuldade) | `feat: dados e estado da v2` |
| 30/11/2026 | 2 | Rotas `/sites`, `/perfil`, `/menu`, `/ranking` (placeholder até a fase 6); `Inicio` só com "Toque para começar" → `/sites`; `CabecalhoFoto` e `FotoFundo` reaproveitáveis; `Site.foto` (só o Refúgio tem foto); menu com Passeio em destaque, Álbum/Ranking e Treinos; voltar dos jogos leva ao `/menu` | `feat: entrada da v2 (site, perfil e menu)` |
| 30/11/2026 | 3 | Mapa novo 24×16 (só trilha/ponte/início/pontos andáveis); rio, ponte, pedra, mata e desenho por tipo de ponto (plataforma no tile; comedouro, bebedouro e hide no tile vizinho; deck até a água) com bandeirinha; encontros por tile removidos; `game/caminho.ts` (BFS) + `irPara` no engine: toque/clique leva o mascote pela trilha, com marquinha do destino; plaquinha com o nome ao parar num ponto (registra `visitarPonto`); balão "!" guardado em `sprites.ts` para a fase 5 | `feat: mapa do site com trilhas e pontos` |
| 30/11/2026 | 4 | Mascote desenhado direto no Canvas (`sprites.ts`): 4 direções, caminhada em 4 quadros, respiração e piscada parado; `game/mascote.ts` com poses que se misturam suavemente (subir na plataforma, sentar num tronquinho, agachar no deck, binóculo via `definirPose(anim, pose, true)` para a fase 5); ao parar num ponto o mascote se vira para a estrutura/água (`estruturaDoPonto` em `tiles.ts`) | `feat: mascote animado` |
| 30/11/2026 | 5 | `sortearEncontro` em `game/encontros.ts` (chance 80% comedouro/bebedouro, 50% demais; garantia após 2 paradas sem ave; não repete a última ave do ponto; um sorteio por parada); balão "!" no Canvas com pop; painel Binóculo / Deixar voar; pose de binóculo + vinheta SVG de binóculo (650 ms); `EncounterSheet` com 3 tentativas fixas, `pontosDoPasseio` (raridade + sequência; depois da 1ª, metade da raridade), "A ave voou!" revela foto e nome, card "Você sabia?" + "Continuar passeio"; partida iniciada ao entrar no Passeio, acertos vão para `registrarNaPartida` e o placar usa os pontos da partida | `feat: avistamento, binóculo e identificação` |
| 30/11/2026 | 6 | `avesDoSite`; Álbum só com as aves do site, selo de raridade (estrelas + rótulo) em cada casa; `game/conquistas.ts` (6 conquistas: primeira ave, 3 pontos, rara, 5 aves, aves da água, todos os pontos) conferidas no reducer, toast "Conquista: …" no mapa; botão "Encerrar" → `ResumoPasseio` (aves, pontos visitados, pontos, conquistas) com "Ver ranking" / "Passear de novo"; `recorde` (melhor passeio, em memória) entra no ranking; `data/rankingDemo.ts` com 7 apelidos fictícios, ordenado por aves e pontos, aviso de demonstração | `feat: álbum do site, conquistas, resumo e ranking` |
| 30/11/2026 | 7 | Revisão: build e lint limpos; fallbacks de imagem/áudio, `MotionConfig reducedMotion`, `lang`/`title`/ícone já ok; `vercel.json` (rewrite da SPA); roteiro da demo. Deploy pendente (conectar o repo na Vercel) | `chore: polimento e preparo do deploy` |
| 30/11/2026 | 8 (parcial) | Sem arquivos do cliente: só a estrutura de áudio. `data/marca.ts` com música e 5 falas do Peter (boas-vindas, passeio, ave avistada, acertou, fim), todas `null`; `lib/trilhaSonora.ts` no mesmo AudioContext (liberado no "Toque para começar"), volumes em `localStorage`, segue o botão de som; falas ligadas no Provider e no Passeio; `VolumesTrilha` no menu | `feat: estrutura de música e narração` |
| 30/11/2026 | 9 | Visual cinematográfico no estilo do jogo do Peter, todo provisório em código: cenário em camadas, partículas, cortina de folhas, abertura com passarinho, narrador com balão, Passeio com câmera de cinema e ave chegando voando, revelação no acerto, sons sintetizados | `feat: visual cinematográfico` |
| 30/11/2026 | 10 (parcial) | Bug do mapa escuro corrigido; mapa ilustrado com sprites SVG próprios e chão orgânico; mascote com contorno cartoon | `feat: mapa ilustrado e mascote cartoon` |
| 01/12/2026 | 10 | 12 ilustrações SVG de interface (mascote, binóculo, álbum, troféu, medalha, criança, adulto, ideia…) e 3 cenas de site; linguagem cartoon (contorno, sombra dura, brilho) em botões, cartões, HUD do Passeio, D-pad, identificação, álbum, ranking e resumo; foto do lodge vira polaroid no cartão do Refúgio | `feat: interface cartoon` |

## 8. Roteiro da demo (5 min)
Antes: tablet carregado, volume ligado, `localStorage` limpo (aba anônima) para começar do zero.

1. **Abertura (30 s)** — "Toque para começar" (libera o som). Explicar: jogo para crianças e famílias, no lodge e em eventos.
2. **Site e perfil (40 s)** — Mostrar os 3 sites; Ninho e Recanto "Em breve"; entrar no **Refúgio das Aves**. Apelido opcional, escolher **Criança**. Comentar: nada sai do aparelho, sem login.
3. **Passeio (2 min)** — Tocar no **Comedouro da Sede** (o mascote vai sozinho pela trilha; maior chance de ave). Balão "!" → **Binóculo** → identificar pela silhueta, ouvir o canto como dica. Errar uma vez de propósito para mostrar o erro gentil; acertar → pontos, foto e "Você sabia?". Ir ao **Deck do Lago** (pose olhando a água) e a um terceiro ponto para ganhar a conquista "3 pontos". Mostrar "Deixar voar" uma vez.
4. **Fim do passeio (40 s)** — "Encerrar" → resumo (aves, pontos visitados, conquistas) → **Ranking** (de demonstração, apelidos fictícios).
5. **Álbum e treinos (40 s)** — Álbum do site com raridade (estrelas); Treinos Silhueta e Canto.
6. **Próximos passos (30 s)** — Mapa real do topógrafo, aves por ponto, identidade e mascote do jogo atual, localização real, web × app (seção 5).
