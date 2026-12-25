/* ============================================================
   ✏️  التعديلات بتاعتك كلها هنا — غيّر القيم اللي تحت وبس
   ============================================================ */

const CONFIG = {

  herName: "بطه",               // اسم اللي الموقع ليها (بيظهر في أول شاشة، والظرف، والجواب، وفي آخر الشاشة)

  senderName: "أحمد",           // اسمك (بيظهر في آخر الجواب)

  unlockDate: "25/12/2025",     // التاريخ اللي هو الباسورد.
                                // ممكن تكتبه 25/12/2025 أو 25122025 أو 2025-12-25 — كله شغال

  songTitle: "الأغنية اللي بتفكرني بيك",   // العنوان اللي فوق مشغل الأغنية

  photoCaption: "بحبك",         // الكلمة اللي تحت كل صورة في الألبوم

  finalWish: "وعقبال كل سنة نعديها مع بعض", // التهنئة اللي بتظهر بعد الألعاب النارية

  song: "assets/song.mp3",      // ملف الأغنية (حط ملفك بنفس الاسم في assets)

  photos: [                     // الصور — حط صورك بنفس الأسماء في assets/photos
    "assets/photos/1.jpg",
    "assets/photos/2.jpg",
    "assets/photos/3.jpg",
    "assets/photos/4.jpg",
    "assets/photos/5.jpg"
  ],

  letter: [                     // كلام الجواب — كل سطر في القايمة بيطلع سطر في الورقة
    "بحبك، وكل يوم بيعدّي بيأكد لي إنك أحلى حاجة حصلت لي.",
    "من أول يوم اتكلمنا فيه وأنا حاسس إن في حاجة حلوة بتبدأ.",
    "ضحكتك وكلامك وحتى سكوتك... كل تفصيلة فيك بتفرق معايا.",
    "انتِ مش بس حبيبتي، انتِ البيت اللي برتاح فيه.",
    "كل سنة وأنتِ طيبة، وعقبال سنين كتير نعديها مع بعض."
  ]

};

/* ===================== خلاص، مفيش حاجة تتعدل تحت هنا ===================== */


/* ---------- أدوات صغيرة ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// بيحوّل أي حاجة لأرقام إنجليزي بس (بيشيل المسافات والشرطات والرموز)
function onlyDigits(value) {
  return String(value || "")
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[^\d]/g, "");
}

// بيطلع كل الصيغ المقبولة لتاريخ معيّن (يوم/شهر/سنة) عشان نقبل 25122025 و 25/12/2025
function dateForms(dateText) {
  const numbers = String(dateText).match(/\d+/g) || [];
  if (numbers.length < 2) return new Set();

  let day, month, year;
  if (numbers.length >= 3) {
    // بنفترض الترتيب يوم/شهر/سنة (زي 25/12/2025)
    const [a, b, c] = numbers.map(Number);
    day = a; month = b; year = c;
    if (year < 100) year += 2000;
  } else {
    day = Number(numbers[0]); month = Number(numbers[1]); year = new Date().getFullYear();
  }

  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  const yyyy = String(year);
  const yy = yyyy.slice(-2);

  const forms = new Set();
  const add = (parts) => forms.add(parts.join(""));
  [
    [dd, mm, yyyy], [day, month, yyyy],
    [dd, mm, yy],   [day, month, yy],
    [yyyy, mm, dd], [yyyy, month, day],
    [mm, dd, yyyy], [month, day, yyyy]
  ].forEach(add);
  return forms;
}

const UNLOCK_FORMS = dateForms(CONFIG.unlockDate);

function dateMatches(input) {
  const typed = onlyDigits(input);
  if (!typed) return false;
  return UNLOCK_FORMS.has(typed);
}

/* ---------- الشاشات ---------- */

const SCREENS = ["lock", "touch", "envelope", "letter", "song", "newyear"];

function go(name) {
  SCREENS.forEach((screen) => {
    const el = document.getElementById("screen-" + screen);
    if (el) el.classList.toggle("is-active", screen === name);
  });
  document.body.dataset.screen = name;
  const active = document.getElementById("screen-" + name);
  if (active) active.scrollTop = 0;
  if (name === "newyear" && startNewYear) startNewYear();
}

/* ---------- القيم اللي جاية من CONFIG ---------- */

function applyConfig() {
  $$('[data-config]').forEach((el) => {
    const key = el.dataset.config;
    if (CONFIG[key]) el.textContent = CONFIG[key];
  });

  // اسم "لكوكي" على الجواب جوه الظرف
  const envName = $(".env-name");
  if (envName) envName.textContent = "لـ " + CONFIG.herName;

  // أسطر الجواب
  const body = $("#letterBody");
  if (body) {
    body.innerHTML = "";
    CONFIG.letter.forEach((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      body.appendChild(p);
    });
  }

  // الصور والأغنية
  const total = CONFIG.photos.length;
  const totalEl = $("#photoTotal");
  if (totalEl) totalEl.textContent = String(total);

  const audio = $("#audio");
  if (audio) audio.src = CONFIG.song;

  const photo = $("#photo");
  if (photo) {
    photo.src = CONFIG.photos[0];
    photo.alt = "صورة من ذكرياتنا";
  }

  document.title = "هدية لـ " + CONFIG.herName + " 🎁";
}

/* ---------- قلوب الخلفية ---------- */

function makeHearts() {
  const wrap = $("#hearts");
  if (!wrap) return;
  const count = 16;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.textContent = "♥";
    const size = 12 + Math.random() * 22;
    heart.style.fontSize = size.toFixed(1) + "px";
    heart.style.right = (Math.random() * 96).toFixed(2) + "%";
    heart.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(0) + "px");
    heart.style.setProperty("--spin", (Math.random() * 60 - 30).toFixed(0) + "deg");
    heart.style.animationDuration = (13 + Math.random() * 12).toFixed(1) + "s";
    heart.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
    wrap.appendChild(heart);
  }
}

/* ---------- 1) شاشة القفل ---------- */

function setupLock() {
  const input = $("#dateInput");
  const button = $("#unlockBtn");
  const error = $("#lockError");
  let attempts = 0;

  function tryUnlock() {
    if (dateMatches(input.value)) {
      error.textContent = "";
      input.blur();
      go("touch");
      return;
    }
    attempts++;
    error.textContent = attempts >= 2
      ? "انتِ نسيتِ أول مرة اتكلمنا فيها ولا إيه 😉"
      : "التاريخ مش مظبوط... فكري كويس 😉";
    input.classList.add("is-wrong");
    setTimeout(() => input.classList.remove("is-wrong"), 600);
    input.select();
  }

  button.addEventListener("click", tryUnlock);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") tryUnlock();
  });
  input.addEventListener("input", () => { error.textContent = ""; });
}

/* ---------- 2) البصمة: لازم تفضل دابس ---------- */

function setupFingerprint() {
  const pad = $("#fingerprint");
  const bar = $("#fpBar");
  const hint = $("#fpHint");
  const HOLD_MS = 1500;
  const CIRCUMFERENCE = 578;

  let timer = null;
  let done = false;

  function release() {
    clearTimeout(timer);
    timer = null;
    pad.classList.remove("is-holding");
    bar.style.transition = "stroke-dashoffset 0.2s ease";
    bar.style.strokeDashoffset = String(CIRCUMFERENCE);
  }

  function start(event) {
    if (done || timer) return;
    if (event.cancelable) event.preventDefault();
    pad.classList.add("is-holding");
    hint.textContent = "كمّل... ♡";
    bar.style.transition = "none";
    bar.style.strokeDashoffset = String(CIRCUMFERENCE);
    void bar.getBoundingClientRect(); // عشان الأنيميشن يبدأ من الأول
    bar.style.transition = "stroke-dashoffset " + HOLD_MS + "ms linear";
    bar.style.strokeDashoffset = "0";

    timer = setTimeout(() => {
      timer = null;
      done = true;
      pad.classList.remove("is-holding");
      hint.textContent = "اتأكدنا ✓";
      setTimeout(() => go("envelope"), 380);
    }, HOLD_MS);
  }

  function stop() {
    if (done || !timer) return;
    release();
    hint.textContent = "لسه ما كملتش... جرّب تاني ♡";
  }

  pad.addEventListener("pointerdown", start);
  pad.addEventListener("pointerup", stop);
  pad.addEventListener("pointercancel", stop);
  pad.addEventListener("contextmenu", (event) => event.preventDefault());
  // دعم الكيبورد
  pad.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") start(event);
  });
  pad.addEventListener("keyup", (event) => {
    if (event.key === " " || event.key === "Enter") stop();
  });
}

/* ---------- 3) الظرف ---------- */

function setupEnvelope() {
  const envelope = $("#envelope");
  const hint = $("#envHint");
  let opened = false;

  envelope.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-open");
    hint.textContent = "♡";
    setTimeout(() => go("letter"), 1150);
  });
}

/* ---------- 4) الجواب ---------- */

function setupLetter() {
  $("#toSongBtn").addEventListener("click", () => {
    go("song");
    playSong(true);
  });
}

/* ---------- 5) الأغنية والصور ---------- */

let photoIndex = 0;

function buildWave() {
  const wave = $("#wave");
  if (!wave || wave.childElementCount) return;
  const bars = 42;
  for (let i = 0; i < bars; i++) {
    const bar = document.createElement("i");
    const shape = Math.sin(i * 0.9) * 0.5 + Math.sin(i * 0.33 + 1) * 0.5;
    const height = 22 + Math.abs(shape) * 62 + Math.random() * 14;
    bar.style.height = Math.min(height, 100).toFixed(0) + "%";
    wave.appendChild(bar);
  }
}

function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) seconds = 0;
  const total = Math.floor(seconds);
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function playSong(force) {
  const audio = $("#audio");
  if (!audio) return;
  if (force) {
    const promise = audio.play();
    if (promise && promise.catch) promise.catch(() => {});
    return;
  }
  if (audio.paused) {
    const promise = audio.play();
    if (promise && promise.catch) promise.catch(() => {});
  } else {
    audio.pause();
  }
}

function setupSong() {
  buildWave();

  const audio = $("#audio");
  const playBtn = $("#playBtn");
  const wave = $("#wave");
  const timeEl = $("#time");
  const photo = $("#photo");
  const polaroid = $(".polaroid");
  const indexEl = $("#photoIndex");

  audio.addEventListener("play", () => {
    playBtn.classList.add("is-playing");
    playBtn.setAttribute("aria-label", "إيقاف الأغنية");
    wave.classList.add("is-live");
  });

  audio.addEventListener("pause", () => {
    playBtn.classList.remove("is-playing");
    playBtn.setAttribute("aria-label", "تشغيل الأغنية");
    wave.classList.remove("is-live");
  });

  audio.addEventListener("timeupdate", () => {
    timeEl.textContent = formatTime(audio.currentTime);
    const duration = audio.duration || 0;
    const progress = duration ? audio.currentTime / duration : 0;
    const bars = wave.children.length;
    const lit = Math.round(progress * bars);
    Array.from(wave.children).forEach((bar, i) => {
      bar.classList.toggle("on", i < lit);
    });
  });

  audio.addEventListener("loadedmetadata", () => {
    timeEl.textContent = "0:00";
  });

  audio.addEventListener("error", () => {
    timeEl.textContent = "—";
  });

  playBtn.addEventListener("click", () => playSong(false));

  function showPhoto(next) {
    const total = CONFIG.photos.length;
    photoIndex = (next + total) % total;
    polaroid.classList.add("is-changing");
    setTimeout(() => {
      photo.src = CONFIG.photos[photoIndex];
      indexEl.textContent = String(photoIndex + 1);
      polaroid.classList.remove("is-changing");
    }, 200);
  }

  // في RTL: السهم اليمين بيرجع لورا، والشمال بيروح لقدام
  $("#prevBtn").addEventListener("click", () => showPhoto(photoIndex - 1));
  $("#nextBtn").addEventListener("click", () => showPhoto(photoIndex + 1));

  // سحب بالإصبع على الصور
  let touchStartX = 0;
  polaroid.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
  }, { passive: true });

  polaroid.addEventListener("touchend", (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) showPhoto(photoIndex - 1);
      else showPhoto(photoIndex + 1);
    }
  }, { passive: true });

  $("#toEndBtn").addEventListener("click", () => {
    audio.pause();
    go("newyear");
  });
}

/* ---------- 6) السنة الجديدة: ألعاب نارية ---------- */

let startNewYear = null;

function setupNewYear() {
  const sky = $("#sky");
  const screen = $("#screen-newyear");
  const hint = $("#nyHint");
  const stars = $("#stars");
  if (!sky || !screen) return;

  // نجوم في الخلفية
  if (stars && !stars.childElementCount) {
    for (let i = 0; i < 48; i++) {
      const star = document.createElement("i");
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 100).toFixed(2) + "%";
      star.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
      star.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
      stars.appendChild(star);
    }
  }

  let bursts = 0;
  let started = false;
  let loop = null;
  const timers = [];

  function launch(xPercent, yPercent) {
    bursts++;
    const firework = document.createElement("span");
    firework.className = "firework";
    firework.style.left = xPercent + "%";
    firework.style.top = yPercent + "%";
    const hue = [335, 350, 12, 45, 285, 195, 0][bursts % 7];
    firework.style.setProperty("--h", String(hue));

    const count = 24;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("i");
      const angle = (360 * i) / count + (Math.random() * 14 - 7);
      spark.style.setProperty("--a", angle.toFixed(1) + "deg");
      spark.style.setProperty("--r", (58 + Math.random() * 78).toFixed(0) + "px");
      spark.style.setProperty("--h", String(hue + Math.random() * 16 - 8));
      spark.style.animationDelay = (Math.random() * 0.06).toFixed(2) + "s";
      firework.appendChild(spark);
    }

    sky.appendChild(firework);
    setTimeout(() => firework.remove(), 1900);
    if (bursts === 1 && hint) hint.textContent = "تاني تاني ♡";
  }

  sky.addEventListener("click", (event) => {
    const rect = sky.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    launch(Math.min(84, Math.max(16, x)), Math.min(70, Math.max(16, y)));
  });

  function reset() {
    timers.forEach((id) => clearTimeout(id));
    timers.length = 0;
    if (loop) { clearInterval(loop); loop = null; }
    bursts = 0;
    started = false;
    screen.classList.remove("is-done");
    if (hint) hint.textContent = "دوس في السما ♡";
    Array.from(sky.querySelectorAll(".firework")).forEach((el) => el.remove());
  }

  function start() {
    if (started) return;
    started = true;
    const spots = [[28, 36], [70, 28], [46, 52], [78, 60], [22, 62], [58, 40]];
    spots.forEach((spot, index) => {
      timers.push(setTimeout(() => launch(spot[0], spot[1]), 220 + index * 560));
    });
    timers.push(setTimeout(() => screen.classList.add("is-done"), 220 + spots.length * 560));
    // وبعد كده تفضل ولّاعة على طول
    loop = setInterval(() => {
      launch(16 + Math.random() * 68, 18 + Math.random() * 46);
      timers.push(setTimeout(() => {
        launch(20 + Math.random() * 60, 22 + Math.random() * 40);
      }, 300));
    }, 1400);
  }

  startNewYear = start;
  screen.dataset.reset = "1";
  screen.__reset = reset;
}

function setupRestart() {
  $("#restartBtn").addEventListener("click", () => {
    const screen = $("#screen-newyear");
    if (screen && screen.__reset) screen.__reset();

    const audio = $("#audio");
    audio.pause();
    audio.currentTime = 0;

    const envelope = $("#envelope");
    envelope.classList.remove("is-open");
    $("#envHint").textContent = "دوس على الظرف ♡";

    const bar = $("#fpBar");
    bar.style.strokeDashoffset = "578";
    $("#fpHint").textContent = "خليك دابس... ♡";

    const input = $("#dateInput");
    input.value = "";
    $("#lockError").textContent = "";

    const wave = $("#wave");
    Array.from(wave.children).forEach((b) => b.classList.remove("on"));
    $("#time").textContent = "0:00";

    go("lock");
  });
}

/* ---------- تشغيل ---------- */

document.addEventListener("DOMContentLoaded", () => {
  applyConfig();
  makeHearts();
  setupLock();
  setupFingerprint();
  setupEnvelope();
  setupLetter();
  setupSong();
  setupNewYear();
  setupRestart();
  go("lock");

  // لو الصفحة اتفتحت على شاشة معيّنة باللينك (مفيد وقت التجربة): #song مثلاً
  const hash = window.location.hash.replace("#", "");
  if (SCREENS.includes(hash) && hash !== "lock") {
    go(hash);
    if (hash === "song") playSong(true);
  }
});
