# Missão Respeito — Game Combate ao Bullying e ao Cyberbullying

Game do álbum **Combate ao Bullying e ao Cyberbullying** (pasta `game/`). Usa as figurinhas (`../figurinhas/`), os dados (`../album-data.js`) e o logo do álbum. Cada fase vencida manda a figurinha para o álbum **uma única vez**; repetir fases, o desafio do dia e os baús ficam só na coleção do game.

**Idealização, projeto pedagógico e desenvolvimento:** Prof. Carlos André Tavares de Lima — cincoregioes@gmail.com

## O que há no game
- **18 fases**, 3 por página do álbum, cada uma com uma **mini-história** (caso com nomes fictícios) contada pelo mascote **Gentil**.
- **Peças-valores:** Respeito ⭐, Empatia ❤️, Amizade 🤝, Diálogo 💬, Proteção 🛡️ e Paz 🕊️.
- **Obstáculos com sentido:**
  - nuvens de ofensa 💢 (somem com combinações ao lado);
  - corrente do silêncio ⛓️ (prende uma peça até ela ser combinada);
  - **celular com mensagem ofensiva 📱**: se o aluno não desligar nenhum na jogada, ele "viraliza" e contamina uma peça vizinha.
- **Peças especiais** (sempre brilhando): foguete (4 em linha), bomba (L ou T), **X** (4 em quadrado ou quadrado + 1: limpa as duas diagonais) e arco-íris (5 em linha). Câmera lenta nos combos, frases empilhadas, estrelas e jogadas bônus.
- **Blocos de palavras que ferem** 🧱 (apelido, deboche, ameaça…): quebram com 3 combinações ao lado.
- **Barreiras** 🎀 (faixas escuras com medo, silêncio, vergonha…): fixas no tabuleiro; cada combinação ao lado quebra um bloco da ponta da faixa, que encurta até sumir; as peças descem para o espaço aberto.
- **Painel de evolução da fase**: objetivos com o que falta e barra de progresso.
- **Menu ⚙️ na fase**: música, efeitos, vibração, velocidade (1x, 2x, 5x), volume, pausa, como jogar e sair (com confirmação Sim/Não).
- **Situação-problema** no fim de cada fase, com **explicação** depois da resposta (certa ou errada). As perguntas erradas voltam com mais frequência.
- **Temas para revisar:** no mapa, a lista das perguntas erradas, com a resposta certa e a explicação.
- **Desafio do dia:** uma fase diferente a cada dia (igual para toda a turma no mesmo dia). Vencer pela primeira vez no dia dá +1 de cada reforço; o mapa mostra a sequência de dias.
- **Área do professor** (botão 👩‍🏫 na tela inicial, protegida por senha numérica): fases, estrelas, figurinhas, % de acerto, acertos por tema, perguntas com mais erros, botão para copiar o relatório e para zerar o progresso do aparelho.
- **Reforços:** 🔨 martelo, 🚀 foguete → (linha), 🚀 foguete ↑ (coluna), 🔀 misturar, 🌈 arco-íris (transforma uma peça em arco-íris) e 🔄 trocar (troca duas peças vizinhas sem gastar jogada). O reforço fica aceso até ser usado; tocar de novo cancela sem gastar.
- **Baú diário:** abre uma vez por dia, sempre com 1 arco-íris e mais 2 reforços.
- **Supercombo** (cascata x5 ou duas especiais trocadas entre si): +1 arco-íris, uma vez por fase. Cascatas x4 e x7 dão +1 reforço.
- **Sequência de vitórias:** 2ª vitória seguida 🔨; 3ª 🔨+🚀; 4ª 🚀↑+🔀; 5ª 🌈+🔄; 6ª 🚀+🚀↑+🔀; 7ª **baú cheio** (reforços de todos os tipos + 2 figurinhas novas). Perder, reiniciar ou sair de uma fase já começada zera a sequência.
- **Tela de resultado** a cada vitória: estrelas, pontos, desempenho (jogadas, maior cascata, especiais, obstáculos), tudo o que ganhou e a escada da sequência com o próximo prêmio.
- **Coleção das 36 figurinhas**: ao vencer, a figurinha voa para a coleção.
- **Cenário ilustrado** para cada página (sala de aula, pátio, redes sociais, biblioteca, quadra e praça da paz).
- **Sons:** música de fundo, efeitos do game original, sons de combo, de reforço, de fogos e de resposta certa/errada. Painel com volume da música, volume dos efeitos, vibração no celular e botão para desligar todo o som.
- **Certificado de Embaixador(a) do Respeito** ao concluir as 18 fases.
- **Funciona sem internet** junto com o álbum (no site, pelo `service-worker.js` do álbum; no app Android, os arquivos vêm dentro do aplicativo).
- **Celular em pé ou deitado:** em pé, as partes ficam empilhadas; deitado, o game usa 3 colunas compactas com o tabuleiro inteiro na tela.

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | Telas do game |
| `style.css` | Visual |
| `game.js` | Motor do jogo, fases, mascote, cenários, desafio do dia e área do professor |
| `config-game.js` | Liga o game ao álbum (caminho das figurinhas e do logo) e guarda a configuração opcional do painel dos professores |
| `perguntas-game.js` | As mesmas perguntas do álbum com alternativas equilibradas (as erradas têm tamanho e estilo parecidos com a certa) |
| `explicacoes.js` | Explicação de cada situação-problema, na mesma ordem das perguntas de `perguntas-game.js` |
| `audio/` | `fundo.mp3` (música), `acerto.mp3`, `click.mp3`, `ofensa.mp3`, `bomba.mp3`, `combo-medio.mp3`, `combo-grande.mp3`, `reforco.mp3`, `fogos.mp3`, `resposta-certa.mp3`, `resposta-errada.mp3` |

## Como editar
- **Fases** (jogadas, objetivos, obstáculos, formato do tabuleiro e mini-história): lista `FASES` no início de `game.js`.
- **Perguntas do game:** `perguntas-game.js` (a certa é sempre a primeira da lista; o game embaralha). A explicação fica na mesma posição em `explicacoes.js`.
- **Depois de publicar uma atualização**, aumente o número de `CACHE` no `service-worker.js` da raiz do álbum. O app Android é gerado sozinho pelo GitHub a cada envio (aba Actions) e publicado em Releases.

## Painel dos professores (opcional)
Em `config-game.js`, preencha `CB_GAME_SUPABASE` com a mesma `url` e chave pública do `supabase-config.js` para registrar as fases vencidas no painel.

## Sobre os dados
O progresso, os acertos e a senha do professor ficam salvos **no navegador do aparelho** (não há servidor). Em computadores compartilhados, use um perfil de navegador por aluno ou zere o progresso pela área do professor entre um aluno e outro.
