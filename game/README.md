# Missão Respeito — Game Combate ao Bullying e ao Cyberbullying

Game do álbum **Combate ao Bullying e ao Cyberbullying** (pasta `game/`), feito com Phaser.

**Idealização, projeto pedagógico e desenvolvimento:** Prof. Carlos André Tavares de Lima — cincoregioes@gmail.com

## O que há no game
- **36 fases**, 6 por página do álbum, cada uma com uma mini-história e uma situação-problema.
- **Peças-valores:** Respeito ⭐, Empatia ❤️, Amizade (anéis), Diálogo 💬, Proteção 🛡️ e Paz (pomba com ramo de oliveira).
- **Obstáculos:** nuvens de ofensa, correntes do silêncio, celulares com mensagem ofensiva e barreiras do medo (faixas com palavras, uma letra por bloco).
- **Peças especiais:** foguete (4 em linha), bomba (L ou T), X (quadrado 2×2) e arco-íris (5 em linha).
- **Tela cheia:** jogadas e pontos de um lado, tabuleiro no centro, figurinha sendo revelada e reforços do outro lado.
- **Narração do Gentil** com voz gravada (ElevenLabs, voz Nassif; uso educacional, sem fins comerciais).
- **Dica** depois de 3 segundos sem jogar, mostrando uma jogada possível de cada vez.
- **Reforços** limitados a 10 de cada.
- **Jogadas de cada fase** calibradas por simulação (centenas de partidas por fase).
- **Integração com o álbum:** a primeira vitória em cada fase manda a figurinha da fase para o álbum (uma única vez, mesma regra do game antigo).

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O game completo (código, telas, dados das fases e falas do Gentil) |
| `conteudo/audio/` | Músicas e efeitos sonoros |
| `../figurinhas/` | As figurinhas são as mesmas do álbum |

Funciona sem internet junto com o álbum (`service-worker.js` do álbum) e dentro do app Android.
