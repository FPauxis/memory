// Seleção de elementos da tela
const pads = document.querySelectorAll(".pad");
const board = document.getElementById("board");
const levelEl = document.getElementById("level");
const messageEl = document.getElementById("message");
const startBtn = document.getElementById("start-Btn");

// Cores disponíveis
const colors = ["green", "red", "yellow", "blue"];

// Estado do jogo
let sequence = [];       // sequência do jogo
let playerSequence = []; // sequência que o jogador está clicando
let level = 0;
let playerTurn = false;

// Velocidades base
const BASE_FLASH_TIME = 400; // tempo que o pad fica aceso no nível 1 (ms)
const BASE_DELAY = 600;      // intervalo entre pads no nível 1 (ms)

// Áudio – usamos Web Audio API para gerar os sons
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playTone(color, duration = 300) {
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

// 4 sons inspirados em Contatos Imediatos do Terceiro Grau
  let freq;
  switch (color) {
    case "green":
      freq = 293; // D
      break;
    case "red":
      freq = 329; // E
      break;
    case "yellow":
      freq = 261; // C
      break;
    case "blue":
      freq = 392; // G
      break;
    default:
      freq = 300;
  }
  osc.frequency.value = freq;
  osc.type = "square";

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.5, audioCtx.currentTime + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000);

  osc.start();
  osc.stop(audioCtx.currentTime + duration / 1000);
}




// Função para acender um botão
function flashPad(color, time = 400) {
  const pad = document.querySelector(`.pad.${color}`);
  if (!pad) return;

  pad.classList.add("active");
  playTone(color, time);

  setTimeout(() => {
    pad.classList.remove("active");
  }, time);
}

// Desabilitar ou habilitar clique do jogador visualmente
function setPadsEnabled(enabled) {
  pads.forEach((pad) => {
    if (enabled) {
      pad.classList.remove("disabled");
    } else {
      pad.classList.add("disabled");
    }
  });
}

// Iniciar novo jogo
function startGame() {
  sequence = [];
  playerSequence = [];
  level = 0;
  messageEl.textContent = "Observe a sequência...";
  nextLevel();
}

// Avançar de nível
function nextLevel() {
  playerTurn = false;
  setPadsEnabled(false);
  playerSequence = [];
  level++;
  levelEl.textContent = level;

  // Adiciona uma cor aleatória à sequência
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  sequence.push(randomColor);

  // 🔥 Fator de velocidade: quanto maior o nível, mais rápido
  // 0.9 ** (level - 1) → reduz 10% do tempo a cada nível
  const speedFactor = Math.pow(0.95, level - 1);

  // Calcula tempos já ajustados pelo nível
  const flashTime = BASE_FLASH_TIME * speedFactor;
  const delay = BASE_DELAY * speedFactor;

  // Reproduz a sequência com a velocidade do nível atual
  sequence.forEach((color, index) => {
    setTimeout(() => {
      flashPad(color, flashTime);
    }, delay * (index + 1));
  });

  // Depois de mostrar a sequência, libera o jogador
  setTimeout(() => {
    playerTurn = true;
    setPadsEnabled(true);
    messageEl.textContent = "Sua vez! Repita a sequência.";
  }, delay * sequence.length + flashTime + 200);
}


// Verificar a jogada do jogador
function handlePlayerInput(color) {
  if (!playerTurn) return;

  playerSequence.push(color);
  flashPad(color, 200);

  const currentIndex = playerSequence.length - 1;

  // Se o jogador errou
  if (playerSequence[currentIndex] !== sequence[currentIndex]) {
    gameOver();
    return;
  }

  // Se acertou até aqui e completou a sequência
  if (playerSequence.length === sequence.length) {
    playerTurn = false;
    setPadsEnabled(false);
    messageEl.textContent = "Muito bem! Preparando o próximo nível...";
    setTimeout(() => {
      nextLevel();
    }, 1000);
  }
}

// Fim de jogo
function gameOver() {
  playerTurn = false;
  setPadsEnabled(false);

  board.classList.add("error");
  playTone("error", 500); // tom genérico de erro

  setTimeout(() => {
    board.classList.remove("error");
  }, 500);

  messageEl.textContent = `Você errou no nível ${level}. \nClique em "Iniciar" para tentar novamente.`;
  levelEl.textContent = 0;
}

// Eventos de clique nos botões de cor
pads.forEach((pad) => {
  pad.addEventListener("click", () => {
    const color = pad.dataset.color;
    handlePlayerInput(color);
  });
});

// Botão iniciar
startBtn.addEventListener("click", () => {
  // Em alguns navegadores, o áudio só libera depois de interação do usuário
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  startGame();
});
