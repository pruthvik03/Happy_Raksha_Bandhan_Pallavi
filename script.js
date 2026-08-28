/* ============================================================
   Raksha Bandhan Surprise — script.js
   Vanilla JS. No frameworks, no backend, no build step.
   ============================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------------
     EASY-EDIT CONFIG
     Change quiz questions / memory captions here without
     touching the rest of the logic.
  ------------------------------------------------------------- */
  const QUIZ_QUESTIONS = [
    "Who's more dramatic?",
    "Who text first?",
    "Who is more annoying (in the best way)?",
    "Who knows the other better?"
  ];

  const MEMORIES = [
    { img: "images/pallavi.png", caption: "See her simle." },
    { img: "images/pallavi 1.png", caption: "My lovely sister ❤️" },
    { img: "images/pallavi 2.jpg", caption: "Always making memories together." },
    { img: "images/pallavi 3.jpg", caption: "Thank you for always being there." },
    { img: "images/pallavi 4.jpg", caption: "Happy Raksha Bandhan 🎉" }
  ];

  const RAKHI_HUES = [24, 150, 280, 330]; // 4 pairs = 8 cards
  const RAKHI_GRID_SIZE = 12; // find-the-real-rakhi grid

  const WRONG_TAPS_MESSAGES = [
    "Nope, try again 😄",
    "Not this one!",
    "So close... maybe 😅",
    "Keep tapping!",
    "Almost, but no 🙈",
    "This one's a decoy 🎭"
  ];

  const CONFETTI_COLORS = ["#ff8a4c", "#e8622c", "#d4a017", "#ffd9b3", "#fff6da", "#6b4226"];

  /* ------------------------------------------------------------
     STATE
  ------------------------------------------------------------- */
  const state = {
    screenIndex: 1,
    quizIndex: 0,
    memoryIndex: 0,
    match: { cards: [], firstCard: null, secondCard: null, lock: false, matchedPairs: 0 },
    rakhi: { correctIndex: -1, found: false }
  };

  const totalScreens = 6;

  /* ------------------------------------------------------------
     UTIL
  ------------------------------------------------------------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $all = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function randomBetween(min, max) { return Math.random() * (max - min) + min; }

  /* ------------------------------------------------------------
     SCREEN NAVIGATION
  ------------------------------------------------------------- */
  function goToScreen(n) {
    state.screenIndex = n;
    $all(".screen").forEach((s) => s.classList.remove("active"));
    const target = $("#screen" + n);
    if (target) {
      target.classList.add("active");
      target.scrollTop = 0;
    }
    const pct = (n / totalScreens) * 100;
    $("#progressFill").style.width = pct + "%";
  }

  /* ------------------------------------------------------------
     FLOATING AMBIENT PARTICLES
  ------------------------------------------------------------- */
  const WARM_SYMBOLS = ["✿", "❀", "🌸", "✦"];
  const DARK_SYMBOLS = ["✦", "✧", "⋆", "❤"];

  function createFloaties(containerId, symbols, count, isStar) {
    const container = document.getElementById(containerId);
    if (!container || container.dataset.filled) return;
    container.dataset.filled = "true";
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "floaty" + (isStar ? " star-floaty" : "");
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const size = randomBetween(10, 22);
      el.style.left = randomBetween(2, 96) + "%";
      el.style.bottom = randomBetween(-10, 10) + "%";
      el.style.fontSize = size + "px";
      el.style.animationDuration = randomBetween(6, 13) + "s";
      el.style.animationDelay = randomBetween(0, 8) + "s";
      el.style.color = isStar ? undefined : ["#ff8a4c", "#e8622c", "#d4a017"][i % 3];
      container.appendChild(el);
    }
  }

  function initAllFloaties() {
    createFloaties("floaties1", WARM_SYMBOLS, 12, false);
    createFloaties("floaties2", WARM_SYMBOLS, 10, false);
    createFloaties("floaties3", WARM_SYMBOLS, 10, false);
    createFloaties("floaties4", WARM_SYMBOLS, 10, false);
    createFloaties("floaties5", DARK_SYMBOLS, 16, true);
    createFloaties("floaties6", DARK_SYMBOLS, 18, true);
  }

  /* ------------------------------------------------------------
     CONFETTI
  ------------------------------------------------------------- */
  function burstConfetti(count) {
    const layer = $("#confettiLayer");
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.background = color;
      piece.style.left = randomBetween(0, 100) + "%";
      piece.style.animationDuration = randomBetween(2.2, 4) + "s";
      piece.style.animationDelay = randomBetween(0, 0.6) + "s";
      piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 5000);
    }
  }

  /* ============================================================
     SCREEN 1 — WELCOME
  ============================================================ */
  function initScreen1() {
    $("#startBtn").addEventListener("click", () => {
      goToScreen(2);
      initQuiz();
    });
  }

  /* ============================================================
     SCREEN 2 — SIBLING QUIZ
  ============================================================ */
  function initQuiz() {
    state.quizIndex = 0;
    $("#quizComplete").classList.add("hidden");
    $("#quizCard").classList.remove("hidden");
    $("#quizTotal").textContent = QUIZ_QUESTIONS.length;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = QUIZ_QUESTIONS[state.quizIndex];
    $("#quizQuestion").textContent = q;
    $("#quizCurrent").textContent = state.quizIndex + 1;
    $("#quizProgressFill").style.width = ((state.quizIndex + 1) / QUIZ_QUESTIONS.length) * 100 + "%";
    $all(".quiz-btn").forEach((b) => {
      b.classList.remove("selected");
      b.disabled = false;
    });
  }

  function handleQuizAnswer(e) {
    const btn = e.currentTarget;
    if (btn.classList.contains("selected") || btn.disabled) return;
    $all(".quiz-btn").forEach((b) => (b.disabled = true));
    btn.classList.add("selected");

    setTimeout(() => {
      const card = $("#quizCard");
      card.classList.add("swap");
      setTimeout(() => {
        state.quizIndex++;
        if (state.quizIndex >= QUIZ_QUESTIONS.length) {
          showQuizComplete();
        } else {
          renderQuizQuestion();
        }
        card.classList.remove("swap");
      }, 260);
    }, 550);
  }

  function showQuizComplete() {
    $("#quizCard").classList.add("hidden");
    $("#quizComplete").classList.remove("hidden");
  }

  function initScreen2() {
    $("#quizMeBtn").addEventListener("click", handleQuizAnswer);
    $("#quizYouBtn").addEventListener("click", handleQuizAnswer);
    $("#quizContinueBtn").addEventListener("click", () => {
      goToScreen(3);
      initMemories();
    });
  }

  /* ============================================================
     SCREEN 3 — MEMORIES
  ============================================================ */
  function initMemories() {
    state.memoryIndex = 0;
    const dotsWrap = $("#memoryDots");
    dotsWrap.innerHTML = "";
    MEMORIES.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className = "dot" + (i === 0 ? " active" : "");
      dotsWrap.appendChild(dot);
    });
    renderMemory();
  }

  function renderMemory() {
    const mem = MEMORIES[state.memoryIndex];
    const card = $("#memoryCard");
    card.classList.add("swap");
    setTimeout(() => {
      const img = $("#memoryImg");
      img.src = mem.img;
      img.alt = "Memory " + (state.memoryIndex + 1);
      $(".photo-fallback").style.display = "none";
      img.style.display = "block";
      $("#memoryFileHint").textContent = mem.img;
      $("#memoryCaption").textContent = mem.caption;
      $all("#memoryDots .dot").forEach((d, i) => d.classList.toggle("active", i === state.memoryIndex));
      card.classList.remove("swap");
    }, 200);
  }

  function changeMemory(dir) {
    state.memoryIndex = (state.memoryIndex + dir + MEMORIES.length) % MEMORIES.length;
    renderMemory();
  }

  function initScreen3() {
    $("#memoryPrev").addEventListener("click", () => changeMemory(-1));
    $("#memoryNext").addEventListener("click", () => changeMemory(1));

    // swipe support
    let touchStartX = null;
    const scrapbook = $(".scrapbook");
    scrapbook.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    scrapbook.addEventListener("touchend", (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) changeMemory(dx < 0 ? 1 : -1);
      touchStartX = null;
    }, { passive: true });

    $("#memoryImg").addEventListener("error", function () {
      this.style.display = "none";
      $(".photo-fallback").style.display = "flex";
    });

    $("#toGame1Btn").addEventListener("click", () => {
      goToScreen(4);
      initMatchGame();
    });
  }

  /* ============================================================
     SCREEN 4 — MATCHING RAKHI GAME
  ============================================================ */
  function initMatchGame() {
    const pairs = shuffle([...RAKHI_HUES, ...RAKHI_HUES]);
    state.match = { cards: pairs, firstCard: null, secondCard: null, lock: false, matchedPairs: 0 };

    const grid = $("#matchGrid");
    grid.innerHTML = "";
    $("#matchComplete").classList.add("hidden");

    pairs.forEach((hue, idx) => {
      const cardEl = document.createElement("div");
      cardEl.className = "match-card";
      cardEl.dataset.hue = hue;
      cardEl.dataset.index = idx;
      cardEl.innerHTML = `
        <div class="match-card-inner">
          <div class="match-face match-back">?</div>
          <div class="match-face match-front"><span class="rakhi-icon" style="--hue:${hue}"></span></div>
        </div>`;
      cardEl.addEventListener("click", () => handleCardClick(cardEl));
      grid.appendChild(cardEl);
    });
  }

  function handleCardClick(cardEl) {
    const m = state.match;
    if (m.lock) return;
    if (cardEl.classList.contains("flipped") || cardEl.classList.contains("matched")) return;

    cardEl.classList.add("flipped");

    if (!m.firstCard) {
      m.firstCard = cardEl;
      return;
    }

    m.secondCard = cardEl;
    m.lock = true;

    const isMatch = m.firstCard.dataset.hue === m.secondCard.dataset.hue;

    if (isMatch) {
      m.firstCard.classList.add("matched");
      m.secondCard.classList.add("matched");
      m.matchedPairs++;
      resetMatchTurn();
      if (m.matchedPairs === RAKHI_HUES.length) {
        setTimeout(() => {
          $("#matchComplete").classList.remove("hidden");
          burstConfetti(40);
        }, 500);
      }
    } else {
      setTimeout(() => {
        m.firstCard.classList.remove("flipped");
        m.secondCard.classList.remove("flipped");
        resetMatchTurn();
      }, 850);
    }
  }

  function resetMatchTurn() {
    state.match.firstCard = null;
    state.match.secondCard = null;
    state.match.lock = false;
  }

  function initScreen4() {
    $("#toGame2Btn").addEventListener("click", () => {
      goToScreen(5);
      initFindRakhi();
    });
  }

  /* ============================================================
     SCREEN 5 — FIND THE REAL RAKHI
  ============================================================ */
  function initFindRakhi() {
    state.rakhi.found = false;
    state.rakhi.correctIndex = Math.floor(Math.random() * RAKHI_GRID_SIZE);

    const grid = $("#rakhiGrid");
    grid.innerHTML = "";
    $("#rakhiFound").classList.add("hidden");
    $("#rakhiToast").classList.add("hidden");

    for (let i = 0; i < RAKHI_GRID_SIZE; i++) {
      const hue = Math.floor(Math.random() * 360);
      const btn = document.createElement("button");
      btn.className = "rakhi-item";
      btn.dataset.index = i;
      btn.setAttribute("aria-label", "Rakhi option " + (i + 1));
      btn.innerHTML = `<span class="rakhi-icon" style="--hue:${hue}"></span>`;
      btn.addEventListener("click", () => handleRakhiClick(btn, i));
      grid.appendChild(btn);
    }
  }

  function handleRakhiClick(btn, i) {
    if (state.rakhi.found) return;

    if (i === state.rakhi.correctIndex) {
      state.rakhi.found = true;
      btn.classList.add("correct-pulse");
      $("#rakhiToast").classList.add("hidden");
      $all(".rakhi-item").forEach((b) => { if (b !== btn) b.style.opacity = "0.25"; });
      burstConfetti(60);
      setTimeout(() => {
        $("#rakhiFound").classList.remove("hidden");
      }, 500);
    } else {
      btn.classList.add("shake", "tried");
      setTimeout(() => btn.classList.remove("shake"), 400);
      const toast = $("#rakhiToast");
      toast.textContent = WRONG_TAPS_MESSAGES[Math.floor(Math.random() * WRONG_TAPS_MESSAGES.length)];
      toast.classList.remove("hidden");
    }
  }

  function initScreen5() {
    $("#toLetterBtn").addEventListener("click", () => {
      goToScreen(6);
      initLetter();
    });
  }

  /* ============================================================
     SCREEN 6 — FINAL LETTER
  ============================================================ */
  function initLetter() {
    $("#envelope").classList.remove("open");
    $("#letterPaper").classList.add("hidden");
    $("#finalCelebration").classList.add("hidden");
    $("#envelope").classList.remove("hidden");
  }

  function openLetter() {
    const envelope = $("#envelope");
    if (envelope.classList.contains("open")) return;
    envelope.classList.add("open");

    setTimeout(() => {
      envelope.classList.add("hidden");
      $("#letterPaper").classList.remove("hidden");
      burstConfetti(30);
    }, 550);

    setTimeout(() => {
      $("#finalCelebration").classList.remove("hidden");
      burstConfetti(50);
    }, 1800);
  }

  function initScreen6() {
    const envelope = $("#envelope");
    envelope.addEventListener("click", openLetter);
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLetter(); }
    });
    $("#replayBtn").addEventListener("click", replayExperience);
  }

  /* ============================================================
     REPLAY
  ============================================================ */
  function replayExperience() {
    goToScreen(1);
    initQuiz();
    initMemories();
    initMatchGame();
    initFindRakhi();
    initLetter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ============================================================
     INIT
  ============================================================ */
  document.addEventListener("DOMContentLoaded", () => {
    initAllFloaties();
    initScreen1();
    initScreen2();
    initScreen3();
    initScreen4();
    initScreen5();
    initScreen6();
    goToScreen(1);
  });
})();
