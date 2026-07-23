const cartas = [
  { name: "mandalorianPoster", src: "./assets/cards/the_mandalorian_poster_card.png" },
  { name: "sheriff", src: "./assets/cards/cobb_vanth_card.png" },
  { name: "rana", src: "./assets/cards/rana_card.png" },
  { name: "moff", src: "./assets/cards/moff_gideon_card.png" },
  { name: "mandalorian", src: "./assets/cards/mandalorian_card.png" },
  { name: "grogu", src: "./assets/cards/grogu_card.png" },
  { name: "greff", src: "./assets/cards/greff_karga_card.png" },
  { name: "fennec", src: "./assets/cards/fennec_card.png" },
  { name: "cara", src: "./assets/cards/cara_dune_card.png" },
  { name: "boba", src: "./assets/cards/boba_fett_card.png" },
  { name: "bokatan", src: "./assets/cards/bo_katan_card.png" },
  { name: "ashoka", src: "./assets/cards/ashoka_card.png" }
];

const SCORE_STORAGE_KEY = "mandalorian_scores";
const MAX_SCORES = 10;

const gameBoard = document.getElementById("gameBoard");
const restartBtn = document.getElementById("restart");
const showScoresBtn = document.getElementById("showScores");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");
const modalEl = document.getElementById("modal");

let firstCard = null;
let secondCard = null;
let lockBoard = false;

let gameStarted = false;
let startTime = null;
let timerInterval = null;
let moves = 0;

function createShuffledDeck() {
  const deck = [...cartas, ...cartas];

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

function setupBoard() {
  gameBoard.innerHTML = "";
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  gameStarted = false;
  moves = 0;

  stopTimer();
  updateTimer(0);
  updateMoves();

  const deck = createShuffledDeck();

  deck.forEach((carta) => {
    const card = document.createElement("div");
    card.classList.add("card");

    const inner = document.createElement("div");
    inner.classList.add("card-inner");

    const front = document.createElement("div");
    front.classList.add("card-face", "card-front");
    front.innerHTML = `<img class="carta__img" src="${carta.src}" alt="carta de la serie The Mandalorian">`;

    const back = document.createElement("div");
    back.classList.add("card-face", "card-back");
    back.innerHTML = `<img class="carta__img" src="./assets/cards/card_reverso_card.png" alt="reverso de la carta">`;

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);

    card.dataset.carta = JSON.stringify(carta);
    card.addEventListener("click", () => handleCardClick(card));

    gameBoard.appendChild(card);
  });
}

function handleCardClick(card) {
  if (lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains("matched")) return;

  if (!gameStarted) {
    startGameTimer();
    gameStarted = true;
  }

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  moves += 1;
  updateMoves();
  checkForMatch();
}

function checkForMatch() {
  lockBoard = true;

  const firstCardData = JSON.parse(firstCard.dataset.carta);
  const secondCardData = JSON.parse(secondCard.dataset.carta);
  const isMatch = firstCardData.name === secondCardData.name;

  if (isMatch) {
    disableCards();
  } else {
    unflipCards();
  }
}

function disableCards() {
  firstCard.classList.add("matched");
  secondCard.classList.add("matched");

  resetTurn();
  checkWin();
}

function unflipCards() {
  setTimeout(() => {
    firstCard.classList.remove("flipped");
    secondCard.classList.remove("flipped");
    resetTurn();
  }, 800);
}

function resetTurn() {
  lockBoard = false;
  firstCard = null;
  secondCard = null;
}

function startGameTimer() {
  startTime = Date.now();
  updateTimer(0);

  timerInterval = setInterval(() => {
    updateTimer(Date.now() - startTime);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimer(elapsedMs) {
  timerEl.textContent = formatTime(elapsedMs);
}

function updateMoves() {
  movesEl.textContent = String(moves);
}

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getScores() {
  const savedScores = localStorage.getItem(SCORE_STORAGE_KEY);
  return savedScores ? JSON.parse(savedScores) : [];
}

function saveScore(score) {
  const scores = getScores();
  scores.push(score);

  const sortedScores = scores
    .sort((a, b) => a.timeMs - b.timeMs || a.moves - b.moves)
    .slice(0, MAX_SCORES);

  localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(sortedScores));
  return sortedScores;
}

function getRankForScore(score, scores) {
  return scores.findIndex((item) => item.id === score.id) + 1;
}

function renderScoresTable(scores) {
  if (!scores.length) {
    return `<p class="modal__text">Todavía no hay puntuaciones guardadas. Juega una partida para estrenar el top 10.</p>`;
  }

  const rows = scores
    .map(
      (score, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(score.name)}</td>
          <td>${formatTime(score.timeMs)}</td>
          <td>${score.moves}</td>
        </tr>
      `
    )
    .join("");

  return `
    <div class="scoreboard">
      <table class="scoreboard__table">
        <thead>
          <tr>
            <th>#</th>
            <th>Jugador</th>
            <th>Tiempo</th>
            <th>Mov.</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function openScoresModal() {
  const scores = getScores();

  modalEl.innerHTML = `
    <div class="modal__container modal__container--scores">
      <h3 class="modal__h3">Top 10 galáctico</h3>
      ${renderScoresTable(scores)}
      <div class="modal__actions">
        <button onclick="clearScores()" class="modal__button modal__button--secondary">Borrar top 10</button>
        <button onclick="closeModal()" class="modal__button">Cerrar</button>
      </div>
    </div>
  `;
}

function checkWin() {
  const unmatched = document.querySelectorAll(".card:not(.matched)");

  if (unmatched.length === 0) {
    stopTimer();
    const elapsedMs = startTime ? Date.now() - startTime : 0;
    updateTimer(elapsedMs);

    setTimeout(() => {
      const playerName = prompt(
        "¡Has encontrado todas las parejas! Escribe tu nombre:",
        "Mando"
      ) || "Mando";

      const score = {
        id: crypto.randomUUID(),
        name: playerName.trim().slice(0, 20) || "Mando",
        timeMs: elapsedMs,
        moves,
        createdAt: new Date().toISOString()
      };

      const scores = saveScore(score);
      const rank = getRankForScore(score, scores);
      const enteredTopTen = rank > 0;


      modalEl.innerHTML = `
        <div class="modal__container modal__container--scores">
          <h3 class="modal__h3">¡Enhorabuena!</h3>
          <img
            class="modal__img"
            src="./assets/img/grogu_happy.avif"
            alt="Grogu celebra que ganaste"
          />
          <p class="modal__text">Tiempo final: <strong>${formatTime(elapsedMs)}</strong></p>
          <p class="modal__text">Movimientos: <strong>${moves}</strong></p>
          <p class="modal__text">Puesto en el ranking: <strong>#${rank}</strong></p>
          ${renderScoresTable(scores)}
          <div class="modal__actions">
            <button onclick="closeModal(true)" class="modal__button">Jugar otra vez</button>
            <button onclick="closeModal()" class="modal__button modal__button--secondary">Cerrar</button>
          </div>
        </div>
      `;
    }, 300);
  }
}

function clearScores() {
  localStorage.removeItem(SCORE_STORAGE_KEY);
  openScoresModal();
}

function closeModal(resetGame = false) {
  modalEl.innerHTML = "";
  if (resetGame) {
    setupBoard();
  }
}

window.clearScores = clearScores;
window.closeModal = closeModal;

restartBtn.addEventListener("click", () => {
  closeModal();
  setupBoard();
});

showScoresBtn.addEventListener("click", openScoresModal);

setupBoard();
