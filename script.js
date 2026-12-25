const GOOGLE_SHEET_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxEU7pwEH1TqUDuyI75bKX0I_xQBKgfaowZC_gvwcZs1jtc1VNhs14_snaCCUkXiEvPAw/exec";

const levelDurations = [10, 7, 5, 3, 2];
const maxQuestions = 50;
const maxWrong = 3;

const screens = {
  start: document.getElementById("start-screen"),
  game: document.getElementById("game-screen"),
  result: document.getElementById("result-screen"),
};

const elements = {
  form: document.getElementById("student-form"),
  studentName: document.getElementById("student-name"),
  className: document.getElementById("class-name"),
  displayName: document.getElementById("display-name"),
  displayClass: document.getElementById("display-class"),
  studentAvatar: document.getElementById("student-avatar"),
  score: document.getElementById("score"),
  levelLabel: document.getElementById("level-label"),
  progressLabel: document.getElementById("progress-label"),
  heartDisplay: document.getElementById("heart-display"),
  timerBar: document.getElementById("timer-bar"),
  timeLabel: document.getElementById("time-label"),
  questionText: document.getElementById("question-text"),
  answerDisplay: document.getElementById("answer-display"),
  feedback: document.getElementById("feedback"),
  keypad: document.querySelector(".keypad"),
  resultTitle: document.getElementById("result-title"),
  resultDetail: document.getElementById("result-detail"),
  saveStatus: document.getElementById("save-status"),
  restartButton: document.getElementById("restart-button"),
};

let state = createFreshState();
let timerId = null;
let tickerId = null;
let audioContext = null;
let questionDeadline = null;

function createFreshState() {
  return {
    studentName: "",
    className: "",
    questions: [],
    currentIndex: 0,
    score: 0,
    wrong: 0,
    answer: "",
    startedAt: null,
    endedAt: null,
    questionStartedAt: null,
    isAcceptingAnswer: false,
    resultSaved: false,
  };
}

function buildQuestionSet() {
  const allQuestions = [];

  for (let left = 2; left <= 12; left += 1) {
    for (let right = 2; right <= 12; right += 1) {
      allQuestions.push({
        left,
        right,
        text: `${left} x ${right} = ?`,
        answer: left * right,
      });
    }
  }

  return shuffle(allQuestions).slice(0, maxQuestions);
}

function shuffle(items) {
  const copied = [...items];

  for (let index = copied.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copied[index], copied[randomIndex]] = [copied[randomIndex], copied[index]];
  }

  return copied;
}

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.add("hidden"));
  screens[name].classList.remove("hidden");
}

function startGame(event) {
  event.preventDefault();
  unlockAudio();

  state = createFreshState();
  state.studentName = elements.studentName.value.trim();
  state.className = elements.className.value.trim();
  state.questions = buildQuestionSet();
  state.startedAt = new Date();

  elements.displayName.textContent = state.studentName;
  elements.displayClass.textContent = state.className;
  const animalAvatars = ["🐱", "🐰", "🐼", "🦊", "🐻", "🐸", "🐵", "🐨"];
  elements.studentAvatar.textContent = animalAvatars[Math.floor(Math.random() * animalAvatars.length)];
  showScreen("game");
  renderQuestion();
}

function renderQuestion() {
  clearQuestionTimers();

  if (state.currentIndex >= maxQuestions) {
    finishGame("complete");
    return;
  }

  const level = getCurrentLevel();
  const duration = levelDurations[level - 1];
  const question = state.questions[state.currentIndex];

  state.answer = "";
  state.questionStartedAt = Date.now();
  questionDeadline = state.questionStartedAt + duration * 1000;
  state.isAcceptingAnswer = true;

  elements.levelLabel.textContent = `Level ${level}`;
  elements.progressLabel.textContent = `Soalan ${state.currentIndex + 1}/50`;
  elements.score.textContent = state.score;
  updateHearts();
  elements.questionText.textContent = question.text;
  elements.answerDisplay.textContent = "0";
  elements.feedback.textContent = "Tekan nombor dan hantar jawapan.";
  elements.feedback.className = "feedback";
  elements.timerBar.style.transition = "none";
  elements.timerBar.style.transform = "scaleX(1)";
  elements.timeLabel.textContent = `${duration}s`;

  requestAnimationFrame(() => {
    elements.timerBar.style.transition = `transform ${duration}s linear`;
    elements.timerBar.style.transform = "scaleX(0)";
  });

  updateTimeLabel(duration);
  tickerId = window.setInterval(() => updateTimeLabel(duration), 100);
  timerId = window.setTimeout(() => submitAnswer(true), Math.max(0, questionDeadline - Date.now()));
}

function getCurrentLevel() {
  return Math.floor(state.currentIndex / 10) + 1;
}

function updateTimeLabel(duration) {
  if (!state.isAcceptingAnswer || !questionDeadline) return;

  const remaining = Math.max(0, (questionDeadline - Date.now()) / 1000);
  elements.timeLabel.textContent = `${remaining.toFixed(1)}s`;
  if (remaining === 0) submitAnswer(true);
}

function appendDigit(digit) {
  if (!state.isAcceptingAnswer || state.answer.length >= 3) return;

  state.answer = state.answer === "0" ? digit : state.answer + digit;
  elements.answerDisplay.textContent = state.answer || "0";
}

function clearAnswer() {
  if (!state.isAcceptingAnswer) return;

  state.answer = "";
  elements.answerDisplay.textContent = "0";
}

function submitAnswer(isTimeout = false) {
  if (!state.isAcceptingAnswer) return;

  state.isAcceptingAnswer = false;
  clearQuestionTimers();

  const question = state.questions[state.currentIndex];
  const numericAnswer = Number.parseInt(state.answer, 10);
  const isCorrect = !isTimeout && numericAnswer === question.answer;

  if (isCorrect) {
    state.score += 1;
    playTone("correct");
    elements.feedback.textContent = "Betul!";
    elements.feedback.className = "feedback correct";
  } else {
    state.wrong += 1;
    playTone("wrong");
    elements.feedback.textContent = isTimeout ? `Masa tamat. Jawapan: ${question.answer}` : `Salah. Jawapan: ${question.answer}`;
    elements.feedback.className = "feedback wrong";
  }

  elements.score.textContent = state.score;
  updateHearts();

  if (state.wrong >= maxWrong) {
    window.setTimeout(() => finishGame("threeHeartsLost"), 750);
    return;
  }

  state.currentIndex += 1;
  window.setTimeout(renderQuestion, 750);
}

function updateHearts() {
  const remaining = Math.max(0, maxWrong - state.wrong);
  elements.heartDisplay.textContent = `${"♥ ".repeat(remaining)}${"♡ ".repeat(maxWrong - remaining)}`.trim();
  elements.heartDisplay.setAttribute("aria-label", `${remaining} daripada 3 hati`);
}

function clearQuestionTimers() {
  if (timerId) window.clearTimeout(timerId);
  if (tickerId) window.clearInterval(tickerId);
  timerId = null;
  tickerId = null;
  questionDeadline = null;
}

function finishGame(reason) {
  clearQuestionTimers();
  state.endedAt = new Date();
  state.isAcceptingAnswer = false;

  const answered = Math.min(state.currentIndex + (reason === "complete" ? 0 : 1), maxQuestions);
  const durationSeconds = Math.round((state.endedAt.getTime() - state.startedAt.getTime()) / 1000);

  elements.resultTitle.textContent = reason === "threeHeartsLost" ? "Permainan tamat" : "Tahniah!";
  elements.resultDetail.textContent = `${state.studentName} (${state.className}) mendapat ${state.score} markah. Soalan dijawab: ${answered}/50. Tempoh masa: ${formatDuration(durationSeconds)}.`;
  elements.saveStatus.textContent = "Sedang simpan keputusan...";
  showScreen("result");

  saveResult({
    namaMurid: state.studentName,
    namaKelas: state.className,
    tarikhMasaGMT8: formatGMT8(state.endedAt),
    tempohSaat: durationSeconds,
    tempohMasa: formatDuration(durationSeconds),
    markah: state.score,
    jumlahSoalan: maxQuestions,
    soalanDijawab: answered,
    jumlahSalah: state.wrong,
    status: reason === "threeHeartsLost" ? "Tamat kerana 3 salah" : "Selesai",
  });
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

function formatGMT8(date) {
  const gmt8 = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const year = gmt8.getUTCFullYear();
  const month = String(gmt8.getUTCMonth() + 1).padStart(2, "0");
  const day = String(gmt8.getUTCDate()).padStart(2, "0");
  const hour = String(gmt8.getUTCHours()).padStart(2, "0");
  const minute = String(gmt8.getUTCMinutes()).padStart(2, "0");
  const second = String(gmt8.getUTCSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hour}:${minute}:${second} GMT+8`;
}

async function saveResult(payload) {
  if (!GOOGLE_SHEET_WEB_APP_URL) {
    elements.saveStatus.textContent = "Keputusan belum dihantar: masukkan URL Google Apps Script dalam script.js.";
    return;
  }

  try {
    await fetch(GOOGLE_SHEET_WEB_APP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    state.resultSaved = true;
    elements.saveStatus.textContent = "Keputusan telah dihantar ke Google Sheet.";
  } catch (error) {
    elements.saveStatus.textContent = "Keputusan tidak berjaya dihantar. Sila semak URL Google Apps Script.";
  }
}

function unlockAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(type) {
  unlockAudio();

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  if (type === "correct") {
    oscillator.frequency.setValueAtTime(880, now);
    oscillator.frequency.setValueAtTime(1175, now + 0.09);
  } else {
    oscillator.frequency.setValueAtTime(180, now);
    oscillator.frequency.setValueAtTime(120, now + 0.12);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
  oscillator.start(now);
  oscillator.stop(now + 0.25);
}

function handleKeypadClick(event) {
  const button = event.target.closest("button");
  if (!button) return;

  const key = button.dataset.key;
  const action = button.dataset.action;

  if (key) appendDigit(key);
  if (action === "clear") clearAnswer();
  if (action === "enter") submitAnswer(false);
}

function handleKeyboard(event) {
  if (screens.game.classList.contains("hidden")) return;

  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    appendDigit(event.key);
  }

  if (event.key === "Backspace" || event.key.toLowerCase() === "c") {
    event.preventDefault();
    clearAnswer();
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    submitAnswer(false);
  }
}

function restartGame() {
  clearQuestionTimers();
  elements.form.reset();
  showScreen("start");
  elements.studentName.focus();
}

elements.form.addEventListener("submit", startGame);
elements.keypad.addEventListener("click", handleKeypadClick);
document.addEventListener("keydown", handleKeyboard);
elements.restartButton.addEventListener("click", restartGame);
