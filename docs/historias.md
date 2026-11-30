# Histórias de usuário — Jogo das Aves (Altos de Lumiar)

> Levantadas pela equipe de Produtos da Unect Jr. após a apresentação do primeiro protótipo.
> Este arquivo descreve o **produto final**. O que entra no **protótipo** está em `docs/roadmap.md`.

## Sumário

| Épico | Histórias |
|---|---|
| [1. Acesso, Seleção de Site e Perfil](#épico-1-acesso-seleção-de-site-e-perfil) | HU 01, HU 02 |
| [2. Mapa Real das Trilhas](#épico-2-mapa-real-das-trilhas) | HU 03, HU 04 |
| [3. Mascote e Modo Passeio](#épico-3-mascote-e-modo-passeio) | HU 05, HU 06, HU 07 |
| [4. Identificação e Registro de Aves](#épico-4-identificação-e-registro-de-aves) | HU 08, HU 09, HU 10 |
| [5. Catálogo de Aves por Ponto](#épico-5-catálogo-de-aves-por-ponto) | HU 11, HU 12 |
| [6. Dificuldade e Plataforma](#épico-6-dificuldade-e-plataforma) | HU 13, HU 14 |

Sprint de todas as histórias: **a definir**.

---

## Épico 1: Acesso, Seleção de Site e Perfil

Módulo de entrada do jogo: tela inicial, escolha do site de observação (Ninho das Aves, Recanto ou Refúgio) e definição do perfil do jogador (criança ou observador adulto).

**Objetivos de negócio**
- Um único jogo, com a mesma base, atende aos três sites do lodge.
- Adaptar a experiência ao público: crianças hospedadas e grupos de observadores adultos.

**Restrições e regras globais**
- Os três sites usam o mesmo conceito e a mesma base de jogo; muda apenas o conteúdo (mapa, pontos e aves).
- A identidade visual segue como base o jogo que o cliente já usa no lodge.
- O jogo é para um jogador por partida.

**Dependências:** Épico 2 (mapa de cada site) · Épico 6 (Dificuldade e Plataforma).

### HU 01 — Tela inicial e seleção do site
> **Como** um jogador hospedado no lodge,
> **eu quero** escolher em qual site de observação vou jogar (Ninho das Aves, Recanto ou Refúgio),
> **para que** eu explore no jogo as trilhas e as aves do lugar onde estou ou vou estar.

**Entregável:** tela inicial do jogo com seleção do site.

**Critérios de aceitação**
- [ ] A tela inicial exibe a opção de começar o jogo.
- [ ] O jogador escolhe entre Ninho das Aves, Recanto e Refúgio.
- [ ] Cada site carrega o seu próprio mapa, pontos de observação e aves.
- [ ] A tela segue a identidade visual do jogo atual do cliente.

### HU 02 — Perfil do jogador e escolha de público
> **Como** um jogador,
> **eu quero** criar meu perfil e indicar se sou criança ou observador adulto,
> **para que** o jogo se adapte ao meu nível e registre minhas conquistas.

**Entregável:** criação de perfil do jogador com escolha de público.

**Critérios de aceitação**
- [ ] O jogador informa um nome ou apelido.
- [ ] O jogador escolhe o público: criança ou observador adulto.
- [ ] O perfil guarda o álbum e a pontuação do jogador.
- [ ] O público escolhido define a dificuldade inicial.

---

## Épico 2: Mapa Real das Trilhas

Módulo que monta o cenário do jogo a partir dos mapas reais de cada site, com as trilhas e os pontos de observação (plataformas, comedouros, bebedouros de beija-flor e hides) levantados pelo topógrafo, além de elementos como pontes, pedras, lagos e rios.

**Objetivos de negócio**
- Substituir o cenário fictício do protótipo pelo ambiente real do lodge, para que o jogador se localize e reconheça os lugares.
- Criar um diferencial: um jogo que representa a vida real das trilhas do Altos de Lumiar.

**Restrições e regras globais**
- Cada site (Ninho das Aves, Recanto e Refúgio) tem seu próprio mapa.
- As coordenadas e os nomes dos pontos vêm do material do cliente (corrigido com o André).
- O uso da localização real do jogador ainda está em avaliação.

**Dependências:** mapa com trilhas e pontos de observação enviado pelo cliente · Épico 1.

### HU 03 — Mapa do site com trilhas e pontos de observação
> **Como** um jogador,
> **eu quero** ver o mapa real do site com as trilhas e os pontos de observação,
> **para que** eu reconheça os lugares do lodge e saiba por onde caminhar.

**Entregável:** mapa jogável de cada site, montado com as coordenadas do topógrafo.

**Critérios de aceitação**
- [ ] O mapa exibe todas as trilhas do site escolhido.
- [ ] O mapa exibe plataformas, comedouros, bebedouros de beija-flor e hides nas posições reais.
- [ ] O mapa inclui elementos do ambiente, como pontes, pedras, lagos e rios.
- [ ] Os pontos usam os nomes corrigidos pelo cliente.
- [ ] Existe um mapa para cada site: Ninho das Aves, Recanto e Refúgio.

### HU 04 — Localização do jogador no mapa *(em avaliação)*
> **Como** um jogador que está nas trilhas do lodge,
> **eu quero** que o personagem acompanhe a minha localização real no mapa,
> **para que** o jogo represente o caminho que estou fazendo de verdade.

**Entregável:** posicionamento do jogador no mapa via localização do dispositivo.

**Critérios de aceitação**
- [ ] O jogo pede permissão para usar a localização do dispositivo.
- [ ] Com a permissão, o personagem acompanha a posição do jogador no mapa.
- [ ] Sem a permissão ou fora do lodge, o jogo funciona no modo de caminhada virtual.
- [ ] A funcionalidade usa a internet disponível nos sites (Starlink).

---

## Épico 3: Mascote e Modo Passeio

Módulo central do jogo, baseado no modo Passeio do protótipo: um mascote animado caminha pelas trilhas, chega aos pontos de observação, sinaliza a presença de aves e usa o binóculo para revelá-las.

**Objetivos de negócio**
- Entregar o modo de jogo de maior interesse do cliente.
- Tornar a experiência envolvente e próxima de uma caminhada real de observação.

**Restrições e regras globais**
- O personagem é um mascote animado, não um boneco quadrado.
- As aves aparecem de acordo com o ambiente (ex.: martim-pescador perto da água).
- Partidas pensadas para durar de 10 a 15 minutos.

**Dependências:** Épico 2 · Épico 4 · Épico 5.

### HU 05 — Mascote animado caminhando pela trilha
> **Como** um jogador,
> **eu quero** controlar um mascote animado que caminha pelas trilhas do mapa,
> **para que** eu tenha a sensação de fazer uma caminhada de observação de aves.

**Entregável:** personagem mascote animado com movimentação pelas trilhas.

**Critérios de aceitação**
- [ ] O personagem é um mascote animado (não um boneco quadrado).
- [ ] O personagem se move apenas pelas trilhas do mapa.
- [ ] A animação de caminhada é contínua e fluida.
- [ ] O visual do mascote segue a identidade do jogo atual do cliente.

### HU 06 — Interação com os pontos de observação
> **Como** um jogador,
> **eu quero** que o mascote chegue e interaja com os pontos de observação,
> **para que** eu viva os momentos reais do passeio, como subir numa plataforma ou parar num comedouro.

**Entregável:** interações do mascote com plataformas, comedouros, bebedouros, hides, lagos e rios.

**Critérios de aceitação**
- [ ] Ao chegar a uma plataforma, o mascote sobe nela.
- [ ] Ao chegar a um comedouro ou hide, o mascote para ou senta para observar.
- [ ] Perto de lagos e rios, o mascote se aproxima da água.
- [ ] Cada ponto mostra seu nome ao ser alcançado.

### HU 07 — Sinalização de ave e uso do binóculo
> **Como** um jogador,
> **eu quero** que o mascote sinalize quando houver uma ave por perto e use o binóculo para revelá-la,
> **para que** eu viva o momento de encontrar uma ave, como numa observação real.

**Entregável:** sinalização de ave próxima e animação do binóculo revelando a ave.

**Critérios de aceitação**
- [ ] Um sinal aparece sobre o mascote quando há uma ave por perto.
- [ ] O jogador aciona o binóculo e o mascote faz a animação de observar.
- [ ] A ave aparece após o uso do binóculo e abre a etapa de identificação.
- [ ] O jogador pode ignorar a ave e continuar o passeio.

---

## Épico 4: Identificação e Registro de Aves

Módulo em que o jogador identifica a ave revelada (pela silhueta e pelo canto), aprende uma curiosidade sobre ela, a registra no álbum de conquistas e compara seu desempenho no ranking global.

**Objetivos de negócio**
- Garantir o caráter educativo do jogo: reconhecer aves, hábitos e comportamentos.
- Permitir que o guia retome nas trilhas o que o jogador viu no jogo.
- Estimular a competição saudável sem exigir partidas simultâneas.

**Restrições e regras globais**
- O jogador tem até três tentativas por ave.
- O canto da ave funciona como dica.
- Cada ave identificada é registrada no álbum.
- Ranking global no lugar de partidas com vários jogadores ao mesmo tempo.

**Dependências:** Épico 3 · Épico 5 (fotos, cantos e curiosidades).

### HU 08 — Identificação da ave por silhueta e canto
> **Como** um jogador,
> **eu quero** identificar a ave encontrada pela silhueta e pelo canto,
> **para que** eu aprenda a reconhecer as aves que posso ver nas trilhas.

**Entregável:** tela de identificação com silhueta, canto como dica e opções de resposta.

**Critérios de aceitação**
- [ ] A tela exibe a silhueta da ave e opções de resposta.
- [ ] O jogador pode ouvir o canto da ave como dica.
- [ ] O jogador tem até três tentativas por ave.
- [ ] Ao acertar, o jogador ganha pontos e a ave é revelada com foto.
- [ ] O jogador pode seguir para a próxima ave ou voltar ao passeio.

### HU 09 — Curiosidades e comportamento da ave
> **Como** um jogador,
> **eu quero** ver uma curiosidade sobre a ave depois de responder,
> **para que** eu aprenda sobre hábitos alimentares e comportamentos e possa reconhecê-los na trilha.

**Entregável:** card de curiosidade exibido após a identificação.

**Critérios de aceitação**
- [ ] Após a resposta, o jogo mostra uma curiosidade ou comportamento da ave.
- [ ] O conteúdo inclui hábito alimentar quando houver.
- [ ] As curiosidades vêm do material fornecido pelo cliente.
- [ ] O card pode ser fechado para continuar o passeio.

### HU 10 — Álbum, conquistas e ranking
> **Como** um jogador,
> **eu quero** guardar as aves que identifiquei em um álbum e ver minha posição no ranking,
> **para que** eu acompanhe meu progresso e me sinta motivado a encontrar mais aves.

**Entregável:** álbum de aves com conquistas e ranking global de jogadores.

**Critérios de aceitação**
- [ ] O álbum mostra as aves do site, com as já identificadas destacadas.
- [ ] Cada ave identificada gera uma conquista no perfil do jogador.
- [ ] O ranking global lista os jogadores que mais acertaram aves.
- [ ] O ranking é atualizado ao fim de cada partida.

---

## Épico 5: Catálogo de Aves por Ponto

Módulo que define quais aves podem aparecer em cada ponto de observação de cada site, com base na indicação do cliente, e a probabilidade de cada uma aparecer.

**Objetivos de negócio**
- Trocar as 12 aves genéricas do protótipo pelas aves reais da região.
- Aproximar o jogo da realidade: aves mais raras são mais difíceis de encontrar.

**Restrições e regras globais**
- As aves de cada ponto são indicadas pelo cliente (ex.: araçari-poca, araçari-banana e tucano-de-bico-preto nas plataformas e comedouros).
- Cada ave tem foto, silhueta, canto e curiosidades.

**Dependências:** lista de aves por ponto enviada pelo cliente · Épico 2.

### HU 11 — Aves prováveis por ponto de observação
> **Como** um jogador,
> **eu quero** encontrar em cada ponto as aves que realmente aparecem ali,
> **para que** o jogo me prepare para o que posso ver nas trilhas do lodge.

**Entregável:** cadastro das aves por ponto de observação de cada site.

**Critérios de aceitação**
- [ ] Cada ponto de observação tem sua lista de aves prováveis, indicada pelo cliente.
- [ ] Cada ave tem nome, foto, silhueta, canto e curiosidades.
- [ ] As aves aparecem de acordo com o ambiente (ex.: martim-pescador perto da água).
- [ ] As 12 aves genéricas do protótipo são substituídas pelas aves da região.

### HU 12 — Raridade e probabilidade de aparecimento
> **Como** um jogador,
> **eu quero** que as aves mais raras sejam mais difíceis de encontrar,
> **para que** o jogo seja parecido com a realidade e encontrar uma ave rara seja uma conquista.

**Entregável:** regra de probabilidade de aparecimento por ave e por ponto.

**Critérios de aceitação**
- [ ] Cada ave tem um nível de raridade (comum, incomum, rara).
- [ ] A chance de aparecer em um ponto segue a raridade da ave.
- [ ] Aves comuns de alta probabilidade aparecem com frequência.
- [ ] Aves raras aparecem poucas vezes e contam mais no álbum.

---

## Épico 6: Dificuldade e Plataforma

Módulo que ajusta a dificuldade do jogo ao público (crianças hospedadas e observadores adultos) e define como o jogo é disponibilizado: versão mais simples no site do lodge e versão mais completa como aplicativo.

**Objetivos de negócio**
- Atender crianças (principalmente em dias de chuva) e observadores experientes com o mesmo jogo.
- Fazer o jogo participar da recapitulação do dia entre os grupos e a equipe do lodge.
- Levar ao cliente as duas opções de plataforma, com orçamento dos três jogos nas versões web e aplicativo.

**Restrições e regras globais**
- A dificuldade sobe com o nível escolhido.
- O modo adulto tem partidas de 10 a 15 minutos e aves mais difíceis.
- A versão web precisa ser leve; a versão 3D funciona melhor como aplicativo.
- A definição da plataforma depende da reunião com o cliente (até 04/12).

**Dependências:** Épico 1 · Épico 5.

### HU 13 — Níveis de dificuldade e modo observador adulto
> **Como** um jogador (criança ou observador adulto),
> **eu quero** escolher o nível de dificuldade do jogo,
> **para que** o desafio combine com o que eu já sei sobre aves.

**Entregável:** seleção de dificuldade e modo adulto com partidas curtas.

**Critérios de aceitação**
- [ ] O jogador escolhe entre os níveis fácil, médio e difícil.
- [ ] Quanto maior o nível, mais difíceis as aves e menos dicas disponíveis.
- [ ] O modo observador adulto tem partidas de 10 a 15 minutos.
- [ ] O modo adulto inclui aves menos comuns que o grupo pode ter visto no dia.

### HU 14 — Versões web e aplicativo
> **Como** um hóspede do lodge,
> **eu quero** acessar o jogo pelo site do lodge ou baixar o aplicativo,
> **para que** eu jogue da forma mais prática para mim.

**Entregável:** versão web simplificada e versão aplicativo completa (3D), conforme decisão do cliente.

**Critérios de aceitação**
- [ ] A versão web roda no site do lodge sem instalação.
- [ ] A versão aplicativo pode ser baixada e oferece a experiência mais completa (3D).
- [ ] As duas versões usam o mesmo conteúdo de mapas e aves.
- [ ] A plataforma final é definida com o cliente na reunião até 04/12.
