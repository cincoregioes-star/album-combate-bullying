/* ============================================================
   MISSÃO RESPEITO — Game Combate ao Bullying e ao Cyberbullying
   Idealização e desenvolvimento: Prof. Carlos André Tavares de Lima
   Versão independente do álbum (3.0)
   ============================================================ */
(function () {
"use strict";

/* ---------------- Dados do álbum ---------------- */
const INFO = window.ALBUM_INFO || {};
const FIGS = (typeof FIGURINHAS !== "undefined" ? FIGURINHAS : []);
const PAGS = (typeof PAGINAS !== "undefined" ? PAGINAS : []);
const SIMS = window.CB_SIMULADOS || [];
const DESAFIO = window.CB_DESAFIO || [];
const figInfo = n => FIGS.find(f => f.numero === n) || { numero: n, titulo: "Figurinha " + n };
const pagInfo = p => PAGS.find(x => x.pagina === p) || { pagina: p, titulo: "Página " + p, texto: "", atitude: "" };
const ATIVO = p => (window.__ATIVOS && window.__ATIVOS[p]) || p; // versão de arquivo único
/* Dentro do álbum (pasta game/), o config-game.js define CB_MODO_ALBUM e aponta para as figurinhas e o logo do álbum. */
const MODO_ALBUM = !!window.CB_MODO_ALBUM;
const FIG_BASE = window.CB_FIG_BASE || "figurinhas/";
const LOGO = window.CB_LOGO || "logo-projeto.svg";
const figSrc = n => ATIVO(`${FIG_BASE}${String(n).padStart(2, "0")}.webp`);
const pad = n => String(n).padStart(2, "0");

/* ---------------- Peças: os valores ---------------- */
const PECAS = [
  { nome: "Respeito", ico: "⭐" },
  { nome: "Empatia",  ico: "❤️" },
  { nome: "Amizade",  ico: "🤝" },
  { nome: "Diálogo",  ico: "💬" },
  { nome: "Proteção", ico: "🛡️" },
  { nome: "Paz",      ico: "🕊️" }
];
const ELOGIOS = ["Boa atitude!", "Empatia em ação!", "Isso é respeito!", "Rede de proteção!", "Ninguém fica sozinho!", "Cultura de paz!", "Que time!", "Coragem!"];

/* ---------------- Fases ----------------
   objetivos: {t:"coletar", p:índice da peça, n} | {t:"ofensa"} | {t:"corrente"} | {t:"celular"}
   ofensas: nuvens de ofensa no início (hp = golpes para sumir)
   correntes: peças presas pela "corrente do silêncio"
   celulares: celulares com mensagem ofensiva; se o aluno não acertar nenhum na jogada, um deles se espalha
   caso: mini-história mostrada antes da fase (nomes fictícios) */
const L = {
  cheio:   ["11111111","11111111","11111111","11111111","11111111","11111111","11111111","11111111"],
  cantos:  ["01111110","11111111","11111111","11111111","11111111","11111111","11111111","01111110"],
  oval:    ["00111100","01111110","11111111","11111111","11111111","11111111","01111110","00111100"],
  ilhas:   ["11111111","11100111","11100111","11111111","11111111","11100111","11100111","11111111"],
  cruz:    ["00111100","00111100","11111111","11111111","11111111","11111111","00111100","00111100"],
  ponte:   ["11100111","11100111","11111111","11111111","11111111","11111111","11100111","11100111"],
  coracao: ["01100110","11111111","11111111","11111111","11111111","01111110","00111100","00011000"],
  diamante:["00011000","00111100","01111110","11111111","11111111","01111110","00111100","00011000"],
  janelas: ["11111111","10011001","11111111","11111111","11111111","11111111","10011001","11111111"],
  escada:  ["11110000","11111000","11111100","11111111","11111111","00111111","00011111","00001111"],
  tela:    ["01111110","01111110","11111111","11111111","11111111","11111111","01111110","01111110"],
  roda:    ["00111100","01111110","11100111","11000011","11000011","11100111","01111110","00111100"]
};
/* Barreiras cor-de-rosa (fixas): cada dígito é quantos golpes a barreira aguenta.
   As peças passam por trás delas; quando a barreira some, a casa abre e as peças descem para ela. */
/* Faixas: cada letra é UMA faixa inteira e reta (a, b). A faixa carrega uma palavra grande
   e vai encurtando pelas pontas, um pedaço por combinação, até sumir. */
const BARREIRAS = {
  faixa:   ["........","........","........",".aaaaaa.","........","........","........","........"],
  baixa:   ["........","........","........","........","........",".aaaaaa.","........","........"],
  ponte:   ["........","........","........","aaaaaaaa","........","........","........","........"],
  dupla:   ["........","........","aaaa....","........","........","....bbbb","........","........"],
  tubos:   [".a....b.",".a....b.",".a....b.",".a....b.",".a....b.",".a....b.","........","........"],
  muralha: ["........","........","..a..b..","..a..b..","..a..b..","..a..b..","..a..b..","..a..b.."]
};
const PALAVRAS_BARREIRA = ["Medo", "Silêncio", "Vergonha", "Culpa", "Segredo", "Solidão", "Tristeza", "Isolar", "Raiva", "Ódio"];
const PALAVRAS_BLOCO = ["Apelido", "Deboche", "Ameaça", "Xingar", "Fofoca", "Insulto", "Boato", "Zoação", "Exclusão", "Humilhar", "Ofensa", "Ódio"];
const contarBarreira = F => F.barreira ? BARREIRAS[F.barreira].join("").split("").filter((x, i) => /[a-z]/.test(x) && L[F.layout].join("")[i] === "1").length : 0;
const FASES = [
  // Página 1 — O que é bullying
  { pag: 1, nome: "Brincadeira ou bullying?", jog: 22, tipos: 5, layout: "cheio",
    caso: "Todo recreio, um grupo imita o jeito de falar do Davi. Ele ri junto, mas passa o resto da tarde calado. Brincadeira só é brincadeira quando todos se divertem.",
    obj: [{ t: "coletar", p: 0, n: 15 }, { t: "coletar", p: 1, n: 15 }] },
  { pag: 1, nome: "Palavras que ferem", jog: 22, tipos: 5, layout: "cheio", barreira: "baixa",
    caso: "Na sala, a Carol escuta todo dia o mesmo xingamento quando passa. Palavras também machucam. Derrube a faixa das palavras que ferem, um bloco de cada vez!",
    obj: [{ t: "barreira" }, { t: "coletar", p: 2, n: 12 }] },
  { pag: 1, nome: "Autor, alvo e espectador", jog: 22, tipos: 5, layout: "cantos", ofensas: 6, hp: [1, 1],
    caso: "Na fila da cantina, a Bia é empurrada de novo. Muita gente vê e ninguém faz nada. O espectador também pode mudar essa história.",
    obj: [{ t: "ofensa" }, { t: "coletar", p: 1, n: 18 }] },
  { pag: 1, nome: "Quebrando o silêncio", jog: 24, tipos: 5, layout: "cheio", barreira: "faixa",
    caso: "O Nico vê o colega ser humilhado e fica calado por medo. O silêncio protege quem agride. Derrube a barreira do medo, um bloco de cada vez!",
    obj: [{ t: "barreira" }, { t: "coletar", p: 0, n: 14 }] },
  { pag: 1, nome: "A culpa não é de quem sofre", jog: 24, tipos: 5, layout: "ilhas", correntes: 6,
    caso: "Dizem que a Júlia \"pede\" para ser zoada porque é tímida. Ninguém merece ser agredido. Quebre as correntes do silêncio que prendem quem sofre.",
    obj: [{ t: "corrente" }, { t: "coletar", p: 3, n: 16 }] },
  { pag: 1, nome: "Repetição machuca", jog: 26, tipos: 5, layout: "cheio", barreira: "dupla", ofensas: 3, hp: [1, 1],
    caso: "Uma \"zoeira\" de vez em quando virou rotina contra a Sofia. É a repetição que transforma a agressão em bullying.",
    obj: [{ t: "barreira" }, { t: "ofensa" }] },
  // Página 2 — Formas de bullying
  { pag: 2, nome: "Apelido não é nome", jog: 26, tipos: 5, layout: "oval", ofensas: 6, hp: [1, 1],
    caso: "O Pedro tem nome, mas a turma insiste em chamá-lo por um apelido que ele odeia. Palavras repetidas para ferir também são bullying.",
    obj: [{ t: "ofensa" }, { t: "coletar", p: 3, n: 18 }] },
  { pag: 2, nome: "Boato tem pernas curtas", jog: 26, tipos: 5, layout: "cheio", barreira: "ponte", correntes: 3,
    caso: "Inventaram uma fofoca sobre o Gabriel e ela correu a escola inteira. Espalhar boato também é bullying.",
    obj: [{ t: "barreira" }, { t: "corrente" }] },
  { pag: 2, nome: "Preconceito não é piada", jog: 31, tipos: 6, layout: "ilhas", correntes: 5,
    caso: "Fazem piadas com o cabelo crespo da Ana todos os dias. Quando o ataque mira quem a pessoa é, além de bullying é discriminação.",
    obj: [{ t: "corrente" }, { t: "coletar", p: 2, n: 18 }] },
  { pag: 2, nome: "Ameaça não é brincadeira", jog: 28, tipos: 6, layout: "cheio", barreira: "faixa", correntes: 4,
    caso: "\"Se contar, vai ver só!\" O Léo recebe ameaças na saída da escola. Ameaçar é violência e precisa ser contado a um adulto.",
    obj: [{ t: "barreira" }, { t: "corrente" }] },
  { pag: 2, nome: "Ninguém fica de fora", jog: 28, tipos: 6, layout: "janelas", ofensas: 6, hp: [1, 1], correntes: 5,
    caso: "A turma combinou de não deixar o Lucas entrar em nenhum grupo de trabalho. Excluir de propósito também é bullying.",
    obj: [{ t: "ofensa" }, { t: "corrente" }] },
  { pag: 2, nome: "Empurrão não é carinho", jog: 30, tipos: 6, layout: "cheio", barreira: "muralha", ofensas: 4, hp: [1, 1],
    caso: "Na fila, sempre sobra um empurrão \"sem querer\" para a Duda. Agressão física, mesmo pequena, é bullying quando se repete.",
    obj: [{ t: "barreira" }, { t: "ofensa" }] },
  // Página 3 — Cyberbullying
  { pag: 3, nome: "A tela não protege quem agride", jog: 26, tipos: 5, layout: "tela", celulares: 3,
    caso: "Um vídeo do Caio tropeçando caiu no grupo da turma e não para de ser repassado. Desligue os celulares com mensagens ofensivas antes que se espalhem!",
    obj: [{ t: "celular" }, { t: "coletar", p: 4, n: 18 }] },
  { pag: 3, nome: "Print não é desculpa", jog: 27, tipos: 5, layout: "cheio", barreira: "ponte", celulares: 2,
    caso: "Tiraram print de uma conversa da Lara e espalharam no grupo. Expor a intimidade de alguém é cyberbullying.",
    obj: [{ t: "barreira" }, { t: "celular" }] },
  { pag: 3, nome: "Perfil falso tem dono", jog: 27, tipos: 6, layout: "ponte", celulares: 4, ofensas: 5, hp: [1, 1],
    caso: "Alguém criou um perfil falso para zombar da Marina. Perfil falso pode ser rastreado e denunciado.",
    obj: [{ t: "celular" }, { t: "ofensa" }] },
  { pag: 3, nome: "Grupo que exclui", jog: 30, tipos: 6, layout: "cheio", barreira: "tubos", celulares: 3,
    caso: "Criaram um grupo da turma \"sem o Davi\" só para falar mal dele. Excluir no mundo digital também machuca.",
    obj: [{ t: "barreira" }, { t: "celular" }] },
  { pag: 3, nome: "Pense antes de postar", jog: 30, tipos: 6, layout: "cheio", celulares: 5, correntes: 5,
    caso: "Antes de repassar aquele meme sobre um colega, pergunte: é verdade? É gentil? É necessário?",
    obj: [{ t: "celular" }, { t: "corrente" }] },
  { pag: 3, nome: "Comentário anônimo", jog: 32, tipos: 6, layout: "cheio", barreira: "tubos", celulares: 2,
    caso: "Num app de perguntas anônimas, a Bruna recebe comentários cruéis sobre a aparência. Anonimato não apaga a responsabilidade.",
    obj: [{ t: "barreira" }, { t: "celular" }] },
  // Página 4 — Sinais e consequências
  { pag: 4, nome: "Sinais de alerta", jog: 30, tipos: 6, layout: "janelas", ofensas: 7, hp: [1, 2],
    caso: "O Rafa vive com \"dor de barriga\" na hora de vir para a escola e já não senta com ninguém. Fique atento aos sinais.",
    obj: [{ t: "ofensa" }, { t: "coletar", p: 1, n: 20 }, { t: "coletar", p: 4, n: 20 }] },
  { pag: 4, nome: "Medo de ir à escola", jog: 30, tipos: 6, layout: "cheio", barreira: "baixa", correntes: 5,
    caso: "O Enzo inventa desculpas para faltar e chora antes da aula. O medo de ir à escola é um sinal sério.",
    obj: [{ t: "barreira" }, { t: "corrente" }] },
  { pag: 4, nome: "No lugar do outro", jog: 31, tipos: 6, layout: "coracao", correntes: 8,
    caso: "Imagine chegar todo dia à escola com medo. Empatia é tentar sentir o que o outro sente.",
    obj: [{ t: "corrente" }, { t: "coletar", p: 1, n: 24 }] },
  { pag: 4, nome: "Notas que despencam", jog: 33, tipos: 6, layout: "cheio", barreira: "baixa", ofensas: 4, hp: [1, 2],
    caso: "As notas da Clara despencaram desde que começaram as zoações. O bullying afeta o aprendizado e a autoestima.",
    obj: [{ t: "barreira" }, { t: "ofensa" }] },
  { pag: 4, nome: "Pedir ajuda é coragem", jog: 33, tipos: 6, layout: "cantos", correntes: 7, ofensas: 4, hp: [1, 1],
    caso: "A Lívia tem vergonha de contar o que está sofrendo. Pedir ajuda não é fraqueza: é coragem.",
    obj: [{ t: "corrente" }, { t: "ofensa" }] },
  { pag: 4, nome: "Ninguém merece ficar sozinho", jog: 32, tipos: 6, layout: "cheio", barreira: "dupla", ofensas: 5, hp: [1, 2],
    caso: "O Samuel passa o recreio sozinho no canto do pátio. Um convite para sentar junto pode mudar o dia de alguém.",
    obj: [{ t: "barreira" }, { t: "ofensa" }, { t: "coletar", p: 2, n: 16 }] },
  // Página 5 — Rede de proteção
  { pag: 5, nome: "Espectador que age", jog: 29, tipos: 6, layout: "escada", ofensas: 9, hp: [1, 2], celulares: 3,
    caso: "Começou uma briga no pátio e já tem gente filmando. Não faça plateia: não filme, não compartilhe e chame um adulto.",
    obj: [{ t: "ofensa" }, { t: "celular" }] },
  { pag: 5, nome: "Não compartilhe", jog: 31, tipos: 6, layout: "cheio", barreira: "dupla", celulares: 4,
    caso: "Um vídeo humilhante chegou no seu celular. Quem não repassa quebra a corrente do cyberbullying.",
    obj: [{ t: "barreira" }, { t: "celular" }] },
  { pag: 5, nome: "Rede de proteção", jog: 30, tipos: 6, layout: "cheio", ofensas: 8, hp: [1, 2], correntes: 6,
    caso: "Professores, família, coordenação e colegas: quando todos se unem, quem sofre não fica sozinho.",
    obj: [{ t: "ofensa" }, { t: "corrente" }, { t: "coletar", p: 4, n: 22 }] },
  { pag: 5, nome: "Conte para um adulto", jog: 32, tipos: 6, layout: "cheio", barreira: "faixa", correntes: 6,
    caso: "A Helena juntou coragem e contou tudo à coordenadora. Adultos de confiança são parte da rede de proteção.",
    obj: [{ t: "barreira" }, { t: "corrente" }] },
  { pag: 5, nome: "Denunciar é proteger", jog: 30, tipos: 6, layout: "tela", celulares: 5, correntes: 5,
    caso: "O Téo recebe mensagens de ameaça toda noite. Guardar provas, bloquear, denunciar e contar a um adulto é o caminho.",
    obj: [{ t: "celular" }, { t: "corrente" }] },
  { pag: 5, nome: "Família por perto", jog: 34, tipos: 6, layout: "cheio", barreira: "ponte", correntes: 5,
    caso: "Os pais do Miguel perceberam a mudança e conversaram com a escola. Família e escola juntas protegem melhor.",
    obj: [{ t: "barreira" }, { t: "corrente" }] },
  // Página 6 — Escola que protege
  { pag: 6, nome: "Combinados de convivência", jog: 30, tipos: 6, layout: "diamante", ofensas: 7, hp: [1, 2], correntes: 4,
    caso: "A turma vai criar seus combinados de convivência. Regras construídas por todos são respeitadas por todos.",
    obj: [{ t: "ofensa" }, { t: "corrente" }, { t: "coletar", p: 5, n: 18 }] },
  { pag: 6, nome: "Respeito às diferenças", jog: 34, tipos: 6, layout: "cheio", barreira: "tubos", ofensas: 6, hp: [1, 2],
    caso: "Na feira cultural, cada estudante mostrou um pouco da sua história. As diferenças enriquecem a turma.",
    obj: [{ t: "barreira" }, { t: "ofensa" }] },
  { pag: 6, nome: "Roda de diálogo", jog: 37, tipos: 6, layout: "roda", ofensas: 7, hp: [1, 2], correntes: 5,
    caso: "Depois de um conflito, a turma senta em roda para conversar, ouvir e reparar o dano. Diálogo reconstrói a convivência.",
    obj: [{ t: "ofensa" }, { t: "corrente" }] },
  { pag: 6, nome: "Reparar o dano", jog: 34, tipos: 6, layout: "cheio", barreira: "faixa", ofensas: 5, hp: [1, 2],
    caso: "Quem agrediu pediu desculpas e ajudou a desfazer o boato. Reconhecer o erro e reparar o dano também educa.",
    obj: [{ t: "barreira" }, { t: "ofensa" }] },
  { pag: 6, nome: "Cultura de paz", jog: 36, tipos: 6, layout: "oval", ofensas: 8, hp: [1, 2], correntes: 4, celulares: 3,
    caso: "Quase lá! Espalhe respeito pela escola inteira: desfaça as ofensas, quebre o silêncio e desligue as mensagens de ódio.",
    obj: [{ t: "ofensa" }, { t: "corrente" }, { t: "celular" }, { t: "coletar", p: 5, n: 18 }] },
  { pag: 6, nome: "Missão Respeito cumprida", jog: 38, tipos: 6, layout: "cheio", barreira: "muralha", ofensas: 6, hp: [1, 2], correntes: 4, celulares: 2,
    caso: "Missão final! Derrube as últimas barreiras do medo e mostre que, na nossa escola, o respeito vence.",
    obj: [{ t: "barreira" }, { t: "ofensa" }, { t: "corrente" }, { t: "celular" }] }
];
const CORES_PAG = { 1: "#2563eb", 2: "#db2777", 3: "#7c3aed", 4: "#ea580c", 5: "#059669", 6: "#0891b2" };
const N = 8;

/* ---------------- Progresso salvo ---------------- */
const KEY = "cb_missao_respeito_v2";
const save = carregar();
function carregar() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const v = Object.assign({ nome: "", estrelas: {}, recordes: {}, colecao: [], boosters: { martelo: 2, foguete: 1, mistura: 2, arco: 1, coluna: 1, troca: 1 }, sequencia: 0, melhorSequencia: 0, bauDiario: "", velocidade: 1, som: true, musica: true, mudo: false, volMusica: 0.4, volEfeitos: 0.8, vibrar: true, certificado: false, pin: "" }, s);
  if (!v.fases18) { v.estrelas = {}; v.recordes = {}; v.fases18 = true; v.fases36 = true; } // versões antigas recomeçam o mapa (a coleção é mantida)
  if (!v.fases36) { // 18 -> 36 fases: cada fase antiga vai para a nova posição (página p, posição 1, 3 ou 5) e mantém estrelas e recorde
    const novo = j => Math.floor(j / 3) * 6 + (j % 3) * 2, mover = o => { const r = {}; Object.keys(o || {}).forEach(j => { if (+j < 18) r[novo(+j)] = o[j]; }); return r; };
    v.estrelas = mover(v.estrelas); v.recordes = mover(v.recordes);
    try { const pr = JSON.parse(localStorage.getItem("cb_missao_fases_premiadas") || "[]"); if (Array.isArray(pr)) localStorage.setItem("cb_missao_fases_premiadas", JSON.stringify(pr.filter(j => j < 18).map(novo))); } catch (e) {}
    v.fases36 = true;
  }
  v.perguntas = v.perguntas || {}; v.diario = v.diario || {};
  if (v.boosters.arco === undefined) v.boosters.arco = 1; // reforço novo: arco-íris
  if (v.boosters.coluna === undefined) v.boosters.coluna = 1; // reforço novo: foguete para cima
  if (v.boosters.troca === undefined) v.boosters.troca = 1; // reforço novo: trocar peças
  if (![1, 2, 5].includes(v.velocidade)) v.velocidade = 1;
  v.sequencia = v.sequencia || 0; v.melhorSequencia = v.melhorSequencia || 0;
  if (!v.musicaPadrao) { v.musica = true; v.musicaPadrao = true; } // música ligada por padrão (versões antigas salvaram desligada)
  return v;
}
function salvar() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------------- Utilidades ---------------- */
const $ = id => document.getElementById(id);
let VEL = 1, LENTO = 1;
/* Velocidade do jogo (1x, 2x ou 5x): encurta as esperas e as animações das peças */
function aplicarVelocidade() {
  VEL = 1 / (save.velocidade || 1);
  document.documentElement.style.setProperty("--vel", VEL);
}
const wait = ms => new Promise(r => setTimeout(r, ms * VEL * LENTO));
const dormir = ms => new Promise(r => setTimeout(r, ms)); // espera "crua" (já calculada com VEL e LENTO)
/* Câmera lenta nos combos: tudo fica ~60% mais lento, sem exagero */
function cameraLenta(ligar) {
  LENTO = ligar ? 1.6 : 1;
  $("tabuleiro").classList.toggle("lento", ligar);
  document.body.classList.toggle("camera-lenta", ligar);
}
const rnd = n => Math.floor(Math.random() * n);
const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const idx = (r, c) => r * N + c;
const rowOf = i => Math.floor(i / N), colOf = i => i % N;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

/* ---------------- Som (sintetizado, sem arquivos) ---------------- */
let ac = null;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === "suspended") ac.resume(); return ac; }
const efeitosLigados = () => save.som && !save.mudo && save.volEfeitos > 0;
function tom(freq, dur = 0.12, tipo = "sine", vol = 0.18, atraso = 0) {
  if (!efeitosLigados()) return; const a = ctx(); if (!a) return;
  vol = Math.max(0.0002, vol * save.volEfeitos);
  const t = a.currentTime + atraso, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur = 0.3, vol = 0.2, f = 1200) {
  if (!efeitosLigados()) return; const a = ctx(); if (!a) return;
  vol *= save.volEfeitos;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  fl.type = "bandpass"; fl.frequency.value = f; g.gain.value = vol; s.buffer = b;
  s.connect(fl).connect(g).connect(a.destination); s.start();
}
/* Áudios do game original do álbum + fogos do fim de fase */
const ARQ = { acerto: "audio/acerto.mp3", ofensa: "audio/ofensa.mp3", fogos: "audio/fogos.mp3", clique: "audio/click.mp3", bomba: "audio/bomba.mp3", certa: "audio/resposta-certa.mp3", errada: "audio/resposta-errada.mp3",
  comboMedio: "audio/combo-medio.mp3", comboGrande: "audio/combo-grande.mp3", reforco: "audio/reforco.mp3" };
const BUF = {};
Object.keys(ARQ).forEach(k => { const a = new Audio(ATIVO(ARQ[k])); a.preload = "auto"; BUF[k] = a; });
let ultimoArq = {};
/* No celular, vários <audio> tocando juntos (acerto + combo + explosões) estouram o limite do aparelho
   e alguns sons simplesmente não saem. Por isso os efeitos tocam pelo WebAudio, com os arquivos já
   decodificados na memória: sem limite de sons simultâneos e sem atraso. O <audio> fica só de reserva. */
const BUFAU = {}; let carregandoBuf = false;
const DUR_MAX = { bomba: 2.4, fogos: 6, comboGrande: 4 }; // corta a cauda longa das explosões
function carregarBuffers() {
  const a = ctx(); if (!a || carregandoBuf) return; carregandoBuf = true;
  Object.keys(ARQ).forEach(k => {
    fetch(ATIVO(ARQ[k])).then(r => r.arrayBuffer())
      .then(b => new Promise((ok, erro) => { const p = a.decodeAudioData(b, ok, erro); if (p && p.then) p.then(ok, erro); }))
      .then(buf => { BUFAU[k] = buf; }).catch(() => {});
  });
}
function tocarArq(k, vol = 0.8, vel = 1, intervalo = 0) {
  if (!efeitosLigados()) return;
  const agora = performance.now();
  if (intervalo && agora - (ultimoArq[k] || 0) < intervalo) return;
  ultimoArq[k] = agora;
  const a = ctx();
  if (a && !carregandoBuf) carregarBuffers();
  if (a && a.state === "running" && BUFAU[k]) {
    try {
      const src = a.createBufferSource(), g = a.createGain(), t = a.currentTime;
      src.buffer = BUFAU[k]; src.playbackRate.value = vel;
      const v = Math.min(1, vol * save.volEfeitos); g.gain.setValueAtTime(v, t);
      src.connect(g).connect(a.destination); src.start(t);
      const max = DUR_MAX[k];
      if (max && BUFAU[k].duration / vel > max) { g.gain.setValueAtTime(v, t + max - 0.4); g.gain.linearRampToValueAtTime(0.0001, t + max); try { src.stop(t + max + 0.05); } catch (e) {} }
      return;
    } catch (e) {}
  }
  try {
    const el = BUF[k].cloneNode(); el.volume = Math.min(1, vol * save.volEfeitos);
    el.preservesPitch = false; el.mozPreservesPitch = false; el.webkitPreservesPitch = false;
    el.playbackRate = vel; el.play().catch(() => {});
  } catch (e) {}
}
const SOM = {
  clique: () => tocarArq("clique", 0.8, 1, 60),
  troca: () => tocarArq("clique", 0.7, 1, 60),
  arco: () => tocarArq("bomba", 0.95, 1, 300),
  erro: () => tocarArq("errada", 0.6, 1, 300), // mesmo som de erro dos simulados do álbum
  acerto: combo => tocarArq("acerto", 0.9, 1 + Math.min(combo - 1, 6) * 0.07),
  especial: () => tocarArq("bomba", 0.7, 1.15, 120), // foguetes: explosão
  estouroFoguete: () => tocarArq("bomba", 0.45, 1.35, 140),
  bomba: () => tocarArq("bomba", 1, 0.95, 150), // peça-bomba (anel brilhante): explosão de verdade
  ofensa: () => tocarArq("ofensa", 0.8, 1, 250),
  fogos: () => tocarArq("fogos", 0.9),
  respostaCerta: () => tocarArq("certa", 1),
  comboMedio: () => tocarArq("comboMedio", 0.85, 1, 800),
  comboGrande: () => tocarArq("comboGrande", 0.9, 1, 1500),
  reforco: () => tocarArq("reforco", 0.85, 1, 300),
  respostaErrada: () => tocarArq("errada", 1),
  corrente: () => { tom(1400, 0.05, "square", 0.06); tom(1800, 0.06, "square", 0.05, 0.04); },
  vitoria: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tom(f, 0.25, "triangle", 0.18, i * 0.11)),
  derrota: () => [392, 330, 262].forEach((f, i) => tom(f, 0.3, "sine", 0.15, i * 0.16)),
  estrela: i => tom(880 + i * 220, 0.25, "triangle", 0.18)
};
/* ---------- Música de fundo: toca SÓ durante a fase ----------
   UMA música por fase: fase 1 → música 1, fase 2 → música 2 ... (depois da 10ª, recomeça a lista).
   Cada fase nova começa a sua música do início; dentro da fase ela fica repetindo.
   Se o jogador pausar, desligar o som ou sair do app no meio da fase, a música CONTINUA de onde parou. */
let musicaFade = null, ultimoSalvarMusica = 0;
// 1 fundo original · 2 Christmas Background · 3 The Measured Result · 4 The Map Unfolds · 5 Sertão dos Pequenos
// 6 Tropical Quest Run · 7 Puzzle Pop Bouncers · 8 Sertão Flash Groove · 9 Quarter Past Nine · 10 Heroic Adventure Theme
const MUSICAS = ["audio/fundo.mp3"].concat([2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `audio/fundo-${n}.mp3`));
const musicaPermitida = () => save.musica && !save.mudo && save.volMusica > 0;
const dentroDaFase = () => !!(G && !G.terminou && !G.pausado && $("telaJogo").classList.contains("ativa") && !document.hidden);
const faixaDaFase = () => G && G.diario ? new Date().getDate() % MUSICAS.length : ((G && G.n) || 0) % MUSICAS.length;
function musicaDaNovaFase() { // chamada ao começar (ou recomeçar) uma fase
  const f = faixaDaFase(); save.musicaPos = { f, t: 0 }; salvar();
  const m = $("musica"); clearInterval(musicaFade);
  if (!m.paused) m.pause();
  if (m.dataset.faixa === MUSICAS[f]) { try { m.currentTime = 0; } catch (e) {} }
}
const posMusica = () => { if (!save.musicaPos || typeof save.musicaPos.f !== "number") save.musicaPos = { f: 0, t: 0 }; return save.musicaPos; };
/* A faixa é carregada inteira na memória (blob): assim dá para continuar do ponto salvo em qualquer lugar
   (site com cache offline, app do celular e arquivo único), onde o <audio> nem sempre consegue "pular" no arquivo. */
const BLOB_MUSICA = {};
function blobDaFaixa(faixa) {
  if (!BLOB_MUSICA[faixa]) BLOB_MUSICA[faixa] = fetch(ATIVO(faixa)).then(r => { if (!r.ok && r.status !== 0) throw 0; return r.blob(); })
    .then(b => URL.createObjectURL(b)).catch(() => { delete BLOB_MUSICA[faixa]; return ATIVO(faixa); });
  return BLOB_MUSICA[faixa];
}
async function prepararFaixa() {
  const m = $("musica"), p = posMusica(), faixa = MUSICAS[p.f % MUSICAS.length];
  m.loop = true; // a música da fase fica repetindo até a fase acabar
  if (m.dataset.faixa === faixa) return;
  m.dataset.faixa = faixa;
  const url = await blobDaFaixa(faixa);
  if (m.dataset.faixa !== faixa) return; // trocou de faixa enquanto carregava
  const t = p.t || 0;
  m.src = url;
  if (t > 0) await new Promise(ok => {
    const pular = () => { try { if (!m.duration || t < m.duration - 1) m.currentTime = t; } catch (e) {} ok(); };
    if (m.readyState >= 1) pular(); else { m.addEventListener("loadedmetadata", pular, { once: true }); m.load(); setTimeout(ok, 4000); }
  });
}
function guardarPosicaoMusica() {
  const m = $("musica"); if (!m.dataset.faixa || !m.currentTime || m.dataset.faixa !== MUSICAS[posMusica().f % MUSICAS.length]) return;
  posMusica().t = Math.floor(m.currentTime * 10) / 10; salvar();
}
function instalarSequenciaMusical() {
  const m = $("musica"); m.loop = true;
  m.addEventListener("timeupdate", () => { const agora = Date.now(); if (agora - ultimoSalvarMusica > 3000) { ultimoSalvarMusica = agora; guardarPosicaoMusica(); } });
  window.addEventListener("pagehide", guardarPosicaoMusica);
  document.addEventListener("visibilitychange", () => { if (document.hidden) guardarPosicaoMusica(); });
}
function fadeMusica(alvo, ms, fim) {
  const m = $("musica"); clearInterval(musicaFade);
  const ini = m.volume, passos = Math.max(1, Math.round(ms / 50)); let k = 0;
  musicaFade = setInterval(() => { k++; m.volume = Math.max(0, Math.min(1, ini + (alvo - ini) * k / passos)); if (k >= passos) { clearInterval(musicaFade); if (fim) fim(); } }, 50);
}
async function tocarMusicaFase() { // continua a sequência de onde parou (não volta ao começo)
  const m = $("musica");
  if (!musicaPermitida() || !dentroDaFase()) return;
  await prepararFaixa();
  if (!musicaPermitida() || !dentroDaFase()) return;
  if (!m.paused && m.volume >= save.volMusica - 0.01) return;
  m.volume = 0;
  const p = m.play(); if (p && p.catch) p.catch(() => {});
  fadeMusica(save.volMusica, 900);
}
function pararMusica(suave = true) {
  const m = $("musica");
  if (m.paused) { clearInterval(musicaFade); guardarPosicaoMusica(); return; }
  if (!suave) { clearInterval(musicaFade); m.pause(); guardarPosicaoMusica(); return; }
  fadeMusica(0, 700, () => { m.pause(); guardarPosicaoMusica(); });
}
function atualizarMusica() {
  const m = $("musica");
  if (musicaPermitida() && dentroDaFase()) { if (m.paused) tocarMusicaFase(false); else { clearInterval(musicaFade); m.volume = save.volMusica; } }
  else pararMusica(false);
  const tudoMudo = save.mudo || (!save.som && !save.musica);
  $("btnMudoInicio").classList.toggle("desligado", tudoMudo);
  atualizarMenuConfig();
  $("btnMudoInicio").textContent = tudoMudo ? "🔇 Som desligado" : "🔊 Som ligado";
  // painel de volume
  $("chkMusica").checked = save.musica; $("chkEfeitos").checked = save.som; $("chkVibrar").checked = save.vibrar !== false;
  $("volMusica").value = Math.round(save.volMusica * 100); $("volEfeitos").value = Math.round(save.volEfeitos * 100);
  $("txtVolMusica").textContent = Math.round(save.volMusica * 100) + "%";
  $("txtVolEfeitos").textContent = Math.round(save.volEfeitos * 100) + "%";
  $("painelSom").classList.toggle("mudo", !!save.mudo);
  $("btnMudoPainel").textContent = save.mudo ? "🔊 Ligar o som" : "🔇 Desligar todo o som";
}
/* ---------- Menu de configurações ⚙️ (dentro da fase) ---------- */
function atualizarMenuConfig() {
  const off = { musica: !save.musica || save.mudo, efeitos: !save.som || save.mudo, vibrar: save.vibrar === false };
  document.querySelectorAll("#menuConfig button").forEach(b => {
    const k = b.dataset.c;
    if (k in off) { b.classList.toggle("off", off[k]); b.setAttribute("aria-checked", !off[k]); }
  });
  const v = $("mcVel"); if (v) v.textContent = (save.velocidade || 1) + "x";
}
function abrirMenuConfig(abrir) {
  const m = $("menuConfig"), b = $("btnConfig");
  const aberto = abrir === undefined ? m.classList.contains("escondido") : abrir;
  m.classList.toggle("escondido", !aberto); b.classList.toggle("aberto", aberto); b.setAttribute("aria-expanded", aberto);
  if (aberto) atualizarMenuConfig();
}
function confirmarSair() {
  if (!G) return;
  G.pausado = true; pararMusica();
  abrirModal(`
    <h2>Sair da fase?</h2>
    <p>O progresso desta fase será perdido.</p>
    ${save.sequencia > 0 && G.jogou ? `<p class="aviso-seq">🔥 Sua sequência de <b>${save.sequencia} ${save.sequencia === 1 ? "vitória" : "vitórias"}</b> volta a zero.</p>` : ""}
    <div class="modal-botoes">
      <button class="btn btn-grande btn-perigo" id="sairSim">Sim, sair</button>
      <button class="btn btn-grande btn-amarelo" id="sairNao">Não, continuar jogando</button>
    </div>`);
  $("sairNao").onclick = fecharModal; // fecharModal tira a pausa e a música volta
  $("sairSim").onclick = () => {
    if (G.jogou && !G.terminou) registrarDerrota();
    G.pausado = false; G.terminou = true;
    $("modal").classList.add("escondido");
    irPara("telaMapa");
  };
  $("sairNao").focus();
}
function instalarMenuConfig() {
  $("btnConfig").onclick = e => { e.stopPropagation(); SOM.clique(); abrirMenuConfig(); };
  document.addEventListener("pointerdown", e => { if (!e.target.closest(".config-wrap")) abrirMenuConfig(false); });
  document.querySelectorAll("#menuConfig button").forEach(b => b.onclick = e => {
    e.stopPropagation();
    const k = b.dataset.c;
    if (k === "musica") { save.musica = !(save.musica && !save.mudo); if (save.musica) save.mudo = false; salvar(); atualizarMusica(); }
    else if (k === "efeitos") { save.som = !(save.som && !save.mudo); if (save.som) save.mudo = false; salvar(); atualizarMusica(); SOM.clique(); }
    else if (k === "vibrar") { save.vibrar = save.vibrar === false; salvar(); atualizarMenuConfig(); vibrar(60); }
    else if (k === "velocidade") { save.velocidade = { 1: 2, 2: 5, 5: 1 }[save.velocidade || 1]; salvar(); aplicarVelocidade(); atualizarMenuConfig(); SOM.clique(); mensagemCombo("Velocidade " + save.velocidade + "x"); }
    else { abrirMenuConfig(false); if (k === "volume") abrirPainelSom(); else if (k === "pausa") pausa(); else if (k === "ajuda") comoJogar(); else if (k === "sair") confirmarSair(); }
  });
}
function abrirPainelSom() { $("painelSom").classList.remove("escondido"); atualizarMusica(); }
function fecharPainelSom() { $("painelSom").classList.add("escondido"); }
function alternarMudo() { save.mudo = !save.mudo; salvar(); atualizarMusica(); if (!save.mudo) SOM.clique(); }

/* ---------------- Navegação ---------------- */
let telaAnterior = "telaInicio";
function irPara(id) {
  const atual = document.querySelector(".tela.ativa");
  if (atual && atual.id !== "telaColecao") telaAnterior = atual.id;
  document.querySelectorAll(".tela").forEach(t => t.classList.toggle("ativa", t.id === id));
  if (id === "telaMapa") montarMapa();
  if (id === "telaColecao") montarColecao();
  if (id === "telaInicio") atualizarInicio();
  if ((id === "telaMapa" || id === "telaInicio") && save.figPendente) setTimeout(cobrarFigurinhaPendente, 500);
  if (id !== "telaJogo") { pararDica(); pararMusica(); }
  window.scrollTo(0, 0);
}

/* ---------------- Modal ---------------- */
function abrirModal(html, classe = "") {
  $("modalBox").className = "modal-box " + classe;
  $("modalBox").innerHTML = html;
  $("modal").classList.remove("escondido");
}
function fecharModal() {
  $("modal").classList.add("escondido");
  if (G && G.pausado) { G.pausado = false; tocarMusicaFase(false); } // saiu da pausa: a música volta
}

/* ---------------- Partículas e mensagens ---------------- */
function particulas(x, y, ico, qtd = 6) {
  const box = $("particulas");
  if (box.childElementCount > 45) return; // no celular, partículas demais deixam o jogo pesado
  for (let i = 0; i < qtd; i++) {
    const p = document.createElement("span"); p.className = "particula"; p.textContent = ico;
    const ang = Math.random() * Math.PI * 2, dist = 30 + Math.random() * 60;
    p.style.left = x + "px"; p.style.top = y + "px";
    p.style.setProperty("--dx", Math.cos(ang) * dist + "px"); p.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    box.appendChild(p); setTimeout(() => p.remove(), 700 * LENTO);
  }
}
function pontosFlutuantes(x, y, txt) {
  const p = document.createElement("span"); p.className = "pontos-flut"; p.textContent = txt;
  p.style.left = x + "px"; p.style.top = y + "px"; $("particulas").appendChild(p); setTimeout(() => p.remove(), 900 * LENTO * (LENTO > 1 ? 1.1 : 1));
}
/* As frases ficam empilhadas (até 2), meio transparentes, e cada uma dura 2 s */
function mensagemCombo(txt) {
  const box = $("mensagemCombo");
  const m = document.createElement("div"); m.className = "msg"; m.textContent = txt;
  box.appendChild(m);
  while (box.children.length > 2) box.firstChild.remove();
  setTimeout(() => m.remove(), 2000);
}
function confete() {
  const box = $("particulas"), cores = ["#facc15", "#f472b6", "#60a5fa", "#4ade80", "#c084fc", "#fb923c"];
  for (let i = 0; i < 90; i++) {
    const c = document.createElement("i"); c.className = "confete";
    c.style.left = Math.random() * 100 + "vw"; c.style.background = cores[i % cores.length];
    c.style.animationDelay = Math.random() * 0.6 + "s"; c.style.setProperty("--g", (Math.random() * 720 - 360) + "deg");
    box.appendChild(c); setTimeout(() => c.remove(), 3200);
  }
}

/* ============================================================
   MOTOR DO JOGO
   ============================================================ */
let G = null;          // estado da fase atual
let uid = 1;
const els = new Map(); // id -> elemento

function novaPeca(tipo, extra) { return Object.assign({ id: uid++, k: "peca", tipo, esp: null, cor: 0 }, extra || {}); }

function iniciarFase(n, Fx) {
  cameraLenta(false); $("mensagemCombo").innerHTML = "";
  const F = Fx || FASES[n];
  const layout = L[F.layout];
  G = {
    n, F, diario: !!Fx, ativo: layout.join("").split("").map(x => x === "1"), bar: new Array(N * N).fill(null),
    blocosTotal: 0, blocosQuebrados: 0, barreirasTotal: 0, barreirasQuebradas: 0, trocaSel: null,
    grade: new Array(N * N).fill(null), jogadas: F.jog, pontos: 0,
    coletas: new Array(6).fill(0), ofensasTotal: 0, ofensasQuebradas: 0, correntesTotal: 0, correntesQuebradas: 0, celularesQuebrados: 0, celularAtingido: false,
    ocupado: false, sel: null, booster: null, terminou: false, bonusPergunta: false, jogou: false,
    stats: { maiorCascata: 1, especiais: 0, combosEspeciais: 0 }, ganhos: [],
    fig: escolherFigurinha(F.pag), mascara: embaralhar([...Array(28).keys()]), revelados: 0
  };
  const metaPontos = F.jog * 95;
  G.metas = [Math.round(metaPontos * 0.45 / 50) * 50, Math.round(metaPontos / 50) * 50, Math.round(metaPontos * 1.6 / 50) * 50];
  if (F.barreira) {
    const padrao = BARREIRAS[F.barreira].join(""), ini = (((n | 0) * 3) + (Fx ? new Date().getDate() : 0)) % PALAVRAS_BARREIRA.length; G.faixas = {};
    for (let i = 0; i < N * N; i++) if (/[a-z]/.test(padrao[i]) && G.ativo[i]) {
      const id = padrao[i];
      if (!G.faixas[id]) G.faixas[id] = { palavra: PALAVRAS_BARREIRA[(ini + Object.keys(G.faixas).length) % PALAVRAS_BARREIRA.length] };
      G.bar[i] = { faixa: id, hp: 1, max: 1 }; G.ativo[i] = false;
    }
    Object.keys(G.faixas).forEach(id => { const cs = [...padrao].map((x, i) => x === id ? i : -1).filter(i => i >= 0); G.faixas[id].dir = new Set(cs.map(rowOf)).size === 1 ? "h" : "v"; });
    G.barreirasTotal = G.bar.filter(Boolean).length;
  }
  gerarGrade();
  montarTabuleiro();
  montarHud();
  montarFigurinha();
  render(true);
  atualizarHud();
  irPara("telaJogo");
  ajustarTabuleiro(); requestAnimationFrame(ajustarTabuleiro);
  definirCenario(F.pag);
  musicaDaNovaFase();
  tocarMusicaFase(true);
  falarMascote(dicaInicialMascote(), "feliz");
  agendarDica();
}

function escolherFigurinha(pag) {
  const daPagina = FIGS.filter(f => f.pagina === pag).map(f => f.numero);
  const noAlbum = albumLer();
  const faltamAlbum = noAlbum ? daPagina.filter(x => { const r = noAlbum.album[albumId(x)]; return !r || (!r.colada && !Number(r.quantidade || 0)); }) : [];
  if (faltamAlbum.length) return faltamAlbum[rnd(faltamAlbum.length)];
  const faltam = daPagina.filter(x => !save.colecao.includes(x));
  const lista = faltam.length ? faltam : daPagina;
  return lista.length ? lista[rnd(lista.length)] : 1;
}

function tipoAleatorio() { return rnd(G.F.tipos); }

function gerarGrade() {
  const F = G.F;
  for (let tent = 0; tent < 200; tent++) {
    for (let i = 0; i < N * N; i++) {
      if (!G.ativo[i]) { G.grade[i] = null; continue; }
      let t, guard = 0;
      do { t = tipoAleatorio(); guard++; } while (guard < 20 && criaTrinca(i, t));
      G.grade[i] = novaPeca(t);
    }
    const livres = embaralhar(G.grade.map((x, i) => x ? i : -1).filter(i => i >= 0));
    let k = 0;
    // ofensas preferem as linhas de cima/meio, longe da última linha
    const nOf = F.ofensas || 0;
    const candOf = livres.filter(i => rowOf(i) < N - 1);
    for (let j = 0; j < nOf && k < candOf.length; j++, k++) {
      const hp = F.hp ? F.hp[0] + rnd(F.hp[1] - F.hp[0] + 1) : 1;
      G.grade[candOf[k]] = { id: uid++, k: "ofensa", hp };
    }
    for (let j = 0; j < (F.blocos || 0) && k < candOf.length; j++, k++) G.grade[candOf[k]] = { id: uid++, k: "bloco", hp: 3, palavra: PALAVRAS_BLOCO[(j + rnd(PALAVRAS_BLOCO.length)) % PALAVRAS_BLOCO.length] };
    const candCel = candOf.slice(k).filter(i => rowOf(i) > 0);
    for (let j = 0; j < (F.celulares || 0) && j < candCel.length; j++) G.grade[candCel[j]] = { id: uid++, k: "celular", hp: 1 };
    const resto = livres.filter(i => G.grade[i] && G.grade[i].k === "peca");
    embaralhar(resto);
    for (let j = 0; j < (F.correntes || 0) && j < resto.length; j++) G.grade[resto[j]].cor = 1;
    if (encontrarGrupos().length === 0 && haJogada()) break;
  }
  G.ofensasTotal = G.grade.filter(x => x && x.k === "ofensa").length;
  G.blocosTotal = G.grade.filter(x => x && x.k === "bloco").length;
  G.correntesTotal = G.grade.filter(x => x && x.cor).length;
}
function criaTrinca(i, t) {
  const r = rowOf(i), c = colOf(i), g = G.grade;
  const igual = j => g[j] && g[j].k === "peca" && g[j].tipo === t;
  if (c >= 2 && igual(idx(r, c - 1)) && igual(idx(r, c - 2))) return true;
  if (r >= 2 && igual(idx(r - 1, c)) && igual(idx(r - 2, c))) return true;
  if (r >= 1 && c >= 1 && igual(idx(r - 1, c - 1)) && igual(idx(r - 1, c)) && igual(idx(r, c - 1))) return true; // quadrado 2x2
  return false;
}

/* ---------- Tamanho do tabuleiro ----------
   No computador, o tabuleiro é medido para caber inteiro na altura da janela
   (descontando o placar de cima), em qualquer tela de notebook. */
const LAYOUT_CELULAR = "(orientation:portrait) and (max-width:1100px), (max-width:560px)";
function ajustarTabuleiro() {
  const tab = $("tabuleiro");
  if (!tab || !$("telaJogo").classList.contains("ativa")) return;
  if (matchMedia(LAYOUT_CELULAR).matches) { tab.style.removeProperty("--tam"); return; }
  const jogo = document.querySelector(".jogo"), cs = getComputedStyle(jogo);
  const padV = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), padH = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  const hud = document.querySelector(".hud").offsetHeight;
  const curto = innerHeight < 560; // celular deitado
  const lados = curto ? 130 + 150 : innerWidth >= 1100 ? 2 * 220 : 2 * 200;
  const altura = innerHeight - padV - hud - 10;
  const largura = innerWidth - padH - lados - 2 * parseFloat(cs.columnGap || 18);
  const tam = Math.max(180, Math.floor(Math.min(altura, largura, 720) * 0.965)); // folga para o zoom da câmera lenta
  tab.style.setProperty("--tam", tam + "px");
}
addEventListener("resize", () => ajustarTabuleiro());
addEventListener("orientationchange", () => setTimeout(ajustarTabuleiro, 250));

/* ---------- Desenho ---------- */
function montarTabuleiro() {
  const tab = $("tabuleiro");
  tab.innerHTML = "";
  els.clear();
  const fundo = document.createElement("div"); fundo.className = "casas";
  for (let i = 0; i < N * N; i++) {
    const c = document.createElement("div");
    c.className = "casa" + (G.ativo[i] || G.bar[i] ? ((rowOf(i) + colOf(i)) % 2 ? " escura" : "") : " vazia");
    fundo.appendChild(c);
  }
  tab.appendChild(fundo);
  const camada = document.createElement("div"); camada.className = "pecas"; camada.id = "camadaPecas";
  tab.appendChild(camada);
  const cb = document.createElement("div"); cb.className = "barreiras"; cb.id = "camadaBarreiras";
  tab.appendChild(cb);
  renderBarreiras();
  document.documentElement.style.setProperty("--cor-pag", CORES_PAG[G.F.pag]);
}

function render(inicial = false) {
  const camada = $("camadaPecas");
  const vivos = new Set();
  G.grade.forEach((it, i) => {
    if (!it) return;
    vivos.add(it.id);
    let el = els.get(it.id);
    const r = rowOf(i), c = colOf(i);
    if (!el) {
      el = document.createElement("div");
      el.dataset.id = it.id;
      camada.appendChild(el);
      els.set(it.id, el);
      const r0 = inicial ? r - N : (it.de !== undefined ? it.de : r);
      el.style.setProperty("--r", r0); el.style.setProperty("--c", c);
      if (inicial) el.style.transitionDuration = "0.45s"; // todas as colunas caem juntas, reto de cima para baixo
      void el.offsetWidth;
      delete it.de;
    }
    el.style.setProperty("--r", r); el.style.setProperty("--c", c);
    desenharPeca(el, it, i);
  });
  for (const [id, el] of els) if (!vivos.has(id)) { el.remove(); els.delete(id); }
  if (inicial) setTimeout(() => els.forEach(e => e.style.transitionDuration = ""), 700);
}
function desenharPeca(el, it, i) {
  let cls = "peca";
  if (it.k === "celular") {
    cls += " celular" + (it.novo ? " novo" : "");
    const html = `<span class="ico">📱</span><i class="alerta-cel">!</i>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  } else if (it.k === "bloco") {
    cls += " bloco hp" + it.hp;
    const html = `<span class="bloco-txt">${esc(it.palavra)}</span><i class="rachado"></i>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  } else if (it.k === "ofensa") {
    cls += " ofensa hp" + it.hp;
    const html = `<span class="ico">💢</span><i class="vida">${it.hp}</i>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  } else {
    cls += " t" + it.tipo;
    if (it.esp) cls += " esp-" + it.esp;
    if (it.cor) cls += " presa";
    const ico = it.esp === "arco" ? "🌈" : PECAS[it.tipo].ico;
    const html = `<span class="ico">${ico}</span>` + (it.esp === "rh" || it.esp === "rv" ? `<i class="seta"></i>` : "") + (it.esp === "bomba" ? `<i class="aura"></i>` : "") + (it.esp === "x" ? `<i class="xis"></i>` : "") + (it.esp ? `<i class="brilho-esp"></i>` : "") + (it.cor ? `<i class="corrente"></i><i class="cadeado">🔒</i>` : "");
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
  }
  if (G.sel === i) cls += " selecionada";
  ["pop", "dica", "bate", "nao", "mistura", "espalha"].forEach(k => { if (el.classList.contains(k)) cls += " " + k; });
  if (el.className !== cls) el.className = cls;
}
/* Barreiras: faixas cor-de-rosa com palavras. Ficam por cima das peças (as peças passam por trás). */
function renderBarreiras() {
  const cb = $("camadaBarreiras"); if (!cb) return;
  const pedacos = {};
  for (let i = 0; i < N * N; i++) { const b = G.bar[i]; if (b) (pedacos[b.faixa] = pedacos[b.faixa] || []).push(i); }
  const vivos = new Set();
  Object.keys(pedacos).forEach(id => {
    const cs = pedacos[id], f = G.faixas[id], rs = cs.map(rowOf), ks = cs.map(colOf);
    const r0 = Math.min(...rs), c0 = Math.min(...ks), len = f.dir === "v" ? Math.max(...rs) - r0 + 1 : Math.max(...ks) - c0 + 1;
    let el = cb.querySelector(`[data-f="${id}"]`);
    if (!el) {
      el = document.createElement("div"); el.dataset.f = id; el.className = "faixa-longa " + f.dir;
      el.style.setProperty("--n", [...f.palavra].length);
      el.innerHTML = `<div class="fl-corpo"><i class="fl-tampa a"></i><b>${esc(f.palavra)}</b><i class="fl-tampa z"></i></div>`;
      cb.appendChild(el);
    }
    el.style.setProperty("--r0", r0); el.style.setProperty("--c0", c0); el.style.setProperty("--len", len);
    vivos.add(id);
  });
  cb.querySelectorAll("[data-f]").forEach(el => { if (!vivos.has(el.dataset.f)) { el.classList.add("some"); el.removeAttribute("data-f"); setTimeout(() => el.remove(), 450); } });
}
/* Faixa = blocos de barreira ligados entre si. Uma combinação ao lado da faixa
   quebra o bloco da PONTA mais próximo; a faixa vai encurtando até desaparecer. */
function faixaDe(i) {
  const id = G.bar[i] && G.bar[i].faixa, r = [];
  for (let x = 0; x < N * N; x++) if (G.bar[x] && G.bar[x].faixa === id) r.push(x);
  return r;
}
function quebrarPontaBarreira(faixa, perto) {
  const naFaixa = new Set(faixa);
  const grau = x => vizinhos(x).filter(v => naFaixa.has(v)).length;
  let pontas = faixa.filter(x => grau(x) <= 1);
  if (!pontas.length) pontas = faixa;
  const dist = x => Math.abs(rowOf(x) - rowOf(perto)) + Math.abs(colOf(x) - colOf(perto));
  const alvo = pontas.reduce((m, x) => dist(x) < dist(m) ? x : m);
  const id = G.bar[alvo].faixa, el = document.querySelector(`#camadaBarreiras [data-f="${id}"]`);
  if (el) { el.classList.remove("bate"); void el.offsetWidth; el.classList.add("bate"); }
  // o pedaço da ponta se solta e some
  const cb = $("camadaBarreiras"), pd = document.createElement("div");
  pd.className = "fl-pedaco " + (G.faixas[id] ? G.faixas[id].dir : "h"); pd.style.setProperty("--r0", rowOf(alvo)); pd.style.setProperty("--c0", colOf(alvo));
  pd.innerHTML = '<div class="fl-corpo"></div>'; if (cb) { cb.appendChild(pd); setTimeout(() => pd.remove(), 600); }
  SOM.ofensa();
  G.bar[alvo] = null; G.ativo[alvo] = true; G.barreirasQuebradas++;
  const p = centroCasa(alvo); particulas(p.x, p.y, "💥", 5);
  setTimeout(renderBarreiras, 120);
  return 90;
}
function elDe(i) { const it = G.grade[i]; return it ? els.get(it.id) : null; }
function centroCasa(i) {
  const tab = $("tabuleiro").getBoundingClientRect(), s = tab.width / N;
  return { x: tab.left + (colOf(i) + 0.5) * s, y: tab.top + (rowOf(i) + 0.5) * s };
}

/* ---------- HUD ---------- */
function montarHud() {
  $("jogoFaseNum").textContent = G.diario ? "📅 Desafio do dia" : "Fase " + (G.n + 1);
  $("jogoFaseNome").textContent = G.F.nome;
  $("missaoObjs").innerHTML = G.F.obj.map((o, k) => `
    <div class="missao-obj" id="mobj${k}" title="${esc(textoObjetivo(o))}">
      <span class="mo-ico">${icoObj(o)}</span><b class="mo-n"></b>
      <i class="mo-barra"><i></i></i>
    </div>`).join("");
  const box = $("hudObjetivos"); box.innerHTML = "";
  G.F.obj.forEach((o, k) => {
    const d = document.createElement("div"); d.className = "obj"; d.id = "obj" + k;
    const ico = icoObj(o);
    d.innerHTML = `<span class="obj-ico">${ico}</span><b class="obj-n"></b>`;
    d.title = textoObjetivo(o);
    box.appendChild(d);
  });
  atualizarBoosters();
}
const icoObj = o => o.t === "coletar" ? PECAS[o.p].ico : o.t === "ofensa" ? "💢" : o.t === "celular" ? "📱" : o.t === "bloco" ? "🧱" : o.t === "barreira" ? "🎀" : "⛓️";
const celularesNaGrade = () => G.grade.filter(x => x && x.k === "celular").length;
function alvoObj(o) { return o.t === "coletar" ? o.n : o.t === "ofensa" ? G.ofensasTotal : o.t === "celular" ? G.celularesQuebrados + celularesNaGrade() : o.t === "bloco" ? G.blocosTotal : o.t === "barreira" ? G.barreirasTotal : G.correntesTotal; }
function feitoObj(o) { return o.t === "coletar" ? G.coletas[o.p] : o.t === "ofensa" ? G.ofensasQuebradas : o.t === "celular" ? G.celularesQuebrados : o.t === "bloco" ? G.blocosQuebrados : o.t === "barreira" ? G.barreirasQuebradas : G.correntesQuebradas; }
function nomeObj(o) { return o.t === "coletar" ? PECAS[o.p].nome + " " + PECAS[o.p].ico : o.t === "ofensa" ? "Nuvens de ofensa 💢" : o.t === "celular" ? "Celulares com mensagem ofensiva 📱" : o.t === "bloco" ? "Blocos de palavras 🧱" : o.t === "barreira" ? "Barreiras 🎀" : "Correntes do silêncio ⛓️"; }
function textoObjetivo(o, F) {
  if (o.t === "coletar") return `Junte ${o.n} peças de ${PECAS[o.p].nome} ${PECAS[o.p].ico}`;
  if (o.t === "ofensa") return `Desfaça ${F ? F.ofensas : G.ofensasTotal} nuvens de ofensa 💢`;
  if (o.t === "celular") return `Desligue todos os celulares com mensagem ofensiva 📱 (eles se espalham!)`;
  if (o.t === "bloco") return `Quebre ${F ? F.blocos : G.blocosTotal} blocos de palavras que ferem 🧱 (3 combinações ao lado de cada um)`;
  if (o.t === "barreira") return `Destrua as faixas de palavras 🎀 (${F ? contarBarreira(F) : G.barreirasTotal} pedaços: cada combinação ao lado quebra a ponta da faixa)`;
  return `Quebre ${F ? F.correntes : G.correntesTotal} correntes do silêncio ⛓️`;
}
function progressoObjetivos() {
  const ps = G.F.obj.map(o => Math.min(1, feitoObj(o) / Math.max(1, alvoObj(o))));
  return ps.reduce((a, b) => a + b, 0) / ps.length;
}
function objetivosCumpridos() { return G.F.obj.every(o => feitoObj(o) >= alvoObj(o)); }
function atualizarHud() {
  $("hudJogadas").textContent = G.jogadas;
  $("hudJogadas").parentElement.classList.toggle("alerta", G.jogadas <= 5);
  if (G.jogadas === 5 && !G.avisou5 && !G.terminou) { G.avisou5 = true; falarMascote("Faltam 5 jogadas! Capricha!", "preocupado"); }
  $("hudPontos").textContent = G.pontos.toLocaleString("pt-BR");
  const max = G.metas[2];
  $("hudEstrelasBarra").style.width = Math.min(100, G.pontos / max * 100) + "%";
  G.metas.forEach((m, k) => { const e = $("m" + (k + 1)); e.style.left = (m / max * 100) + "%"; e.classList.toggle("ok", G.pontos >= m); });
  G.F.obj.forEach((o, k) => {
    const falta = Math.max(0, alvoObj(o) - feitoObj(o)), d = $("obj" + k);
    d.querySelector(".obj-n").textContent = falta === 0 ? "✔" : falta;
    d.classList.toggle("feito", falta === 0);
    const m = $("mobj" + k);
    if (m) {
      const n = m.querySelector(".mo-n"), antes = n.textContent, agora = falta === 0 ? "✔" : String(falta);
      n.textContent = agora; m.classList.toggle("feito", falta === 0);
      m.querySelector(".mo-barra i").style.width = Math.min(100, feitoObj(o) / Math.max(1, alvoObj(o)) * 100) + "%";
      if (antes && antes !== agora) { m.classList.remove("pulsa"); void m.offsetWidth; m.classList.add("pulsa"); }
    }
  });
  atualizarFigurinha();
}
function atualizarBoosters() {
  $("qMartelo").textContent = save.boosters.martelo;
  $("qFoguete").textContent = save.boosters.foguete;
  $("qMistura").textContent = save.boosters.mistura;
  $("qArco").textContent = save.boosters.arco || 0;
  $("qColuna").textContent = save.boosters.coluna || 0;
  $("qTroca").textContent = save.boosters.troca || 0;
  const NOMES = { martelo: "Martelo", foguete: "Foguete →", mistura: "Misturar", arco: "Arco-íris", coluna: "Foguete ↑", troca: "Trocar" };
  document.querySelectorAll(".booster").forEach(b => {
    const k = b.dataset.booster, ativo = !!(G && G.booster === k);
    b.classList.toggle("ativo", ativo);
    b.setAttribute("aria-pressed", ativo);
    b.querySelector("small").textContent = ativo ? "✖ Cancelar" : NOMES[k];
    b.disabled = (save.boosters[k] || 0) <= 0 && !ativo;
  });
  const st = $("statusBooster");
  st.classList.toggle("mirando", !!(G && G.booster));
  st.textContent = G && G.booster
    ? ({ martelo: "🔨 Toque na peça que quer quebrar.", foguete: "🚀 Toque numa peça: a linha inteira será limpa.", mistura: "🔀 Toque no tabuleiro para misturar as peças.", arco: "🌈 Toque numa peça comum para transformá-la em arco-íris.", coluna: "🚀 Toque numa peça: a coluna inteira será limpa (para cima e para baixo).", troca: G.trocaSel === null ? "🔄 Toque na primeira peça que quer trocar." : "🔄 Agora toque numa peça vizinha para trocar (não gasta jogada)." }[G.booster] + " Para desistir, toque de novo no reforço.")
    : "Toque num reforço e depois numa peça.";
  const tab = $("tabuleiro");
  if (tab) { tab.classList.toggle("mirando", !!(G && G.booster)); tab.dataset.reforco = (G && G.booster) || ""; if (!(G && G.booster)) esconderMira(); }
}
/* Mira do reforço: mostra a casa (martelo) ou a linha (foguete) que será atingida */
function mostrarMira(i) {
  let m = $("mira");
  if (!m) { m = document.createElement("div"); m.id = "mira"; m.className = "mira"; $("tabuleiro").appendChild(m); }
  m.className = "mira mira-" + G.booster;
  m.style.setProperty("--r", rowOf(i)); m.style.setProperty("--c", colOf(i));
}
function esconderMira() { const m = $("mira"); if (m) m.remove(); }
function cancelarBooster() { if (G && G.booster) { G.booster = null; G.trocaSel = null; G.sel = null; render(); atualizarBoosters(); SOM.clique(); agendarDica(); } }

/* ---------- Figurinha sendo revelada ---------- */
function montarFigurinha() {
  $("figNumero").textContent = pad(G.fig);
  $("figImg").src = figSrc(G.fig);
  $("figurinha").classList.remove("revelada");
  const m = $("figMascara"); m.innerHTML = "";
  for (let i = 0; i < 28; i++) { const t = document.createElement("i"); t.textContent = "?"; m.appendChild(t); }
}
function atualizarFigurinha(tudo = false) {
  const alvo = tudo ? 28 : Math.floor(progressoObjetivos() * 26);
  const tiles = $("figMascara").children;
  while (G.revelados < alvo) { tiles[G.mascara[G.revelados]].classList.add("sai"); G.revelados++; }
  const pct = Math.round(G.revelados / 28 * 100);
  $("figBarra").style.width = pct + "%";
  $("figPorcento").textContent = pct + "% revelada";
  if (tudo) $("figurinha").classList.add("revelada");
}

/* ---------- Busca de combinações ---------- */
function combinavel(i) { const it = G.grade[i]; return it && it.k === "peca" && it.esp !== "arco"; }
function encontrarGrupos() {
  const g = G.grade, runs = [];
  for (let r = 0; r < N; r++) {
    let c = 0;
    while (c < N) {
      const i = idx(r, c);
      if (!combinavel(i)) { c++; continue; }
      let e = c + 1; while (e < N && combinavel(idx(r, e)) && g[idx(r, e)].tipo === g[i].tipo) e++;
      if (e - c >= 3) runs.push({ d: "h", cells: Array.from({ length: e - c }, (_, k) => idx(r, c + k)) });
      c = e;
    }
  }
  for (let c = 0; c < N; c++) {
    let r = 0;
    while (r < N) {
      const i = idx(r, c);
      if (!combinavel(i)) { r++; continue; }
      let e = r + 1; while (e < N && combinavel(idx(e, c)) && g[idx(e, c)].tipo === g[i].tipo) e++;
      if (e - r >= 3) runs.push({ d: "v", cells: Array.from({ length: e - r }, (_, k) => idx(r + k, c)) });
      r = e;
    }
  }
  // quadrados 2x2 também combinam (e criam a peça X)
  for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) {
    const a = idx(r, c), q = [a, a + 1, a + N, a + N + 1];
    if (q.every(combinavel) && q.every(x => g[x].tipo === g[a].tipo)) runs.push({ d: "q", cells: q });
  }
  // junta runs que se cruzam (L, T, quadrados)
  const grupos = [];
  runs.forEach(run => {
    const hit = grupos.filter(gr => run.cells.some(x => gr.set.has(x)));
    let alvo;
    if (hit.length) { alvo = hit[0]; for (let k = 1; k < hit.length; k++) { hit[k].runs.forEach(x => alvo.runs.push(x)); hit[k].set.forEach(x => alvo.set.add(x)); grupos.splice(grupos.indexOf(hit[k]), 1); } }
    else { alvo = { runs: [], set: new Set() }; grupos.push(alvo); }
    alvo.runs.push(run); run.cells.forEach(x => alvo.set.add(x));
  });
  return grupos;
}
function especialDoGrupo(gr, ancoras) {
  const linhas = gr.runs.filter(r => r.d !== "q");
  const maior = linhas.length ? Math.max(...linhas.map(r => r.cells.length)) : 0;
  const temH = gr.runs.some(r => r.d === "h"), temV = gr.runs.some(r => r.d === "v"), temQ = gr.runs.some(r => r.d === "q");
  let esp = null;
  if (maior >= 5) esp = "arco";
  else if (temH && temV) esp = "bomba";
  else if (maior === 4) esp = linhas.find(r => r.cells.length === 4).d === "h" ? "rh" : "rv";
  else if (temQ) esp = "x"; // quadrado (4 peças) ou quadrado + 1 (5 peças): peça X
  if (!esp) return null;
  let pos = ancoras.find(a => gr.set.has(a));
  if (pos === undefined) {
    if (esp === "bomba") { const hs = new Set(gr.runs.filter(r => r.d === "h").flatMap(r => r.cells)); pos = gr.runs.filter(r => r.d === "v").flatMap(r => r.cells).find(x => hs.has(x)); }
    if (pos === undefined) { const run = gr.runs.reduce((a, b) => b.cells.length > a.cells.length ? b : a); pos = run.cells[Math.floor(run.cells.length / 2)]; }
  }
  if (G.grade[pos] && G.grade[pos].cor) return null;
  return { pos, esp, tipo: G.grade[pos].tipo };
}

/* ---------- Efeitos ---------- */
function vizinhos(i) {
  const r = rowOf(i), c = colOf(i), v = [];
  if (r > 0) v.push(idx(r - 1, c)); if (r < N - 1) v.push(idx(r + 1, c));
  if (c > 0) v.push(idx(r, c - 1)); if (c < N - 1) v.push(idx(r, c + 1));
  return v;
}
function area(i, raio) {
  const r0 = rowOf(i), c0 = colOf(i), out = [];
  for (let r = r0 - raio; r <= r0 + raio; r++) for (let c = c0 - raio; c <= c0 + raio; c++) if (r >= 0 && r < N && c >= 0 && c < N && alcancavel(idx(r, c))) out.push(idx(r, c));
  return out;
}
const alcancavel = i => G.ativo[i] || !!G.bar[i]; // explosões também atingem as barreiras
const linha = r => Array.from({ length: N }, (_, c) => idx(r, c)).filter(alcancavel);
const coluna = c => Array.from({ length: N }, (_, r) => idx(r, c)).filter(alcancavel);
const colunaGravidade = c => Array.from({ length: N }, (_, r) => idx(r, c)).filter(i => G.ativo[i]);
function diagonais(i) {
  const r0 = rowOf(i), c0 = colOf(i), out = [i];
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => { for (let k = 1; k < N; k++) { const r = r0 + dr * k, c = c0 + dc * k; if (r < 0 || r >= N || c < 0 || c >= N) break; if (alcancavel(idx(r, c))) out.push(idx(r, c)); } });
  return out;
}
function tipoMaisComum() {
  const cont = new Array(6).fill(0);
  G.grade.forEach(it => { if (it && it.k === "peca" && it.esp !== "arco") cont[it.tipo]++; });
  return cont.indexOf(Math.max(...cont));
}
function efeito(i, it) {
  if (it.esp === "rh") return linha(rowOf(i));
  if (it.esp === "rv") return coluna(colOf(i));
  if (it.esp === "bomba") return area(i, 1);
  if (it.esp === "x") return diagonais(i);
  if (it.esp === "arco") { const t = tipoMaisComum(); return G.grade.map((x, j) => x && x.k === "peca" && x.tipo === t ? j : -1).filter(j => j >= 0); }
  return [];
}
/* ---------- Disparo em câmera lenta ----------
   Cada especial dispara de uma vez: os foguetes 🚀 atravessam o tabuleiro de um lado ao outro
   e as peças estouram quando o foguete passa por elas (a bomba estoura em anéis, o arco-íris peça por peça). */
const DIRS = { rh: [[0, -1], [0, 1]], rv: [[-1, 0], [1, 0]], x: [[-1, -1], [-1, 1], [1, -1], [1, 1]], bomba: [], bomba2: [], arco: null };
DIRS.cruz = DIRS.rh.concat(DIRS.rv); DIRS.estrela = DIRS.cruz.concat(DIRS.x);
const PASSO_FOGUETE = 80; // ms por casa, na velocidade 1x
function lancarFoguete(i, dr, dc, passo) {
  let k = 0;
  for (;;) { const r = rowOf(i) + dr * (k + 1), c = colOf(i) + dc * (k + 1); if (r < 0 || r >= N || c < 0 || c >= N) break; k++; }
  if (!k) return 0;
  const a = centroCasa(i), s = $("tabuleiro").getBoundingClientRect().width / N, dur = k * passo;
  const f = document.createElement("span"); f.className = "foguete-voa"; f.textContent = "🚀";
  f.style.left = a.x + "px"; f.style.top = a.y + "px"; f.style.fontSize = (s * 0.78) + "px";
  const ang = Math.atan2(dr, dc) * 180 / Math.PI + 45; // o emoji 🚀 aponta para cima-direita
  $("particulas").appendChild(f);
  if (f.animate) f.animate([
    { transform: `translate(-50%,-50%) rotate(${ang}deg) scale(.6)` },
    { transform: `translate(calc(-50% + ${dc * s * 0.6}px), calc(-50% + ${dr * s * 0.6}px)) rotate(${ang}deg) scale(1.1)`, offset: Math.min(0.3, 0.6 / k) },
    { transform: `translate(calc(-50% + ${dc * k * s}px), calc(-50% + ${dr * k * s}px)) rotate(${ang}deg) scale(1)` }
  ], { duration: dur, easing: "linear", fill: "forwards" });
  setTimeout(() => { f.remove(); SOM.estouroFoguete(); const b = centroCasa((rowOf(i) + dr * k) * N + colOf(i) + dc * k); particulas(b.x, b.y, "💥", 3); }, dur + 40);
  return dur;
}
async function onda(origem, casas, dirs, ritmo = 1, protegidos = new Set()) {
  const passo = PASSO_FOGUETE * VEL * LENTO * ritmo;
  let maior = 0;
  (dirs || []).forEach(([dr, dc]) => { maior = Math.max(maior, lancarFoguete(origem, dr, dc, passo)); });
  const dist = j => Math.max(Math.abs(rowOf(j) - rowOf(origem)), Math.abs(colOf(j) - colOf(origem)));
  const passoArco = Math.min(45, 900 / Math.max(1, casas.length)) * VEL * LENTO * ritmo;
  casas.forEach((j, n) => {
    if (protegidos.has(j)) return;
    const d = dirs ? dist(j) * passo * (dirs.length ? 1 : 1.6) : n * passoArco;
    maior = Math.max(maior, d);
    setTimeout(() => {
      const it = G.grade[j], el = it && els.get(it.id); if (!el) return;
      if (it.k === "peca" && !it.esp && !it.cor) el.classList.add("pop");
      else if (it.k !== "peca" || it.cor) { el.classList.remove("bate"); void el.offsetWidth; el.classList.add("bate"); }
    }, d);
  });
  await dormir(maior + 150 * VEL * LENTO * ritmo);
}
function animarEfeito(i, esp, mudo = false) {
  const tab = $("tabuleiro");
  const fx = document.createElement("div"); fx.className = "fx fx-" + esp;
  fx.style.setProperty("--r", rowOf(i)); fx.style.setProperty("--c", colOf(i));
  tab.appendChild(fx); setTimeout(() => fx.remove(), 600);
  if (esp === "x") { const fx2 = document.createElement("div"); fx2.className = "fx fx-x2"; fx2.style.setProperty("--r", rowOf(i)); fx2.style.setProperty("--c", colOf(i)); tab.appendChild(fx2); setTimeout(() => fx2.remove(), 600); }
  if (esp === "arco" || esp === "bomba" || esp === "bomba2") vibrar(50);
  if (esp === "arco") { SOM.arco(); tab.classList.add("treme"); setTimeout(() => tab.classList.remove("treme"), 400); }
  else if (esp === "bomba" || esp === "bomba2") { SOM.bomba(); tab.classList.add("treme"); setTimeout(() => tab.classList.remove("treme"), 400); }
  else if (!mudo) SOM.especial();
}

/* Limpa um conjunto de casas, disparando especiais em cadeia.
   protegidos: casas onde nascerá uma peça especial. adjacentes: casas de combinação (dano às ofensas vizinhas). */
async function limpar(inicial, { protegidos = new Set(), adjacentes = [], combo = 1, disparados = new Set(), ritmo = 1 } = {}) {
  const alvo = new Set(inicial), fila = [...inicial];
  // as especiais disparam UMA DE CADA VEZ, na ordem em que são atingidas
  while (fila.length) {
    const i = fila.shift(), it = G.grade[i];
    if (!it || it.k !== "peca" || !it.esp || it.cor || disparados.has(it.id) || protegidos.has(i)) continue;
    disparados.add(it.id);
    if (ritmo >= 1 && LENTO === 1) cameraLenta(true);
    const casas = efeito(i, it);
    casas.forEach(j => { if (!alvo.has(j)) { alvo.add(j); fila.push(j); } });
    const el = els.get(it.id); if (el) el.classList.add("pop");
    animarEfeito(i, it.esp);
    await onda(i, casas, DIRS[it.esp], ritmo, protegidos);
  }
  adjacentes.forEach(i => vizinhos(i).forEach(j => { const x = G.grade[j]; if ((x && (x.k === "ofensa" || x.k === "celular" || x.k === "bloco")) || G.bar[j]) alvo.add(j); }));

  let ganho = 0, removidos = [];
  const batidasBarreira = [];
  alvo.forEach(i => {
    if (G.bar[i] && !protegidos.has(i)) { batidasBarreira.push(i); return; }
    const it = G.grade[i]; if (!it || protegidos.has(i)) return;
    const el = els.get(it.id), p = centroCasa(i);
    if (it.k === "celular") {
      G.celularesQuebrados++; G.celularAtingido = true; ganho += 80 * combo; removidos.push(i); SOM.ofensa(); particulas(p.x, p.y, "📵", 4);
    } else if (it.k === "bloco") {
      it.hp--; ganho += 30 * combo; SOM.ofensa();
      if (it.hp <= 0) { G.blocosQuebrados++; ganho += 90 * combo; removidos.push(i); particulas(p.x, p.y, "🧱", 5); }
      else if (el) { el.classList.remove("bate"); void el.offsetWidth; el.classList.add("bate"); }
    } else if (it.k === "ofensa") {
      it.hp--; ganho += 20 * combo; SOM.ofensa();
      if (it.hp <= 0) { G.ofensasQuebradas++; ganho += 60 * combo; removidos.push(i); particulas(p.x, p.y, "☁️", 5); }
      else if (el) { el.classList.remove("bate"); void el.offsetWidth; el.classList.add("bate"); }
    } else if (it.cor) {
      it.cor = 0; G.correntesQuebradas++; ganho += 50 * combo; SOM.corrente(); particulas(p.x, p.y, "✨", 5);
    } else {
      G.coletas[it.tipo]++; ganho += (it.esp ? 40 : 10) * combo; removidos.push(i);
      if (Math.random() < 0.5) particulas(p.x, p.y, it.esp === "arco" ? "🌈" : PECAS[it.tipo].ico, 3);
    }
  });
  // barreiras: cada combinação quebra UM bloco da ponta de cada faixa atingida
  const faixasFeitas = new Set();
  batidasBarreira.forEach(i => {
    if (!G.bar[i]) return;
    const faixa = faixaDe(i), chave = Math.min(...faixa);
    if (faixasFeitas.has(chave)) return;
    faixasFeitas.add(chave);
    ganho += quebrarPontaBarreira(faixa, i) * combo;
  });
  removidos.forEach(i => { const el = elDe(i); if (el) el.classList.add("pop"); });
  G.pontos += ganho;
  render();
  await wait(200);
  removidos.forEach(i => { G.grade[i] = null; });
  return { ganho, alvo };
}

/* ---------- Gravidade e reposição ---------- */
async function cair() {
  let moveu = false;
  for (let c = 0; c < N; c++) {
    const casas = colunaGravidade(c);      // de cima para baixo (as peças passam por trás das barreiras)
    const itens = casas.map(i => G.grade[i]).filter(Boolean);
    const vazios = casas.length - itens.length;
    if (!vazios) continue;
    moveu = true;
    const novos = Array.from({ length: vazios }, (_, k) => novaPeca(tipoAleatorio(), { de: -(vazios - k) }));
    [...novos, ...itens].forEach((it, k) => { G.grade[casas[k]] = it; });
  }
  if (moveu) { render(); await wait(300); }
}

/* ---------- Ciclo de resolução ---------- */
async function resolver(ancoras, rapido = false) {
  let combo = 1, nivelSom = 0;
  for (;;) {
    const grupos = encontrarGrupos();
    if (!grupos.length) break;
    const criar = [], protegidos = new Set(), todas = new Set();
    grupos.forEach(gr => {
      gr.set.forEach(x => todas.add(x));
      const e = especialDoGrupo(gr, combo === 1 ? ancoras : []);
      if (e) { criar.push(e); }
    });
    // a casa que vira especial: se a peça antiga já era especial, ela dispara antes
    const disparados = new Set();
    criar.forEach(e => { const it = G.grade[e.pos]; if (!(it && it.esp)) protegidos.add(e.pos); });
    SOM.acerto(combo);
    const { ganho } = await limpar(todas, { protegidos, adjacentes: [...todas], combo, disparados, ritmo: rapido ? 0.28 : 1 });
    // nascem as especiais
    criar.forEach(e => {
      const antigo = G.grade[e.pos];
      if (antigo && antigo.k === "peca" && protegidos.has(e.pos)) { els.get(antigo.id)?.remove(); els.delete(antigo.id); }
      G.grade[e.pos] = novaPeca(e.esp === "arco" ? 0 : e.tipo, { esp: e.esp });
    });
    const centro = centroCasa([...todas][Math.floor(todas.size / 2)]);
    pontosFlutuantes(centro.x, centro.y, "+" + ganho);
    // combinações maiores: som curto nas cascatas x2–x3 (ou ao criar especial), som longo a partir de x4
    if (combo >= 4 && nivelSom < 2) { SOM.comboGrande(); nivelSom = 2; }
    else if ((combo >= 2 || criar.length) && nivelSom < 1) { SOM.comboMedio(); nivelSom = 1; }
    if (combo === 4 || combo === 7) ganharReforcoCombo(combo);
    if (combo === 5) superCombo("Cascata x5");
    G.stats.maiorCascata = Math.max(G.stats.maiorCascata, combo);
    G.stats.especiais += criar.length;
    if (combo >= 2) {
      if (LENTO === 1 && !rapido) cameraLenta(true);
      if (combo === 3) { falarMascote("Uau! Olha essa cascata!", "festa"); vibrar(35); }
      if (combo === 5) { falarMascote("Incrível! Ninguém segura essa turma!", "festa"); vibrar([40, 30, 70]); }
      mensagemCombo(combo >= 4 ? "Cascata x" + combo + "! " + ELOGIOS[rnd(ELOGIOS.length)] : ELOGIOS[rnd(ELOGIOS.length)]);
    }
    render();
    if (combo >= 2) await wait(rapido ? 120 : 360); // um combo de cada vez: pausa para ver o que aconteceu
    if (criar.length) await wait(150);
    await cair();
    if (combo >= 2) await wait(120);
    atualizarHud();
    combo++;
    if (combo > 30) break;
  }
  if (LENTO > 1) await wait(150); // sai da câmera lenta com calma
  cameraLenta(false);
}

/* ---------- Presente nos combos grandes ----------
   Cascata x4 (e de novo na x7) dá +1 reforço aleatório. Máximo de 3 por fase. */
function ganharReforcoCombo(combo) {
  if (G.terminou || (G.presentes || 0) >= 3) return;
  G.presentes = (G.presentes || 0) + 1;
  const ks = ["martelo", "foguete", "mistura", "coluna", "troca"], k = ks[rnd(ks.length)];
  const nome = ITENS[k].ico + " " + ITENS[k].nome;
  save.boosters[k]++; salvar(); G.ganhos.push({ k, n: 1, motivo: "Cascata x" + combo });
  mensagemCombo("🎁 Ganhou +1 " + nome + "!");
  voarParaReforco(k);
}
/* Supercombo (cascata x5 ou duas especiais trocadas entre si): +1 arco-íris, uma vez por fase */
function superCombo(motivo) {
  if (G.terminou || G.superCombo) return;
  G.superCombo = true;
  save.boosters.arco = (save.boosters.arco || 0) + 1; salvar();
  G.ganhos.push({ k: "arco", n: 1, motivo: "Supercombo" });
  setTimeout(() => { mensagemCombo("🌈 SUPERCOMBO! +1 Arco-íris"); voarParaReforco("arco"); }, 500);
}
function voarParaReforco(k) {
  const destino = document.querySelector(`.booster[data-booster="${k}"]`);
  const ini = $("tabuleiro").getBoundingClientRect(), fim = destino ? destino.getBoundingClientRect() : null;
  const pres = document.createElement("div"); pres.className = "presente-voando"; pres.textContent = ITENS[k].ico;
  pres.style.left = (ini.left + ini.width / 2) + "px"; pres.style.top = (ini.top + ini.height / 2) + "px";
  document.body.appendChild(pres);
  tom(880, 0.12, "triangle", 0.14); tom(1320, 0.18, "triangle", 0.12, 0.12);
  if (fim && pres.animate) {
    const dx = fim.left + fim.width - 30 - (ini.left + ini.width / 2), dy = fim.top + fim.height / 2 - (ini.top + ini.height / 2);
    pres.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.6)", opacity: 1, offset: .3 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: 1 }], { duration: 1100, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" })
      .onfinish = () => { pres.remove(); atualizarBoosters(); destino.classList.add("ganhou"); setTimeout(() => destino.classList.remove("ganhou"), 700); };
  } else { setTimeout(() => pres.remove(), 800); atualizarBoosters(); }
}

/* ---------- Trocas ---------- */
function trocavel(i) { const it = G.grade[i]; return it && it.k === "peca" && !it.cor; }
function adjacentes(a, b) { return Math.abs(rowOf(a) - rowOf(b)) + Math.abs(colOf(a) - colOf(b)) === 1; }
function trocar(a, b) { const t = G.grade[a]; G.grade[a] = G.grade[b]; G.grade[b] = t; }

async function tentarTroca(a, b) {
  if (G.ocupado || G.terminou) return;
  if (!G.ativo[b] || !adjacentes(a, b)) return;
  if (!trocavel(a) || !trocavel(b)) { tremer(a); SOM.erro(); return; }
  G.ocupado = true; G.sel = null; pararDica();
  SOM.troca();
  trocar(a, b); render(); await wait(190);
  const A = G.grade[b], B = G.grade[a]; // A = peça que o jogador moveu (agora em b)
  if ((A.esp && B.esp) || A.esp === "arco" || B.esp === "arco") {
    G.jogadas--; G.jogou = true; atualizarHud();
    await comboEspecial(b, a);
    await resolver([]);
  } else if (encontrarGrupos().length) {
    G.jogadas--; G.jogou = true; atualizarHud();
    await resolver([b, a]);
  } else {
    SOM.erro(); trocar(a, b); render(); await wait(190);
    G.ocupado = false; agendarDica(); return;
  }
  await fimDaJogada();
}

async function comboEspecial(pa, pb) {
  cameraLenta(true); vibrar([60, 40, 80]); falarMascote("Combinação especial! Que força!", "festa");
  const A = G.grade[pa], B = G.grade[pb];
  if (A.esp && B.esp) { G.stats.combosEspeciais++; superCombo("Duas especiais juntas"); } // arco-íris + peça comum não conta
  const disparados = new Set([A.id, B.id]);
  let alvo = [], ondaDirs = null;
  if (A.esp === "arco" && B.esp === "arco") {
    alvo = G.grade.map((x, i) => x ? i : -1).filter(i => i >= 0); animarEfeito(pa, "bomba2"); SOM.arco(); mensagemCombo("Arco-íris duplo! Cultura de paz!");
  } else if (A.esp === "arco" || B.esp === "arco") {
    const [arcoPos, outro] = A.esp === "arco" ? [pa, B] : [pb, A];
    const t = outro.tipo;
    const mesmos = G.grade.map((x, i) => x && x.k === "peca" && x.tipo === t && x.esp !== "arco" ? i : -1).filter(i => i >= 0);
    animarEfeito(arcoPos, "arco");
    if (outro.esp) {
      /* Arco-íris + foguete (ou bomba): as peças daquela cor viram especiais e
         disparam UMA POR VEZ, em sequência, a partir do arco-íris para fora.
         Os foguetes alternam: um na horizontal, o seguinte na vertical. */
      const dist = i => Math.abs(rowOf(i) - rowOf(arcoPos)) + Math.abs(colOf(i) - colOf(arcoPos));
      const ordem = mesmos.filter(i => !G.grade[i].cor).sort((x, y) => dist(x) - dist(y));
      ordem.forEach((i, k) => { G.grade[i].esp = outro.esp === "bomba" ? "bomba" : outro.esp === "x" ? "x" : (k % 2 ? "rv" : "rh"); });
      mensagemCombo(outro.esp === "bomba" ? "Arco-íris de bombas!" : outro.esp === "x" ? "Chuva de X!" : "Chuva de foguetes!");
      render(); await wait(380);
      disparados.delete(outro.id);
      let ganhoTotal = (await limpar(new Set([arcoPos]), { disparados, combo: 2 })).ganho;
      const pendentes = new Set(ordem);
      for (const i of ordem) {
        pendentes.delete(i);
        const it = G.grade[i];
        if (!it || !it.esp) continue; // já foi atingido por outro disparo
        const p = centroCasa(i);
        const g = (await limpar(new Set([i]), { disparados, combo: 2, protegidos: new Set(pendentes) })).ganho;
        ganhoTotal += g; pontosFlutuantes(p.x, p.y, "+" + g);
        atualizarHud();
        await wait(40);
      }
      // peças presas daquela cor também são atingidas no final
      const presas = mesmos.filter(i => G.grade[i] && G.grade[i].cor);
      if (presas.length) ganhoTotal += (await limpar(new Set(presas), { disparados, combo: 2 })).ganho;
      SOM.comboGrande();
      await cair(); atualizarHud();
      return;
    }
    alvo = mesmos.concat([arcoPos]);
    mensagemCombo("Arco-íris! " + PECAS[t].nome + " por toda parte!");
  } else {
    const e = [A.esp, B.esp].sort().join("+");
    const r = rowOf(pa), c = colOf(pa);
    if (e.includes("x")) {
      const outroEsp = A.esp === "x" ? B.esp : A.esp;
      alvo = diagonais(pa);
      if (outroEsp === "x") alvo = alvo.concat(diagonais(pb), area(pa, 1));
      else if (outroEsp === "bomba") alvo = alvo.concat(area(pa, 2));
      else alvo = alvo.concat(linha(r), coluna(c));
      animarEfeito(pa, "x"); if (outroEsp === "bomba") animarEfeito(pa, "bomba2");
      mensagemCombo(outroEsp === "x" ? "X duplo!" : "Estrela da paz!");
      ondaDirs = outroEsp === "rh" || outroEsp === "rv" ? DIRS.estrela : DIRS.x;
    }
    else if (e === "bomba+bomba") { alvo = area(pa, 2); animarEfeito(pa, "bomba2"); mensagemCombo("Super bomba de respeito!"); ondaDirs = []; }
    else if (e.includes("bomba")) { alvo = [r - 1, r, r + 1].filter(x => x >= 0 && x < N).flatMap(linha).concat([c - 1, c, c + 1].filter(x => x >= 0 && x < N).flatMap(coluna)); SOM.especial(); mensagemCombo("Foguete gigante!"); ondaDirs = DIRS.cruz; }
    else { alvo = linha(r).concat(coluna(c)); SOM.especial(); mensagemCombo("Cruzada da paz!"); ondaDirs = DIRS.cruz; }
    alvo.push(pa, pb);
    SOM.comboGrande();
  }
  [pa, pb].forEach(j => { const el = elDe(j); if (el) el.classList.add("pop"); });
  await onda(pa, [...new Set(alvo)], ondaDirs);
  const { ganho } = await limpar(new Set(alvo), { disparados, combo: 2 });
  const p = centroCasa(pa); pontosFlutuantes(p.x, p.y, "+" + ganho);
  await cair(); atualizarHud();
}

function tremer(i) { const el = elDe(i); if (!el) return; el.classList.remove("nao"); void el.offsetWidth; el.classList.add("nao"); setTimeout(() => el.classList.remove("nao"), 400); }

async function fimDaJogada() {
  atualizarHud();
  if (objetivosCumpridos()) { await vencer(); return; }
  if (G.jogadas <= 0) { G.ocupado = false; perder(); return; }
  if (!G.celularAtingido) await espalharCelular();
  G.celularAtingido = false;
  if (!haJogada()) { mensagemCombo("Sem jogadas: misturando…"); await wait(500); await misturar(); }
  G.ocupado = false; agendarDica();
}

/* ---------- Cyberbullying: o celular que se espalha ----------
   Se o aluno não desligar nenhum celular na jogada, a mensagem ofensiva
   "viraliza": um celular transforma uma peça vizinha em outro celular. */
async function espalharCelular() {
  const cels = G.grade.map((x, i) => x && x.k === "celular" ? i : -1).filter(i => i >= 0);
  if (!cels.length || cels.length >= 12) return;
  const opcoes = [];
  cels.forEach(c => vizinhos(c).forEach(v => { const x = G.grade[v]; if (G.ativo[v] && x && x.k === "peca" && !x.esp && !x.cor) opcoes.push([c, v]); }));
  if (!opcoes.length) return;
  const [de, para] = opcoes[rnd(opcoes.length)];
  elDe(de)?.classList.add("espalha");
  await wait(250);
  G.grade[para] = { id: uid++, k: "celular", hp: 1, novo: true };
  render();
  setTimeout(() => { elDe(de)?.classList.remove("espalha"); }, 500);
  tom(980, 0.08, "square", 0.08); tom(1240, 0.1, "square", 0.07, 0.08);
  vibrar(40);
  const p = centroCasa(para); particulas(p.x, p.y, "💬", 4);
  if (!G.avisouCelular) { G.avisouCelular = true; mensagemCombo("A mensagem se espalhou!"); falarMascote("Cuidado! Quando ninguém para, a mensagem ofensiva viraliza. Combine peças ao lado dos celulares!", "preocupado"); }
  await wait(300);
  const it = G.grade[para]; if (it) delete it.novo;
  atualizarHud();
  if (!haJogada()) await misturar();
}

/* ---------- Existem jogadas? ---------- */
function haJogada() { return !!acharJogada(); }
function acharJogada() {
  for (let i = 0; i < N * N; i++) {
    if (!G.ativo[i] || !trocavel(i)) continue;
    const viz = [];
    if (colOf(i) < N - 1) viz.push(i + 1);
    if (rowOf(i) < N - 1) viz.push(i + N);
    for (const j of viz) {
      if (!G.ativo[j] || !trocavel(j)) continue;
      const A = G.grade[i], B = G.grade[j];
      if ((A.esp && B.esp) || A.esp === "arco" || B.esp === "arco") return [i, j];
      trocar(i, j);
      const ok = encontrarGrupos().length > 0;
      trocar(i, j);
      if (ok) return [i, j];
    }
  }
  return null;
}
function todasJogadas() {
  const out = [];
  for (let i = 0; i < N * N; i++) {
    if (!G.ativo[i] || !trocavel(i)) continue;
    for (const j of [colOf(i) < N - 1 ? i + 1 : -1, rowOf(i) < N - 1 ? i + N : -1]) {
      if (j < 0 || !G.ativo[j] || !trocavel(j)) continue;
      const A = G.grade[i], B = G.grade[j];
      if ((A.esp && B.esp) || A.esp === "arco" || B.esp === "arco") { out.push([i, j]); continue; }
      trocar(i, j); if (encontrarGrupos().length) out.push([i, j]); trocar(i, j);
    }
  }
  return out;
}
/* Usado só nos testes de dificuldade: escolhe a jogada como um jogador atento
   (prioriza celulares, ofensas e correntes, depois combinações maiores). */
function melhorJogada() {
  let melhor = null, nota = -1;
  todasJogadas().forEach(([i, j]) => {
    trocar(i, j);
    const gs = encontrarGrupos();
    let n = Math.random();
    const vistos = new Set();
    gs.forEach(g => g.set.forEach(x => {
      n += 1; if (G.grade[x].cor) n += 4;
      vizinhos(x).forEach(v => { const y = G.grade[v]; if (!vistos.has(v) && ((y && (y.k === "celular" || y.k === "ofensa" || y.k === "bloco")) || G.bar[v])) { vistos.add(v); n += y && y.k === "celular" ? 6 : 3; } });
    }));
    const A = G.grade[i], B = G.grade[j];
    if (A.esp || B.esp) n += 8;
    trocar(i, j);
    if (n > nota) { nota = n; melhor = [i, j]; }
  });
  return melhor;
}
async function misturar() {
  const pos = G.grade.map((x, i) => x && x.k === "peca" && !x.cor && !x.esp ? i : -1).filter(i => i >= 0);
  for (let t = 0; t < 100; t++) {
    const tipos = embaralhar(pos.map(i => G.grade[i].tipo));
    pos.forEach((i, k) => G.grade[i].tipo = tipos[k]);
    if (!encontrarGrupos().length && haJogada()) break;
    if (t > 60) pos.forEach(i => G.grade[i].tipo = tipoAleatorio());
  }
  // gira a posição visual para dar sensação de mistura
  pos.forEach(i => { const el = elDe(i); if (el) { el.classList.add("mistura"); setTimeout(() => el.classList.remove("mistura"), 450); } });
  els.forEach(e => e._h = null);
  render(); await wait(450);
}

/* ---------- Dicas ---------- */
let dicaT = null;
function pararDica() { clearTimeout(dicaT); document.querySelectorAll(".peca.dica").forEach(e => e.classList.remove("dica")); }
function agendarDica() {
  pararDica();
  dicaT = setTimeout(() => {
    if (!G || G.ocupado || G.terminou || G.booster) return;
    const j = acharJogada(); if (!j) return;
    j.forEach(i => elDe(i)?.classList.add("dica"));
    if (!G.mostrouDica) { G.mostrouDica = true; falarMascote("Psiu! Olha a jogada que está balançando.", "feliz"); }
  }, 6000);
}

/* ---------- Reforços (boosters) ---------- */
async function usarBooster(i) {
  const tipo = G.booster;
  if (!tipo) return;
  const naBarreira = !!G.bar[i] && (tipo === "martelo" || tipo === "foguete" || tipo === "coluna");
  if (!naBarreira && (!G.ativo[i] || !G.grade[i])) return; // toque fora: o reforço continua selecionado
  if (tipo === "troca") {
    if (!trocavel(i)) { tremer(i); SOM.erro(); return; }
    if (G.trocaSel === null || G.trocaSel === i || !adjacentes(G.trocaSel, i)) {
      G.trocaSel = G.trocaSel === i ? null : i; G.sel = G.trocaSel; render(); SOM.clique(); atualizarBoosters(); return;
    }
    const a = G.trocaSel;
    G.trocaSel = null; G.sel = null; G.booster = null; esconderMira(); G.ocupado = true; pararDica();
    save.boosters.troca--; salvar(); atualizarBoosters(); SOM.reforco();
    trocar(a, i); render(); await wait(230);
    const A = G.grade[i], B = G.grade[a];
    if ((A.esp && B.esp) || A.esp === "arco" || B.esp === "arco") await comboEspecial(i, a);
    await resolver([i, a]);
    atualizarHud();
    if (objetivosCumpridos()) { await vencer(); return; }
    if (!haJogada()) await misturar();
    G.ocupado = false; agendarDica(); return; // troca livre não gasta jogada
  }
  if (tipo === "arco") {
    const it = G.grade[i];
    if (it.k !== "peca" || it.esp || it.cor) { tremer(i); SOM.erro(); return; } // só em peça comum
    G.booster = null; esconderMira(); pararDica();
    save.boosters.arco--; salvar();
    it.esp = "arco"; render(); atualizarBoosters();
    const el = elDe(i); if (el) { el.classList.add("mistura"); setTimeout(() => el.classList.remove("mistura"), 450); }
    const p = centroCasa(i); particulas(p.x, p.y, "🌈", 8); SOM.reforco(); vibrar(40);
    falarMascote("Arco-íris pronto! Troque com uma peça para limpar todas daquela cor.", "festa");
    agendarDica(); return;
  }
  G.booster = null; esconderMira();
  G.ocupado = true; pararDica();
  save.boosters[tipo]--; salvar(); atualizarBoosters();
  if (tipo === "mistura") {
    SOM.reforco(); await misturar(); G.ocupado = false; agendarDica(); return;
  }
  cameraLenta(true);
  if (tipo === "martelo") {
    SOM.reforco(); await martelada(i);
    await limpar(new Set([i]), { combo: 1 });
  } else if (tipo === "foguete") {
    SOM.reforco(); animarEfeito(i, "rh", true);
    const casas = linha(rowOf(i)); await onda(i, casas, DIRS.rh);
    await limpar(new Set(casas), { combo: 1 });
  } else if (tipo === "coluna") {
    SOM.reforco(); animarEfeito(i, "rv", true);
    const casas = coluna(colOf(i)); await onda(i, casas, DIRS.rv);
    await limpar(new Set(casas), { combo: 1 });
  }
  await cair(); atualizarHud();
  await resolver([]);
  await fimDaJogada();
}

/* o martelo aparece grande, levanta e bate na peça */
async function martelada(i) {
  const p = centroCasa(i), s = $("tabuleiro").getBoundingClientRect().width / N, dur = 520 * VEL * LENTO;
  const m = document.createElement("span"); m.className = "martelo-voa"; m.textContent = "🔨";
  m.style.left = (p.x + s * 0.35) + "px"; m.style.top = (p.y - s * 0.35) + "px"; m.style.fontSize = (s * 1.1) + "px";
  $("particulas").appendChild(m);
  if (m.animate) m.animate([
    { transform: "translate(-50%,-50%) rotate(30deg) scale(.4)", opacity: 0 },
    { transform: "translate(-50%,-50%) rotate(55deg) scale(1.2)", opacity: 1, offset: .55 },
    { transform: "translate(-50%,-50%) rotate(-35deg) scale(1)", opacity: 1, offset: .85 },
    { transform: "translate(-50%,-50%) rotate(-35deg) scale(1)", opacity: 0 }
  ], { duration: dur, easing: "ease-in", fill: "forwards" });
  await dormir(dur * 0.85);
  const el = elDe(i); if (el) { el.classList.remove("bate"); void el.offsetWidth; el.classList.add("bate"); }
  $("tabuleiro").classList.add("treme"); setTimeout(() => $("tabuleiro").classList.remove("treme"), 300);
  particulas(p.x, p.y, "💥", 4); vibrar(40);
  setTimeout(() => m.remove(), dur * 0.2 + 50);
}

/* ---------- Entrada: toque, clique e arrasto ---------- */
let arrasto = null;
function casaDoPonto(x, y) {
  const r = $("tabuleiro").getBoundingClientRect(), s = r.width / N;
  const c = Math.floor((x - r.left) / s), l = Math.floor((y - r.top) / s);
  if (c < 0 || c >= N || l < 0 || l >= N) return -1;
  return idx(l, c);
}
function instalarEntrada() {
  const tab = $("tabuleiro");
  tab.addEventListener("pointerdown", e => {
    if (!G || G.ocupado || G.terminou) return;
    ctx();
    const i = casaDoPonto(e.clientX, e.clientY);
    if (i < 0) return;
    if (G.booster) { e.preventDefault(); usarBooster(i); return; }
    if (!G.ativo[i]) return;
    e.preventDefault();
    arrasto = { i, x: e.clientX, y: e.clientY, usado: false };
    try { tab.setPointerCapture(e.pointerId); } catch (_) {}
  });
  tab.addEventListener("pointermove", e => {
    if (G && G.booster && G.booster !== "mistura" && G.booster !== "troca" && !G.ocupado) { const i = casaDoPonto(e.clientX, e.clientY); if (i >= 0 && alcancavel(i)) mostrarMira(i); }
    if (!arrasto || arrasto.usado) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    const lim = tab.getBoundingClientRect().width / N * 0.35;
    if (Math.abs(dx) < lim && Math.abs(dy) < lim) return;
    arrasto.usado = true;
    const r = rowOf(arrasto.i), c = colOf(arrasto.i);
    let alvo;
    if (Math.abs(dx) > Math.abs(dy)) alvo = dx > 0 ? (c < N - 1 ? arrasto.i + 1 : -1) : (c > 0 ? arrasto.i - 1 : -1);
    else alvo = dy > 0 ? (r < N - 1 ? arrasto.i + N : -1) : (r > 0 ? arrasto.i - N : -1);
    G.sel = null;
    if (alvo >= 0) tentarTroca(arrasto.i, alvo);
  });
  const soltar = () => {
    if (!arrasto) return;
    const a = arrasto; arrasto = null;
    if (a.usado || G.ocupado) return;
    if (G.sel === null) { if (trocavel(a.i)) { G.sel = a.i; SOM.clique(); } else { tremer(a.i); SOM.erro(); } }
    else if (G.sel === a.i) G.sel = null;
    else if (adjacentes(G.sel, a.i)) { const s = G.sel; G.sel = null; tentarTroca(s, a.i); return; }
    else if (trocavel(a.i)) { G.sel = a.i; SOM.clique(); }
    render();
  };
  tab.addEventListener("pointerup", soltar);
  tab.addEventListener("pointercancel", () => { arrasto = null; });
  tab.addEventListener("pointerleave", () => { if (G && G.booster) esconderMira(); });
}

/* ============================================================
   VITÓRIA, DERROTA E PERGUNTAS
   ============================================================ */
async function vencer() {
  G.terminou = true; pararDica(); pararMusica();
  mensagemCombo("Objetivos cumpridos!");
  falarMascote(G.diario ? "Desafio do dia concluído! Volte amanhã para outro." : "Missão cumprida! Você espalhou respeito!", "festa");
  SOM.vitoria(); vibrar([80, 60, 80, 60, 160]);
  await wait(600);
  // jogadas restantes viram foguetes de bônus
  G.sobra = G.jogadas;
  let sobra = G.jogadas;
  while (sobra > 0) {
    const pecas = G.grade.map((x, i) => x && x.k === "peca" && !x.esp && !x.cor ? i : -1).filter(i => i >= 0);
    if (!pecas.length) break;
    const i = pecas[rnd(pecas.length)];
    G.grade[i].esp = Math.random() < 0.5 ? "rh" : "rv";
    G.jogadas--; sobra--; G.pontos += 100; atualizarHud(); render();
    tom(700 + (G.F.jog - sobra) * 15, 0.08, "triangle", 0.12);
    await wait(110);
  }
  const especiais = G.grade.map((x, i) => x && x.k === "peca" && x.esp && x.esp !== "arco" ? i : -1).filter(i => i >= 0);
  if (especiais.length) { await limpar(new Set(especiais), { combo: 1, ritmo: 0.28 }); await cair(); await resolver([], true); }
  atualizarHud();
  atualizarFigurinha(true);
  G.ocupado = false;
  const estrelas = G.pontos >= G.metas[2] ? 3 : G.pontos >= G.metas[1] ? 2 : 1;
  let premioDiario = false;
  if (G.diario) {
    const hoje = dataHoje();
    if (!save.diario[hoje]) { premioDiario = true; ["martelo", "foguete", "mistura"].forEach(k => save.boosters[k]++); }
    save.diario[hoje] = Math.max(save.diario[hoje] || 0, estrelas);
  } else {
    save.estrelas[G.n] = Math.max(save.estrelas[G.n] || 0, estrelas);
    save.recordes[G.n] = Math.max(save.recordes[G.n] || 0, G.pontos);
  }
  const nova = !save.colecao.includes(G.fig);
  G.figTravada = travaLigada();
  if (G.figTravada) {
    // a figurinha fica guardada, com cadeado, até o aluno acertar a situação-problema
    save.figPendente = { fig: G.fig, n: G.n, diario: !!G.diario, pag: G.F.pag, nome: G.F.nome };
    G.foiProAlbum = false;
  } else {
    if (nova) save.colecao.push(G.fig);
    G.foiProAlbum = sincronizarAlbum(G.fig);
  }
  registrarNoPainel(nomeFase(), G.F.nome + " — " + estrelas + " estrela(s)", G.figTravada ? "figurinha aguardando resposta" : G.foiProAlbum ? "figurinha no álbum" : "recompensa do game");
  const seq = registrarVitoria();
  salvar();
  await wait(300);
  if (!G.figTravada) await voarFigurinha();
  SOM.fogos(); confete();
  mostrarResultado(estrelas, nova, premioDiario, seq);
}

/* A figurinha sai do quadro, cresce no centro da tela e voa para a coleção */
function voarFigurinha() {
  return new Promise(res => {
    const box = $("figurinha"), r = box.getBoundingClientRect();
    if (!r.width || !box.animate) { res(); return; }
    const img = document.createElement("img");
    img.src = figSrc(G.fig); img.className = "fig-voando";
    Object.assign(img.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(img);
    const cx = innerWidth / 2 - (r.left + r.width / 2), cy = innerHeight / 2 - (r.top + r.height / 2);
    const esc0 = Math.min(1.6, (innerHeight * 0.62) / r.height);
    const fx = innerWidth - 60 - (r.left + r.width / 2), fy = 40 - (r.top + r.height / 2);
    const anim = img.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", offset: 0 },
      { transform: `translate(${cx}px,${cy}px) scale(${esc0}) rotate(-6deg)`, offset: 0.35 },
      { transform: `translate(${cx}px,${cy}px) scale(${esc0 * 1.04}) rotate(4deg)`, offset: 0.6 },
      { transform: `translate(${fx}px,${fy}px) scale(0.12) rotate(20deg)`, offset: 1 }
    ], { duration: 1700 * LENTO, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
    anim.onfinish = () => {
      img.remove();
      const b = document.createElement("div"); b.className = "selo-colecao"; b.textContent = "🗂️ +1";
      document.body.appendChild(b); setTimeout(() => b.remove(), 1400);
      res();
    };
  });
}

/* ---------- Integração com o álbum (mesmo endereço) ----------
   Mesma regra do álbum: cada fase do game manda a figurinha para o álbum UMA ÚNICA VEZ.
   Repetir a fase, o desafio do dia e os baús ficam só na coleção do game. */
const ALBUM_KEY = "album_combate_bullying_36_v1", PREMIADAS_KEY = "cb_missao_fases_premiadas";
const albumId = n => "fig-" + String(n).padStart(2, "0");
function albumLer() {
  try { const raw = localStorage.getItem(ALBUM_KEY); if (!raw && !MODO_ALBUM) return null; const e = JSON.parse(raw || "null") || { album: {}, pacotes: 2, repetidas: 0, historico: [], simuladosFeitos: [] }; e.album = e.album || {}; return e; } catch (_) { return null; }
}
function sincronizarAlbum(n, fase = G && G.n, diario = G && G.diario) {
  if (diario || fase === undefined || fase === null || fase < 0) return false;
  try {
    const e = albumLer(); if (!e) return false;
    let premiadas = []; try { premiadas = JSON.parse(localStorage.getItem(PREMIADAS_KEY) || "[]"); } catch (_) {}
    if (premiadas.includes(fase)) return false; // esta fase já deu figurinha ao álbum
    const r = e.album[albumId(n)] || (e.album[albumId(n)] = { quantidade: 0, colada: false });
    if (Number(r.quantidade || 0) > 0 || r.colada) e.repetidas = Number(e.repetidas || 0) + 1;
    r.quantidade = Number(r.quantidade || 0) + 1;
    if (!Array.isArray(e.historico)) e.historico = [];
    e.historico.push({ tipo: "game", motivo: "Game Missão Respeito — fase " + (fase + 1), numero: n, data: new Date().toISOString() });
    localStorage.setItem(ALBUM_KEY, JSON.stringify(e));
    premiadas.push(fase); localStorage.setItem(PREMIADAS_KEY, JSON.stringify(premiadas));
    return true;
  } catch (_) { return false; }
}
/* ---------- Figurinha travada: só libera com a resposta certa ---------- */
const travaLigada = () => save.travaFigurinha !== false;
function liberarFigurinha() {
  const p = save.figPendente; if (!p) return { nova: false, album: false };
  const nova = !save.colecao.includes(p.fig);
  if (nova) save.colecao.push(p.fig);
  const album = sincronizarAlbum(p.fig, p.n, p.diario);
  save.figPendente = null; salvar();
  registrarNoPainel(p.diario ? "Desafio do dia" : "Fase " + (p.n + 1), "Situação-problema respondida", album ? "figurinha no álbum" : "figurinha liberada");
  return { nova, album, fig: p.fig };
}
/* se o aluno fechou o jogo sem responder, a pergunta volta da próxima vez */
function cobrarFigurinhaPendente() {
  const p = save.figPendente;
  if (!p || !$("modal").classList.contains("escondido")) return;
  abrirModal(`
    <h2>🔒 Uma figurinha esperando por você!</h2>
    <div class="res-fig"><div class="fig-trava"><img src="${figSrc(p.fig)}" alt="Figurinha ${pad(p.fig)}"><span>🔒</span></div>
      <div><b>${pad(p.fig)} — ${esc(figInfo(p.fig).titulo)}</b><small>Ganha na fase "${esc(p.nome || "")}". Responda a situação-problema para liberar.</small></div></div>
    <div class="modal-botoes"><button class="btn btn-grande btn-amarelo" id="mLiberar">💡 Responder e liberar</button></div>`);
  $("mLiberar").onclick = () => perguntar(p.pag, () => {
    const r = liberarFigurinha();
    abrirModal(`<h2>🎉 Figurinha liberada!</h2><div class="res-fig"><img src="${figSrc(r.fig)}" class="carta-gira" alt=""><div><b>${pad(r.fig)} — ${esc(figInfo(r.fig).titulo)}</b>${r.album ? `<small class="nova">📒 Foi para o seu álbum!</small>` : ""}</div></div>
      <div class="modal-botoes"><button class="btn btn-amarelo" id="mOkLib">Continuar</button></div>`);
    SOM.fogos(); confete();
    $("mOkLib").onclick = () => { fecharModal(); atualizarInicio(); if ($("telaMapa").classList.contains("ativa")) montarMapa(); };
  }, { retentar: true });
}

/* Painel dos professores (Supabase), se configurado em config-game.js */
function registrarNoPainel(atividade, resultado, recompensa) {
  const CFG = window.CB_GAME_SUPABASE || {};
  if (!CFG.url || !CFG.key) return;
  try {
    const ciclo = JSON.parse(localStorage.getItem("cb_ciclo_v1") || "null");
    if (!ciclo || ciclo.local) return;
    let dev = localStorage.getItem("cb_device_id_v1");
    if (!dev) { dev = crypto.randomUUID ? crypto.randomUUID() : "00000000-0000-4000-8000-" + String(Date.now()).padStart(12, "0").slice(-12); localStorage.setItem("cb_device_id_v1", dev); }
    fetch(`${CFG.url}/rest/v1/cb_atividades_resultados`, { method: "POST", headers: { apikey: CFG.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ ciclo_id: ciclo.id, device_id: dev, atividade, categoria: "game", resultado, pontos: 100, recompensa }) }).catch(() => {});
  } catch (_) {}
}
const nomeFase = () => G.diario ? "Desafio do dia" : "Fase " + (G.n + 1);
function reiniciar() { fecharModal(); if (G.diario) iniciarFase(-1, G.F); else iniciarFase(G.n); }

function htmlEstrelas(n, total = 3, cls = "") { return `<div class="estrelas ${cls}">` + Array.from({ length: total }, (_, k) => `<span class="${k < n ? "on" : ""}" style="--d:${k * 0.25}s">★</span>`).join("") + `</div>`; }

function depoisDaPergunta(certo, premio) {
  setTimeout(() => { if (G) G.figLiberada = null; }, 0);
  const ultima = G.diario || G.n === FASES.length - 1;
  const tudo = FASES.every((_, k) => save.estrelas[k] > 0);
  const f = figInfo(G.fig);
  abrirModal(`
    <h2>${certo ? "Resposta certa! " + premio : "Vamos refletir"}</h2>
    ${G.figLiberada ? `<div class="res-fig"><img src="${figSrc(G.figLiberada.fig)}" class="carta-gira" alt=""><div><b>🎉 Figurinha liberada!</b>${G.figLiberada.album ? `<small class="nova">📒 Foi para o seu álbum!</small>` : `<small>Está na sua coleção.</small>`}</div></div>` : ""}
    <div class="reflexao"><b>Para conversar:</b> ${esc(f.reflexao || pagInfo(G.F.pag).atitude)}</div>
    <div class="modal-botoes">
      ${!ultima ? `<button class="btn btn-grande btn-amarelo" id="mProx">Próxima fase ▶</button>` : ""}
      ${tudo && !G.diario ? `<button class="btn btn-grande btn-amarelo" id="mCert">🏅 Ver meu certificado</button>` : ""}
      <button class="btn" id="mRepetir">↻ Jogar de novo</button>
      <button class="btn" id="mMapa">🗺️ Mapa</button>
    </div>`);
  if ($("mProx")) $("mProx").onclick = () => { fecharModal(); abrirIntro(G.n + 1); };
  if ($("mCert")) $("mCert").onclick = () => certificado();
  $("mRepetir").onclick = reiniciar;
  $("mMapa").onclick = () => { fecharModal(); irPara("telaMapa"); };
}

function perder() {
  G.terminou = true; pararDica(); pararMusica(); SOM.derrota();
  falarMascote("Quase! Tente de novo, você consegue.", "triste");
  const faltam = G.F.obj.filter(o => feitoObj(o) < alvoObj(o)).map(o => `<li>${nomeObj(o)}: faltam ${alvoObj(o) - feitoObj(o)}</li>`).join("");
  abrirModal(`
    <h2>Acabaram as jogadas</h2>
    <p>Quase lá! Faltou pouco:</p>
    <ul class="lista-objetivos">${faltam}</ul>
    ${save.sequencia > 0 ? `<p class="aviso-seq">🔥 Sua sequência de <b>${save.sequencia} ${save.sequencia === 1 ? "vitória" : "vitórias"}</b> volta a zero se você sair desta fase.</p>` : ""}
    ${!G.bonusPergunta ? `<p>Responda uma <b>situação-problema</b> e, se acertar, ganhe <b>+5 jogadas</b> para continuar.</p>` : ""}
    <div class="modal-botoes">
      ${!G.bonusPergunta ? `<button class="btn btn-grande btn-amarelo" id="mMais">💡 Responder e ganhar +5</button>` : ""}
      <button class="btn" id="mDeNovo">↻ Tentar de novo</button>
      <button class="btn" id="mMapa2">🗺️ Mapa</button>
    </div>`);
  if ($("mMais")) $("mMais").onclick = () => {
    G.bonusPergunta = true;
    perguntar(G.F.pag, certo => {
      if (certo) { fecharModal(); G.jogadas += 5; G.extra = (G.extra || 0) + 5; G.terminou = false; tocarMusicaFase(false); atualizarHud(); mensagemCombo("+5 jogadas!"); falarMascote("Boa! Mais 5 jogadas. Vamos lá!", "feliz"); agendarDica(); }
      else perder();
    });
  };
  $("mDeNovo").onclick = () => { registrarDerrota(); reiniciar(); };
  $("mMapa2").onclick = () => { registrarDerrota(); fecharModal(); irPara("telaMapa"); };
}

/* ---------------- Banco de situações-problema ----------------
   Perguntas dos simulados do álbum (uma série por página) + desafio final,
   cada uma com explicação (explicacoes.js). Os acertos e erros ficam salvos
   para os "temas para revisar" e para a área do professor. */
const EXP = window.CB_EXPLICACOES || {};
const BANCO = [];
// perguntas-game.js traz as mesmas perguntas com alternativas equilibradas; sem ele, usa as do álbum
const PG = window.CB_PERGUNTAS_GAME || {};
SIMS.forEach((sim, i) => (sim.perguntas || []).forEach((q, k) => BANCO.push({ id: `s${i + 1}:${k}`, pag: i + 1, q: (PG[i + 1] || [])[k] || q, exp: (EXP[i + 1] || [])[k] || "" })));
DESAFIO.forEach((q, k) => BANCO.push({ id: `d:${k}`, pag: 6, q: (PG.desafio || [])[k] || q, exp: (EXP.desafio || [])[k] || "" }));
const temaDe = b => pagInfo(b.pag).titulo;
const registroDe = id => save.perguntas[id] || { c: 0, e: 0, u: null };
const usadas = new Set();
function poolDaPagina(pag) {
  const daPag = BANCO.filter(b => b.pag === pag);
  return daPag.length ? daPag : BANCO;
}
function escolherPergunta(pag) {
  let pool = poolDaPagina(pag).filter(b => !usadas.has(b.id));
  if (!pool.length) { poolDaPagina(pag).forEach(b => usadas.delete(b.id)); pool = poolDaPagina(pag); }
  // dá preferência às perguntas que o aluno errou da última vez ou ainda não viu
  const prior = pool.filter(b => registroDe(b.id).u === 0);
  const novas = pool.filter(b => registroDe(b.id).u === null);
  const lista = prior.length && Math.random() < 0.5 ? prior : novas.length ? novas : pool;
  const b = lista[rnd(lista.length)]; usadas.add(b.id); return b;
}
function registrarResposta(b, ok) {
  const r = registroDe(b.id);
  save.perguntas[b.id] = { c: r.c + (ok ? 1 : 0), e: r.e + (ok ? 0 : 1), u: ok ? 1 : 0, d: dataHoje() };
  save.ultimoAcesso = new Date().toISOString();
  salvar();
}
function perguntar(pag, depois, opts = {}) { mostrarPergunta(escolherPergunta(pag), depois, opts, 1); }
/* opts.retentar: se errar, mostra a resposta certa e a explicação; depois de alguns segundos
   o aluno tenta de novo a MESMA pergunta, com as alternativas embaralhadas */
function mostrarPergunta(b, depois, opts, tentativa) {
  const [enun, alts, certa] = b.q;
  const ordem = embaralhar(alts.map((t, i) => ({ t, ok: i === certa })));
  abrirModal(`
    <span class="etiqueta">💡 Situação-problema — ${esc(temaDe(b))}${opts.retentar ? " · 🔒 vale a figurinha" : ""}</span>
    ${tentativa > 1 ? `<p class="nova-tentativa">🔁 Nova tentativa — as alternativas mudaram de lugar. Leia com atenção!</p>` : ""}
    <h2 class="pergunta">${esc(enun)}</h2>
    <div class="alternativas">${ordem.map((o, i) => `<button class="alt" data-i="${i}"><b>${"ABCD"[i]}</b><span>${esc(o.t)}</span></button>`).join("")}</div>
    <div id="feedback" class="feedback"></div>`);
  document.querySelectorAll(".alt").forEach(bt => bt.onclick = () => {
    const o = ordem[+bt.dataset.i];
    document.querySelectorAll(".alt").forEach((x, i) => { x.disabled = true; if (ordem[i].ok) x.classList.add("certa"); });
    if (!o.ok) bt.classList.add("errada");
    if (o.ok) { SOM.respostaCerta(); vibrar(30); } else { SOM.respostaErrada(); vibrar([60, 40, 60]); }
    registrarResposta(b, o.ok);
    const deNovo = !o.ok && opts.retentar;
    $("feedback").innerHTML = `
      <div class="explicacao ${o.ok ? "ok" : "erro"}">
        <b>${o.ok ? (opts.retentar ? "✅ Isso mesmo! Figurinha liberada!" : "✅ Isso mesmo!") : "❌ Não foi dessa vez."}</b>
        ${o.ok ? "" : `<p>Resposta certa: <b>${esc(alts[certa])}</b></p>`}
        ${b.exp ? `<p>💬 ${esc(b.exp)}</p>` : ""}
        ${deNovo ? `<p class="aviso-trava">🔒 Leia a explicação. Depois, responda de novo para liberar a sua figurinha.</p>` : ""}
      </div>
      ${deNovo ? `<button class="btn btn-amarelo" id="mDeNovoPerg" disabled>📖 Li a explicação — tentar de novo (<span id="mConta">6</span>)</button>`
               : `<button class="btn btn-amarelo" id="mSegue">Continuar ▶</button>`}`;
    if (deNovo) {
      let t = 6; const bt2 = $("mDeNovoPerg");
      const iv = setInterval(() => { t--; const c = $("mConta"); if (c) c.textContent = t; if (t <= 0) { clearInterval(iv); if (bt2) { bt2.disabled = false; bt2.textContent = "📖 Li a explicação — tentar de novo"; bt2.focus(); } } }, 1000);
      bt2.onclick = () => { clearInterval(iv); mostrarPergunta(b, depois, opts, tentativa + 1); };
      return;
    }
    $("mSegue").onclick = () => depois(o.ok, tentativa);
    $("mSegue").focus();
  });
}

/* Temas para revisar: perguntas que o aluno errou na última vez */
function paraRevisar() { return BANCO.filter(b => registroDe(b.id).u === 0); }
function abrirRevisao() {
  const lista = paraRevisar();
  const porTema = {};
  lista.forEach(b => (porTema[b.pag] = porTema[b.pag] || []).push(b));
  abrirModal(`
    <h2>📚 Temas para revisar</h2>
    ${lista.length ? `<p>Estas são as situações-problema que você errou da última vez. Leia a explicação: elas voltam a aparecer no jogo para você tentar de novo.</p>
    ${Object.keys(porTema).sort().map(p => `<div class="revisao-tema" style="--cor:${CORES_PAG[p]}"><h3>Página ${p} — ${esc(pagInfo(+p).titulo)}</h3>
      ${porTema[p].map(b => `<div class="revisao-item"><p class="revisao-q">${esc(b.q[0])}</p><p>✅ <b>${esc(b.q[1][b.q[2]])}</b></p>${b.exp ? `<p class="revisao-exp">💬 ${esc(b.exp)}</p>` : ""}</div>`).join("")}</div>`).join("")}`
    : `<p>Nada para revisar agora. ${Object.keys(save.perguntas).length ? "Você acertou a última tentativa de todas as perguntas que respondeu. 👏" : "Responda às situações-problema no fim das fases e os temas aparecem aqui."}</p>`}
    <div class="modal-botoes"><button class="btn btn-amarelo" id="mFechaRev">Fechar</button></div>`, "largo");
  $("mFechaRev").onclick = fecharModal;
}

/* ---------------- Desafio do dia ----------------
   Uma fase especial que muda todo dia (a mesma para todos no mesmo dia).
   Vencer pela primeira vez no dia dá +1 de cada reforço. */
function dataHoje() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function semente(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function faseDoDia() {
  const r = semente("missao-" + dataHoje()), escolhe = a => a[Math.floor(r() * a.length)];
  const pag = 1 + Math.floor(r() * 6);
  const layout = escolhe(Object.keys(L));
  const tipo = escolhe(["ofensa", "corrente", "celular", "misto", "barreira", "barreira"]);
  const F = { pag, nome: "Desafio do dia", jog: 26, tipos: 6, layout, obj: [] };
  if (tipo === "ofensa" || tipo === "misto") { F.ofensas = tipo === "misto" ? 6 : 9; F.hp = [1, 2]; F.obj.push({ t: "ofensa" }); }
  if (tipo === "corrente" || tipo === "misto") { F.correntes = tipo === "misto" ? 5 : 8; F.obj.push({ t: "corrente" }); }
  if (tipo === "celular") { F.celulares = 4; F.ofensas = 4; F.hp = [1, 1]; F.obj.push({ t: "celular" }, { t: "ofensa" }); }
  if (tipo === "bloco") { F.blocos = 6; F.obj.push({ t: "bloco" }); }
  if (tipo === "barreira") { F.layout = "cheio"; F.barreira = escolhe(["faixa", "tubos", "ponte"]); F.correntes = 4; F.obj.push({ t: "barreira" }, { t: "corrente" }); }
  const p = Math.floor(r() * 6);
  F.obj.push({ t: "coletar", p, n: 18 });
  F.caso = "Desafio do dia! Hoje o tema é \"" + pagInfo(pag).titulo + "\". " + pagInfo(pag).atitude;
  return F;
}
function sequenciaDiaria() {
  let n = 0; const d = new Date();
  if (!save.diario[dataHoje()]) d.setDate(d.getDate() - 1);
  for (;;) { const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; if (!save.diario[k]) break; n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ============================================================
   TELAS: INÍCIO, MAPA, INTRO, COLEÇÃO, CERTIFICADO
   ============================================================ */
function atualizarInicio() {
  $("contColecao").textContent = save.colecao.length + "/36";
  $("inputNome").value = save.nome || "";
  $("btnJogar").textContent = Object.keys(save.estrelas).length ? "▶ Continuar" : "▶ Jogar";
  $("bauStatus").textContent = bauDisponivel() ? "Pronto!" : "Amanhã";
  $("btnBauInicio").classList.toggle("pronto", bauDisponivel());
}

function faseLiberada(k) { return k === 0 || (save.estrelas[k - 1] || 0) > 0; }
function montarMapa() {
  definirCenario(null);
  const mapa = $("mapa"); mapa.innerHTML = "";
  // Desafio do dia e revisão
  const hoje = dataHoje(), feito = save.diario[hoje], seq = sequenciaDiaria(), rev = paraRevisar().length;
  const extras = document.createElement("div"); extras.className = "mapa-extras";
  extras.innerHTML = `
    <button class="cartao-extra diario${feito ? " feito" : ""}" id="btnDiario">
      <span class="ce-ico">📅</span>
      <span class="ce-txt"><b>Desafio do dia</b><small>${feito ? "Concluído hoje ✔ Jogue de novo ou volte amanhã." : "Uma fase nova todo dia. Vença e ganhe +1 de cada reforço!"}</small></span>
      ${seq ? `<span class="ce-badge">🔥 ${seq} ${seq === 1 ? "dia" : "dias"}</span>` : ""}
    </button>
    <button class="cartao-extra bau${bauDisponivel() ? " pronto" : " feito"}" id="btnBauMapa">
      <span class="ce-ico">🎁</span>
      <span class="ce-txt"><b>Baú diário</b><small>${bauDisponivel() ? "Pronto para abrir! Sempre vem com um 🌈 arco-íris." : "Já aberto hoje. Volte amanhã!"}</small></span>
      ${bauDisponivel() ? `<span class="ce-badge">!</span>` : ""}
    </button>
    <button class="cartao-extra revisar" id="btnRevisar">
      <span class="ce-ico">📚</span>
      <span class="ce-txt"><b>Temas para revisar</b><small>${rev ? rev + (rev === 1 ? " pergunta errada para rever" : " perguntas erradas para rever") : "Veja as explicações das perguntas que você errou."}</small></span>
      ${rev ? `<span class="ce-badge">${rev}</span>` : ""}
    </button>`;
  mapa.appendChild(extras);
  $("btnDiario").onclick = () => { SOM.clique(); abrirIntro(-1); };
  $("btnRevisar").onclick = () => { SOM.clique(); abrirRevisao(); };
  $("btnBauMapa").onclick = () => { SOM.clique(); abrirBauDiario(); };
  $("mapaSeq").textContent = save.sequencia || 0;
  $("pilulaSeq").classList.toggle("acesa", (save.sequencia || 0) > 0);
  let total = 0;
  for (let p = 1; p <= 6; p++) {
    const pg = pagInfo(p);
    const sec = document.createElement("div"); sec.className = "mundo"; sec.style.setProperty("--cor", CORES_PAG[p]);
    const figsPag = FIGS.filter(f => f.pagina === p).map(f => f.numero);
    const tem = figsPag.filter(x => save.colecao.includes(x)).length;
    sec.innerHTML = `<div class="mundo-cena">${cenarioSVG(p)}</div><div class="mundo-topo"><span>Página ${p}</span><h3>${esc(pg.titulo)}</h3><small>🗂️ ${tem}/${figsPag.length} figurinhas</small></div><div class="mundo-fases"></div>`;
    FASES.forEach((F, k) => {
      if (F.pag !== p) return;
      const est = save.estrelas[k] || 0; total += est;
      const lib = faseLiberada(k);
      const b = document.createElement("button");
      b.className = "no-fase" + (lib ? "" : " bloqueada") + (est ? " feita" : "") + (lib && !est ? " atual" : "");
      b.innerHTML = `<b>${lib ? k + 1 : "🔒"}</b><span>${esc(F.nome)}</span>${htmlEstrelas(est)}`;
      b.disabled = !lib;
      b.onclick = () => { SOM.clique(); abrirIntro(k); };
      sec.querySelector(".mundo-fases").appendChild(b);
    });
    mapa.appendChild(sec);
  }
  $("totalEstrelas").textContent = total;
  $("maxEstrelas").textContent = FASES.length * 3;
  const atual = mapa.querySelector(".atual"); if (atual) setTimeout(() => atual.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
}

let faseIntro = 0;
function abrirIntro(k) {
  if (k >= FASES.length) { irPara("telaMapa"); return; }
  faseIntro = k;
  const diario = k < 0;
  const F = diario ? faseDoDia() : FASES[k], pg = pagInfo(F.pag);
  document.documentElement.style.setProperty("--cor-pag", CORES_PAG[F.pag]);
  definirCenario(F.pag);
  $("faseIntroNum").textContent = diario ? "📅 Desafio do dia" : `Fase ${k + 1} de ${FASES.length}`;
  $("faseIntroPagina").textContent = `Página ${F.pag} — ${pg.titulo}`;
  $("faseIntroTitulo").textContent = F.nome;
  $("faseIntroCaso").textContent = F.caso || pg.texto;
  $("faseIntroTexto").textContent = pg.texto;
  $("faseIntroAtitude").textContent = pg.atitude;
  $("faseIntroObjetivos").innerHTML = F.obj.map(o => `<li>${esc(textoObjetivo(o, F))}</li>`).join("");
  $("faseIntroJogadas").textContent = F.jog;
  const melhor = diario ? save.diario[dataHoje()] : save.estrelas[k];
  $("faseIntroEstrelas").innerHTML = melhor ? `Seu melhor${diario ? " hoje" : ""}: ${htmlEstrelas(melhor)} ${diario ? "" : `<small>${(save.recordes[k] || 0).toLocaleString("pt-BR")} pts</small>`}` : (diario ? "🎁 Vença para ganhar +1 de cada reforço." : "");
  const prox = ESCADA[passoDaSequencia((save.sequencia || 0) + 1) - 1];
  $("faseIntroSeq").innerHTML = `🔥 Sequência: <b>${save.sequencia || 0}</b> ${save.sequencia === 1 ? "vitória" : "vitórias"} seguidas · Vencendo esta fase: <b>${prox.bau ? "🎁 Baú cheio de reforços e figurinhas!" : prox.itens.length ? textoItens(prox.itens) : "a sequência começa!"}</b>`;
  irPara("telaFase");
}

function montarColecao() {
  const box = $("colecao"); box.innerHTML = "";
  $("contColecao2").textContent = save.colecao.length;
  for (let p = 1; p <= 6; p++) {
    const sec = document.createElement("div"); sec.className = "col-pagina"; sec.style.setProperty("--cor", CORES_PAG[p]);
    sec.innerHTML = `<h3>Página ${p} — ${esc(pagInfo(p).titulo)}</h3><div class="col-grade"></div>`;
    FIGS.filter(f => f.pagina === p).forEach(f => {
      const tem = save.colecao.includes(f.numero);
      const d = document.createElement("button");
      d.className = "col-slot" + (tem ? " tem" : "");
      d.innerHTML = tem ? `<img src="${figSrc(f.numero)}" alt="${esc(f.titulo)}" loading="lazy"><span>${pad(f.numero)}</span>` : `<b>?</b><span>${pad(f.numero)}</span>`;
      d.onclick = () => tem ? fichaFigurinha(f) : abrirModal(`<h2>Figurinha ${pad(f.numero)}</h2><p>Ainda não revelada. Ela aparece nas fases da <b>Página ${p}</b>. Vença essas fases (pode jogar de novo) para revelá-la.</p><div class="modal-botoes"><button class="btn" onclick="this.closest('.modal').classList.add('escondido')">Fechar</button></div>`);
      sec.querySelector(".col-grade").appendChild(d);
    });
    box.appendChild(sec);
  }
}
function fichaFigurinha(f) {
  abrirModal(`
    <div class="ficha">
      <img src="${figSrc(f.numero)}" alt="${esc(f.titulo)}">
      <div>
        <b class="raridade r-${(f.raridade || "").toLowerCase()}">${esc(f.raridade || "")}</b>
        <h2>${pad(f.numero)} — ${esc(f.titulo)}</h2>
        <p class="tema">${esc(f.tema || "")}</p>
        <p>${esc(f.mensagem || "")}</p>
        ${f.importancia ? `<p><b>Por que importa:</b> ${esc(f.importancia)}</p>` : ""}
        ${f.reflexao ? `<div class="reflexao"><b>Reflexão:</b> ${esc(f.reflexao)}</div>` : ""}
        ${f.lei ? `<p class="lei">⚖️ ${esc(f.lei)}</p>` : ""}
      </div>
    </div>
    <div class="modal-botoes"><button class="btn" id="mFechaFicha">Fechar</button></div>`, "largo");
  $("mFechaFicha").onclick = fecharModal;
}

function certificado() {
  const nome = save.nome || "Estudante";
  const est = Object.values(save.estrelas).reduce((a, b) => a + b, 0);
  const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  save.certificado = true; salvar();
  abrirModal(`
    <div id="certificado" class="certificado">
      <div class="cert-borda">
        <img src="${ATIVO(LOGO)}" alt="" class="cert-logo">
        <small>Game Combate ao Bullying e ao Cyberbullying</small>
        <h2>Certificado de Embaixador(a) do Respeito</h2>
        <p>Certificamos que</p>
        <p class="cert-nome">${esc(nome)}</p>
        <p>concluiu as ${FASES.length} fases da <b>Missão Respeito</b>, com <b>${est} de ${FASES.length * 3} estrelas</b> e <b>${save.colecao.length} de 36 figurinhas</b> reveladas, aprendendo a reconhecer o bullying e o cyberbullying, agir como espectador que protege e promover a cultura de paz.</p>
        <p class="cert-compromisso">“Respeito não se compartilha pela metade.”</p>
        <div class="cert-assin"><span>${hoje}</span><span>${esc(INFO.autor || "Prof. Carlos André Tavares de Lima")}<br><small>Idealização do projeto</small></span></div>
      </div>
    </div>
    <div class="modal-botoes no-print">
      <button class="btn btn-amarelo" id="mImprimir">🖨️ Imprimir ou salvar em PDF</button>
      <button class="btn" id="mFechaCert">Fechar</button>
    </div>
    <p class="no-print lei">Se a janela de impressão não abrir, tire uma captura da tela do certificado.</p>`, "largo");
  confete(); SOM.vitoria();
  $("mImprimir").onclick = () => { try { window.print(); } catch (e) {} };
  $("mFechaCert").onclick = () => { fecharModal(); irPara("telaMapa"); };
}

function comoJogar() {
  abrirModal(`
    <h2>Como jogar</h2>
    <ul class="como">
      <li><span>👆</span>Troque duas peças vizinhas (toque numa e depois na outra, ou arraste) para alinhar <b>3 ou mais</b> valores iguais.</li>
      <li><span>🚀</span><b>4 em linha</b> criam um foguete, que limpa a linha ou a coluna.</li>
      <li><span>💥</span>Combinações em <b>L ou T</b> criam uma bomba (área 3×3).</li>
      <li><span>❌</span><b>4 em quadrado</b> (ou quadrado + 1) criam a peça <b>X</b>, que limpa as duas diagonais.</li>
      <li><span>🌈</span><b>5 em linha</b> criam o arco-íris: troque-o com um valor para limpar todos daquela cor.</li>
      <li><span>✨</span>Troque <b>duas especiais</b> entre si para um efeito gigante.</li>
      <li><span>💢</span><b>Nuvens de ofensa</b> somem quando você faz combinações ao lado delas. Algumas precisam de mais de um golpe.</li>
      <li><span>🧱</span><b>Blocos de palavras que ferem</b> quebram com 3 combinações ao lado deles.</li>
      <li><span>🎀</span><b>Barreiras</b> (medo, silêncio, vergonha…): cada combinação ao lado da faixa quebra um bloco da ponta. A faixa encurta até sumir, e as peças descem para o espaço aberto.</li>
      <li><span>⛓️</span>A <b>corrente do silêncio</b> prende uma peça: combine-a para libertá-la.</li>
      <li><span>📱</span>O <b>celular com mensagem ofensiva</b> se espalha: se você não desligar nenhum na jogada, ele contamina uma peça vizinha. Combine peças ao lado dele!</li>
      <li><span>🖼️</span>Cada objetivo cumprido revela parte da <b>figurinha</b>. Ao vencer, ela entra na sua coleção.</li>
      <li><span>💡</span>No fim de cada fase há uma <b>situação-problema</b>. Acertou? Ganha um reforço.</li>
      <li><span>⭐</span>Jogadas que sobram viram foguetes de bônus. Mais pontos, mais estrelas.</li>
      <li><span>🌈</span>O reforço <b>arco-íris</b> transforma uma peça comum em arco-íris, sem gastar jogada.</li>
      <li><span>🔄</span><b>Trocar</b> troca duas peças vizinhas de lugar, mesmo sem formar combinação, e não gasta jogada. <b>Foguete ↑</b> limpa uma coluna; <b>Foguete →</b> limpa uma linha.</li>
      <li><span>⚙️</span>No botão <b>⚙️</b> da fase: música, efeitos, vibração, velocidade (1x, 2x, 5x), volume, pausa e sair da fase.</li>
      <li><span>🎁</span><b>Como ganhar reforços:</b> abra o <b>baú diário</b> (sempre vem um arco-íris), acerte a situação-problema (+1), faça cascatas x4 e x7 (+1 cada), consiga um <b>supercombo</b> (cascata x5 ou duas especiais juntas: +1 arco-íris) e vença o <b>Desafio do dia</b> (+1 de cada).</li>
      <li><span>🔥</span><b>Sequência de vitórias:</b> a cada vitória seguida você ganha prêmios maiores. Na 7ª vitória seguida, abre um <b>baú cheio de reforços e figurinhas</b>. Perdeu uma fase? A sequência volta a zero.</li>
    </ul>
    <div class="modal-botoes"><button class="btn btn-amarelo" id="mOk">Entendi!</button></div>`, "largo");
  $("mOk").onclick = fecharModal;
}

function creditos() {
  abrirModal(`
    <h2>Créditos</h2>
    <p><b>Idealização, projeto pedagógico e desenvolvimento:</b><br>${esc(INFO.autor || "Prof. Carlos André Tavares de Lima")}</p>
    <p><small>${esc(INFO.autorDescricao || "")}</small></p>
    <p>📧 ${esc(INFO.autorEmail || "cincoregioes@gmail.com")}</p>
    <p>Conteúdo baseado na Lei 13.185/2015 (Programa de Combate à Intimidação Sistemática), na Lei 13.663/2018 e na Lei 14.811/2024.</p>
    <p><b>Precisa de ajuda?</b> Fale com um professor ou a coordenação, o Conselho Tutelar, o Disque 100 ou a SaferNet (canaldeajuda.org.br).</p>
    <p class="lei">© ${new Date().getFullYear()} Carlos André Tavares de Lima. Todos os direitos reservados.</p>
    <div class="modal-botoes"><button class="btn" id="mOk2">Fechar</button></div>`);
  $("mOk2").onclick = fecharModal;
}

function pausa() {
  if (!G || G.ocupado) return;
  G.pausado = true; pararMusica();
  abrirModal(`
    <h2>Pausa</h2>
    <p><b>${nomeFase()} — ${esc(G.F.nome)}</b></p>
    <ul class="lista-objetivos">${G.F.obj.map(o => `<li>${esc(textoObjetivo(o))} — ${feitoObj(o)}/${alvoObj(o)}</li>`).join("")}</ul>
    ${save.sequencia > 0 && G.jogou ? `<p class="aviso-seq">🔥 Reiniciar ou sair agora conta como derrota: sua sequência de <b>${save.sequencia}</b> volta a zero.</p>` : ""}
    <div class="modal-botoes">
      <button class="btn btn-amarelo" id="pCont">▶ Continuar</button>
      <button class="btn" id="pComo">❓ Como jogar</button>
      <button class="btn" id="pRein">↻ Reiniciar fase</button>
      <button class="btn" id="pMapa">🗺️ Sair para o mapa</button>
    </div>`);
  $("pCont").onclick = fecharModal;
  $("pComo").onclick = comoJogar;
  $("pRein").onclick = () => { if (G.jogou) registrarDerrota(); reiniciar(); };
  $("pMapa").onclick = () => { if (G.jogou) registrarDerrota(); fecharModal(); irPara("telaMapa"); };
}

/* ============================================================
   RECOMPENSAS: baú diário, sequência de vitórias e tela de desempenho
   ============================================================ */
const ITENS = {
  martelo: { ico: "🔨", nome: "Martelo" }, foguete: { ico: "🚀", nome: "Foguete" },
  mistura: { ico: "🔀", nome: "Misturar" }, arco: { ico: "🌈", nome: "Arco-íris" },
  coluna: { ico: "⏫", nome: "Foguete para cima" }, troca: { ico: "🔄", nome: "Trocar peças" },
  figurinha: { ico: "🃏", nome: "Figurinha" }
};
/* Escada da sequência de vitórias: cada vitória seguida sobe um degrau.
   Na 7ª vitória seguida: baú cheio de reforços e figurinhas. Perdeu? Volta a zero. */
const ESCADA = [
  { itens: [] },
  { itens: [{ k: "martelo", n: 1 }] },
  { itens: [{ k: "martelo", n: 1 }, { k: "foguete", n: 1 }] },
  { itens: [{ k: "coluna", n: 1 }, { k: "mistura", n: 1 }] },
  { itens: [{ k: "arco", n: 1 }, { k: "troca", n: 1 }] },
  { itens: [{ k: "foguete", n: 1 }, { k: "coluna", n: 1 }, { k: "mistura", n: 1 }] },
  { bau: true, itens: [{ k: "martelo", n: 2 }, { k: "foguete", n: 2 }, { k: "coluna", n: 2 }, { k: "mistura", n: 2 }, { k: "troca", n: 1 }, { k: "arco", n: 2 }, { k: "figurinha", n: 2 }] }
];
const passoDaSequencia = seq => seq <= 0 ? 0 : ((seq - 1) % ESCADA.length) + 1;
const textoItens = itens => itens.map(it => ITENS[it.k].ico + " " + (it.n > 1 ? it.n + " " : "") + ITENS[it.k].nome).join(" + ");

function darItens(itens) {
  const out = [];
  itens.forEach(it => {
    if (it.k === "figurinha") {
      for (let j = 0; j < it.n; j++) {
        const faltam = FIGS.map(f => f.numero).filter(n => !save.colecao.includes(n));
        if (faltam.length) { const n = faltam[rnd(faltam.length)]; save.colecao.push(n); out.push({ k: "figurinha", n: 1, fig: n }); }
        else { save.boosters.arco = (save.boosters.arco || 0) + 1; out.push({ k: "arco", n: 1 }); } // coleção completa: vira arco-íris
      }
    } else { save.boosters[it.k] = (save.boosters[it.k] || 0) + it.n; out.push(Object.assign({}, it)); }
  });
  salvar();
  return out;
}
function registrarVitoria() {
  save.sequencia = (save.sequencia || 0) + 1;
  save.melhorSequencia = Math.max(save.melhorSequencia || 0, save.sequencia);
  const passo = passoDaSequencia(save.sequencia), degrau = ESCADA[passo - 1];
  const ganhos = degrau.itens.length ? darItens(degrau.itens) : [];
  salvar();
  return { passo, bau: !!degrau.bau, ganhos };
}
function registrarDerrota() {
  if ((save.sequencia || 0) > 0) { save.sequencia = 0; salvar(); }
}

function htmlEscada(passo) {
  return `<div class="escada">${ESCADA.map((d, i) => {
    const n = i + 1, estado = n < passo ? "feito" : n === passo ? "agora" : "futuro";
    const premio = d.bau ? "🎁" : d.itens.length ? d.itens.map(it => ITENS[it.k].ico + (it.n > 1 ? "<sup>×" + it.n + "</sup>" : "")).join("") : "🔥";
    return `<div class="degrau ${estado}${d.bau ? " degrau-bau" : ""}"><span class="dg-premio">${premio}</span><span class="dg-n">${n === passo ? "✔ " : ""}${n}ª</span></div>`;
  }).join("")}</div>`;
}
function textoProximo(passo) {
  if (passo >= ESCADA.length) return "🏆 Você completou a sequência e abriu o baú! A escada recomeça, e sua sequência continua contando.";
  const prox = ESCADA[passo];
  const faltam = ESCADA.length - passo;
  return `Próxima vitória: <b>${prox.bau ? "🎁 Baú cheio de reforços e figurinhas!" : textoItens(prox.itens)}</b>` +
    (prox.bau ? "" : ` · Faltam <b>${faltam}</b> ${faltam === 1 ? "vitória" : "vitórias"} para o 🎁 baú.`) +
    `<br><small>Se perder uma fase, a sequência volta a zero.</small>`;
}

/* ---------- Baú (desenho original) ---------- */
function bauSVG(tipo) {
  const g = tipo === "grande", id = "bau" + tipo;
  return `<svg viewBox="0 0 200 180" class="bau-svg bau-${tipo}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}c" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${g ? "#a855f7" : "#b45309"}"/><stop offset="1" stop-color="${g ? "#581c87" : "#78350f"}"/></linearGradient>
      <linearGradient id="${id}o" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#d97706"/></linearGradient>
      <radialGradient id="${id}l"><stop offset="0" stop-color="#fff7ae"/><stop offset=".5" stop-color="rgba(250,204,21,.55)"/><stop offset="1" stop-color="rgba(250,204,21,0)"/></radialGradient>
    </defs>
    <g class="bau-luz"><circle cx="100" cy="80" r="95" fill="url(#${id}l)"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="97" y="-20" width="6" height="70" rx="3" fill="rgba(255,240,150,.55)" transform="rotate(${i * 30} 100 80)"/>`).join("")}</g>
    <ellipse cx="100" cy="166" rx="78" ry="9" fill="rgba(0,0,0,.3)"/>
    <rect x="20" y="82" width="160" height="78" rx="10" fill="url(#${id}c)"/>
    <rect x="20" y="82" width="160" height="12" fill="url(#${id}o)"/>
    <rect x="36" y="82" width="14" height="78" fill="url(#${id}o)"/><rect x="150" y="82" width="14" height="78" fill="url(#${id}o)"/>
    <rect x="86" y="92" width="28" height="32" rx="5" fill="url(#${id}o)" stroke="#92400e" stroke-width="2"/>
    <circle cx="100" cy="104" r="4" fill="#78350f"/><rect x="98" y="104" width="4" height="10" fill="#78350f"/>
    ${g ? `<circle cx="70" cy="125" r="7" fill="#22d3ee"/><circle cx="130" cy="125" r="7" fill="#f472b6"/><circle cx="100" cy="145" r="6" fill="#4ade80"/>` : ""}
    <g class="bau-tampa">
      <path d="M20 84 L20 62 Q100 8 180 62 L180 84 Z" fill="url(#${id}c)"/>
      <path d="M20 84 L20 74 L180 74 L180 84 Z" fill="url(#${id}o)"/>
      <path d="M36 84 L36 48 Q43 44 50 41 L50 84 Z" fill="url(#${id}o)"/><path d="M150 84 L150 41 Q157 44 164 48 L164 84 Z" fill="url(#${id}o)"/>
      ${g ? `<path d="M100 22 l8 12 -8 12 -8 -12z" fill="#fde047" stroke="#fff" stroke-width="2"/>` : ""}
    </g>
  </svg>`;
}

/* ---------- Tela "Suas recompensas" (com ou sem baú para abrir) ---------- */
function telaRecompensas({ bau = null, titulo, sub = "", itens, depois }) {
  abrirModal(`
    <div class="recompensas">
      <div class="fita"><span>${esc(titulo)}</span></div>
      ${sub ? `<p class="rec-sub">${sub}</p>` : ""}
      ${bau ? `<button class="bau-box fechado" id="bauBtn" aria-label="Abrir o baú">${bauSVG(bau)}</button>` : ""}
      <div class="rec-itens${bau ? " escondidos" : ""}" id="recItens">${itens.map((it, i) => `
        <div class="rec-item" style="--i:${i}">
          ${it.k === "figurinha" ? `<img src="${figSrc(it.fig)}" alt="Figurinha ${pad(it.fig)}">` : `<span class="rec-ico">${ITENS[it.k].ico}</span>`}
          <b class="rec-qtd">${it.k === "figurinha" ? "nº " + pad(it.fig) : "x" + it.n}</b>
          <small>${ITENS[it.k].nome}</small>
        </div>`).join("")}</div>
      <p class="rec-dica" id="recDica">${bau ? "Toque no baú para abrir!" : ""}</p>
      <button class="btn btn-amarelo rec-resgatar${bau ? " escondido" : ""}" id="recResgatar">Toque para resgatar</button>
    </div>`, "recompensas-modal");
  let aberto = !bau;
  const mostrarItens = () => {
    $("recItens").classList.remove("escondidos");
    itens.forEach((it, i) => setTimeout(() => { tom(700 + i * 90, 0.12, "triangle", 0.14); }, 150 + i * 160));
    setTimeout(() => { $("recDica").textContent = ""; $("recResgatar").classList.remove("escondido"); }, 300 + itens.length * 160);
  };
  if (bau) {
    $("bauBtn").onclick = () => {
      if (aberto) return; aberto = true;
      const b = $("bauBtn"); b.classList.remove("fechado"); b.classList.add("aberto");
      SOM.reforco(); setTimeout(() => SOM.fogos(), 250); vibrar([40, 30, 80]);
      const r = b.getBoundingClientRect(); particulas(r.left + r.width / 2, r.top + r.height * .4, "✨", 14);
      setTimeout(mostrarItens, 450);
    };
  } else { SOM.vitoria(); mostrarItens(); }
  $("recResgatar").onclick = () => {
    SOM.acerto(1);
    document.querySelectorAll(".rec-item").forEach(e => e.classList.add("resgatado"));
    setTimeout(() => { fecharModal(); atualizarInicio(); if ($("telaMapa").classList.contains("ativa")) montarMapa(); if (G && $("telaJogo").classList.contains("ativa")) atualizarBoosters(); if (depois) depois(); }, 450);
  };
}

/* ---------- Baú diário: abre uma vez por dia, sempre com 1 arco-íris grátis ---------- */
const bauDisponivel = () => save.bauDiario !== dataHoje();
function abrirBauDiario() {
  if (!bauDisponivel()) {
    const agora = new Date(), amanha = new Date(agora); amanha.setHours(24, 0, 0, 0);
    const h = Math.floor((amanha - agora) / 3600000), m = Math.floor((amanha - agora) % 3600000 / 60000);
    abrirModal(`<div class="bau-box mini">${bauSVG("diario")}</div><h2>Baú diário já aberto</h2><p>Um novo baú fica pronto em <b>${h}h ${m}min</b>. Volte amanhã!</p><div class="modal-botoes"><button class="btn btn-amarelo" id="mOkBau">Ok</button></div>`);
    $("mOkBau").onclick = fecharModal; return;
  }
  const sorteio = ["martelo", "foguete", "mistura", "coluna", "troca"];
  const brutos = [{ k: "arco", n: 1 }];
  for (let j = 0; j < 2; j++) { const k = sorteio[rnd(sorteio.length)]; const ja = brutos.find(x => x.k === k); if (ja) ja.n++; else brutos.push({ k, n: 1 }); }
  save.bauDiario = dataHoje();
  const ganhos = darItens(brutos);
  telaRecompensas({ bau: "diario", titulo: "Baú diário", sub: "Seu presente de hoje! Volte amanhã para abrir outro.", itens: ganhos });
}

/* ---------- Tela de resultado da fase ---------- */
function mostrarResultado(estrelas, nova, premioDiario, seq) {
  const f = figInfo(G.fig), S = G.stats;
  const usadas = G.F.jog + (G.extra || 0) - G.sobra;
  const linhas = [
    ["🎯", "Jogadas usadas", `${usadas}/${G.F.jog + (G.extra || 0)}`],
    ["🌊", "Maior cascata", "x" + S.maiorCascata],
    ["✨", "Peças especiais criadas", S.especiais],
    S.combosEspeciais ? ["💎", "Combinações de especiais", S.combosEspeciais] : null,
    G.ofensasTotal ? ["💢", "Ofensas desfeitas", `${G.ofensasQuebradas}/${G.ofensasTotal}`] : null,
    G.correntesTotal ? ["⛓️", "Correntes quebradas", `${G.correntesQuebradas}/${G.correntesTotal}`] : null,
    G.celularesQuebrados ? ["📵", "Celulares desligados", G.celularesQuebrados] : null
  ].filter(Boolean);
  // tudo o que foi ganho nesta fase
  const ganhos = [];
  G.ganhos.forEach(g => ganhos.push({ k: g.k, n: g.n, motivo: g.motivo }));
  if (premioDiario) ["martelo", "foguete", "mistura"].forEach(k => ganhos.push({ k, n: 1, motivo: "Desafio do dia" }));
  if (!seq.bau) seq.ganhos.forEach(g => ganhos.push({ k: g.k, n: g.n, motivo: seq.passo + "ª vitória seguida" }));
  abrirModal(`
    <span class="etiqueta">${G.diario ? "📅 Desafio do dia concluído" : "Fase " + (G.n + 1) + " concluída"}</span>
    <h2>${esc(G.F.nome)}</h2>
    ${htmlEstrelas(estrelas, 3, "grandes animadas")}
    <p class="placar">${G.pontos.toLocaleString("pt-BR")} pontos</p>
    <div class="resultado">
      <div class="res-fig">
        ${G.figTravada ? `<div class="fig-trava"><img src="${figSrc(G.fig)}" alt="Figurinha ${pad(G.fig)}"><span>🔒</span></div>` : `<img src="${figSrc(G.fig)}" alt="Figurinha ${pad(G.fig)}" class="carta-gira">`}
        <div><b>${pad(G.fig)} — ${esc(f.titulo)}</b>${G.figTravada ? `<small class="trava-txt">🔒 Responda certo a situação-problema para liberar esta figurinha${nova ? " (é nova!)" : ""}.</small>` : `<small class="${nova ? "nova" : ""}">${nova ? "✨ Nova na coleção!" : "Você já tinha esta."}</small>${G.foiProAlbum ? `<small class="nova">📒 Também foi para o seu álbum!</small>` : ""}`}</div>
      </div>
      <div class="res-desempenho">
        <h3>📊 Seu desempenho</h3>
        <ul>${linhas.map(l => `<li><span>${l[0]}</span>${l[1]}<b>${l[2]}</b></li>`).join("")}</ul>
      </div>
    </div>
    <div class="res-bloco">
      <h3>🎁 Ganhou nesta fase</h3>
      ${ganhos.length || seq.bau ? `<div class="chips">${ganhos.map(g => `<span class="chip">${ITENS[g.k].ico} +${g.n} ${ITENS[g.k].nome}<small>${esc(g.motivo)}</small></span>`).join("")}${seq.bau ? `<span class="chip chip-bau">🎁 Baú da sequência<small>7 vitórias seguidas!</small></span>` : ""}</div>` : `<p class="res-vazio">Nada desta vez. Continue vencendo para subir na sequência!</p>`}
    </div>
    <div class="res-bloco">
      <h3>🔥 Sequência de vitórias: <b class="seq-num">${save.sequencia}</b>${save.melhorSequencia > save.sequencia ? ` <small>(recorde: ${save.melhorSequencia})</small>` : ""}</h3>
      ${htmlEscada(seq.passo)}
      <p class="res-prox">${textoProximo(seq.passo)}</p>
    </div>
    <div class="modal-botoes">
      ${seq.bau ? `<button class="btn btn-grande btn-amarelo" id="mBauSeq">🎁 Abrir o baú da sequência!</button>`
                : `<button class="btn btn-grande btn-amarelo" id="mPergunta">${G.figTravada ? "💡 Responder para liberar a figurinha" : "💡 Situação-problema (ganhe um reforço)"}</button>`}
    </div>`, "largo");
  [1, 2, 3].forEach(k => { if (k <= estrelas) setTimeout(() => SOM.estrela(k), 2400 + k * 250); });
  const irPergunta = () => perguntar(G.F.pag, (certo, tentativa) => {
    let premio = "";
    if (G.figTravada) { const r = liberarFigurinha(); G.foiProAlbum = r.album; G.figLiberada = r; }
    // reforço de brinde para quem acerta de primeira
    if (certo && tentativa === 1) { const ks = ["martelo", "foguete", "mistura", "coluna", "troca"], k = ks[rnd(ks.length)]; save.boosters[k] = (save.boosters[k] || 0) + 1; salvar(); premio = ITENS[k].ico + " +1 " + ITENS[k].nome; }
    depoisDaPergunta(certo, premio);
  }, { retentar: G.figTravada });
  if ($("mPergunta")) $("mPergunta").onclick = irPergunta;
  if ($("mBauSeq")) $("mBauSeq").onclick = () => telaRecompensas({ bau: "grande", titulo: "Baú da sequência", sub: `${save.sequencia} vitórias seguidas! Reforços e figurinhas novas para você.`, itens: seq.ganhos, depois: irPergunta });
}

/* ---------------- Mascote: Gentil ----------------
   Personagem original do projeto. Humores: feliz, festa, preocupado, triste. */
function mascoteSVG(n = 0) {
  const c = "mgCorpo" + n, k = "mgCapa" + n;
  return `<svg viewBox="0 0 120 130" class="mascote-svg" aria-hidden="true">
    <defs>
      <radialGradient id="${c}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".6" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>
      <linearGradient id="${k}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#facc15"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
    </defs>
    <ellipse cx="60" cy="124" rx="30" ry="5" fill="rgba(0,0,0,.25)"/>
    <path class="m-capa" d="M28 70 Q60 132 92 70 L86 112 Q60 126 34 112 Z" fill="url(#${k})"/>
    <g class="m-bracos">
      <path class="m-braco-e" d="M24 78 Q10 74 8 62" stroke="#1e3a8a" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path class="m-braco-d" d="M96 78 Q110 74 112 62" stroke="#1e3a8a" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>
    <line x1="60" y1="22" x2="60" y2="10" stroke="#1e3a8a" stroke-width="4" stroke-linecap="round"/>
    <path class="m-antena" d="M60 12 C54 2 44 8 52 15 L60 21 L68 15 C76 8 66 2 60 12 Z" fill="#f43f5e"/>
    <circle cx="60" cy="68" r="46" fill="url(#${c})"/>
    <ellipse cx="48" cy="40" rx="14" ry="8" fill="rgba(255,255,255,.35)" transform="rotate(-25 48 40)"/>
    <g class="m-olhos-abertos">
      <ellipse cx="45" cy="62" rx="9" ry="11" fill="#fff"/><ellipse cx="75" cy="62" rx="9" ry="11" fill="#fff"/>
      <circle class="m-pupila" cx="47" cy="64" r="5.5" fill="#0f172a"/><circle class="m-pupila" cx="77" cy="64" r="5.5" fill="#0f172a"/>
      <circle cx="49" cy="61" r="1.8" fill="#fff"/><circle cx="79" cy="61" r="1.8" fill="#fff"/>
    </g>
    <g class="m-olhos-festa" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round">
      <path d="M37 64 Q45 54 53 64"/><path d="M67 64 Q75 54 83 64"/>
    </g>
    <g class="m-sobrancelhas" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round">
      <line x1="37" y1="47" x2="51" y2="51"/><line x1="83" y1="47" x2="69" y2="51"/>
    </g>
    <circle cx="34" cy="80" r="6" fill="#fb7185" opacity=".6"/><circle cx="86" cy="80" r="6" fill="#fb7185" opacity=".6"/>
    <path class="m-boca-feliz" d="M48 82 Q60 94 72 82" stroke="#0f172a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path class="m-boca-festa" d="M46 80 Q60 102 74 80 Z" fill="#0f172a"/>
    <path class="m-boca-triste" d="M50 90 Q60 82 70 90" stroke="#0f172a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M52 100 C52 96 57 95 60 99 C63 95 68 96 68 100 C68 104 60 109 60 109 C60 109 52 104 52 100 Z" fill="#fff" opacity=".9"/>
  </svg>`;
}
let mascoteT = null;
function falarMascote(texto, humor = "feliz") {
  document.querySelectorAll(".mascote").forEach(m => {
    m.dataset.humor = humor;
    const b = m.querySelector(".balao"); if (b) b.textContent = texto;
    m.classList.remove("fala"); void m.offsetWidth; m.classList.add("fala");
  });
  clearTimeout(mascoteT);
  if (humor !== "feliz") mascoteT = setTimeout(() => document.querySelectorAll(".mascote").forEach(m => m.dataset.humor = "feliz"), 3500);
}
function dicaInicialMascote() {
  const o = G.F.obj;
  if (o.some(x => x.t === "barreira")) return "Cada combinação ao lado de uma barreira 🎀 quebra um bloco da ponta. A faixa encurta até sumir!";
  if (o.some(x => x.t === "bloco")) return "Cada bloco 🧱 com palavra que fere quebra com 3 combinações ao lado dele.";
  if (o.some(x => x.t === "celular")) return "Os celulares 📱 espalham ofensas a cada jogada! Combine peças ao lado deles para desligar.";
  if (o.some(x => x.t === "corrente")) return "Peças presas ⛓️ não se movem. Combine-as com outras iguais para quebrar o silêncio!";
  if (o.some(x => x.t === "ofensa")) return "Faça combinações ao lado das nuvens 💢 para desfazer as ofensas.";
  return "Junte 4 ou mais peças iguais para criar especiais. Vamos nessa!";
}

/* ---------------- Cenários de cada página ---------------- */
const CENAS = {
  // 1 — sala de aula: quadro, relógio e carteiras
  1: `<rect x="520" y="120" width="560" height="280" rx="14" fill="#14532d" stroke="#fff" stroke-width="10"/>
      <path d="M580 200h200M580 250h300M580 300h160" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>
      <circle cx="1270" cy="170" r="55" fill="none" stroke="#fff" stroke-width="10"/><path d="M1270 170v-35M1270 170h25" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      ${[0,1,2,3].map(i => `<g transform="translate(${180 + i * 360} 640)"><rect x="0" y="0" width="220" height="24" rx="6" fill="#fff"/><rect x="20" y="24" width="14" height="110" fill="#fff"/><rect x="186" y="24" width="14" height="110" fill="#fff"/></g>`).join("")}`,
  // 2 — pátio: árvores, banco e sol
  2: `<circle cx="1350" cy="160" r="80" fill="#fde047"/>
      ${[[200,1],[520,.8],[1180,1.1]].map(([x,s]) => `<g transform="translate(${x} 520) scale(${s})"><rect x="-18" y="40" width="36" height="200" fill="#fff"/><circle cx="0" cy="0" r="110" fill="#fff"/><circle cx="-80" cy="50" r="70" fill="#fff"/><circle cx="80" cy="50" r="70" fill="#fff"/></g>`).join("")}
      <rect x="700" y="700" width="320" height="26" rx="8" fill="#fff"/><rect x="720" y="726" width="16" height="70" fill="#fff"/><rect x="984" y="726" width="16" height="70" fill="#fff"/>
      <rect x="0" y="800" width="1600" height="100" fill="#fff" opacity=".6"/>`,
  // 3 — redes sociais: celulares, balões e corações
  3: `${[[220,260,-12],[1320,300,10],[760,560,-4]].map(([x,y,r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-80" y="-150" width="160" height="300" rx="26" fill="none" stroke="#fff" stroke-width="12"/><circle cx="0" cy="120" r="10" fill="#fff"/><rect x="-50" y="-100" width="100" height="40" rx="12" fill="#fff"/><rect x="-50" y="-40" width="70" height="40" rx="12" fill="#fff"/></g>`).join("")}
      ${[[520,180],[1050,200],[460,700],[1180,680]].map(([x,y]) => `<path transform="translate(${x} ${y})" d="M0 0h120a20 20 0 0 1 20 20v50a20 20 0 0 1-20 20H40l-30 26v-26H0a20 20 0 0 1-20-20V20A20 20 0 0 1 0 0Z" fill="#fff"/>`).join("")}
      ${[[1000,460],[360,480],[1460,580]].map(([x,y]) => `<path transform="translate(${x} ${y}) scale(2.2)" d="M0 8C0 0 10 -4 16 4C22 -4 32 0 32 8C32 18 16 28 16 28C16 28 0 18 0 8Z" fill="#fff"/>`).join("")}`,
  // 4 — biblioteca/corredor: estantes e armários
  4: `${[0,1].map(i => `<g transform="translate(${140 + i * 1000} 220)"><rect x="0" y="0" width="340" height="560" fill="none" stroke="#fff" stroke-width="12"/>${[0,1,2,3].map(j => `<line x1="0" x2="340" y1="${140 * (j + 1)}" y2="${140 * (j + 1)}" stroke="#fff" stroke-width="10"/>${[0,1,2,3,4,5,6].map(b => `<rect x="${18 + b * 44}" y="${140 * j + 30 + (b % 3) * 8}" width="30" height="${100 - (b % 3) * 8}" fill="#fff"/>`).join("")}`).join("")}</g>`).join("")}
      ${[0,1,2].map(i => `<rect x="${620 + i * 130}" y="360" width="110" height="420" rx="6" fill="none" stroke="#fff" stroke-width="10"/><circle cx="${700 + i * 130}" cy="560" r="8" fill="#fff"/>`).join("")}`,
  // 5 — quadra: linhas, tabela de basquete e bola
  5: `<rect x="100" y="560" width="1400" height="300" fill="none" stroke="#fff" stroke-width="10"/><line x1="800" y1="560" x2="800" y2="860" stroke="#fff" stroke-width="10"/><circle cx="800" cy="710" r="90" fill="none" stroke="#fff" stroke-width="10"/>
      <rect x="1240" y="140" width="16" height="420" fill="#fff"/><rect x="1110" y="150" width="200" height="130" rx="8" fill="none" stroke="#fff" stroke-width="12"/><ellipse cx="1180" cy="300" rx="50" ry="12" fill="none" stroke="#fff" stroke-width="10"/>
      <circle cx="360" cy="420" r="70" fill="#fff"/><path d="M290 420h140M360 350v140M310 370q50 50 0 100M410 370q-50 50 0 100" stroke="#0f172a" stroke-width="6" fill="none" opacity=".4"/>`,
  // 6 — praça da paz: arco-íris, sol, flores e pombas
  6: `<g fill="none" stroke-width="34" opacity=".9"><path d="M300 820a500 500 0 0 1 1000 0" stroke="#f87171"/><path d="M340 820a460 460 0 0 1 920 0" stroke="#fbbf24"/><path d="M380 820a420 420 0 0 1 840 0" stroke="#4ade80"/><path d="M420 820a380 380 0 0 1 760 0" stroke="#60a5fa"/></g>
      ${[[180,760],[300,800],[1320,770],[1460,800],[760,840]].map(([x,y]) => `<g transform="translate(${x} ${y})"><rect x="-4" y="0" width="8" height="70" fill="#fff"/>${[0,72,144,216,288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 22}" cy="${Math.sin(a * Math.PI / 180) * 22}" r="16" fill="#fff"/>`).join("")}<circle r="12" fill="#fde047"/></g>`).join("")}
      ${[[260,240],[1300,200]].map(([x,y]) => `<path transform="translate(${x} ${y}) scale(2.4)" d="M0 20 Q20 0 40 14 Q55 4 70 8 Q58 16 52 24 Q40 40 14 34 Q4 30 0 20Z" fill="#fff"/>`).join("")}`
};
function cenarioSVG(p) { return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${CENAS[p] || ""}</svg>`; }
function definirCenario(p) {
  const c = $("cenario");
  if (c.dataset.p === String(p)) return;
  c.dataset.p = String(p);
  c.classList.remove("mostra");
  setTimeout(() => { c.innerHTML = p ? cenarioSVG(p) : ""; if (p) c.classList.add("mostra"); }, 150);
}

/* ---------------- Vibração (celulares) ---------------- */
function vibrar(padrao) {
  if (!save.vibrar || save.mudo || !navigator.vibrate) return;
  try { navigator.vibrate(padrao); } catch (e) {}
}

/* ============================================================
   ÁREA DO PROFESSOR
   Protegida por uma senha numérica criada no primeiro acesso.
   Mostra o progresso salvo NESTE aparelho/navegador.
   ============================================================ */
function areaProfessor() {
  if (!save.pin) {
    abrirModal(`
      <h2>👩‍🏫 Área do professor</h2>
      <p>Crie uma senha de 4 a 6 números. Ela protege o relatório e o botão de zerar o progresso deste aparelho.</p>
      <input id="pin1" class="campo-pin" inputmode="numeric" maxlength="6" placeholder="Nova senha" autocomplete="off">
      <input id="pin2" class="campo-pin" inputmode="numeric" maxlength="6" placeholder="Repita a senha" autocomplete="off">
      <p id="pinMsg" class="pin-msg"></p>
      <div class="modal-botoes"><button class="btn btn-amarelo" id="pinOk">Criar senha</button><button class="btn" id="pinSai">Cancelar</button></div>`);
    $("pinSai").onclick = fecharModal;
    $("pinOk").onclick = () => {
      const a = $("pin1").value.trim(), b = $("pin2").value.trim();
      if (!/^\d{4,6}$/.test(a)) { $("pinMsg").textContent = "Use de 4 a 6 números."; return; }
      if (a !== b) { $("pinMsg").textContent = "As senhas não são iguais."; return; }
      save.pin = a; salvar(); painelProfessor();
    };
    $("pin1").focus();
    return;
  }
  abrirModal(`
    <h2>👩‍🏫 Área do professor</h2>
    <p>Digite a senha do professor.</p>
    <input id="pinIn" class="campo-pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off">
    <p id="pinMsg" class="pin-msg"></p>
    <div class="modal-botoes"><button class="btn btn-amarelo" id="pinOk">Entrar</button><button class="btn" id="pinSai">Cancelar</button></div>`);
  const entrar = () => { if ($("pinIn").value.trim() === save.pin) painelProfessor(); else { $("pinMsg").textContent = "Senha incorreta."; $("pinIn").value = ""; SOM.erro(); } };
  $("pinOk").onclick = entrar;
  $("pinIn").addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
  $("pinSai").onclick = fecharModal;
  $("pinIn").focus();
}
function dadosRelatorio() {
  const fases = FASES.filter((_, k) => save.estrelas[k] > 0).length;
  const estrelas = Object.values(save.estrelas).reduce((a, b) => a + b, 0);
  const regs = BANCO.map(b => ({ b, r: registroDe(b.id) })).filter(x => x.r.c + x.r.e > 0);
  const acertos = regs.reduce((a, x) => a + x.r.c, 0), erros = regs.reduce((a, x) => a + x.r.e, 0);
  const temas = [1, 2, 3, 4, 5, 6].map(p => {
    const rs = regs.filter(x => x.b.pag === p);
    const c = rs.reduce((a, x) => a + x.r.c, 0), e = rs.reduce((a, x) => a + x.r.e, 0);
    return { p, titulo: pagInfo(p).titulo, c, e, pct: c + e ? Math.round(c / (c + e) * 100) : null };
  });
  const dificeis = regs.filter(x => x.r.e > 0).sort((a, b) => (b.r.e - b.r.c) - (a.r.e - a.r.c) || b.r.e - a.r.e).slice(0, 8);
  const dias = Object.keys(save.diario).length;
  return { fases, estrelas, acertos, erros, temas, dificeis, dias, pct: acertos + erros ? Math.round(acertos / (acertos + erros) * 100) : null };
}
function painelProfessor() {
  const d = dadosRelatorio();
  const ultimo = save.ultimoAcesso ? new Date(save.ultimoAcesso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";
  abrirModal(`
    <h2>👩‍🏫 Relatório do aluno</h2>
    <p class="prof-aluno"><b>${esc(save.nome || "Aluno sem nome")}</b> · última atividade: ${ultimo}</p>
    <div class="prof-cards">
      <div><b>${d.fases}/${FASES.length}</b><small>fases concluídas</small></div>
      <div><b>${d.estrelas}/${FASES.length * 3}</b><small>estrelas</small></div>
      <div><b>${save.colecao.length}/36</b><small>figurinhas</small></div>
      <div><b>${d.pct === null ? "—" : d.pct + "%"}</b><small>acertos nas perguntas (${d.acertos} ✔ · ${d.erros} ✘)</small></div>
      <div><b>${d.dias}</b><small>desafios do dia</small></div>
    </div>
    <h3 class="prof-h">Acertos por tema</h3>
    <div class="prof-temas">${d.temas.map(t => `
      <div class="prof-tema"><span>${t.p}. ${esc(t.titulo)}</span>
        <div class="prof-barra"><div style="width:${t.pct || 0}%;background:${t.pct === null ? "transparent" : t.pct >= 70 ? "#22c55e" : t.pct >= 50 ? "#f59e0b" : "#ef4444"}"></div></div>
        <b>${t.pct === null ? "sem respostas" : t.pct + "% (" + t.c + "/" + (t.c + t.e) + ")"}</b></div>`).join("")}</div>
    <h3 class="prof-h">Perguntas com mais erros</h3>
    ${d.dificeis.length ? `<ol class="prof-dificeis">${d.dificeis.map(x => `<li><b>${esc(x.b.q[0])}</b><br><small>Certa: ${esc(x.b.q[1][x.b.q[2]])} · ${x.r.e} erro(s), ${x.r.c} acerto(s) · Página ${x.b.pag}</small></li>`).join("")}</ol>` : `<p>Nenhum erro registrado até agora.</p>`}
    <p class="lei">Os dados ficam salvos só neste aparelho e navegador. Em computador compartilhado, cada aluno deve usar o próprio perfil do navegador, ou zere o progresso entre um aluno e outro.</p>
    <p id="profMsg" class="pin-msg"></p>
    <div class="modal-botoes">
      <button class="btn btn-amarelo" id="profCopiar">📋 Copiar relatório</button>
      <button class="btn" id="profTrava">${travaLigada() ? "🔒 Figurinha só com resposta certa: LIGADO" : "🔓 Figurinha só com resposta certa: DESLIGADO"}</button>
      <button class="btn" id="profSenha">🔑 Trocar senha</button>
      <button class="btn" id="profZerar">🔄 Zerar progresso</button>
      <button class="btn" id="profFechar">Fechar</button>
    </div>`, "largo");
  $("profFechar").onclick = fecharModal;
  $("profSenha").onclick = () => { save.pin = ""; salvar(); areaProfessor(); };
  $("profTrava").onclick = () => { save.travaFigurinha = !travaLigada(); salvar(); painelProfessor(); };
  $("profCopiar").onclick = async () => {
    const txt = textoRelatorio(d);
    try { await navigator.clipboard.writeText(txt); $("profMsg").textContent = "Relatório copiado! Cole no WhatsApp, e-mail ou documento."; }
    catch (e) { abrirModal(`<h2>Relatório</h2><p>Selecione o texto e copie:</p><textarea class="prof-texto" readonly>${esc(txt)}</textarea><div class="modal-botoes"><button class="btn" id="profVolta">Voltar</button></div>`, "largo"); $("profVolta").onclick = painelProfessor; }
  };
  $("profZerar").onclick = () => {
    const btn = $("profZerar");
    if (!btn.dataset.confirma) { btn.dataset.confirma = "1"; btn.textContent = "⚠️ Toque de novo para confirmar"; btn.classList.add("perigo"); return; }
    const manter = { pin: save.pin, som: save.som, musica: save.musica, volMusica: save.volMusica, volEfeitos: save.volEfeitos, vibrar: save.vibrar, velocidade: save.velocidade, travaFigurinha: save.travaFigurinha, musicaPadrao: true, fases18: true, fases36: true };
    Object.keys(save).forEach(k => delete save[k]);
    Object.assign(save, { nome: "", estrelas: {}, recordes: {}, colecao: [], boosters: { martelo: 2, foguete: 1, mistura: 2, arco: 1, coluna: 1, troca: 1 }, sequencia: 0, melhorSequencia: 0, bauDiario: "", perguntas: {}, diario: {}, mudo: false, certificado: false }, manter);
    salvar(); fecharModal(); irPara("telaInicio");
  };
}
function textoRelatorio(d) {
  const linhas = [
    "MISSÃO RESPEITO — Relatório do aluno",
    "Aluno: " + (save.nome || "sem nome"),
    "Data: " + new Date().toLocaleDateString("pt-BR"),
    "",
    `Fases concluídas: ${d.fases}/${FASES.length}`,
    `Estrelas: ${d.estrelas}/${FASES.length * 3}`,
    `Figurinhas: ${save.colecao.length}/36`,
    `Situações-problema: ${d.acertos} acertos e ${d.erros} erros${d.pct === null ? "" : " (" + d.pct + "% de acerto)"}`,
    `Desafios do dia concluídos: ${d.dias}`,
    "",
    "Acertos por tema:",
    ...d.temas.map(t => `- ${t.titulo}: ${t.pct === null ? "sem respostas" : t.pct + "% (" + t.c + "/" + (t.c + t.e) + ")"}`)
  ];
  if (d.dificeis.length) linhas.push("", "Perguntas para retomar em sala:", ...d.dificeis.map((x, i) => `${i + 1}. ${x.b.q[0]} (certa: ${x.b.q[1][x.b.q[2]]})`));
  return linhas.join("\n");
}

/* ---------------- Ligações dos botões ---------------- */
function ligar() {
  // som de clique em todos os botões (menus, mapa, telas antes e depois das fases, janelas)
  document.addEventListener("click", e => {
    const b = e.target.closest("button, a, [role=button], [data-ir], .no-fase, label, summary");
    if (!b || b.disabled || b.classList.contains("alt") || b.closest(".alternativas, #tabuleiro")) return;
    ctx(); SOM.clique();
  }, true);
  $("btnJogar").onclick = () => { SOM.clique(); irPara("telaMapa"); };
  $("btnColecao").onclick = () => { SOM.clique(); irPara("telaColecao"); };
  $("btnComoJogar").onclick = comoJogar;
  $("btnCreditos").onclick = creditos;
  $("btnVoltarColecao").onclick = () => irPara(telaAnterior === "telaJogo" ? "telaMapa" : telaAnterior);
  $("inputNome").addEventListener("input", e => { save.nome = e.target.value.trim(); salvar(); });
  document.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => { SOM.clique(); irPara(b.dataset.ir); });
  $("btnIniciarFase").onclick = () => { ctx(); SOM.clique(); if (faseIntro < 0) iniciarFase(-1, faseDoDia()); else iniciarFase(faseIntro); };
  $("btnProfessor").onclick = areaProfessor;
  if (MODO_ALBUM) { const v = $("btnVoltarAlbum"); v.hidden = false; v.onclick = () => { location.href = window.CB_ALBUM_URL || "../index.html"; }; }
  $("btnBauInicio").onclick = () => { ctx(); SOM.clique(); abrirBauDiario(); };
  $("chkVibrar").onchange = e => { save.vibrar = e.target.checked; salvar(); vibrar(60); };
  $("btnMudoInicio").onclick = alternarMudo; $("btnMudoPainel").onclick = alternarMudo;
  $("btnVolumeInicio").onclick = abrirPainelSom;
  instalarMenuConfig();
  $("btnFecharPainelSom").onclick = fecharPainelSom;
  $("painelSom").addEventListener("click", e => { if (e.target.id === "painelSom") fecharPainelSom(); });
  $("chkMusica").onchange = e => { save.musica = e.target.checked; if (save.musica) save.mudo = false; salvar(); atualizarMusica(); };
  $("chkEfeitos").onchange = e => { save.som = e.target.checked; if (save.som) save.mudo = false; salvar(); atualizarMusica(); SOM.clique(); };
  $("volMusica").oninput = e => { save.volMusica = e.target.value / 100; if (save.volMusica > 0 && !save.musica) save.musica = true; save.mudo = false; salvar(); atualizarMusica(); };
  $("volEfeitos").oninput = e => { save.volEfeitos = e.target.value / 100; save.mudo = false; salvar(); atualizarMusica(); };
  $("volEfeitos").onchange = () => SOM.clique();

  document.querySelectorAll(".booster").forEach(b => b.onclick = async () => {
    if (!G || G.ocupado || G.terminou) return;
    const k = b.dataset.booster;
    if (G.booster === k) { cancelarBooster(); return; } // tocar de novo cancela, sem gastar
    if ((save.boosters[k] || 0) <= 0) return;
    G.trocaSel = null;
    SOM.clique();
    G.booster = k; G.sel = null; render(); atualizarBoosters(); pararDica();
  });
  $("modal").addEventListener("click", e => { if (e.target.id === "modal" && !$("modalBox").querySelector(".alt, #mPergunta, #mMais, #mProx, #mDeNovo, #mRepetir, #recResgatar, #mBauSeq, #mLiberar, #mDeNovoPerg")) fecharModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("painelSom").classList.contains("escondido")) { fecharPainelSom(); return; }
    if (e.key === "Escape" && G && G.booster && $("modal").classList.contains("escondido")) { cancelarBooster(); return; }
    if (e.key === "Escape") { if (!$("modal").classList.contains("escondido")) { if (!$("modalBox").querySelector(".alt, #mPergunta, #mMais, #mProx, #mDeNovo, #mRepetir, #recResgatar, #mBauSeq, #mLiberar, #mDeNovoPerg")) fecharModal(); } else if ($("telaJogo").classList.contains("ativa")) pausa(); }
  });
  // se o navegador bloqueou a música no começo da fase, ela começa no primeiro toque dentro da fase
  const iniciarMusica = () => { if ($("musica").paused && dentroDaFase()) tocarMusicaFase(false); };
  instalarSequenciaMusical();
  document.addEventListener("pointerdown", iniciarMusica);
  document.addEventListener("pointerdown", () => { ctx(); carregarBuffers(); }, { passive: true }); // libera o som dos efeitos no primeiro toque
  document.addEventListener("visibilitychange", () => {
    const m = $("musica");
    if (document.hidden) { m.pause(); if (ac && ac.state === "running") ac.suspend(); }
    else { if (ac && ac.state === "suspended") ac.resume(); if (dentroDaFase()) tocarMusicaFase(false); }
  });
  document.addEventListener("keydown", iniciarMusica);
  instalarEntrada();
}

document.querySelectorAll(".mascote .mascote-corpo").forEach((m, n) => m.innerHTML = mascoteSVG(n));
aplicarVelocidade();
ligar();
atualizarMusica();
// Funcionar sem internet e instalar como aplicativo (só quando publicado em um site)
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.__ATIVOS && !MODO_ALBUM) { // no álbum, o service worker do álbum cuida do offline
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
atualizarInicio();
// Acesso para testes no console
window.__missao = { save, FASES, get G() { return G; }, iniciarFase, abrirIntro, irPara, certificado, haJogada, acharJogada, tentarTroca, todasJogadas, mensagemCombo, cameraLenta, faseDoDia, abrirRevisao, areaProfessor, BANCO, melhorJogada, ganharReforcoCombo, set vel(v) { VEL = v; } };
})();
