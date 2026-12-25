/* ============================================================
   ✏️  التعديلات بتاعتك كلها هنا — غيّر القيم اللي تحت وبس
   ============================================================ */

const CONFIG = {

  herName: "بطه",               // اسم اللي الموقع ليها (بيظهر في أول شاشة، والظرف، والجواب، وفي آخر الشاشة)

  senderName: "حنان",           // اسمك (بيظهر في آخر الجواب)

  unlockDate: "5/3/2008",       // التاريخ اللي هو الباسورد.
                                // ممكن تكتبه 25/12/2025 أو 25122025 أو 2025-12-25 — كله شغال

  songTitle: "الأغنية اللي بتفكرني بيك",   // العنوان اللي فوق مشغل الأغنية

  photoCaption: "بحبك",         // الكلمة اللي تحت كل صورة في الألبوم

  finalWish: "وعقبال كل سنة نعديها مع بعض", // التهنئة اللي بتظهر بعد الألعاب النارية

  since: "2025-06-14T15:43",    // أول يوم عرفتوا فيه بعض — العداد التصاعدي بيحسب منه

  countdownTo: "2027-01-01",    // العداد التنازلي لحد بداية السنة الجديدة (بتوقيت الزائر)

  finalPhoto: "final.jpg",      // الصورة اللي بتظهر بعد الألعاب النارية

  song: "song.mp3",      // ملف الأغنية (حط ملفك بنفس الاسم في نفس الفولدر)

  photos: [                     // الصور — حط صورك بنفس الأسماء في نفس الفولدر
    "1.jpg",
    "2.jpg",
    "3.jpg",
    "4.jpg",
    "5.jpg"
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
  if (name === "envelope") startSince();
  else stopSince();
  if (name === "letter") startLetterTyping();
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
      // الأغنية تبدأ من هنا، جوه نفس اللمسة، عشان المتصفح يسمح بالتشغيل
      songWanted = true;
      startSong();
      armSongResume();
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

  pad.__reset = () => {
    done = false;
    release();
    hint.textContent = "خليك دابس... ♡";
  };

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

/* ---------- عداد تصاعدي من أول يوم عرفتوا فيه بعض ---------- */

const SINCE = (function () {
  const parts = String(CONFIG.since || "").match(/\d+/g);
  if (!parts || parts.length < 3) return null;
  const [y, m, d, hh, mm] = parts.map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
})();

let sinceTimer = null;

function pad2(n) { return n < 10 ? "0" + n : String(n); }

function elapsedParts(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) { seconds += 60; minutes--; }
  if (minutes < 0) { minutes += 60; hours--; }
  if (hours < 0) { hours += 24; days--; }
  if (days < 0) {
    const prevMonth = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prevMonth;
    months--;
  }
  if (months < 0) { months += 12; years--; }

  return { years, months, days, hours, minutes, seconds };
}

function updateSince() {
  if (!SINCE) return;
  const p = elapsedParts(SINCE, new Date());
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  set("scYears", String(p.years));
  set("scMonths", pad2(p.months));
  set("scDays", pad2(p.days));
  set("scHours", pad2(p.hours));
  set("scMins", pad2(p.minutes));
  set("scSecs", pad2(p.seconds));
}

function startSince() {
  if (!SINCE || sinceTimer) return;
  updateSince();
  sinceTimer = setInterval(updateSince, 1000);
}

function stopSince() {
  if (sinceTimer) { clearInterval(sinceTimer); sinceTimer = null; }
}

function setupEnvelope() {
  const envelope = $("#envelope");
  const hint = $("#envHint");
  let opened = false;

  let timer = null;

  envelope.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-open");
    hint.textContent = "♡";
    timer = setTimeout(() => go("letter"), 1150);
  });

  // عشان "من الأول؟" يرجّع الظرف زي ما كان
  envelope.__reset = () => {
    opened = false;
    if (timer) { clearTimeout(timer); timer = null; }
    envelope.classList.remove("is-open");
    hint.textContent = "دوس على الظرف ♡";
  };
}

/* ---------- 4) الجواب ---------- */

let letterTyping = { timer: null };

function setupLetter() {
  const button = $("#toSongBtn");
  if (button) {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      finishLetterTyping();
      go("song");
      playSong(true);
    });
  }

  // دوسة على الورقة = الجواب كله يظهر على طول
  const screen = $("#screen-letter");
  if (screen) screen.addEventListener("click", () => finishLetterTyping());
}

function finishLetterTyping() {
  const body = $("#letterBody");
  if (!body) return;
  if (letterTyping.timer) { clearTimeout(letterTyping.timer); letterTyping.timer = null; }
  if (!body.classList.contains("is-typing")) return;
  Array.from(body.children).forEach((p) => {
    if (p.dataset.full !== undefined) p.textContent = p.dataset.full;
  });
  body.classList.remove("is-typing");
  body.classList.add("is-typed");
}

function resetLetterTyping() {
  const body = $("#letterBody");
  if (!body) return;
  if (letterTyping.timer) { clearTimeout(letterTyping.timer); letterTyping.timer = null; }
  Array.from(body.children).forEach((p) => {
    if (p.dataset.full !== undefined) p.textContent = p.dataset.full;
  });
  body.classList.remove("is-typing", "is-typed");
  body.style.minHeight = "";
}

function startLetterTyping() {
  const body = $("#letterBody");
  if (!body || !body.children.length) return;
  if (body.classList.contains("is-typing") || body.classList.contains("is-typed")) return;

  const lines = Array.from(body.children);
  lines.forEach((p) => {
    if (p.dataset.full === undefined) p.dataset.full = p.textContent;
  });

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    lines.forEach((p) => { p.textContent = p.dataset.full; });
    body.classList.add("is-typed");
    return;
  }

  // نحجز نفس ارتفاع الورقة عشان ما تنطش وهي بتتكتب
  const fullHeight = body.offsetHeight;
  if (fullHeight) body.style.minHeight = fullHeight + "px";
  lines.forEach((p) => { p.textContent = ""; });

  body.classList.add("is-typing");
  const caret = document.createElement("span");
  caret.className = "caret";
  caret.setAttribute("aria-hidden", "true");

  let li = 0;
  let ci = 0;
  const SPEED = 22;
  const PAUSE = 240;
  const STOP = "،.:؟!…";

  function step() {
    if (li >= lines.length) { finishLetterTyping(); return; }
    const p = lines[li];
    const full = p.dataset.full || "";
    if (ci === 0) p.appendChild(caret);
    if (ci < full.length) {
      const ch = full.charAt(ci);
      p.insertBefore(document.createTextNode(ch), caret);
      ci++;
      const extra = STOP.indexOf(ch) >= 0 ? 150 : 0;
      letterTyping.timer = setTimeout(step, SPEED + extra);
    } else {
      ci = 0;
      li++;
      letterTyping.timer = setTimeout(step, PAUSE);
    }
  }

  step();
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

/* ---------- الأغنية بتبدأ أول ما الباسورد يظبط ---------- */

let songWanted = false;   // فتح القفل، وعايزين الأغنية تشتغل
let songStarted = false;  // الأغنية اشتغلت فعلاً
let resumeArmed = false;  // مستنيين أول لمسة لو المتصفح منع التشغيل وقت القفل

function startSong() {
  const audio = $("#audio");
  if (!audio) return;
  if (!audio.paused) { songStarted = true; return; }
  const promise = audio.play();
  if (promise && promise.then) {
    promise.then(() => { songStarted = true; }).catch(() => {});
  } else {
    songStarted = true;
  }
}

// لو المتصفح رفض التشغيل وقت فتح القفل، بنجرب تاني مع أول لمسة من المستخدم
function armSongResume() {
  if (resumeArmed) return;
  const audio = $("#audio");
  if (!audio) return;
  resumeArmed = true;
  const resume = () => { if (songWanted && !songStarted) startSong(); };
  const stop = () => {
    document.removeEventListener("pointerdown", resume, true);
    document.removeEventListener("touchstart", resume, true);
    document.removeEventListener("keydown", resume, true);
    resumeArmed = false;
  };
  document.addEventListener("pointerdown", resume, true);
  document.addEventListener("touchstart", resume, { capture: true, passive: true });
  document.addEventListener("keydown", resume, true);
  audio.addEventListener("play", function onPlay() {
    songStarted = true;
    audio.removeEventListener("play", onPlay);
    stop();
  });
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
    // الأغنية بتفضل شغالة — مش بنوقفها هنا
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

  // ---------- الصورة والعداد التنازلي بعد الألعاب النارية ----------
  const countWrap = $("#countWrap");
  const countNote = $("#countNote");
  const daysCell = $("#cdDaysCell");
  const cdDays = $("#cdDays");
  const cdHours = $("#cdHours");
  const cdMins = $("#cdMins");
  const cdSecs = $("#cdSecs");
  const nyPhoto = $("#nyPhoto");
  if (nyPhoto && CONFIG.finalPhoto) nyPhoto.src = CONFIG.finalPhoto;

  const NOTE_TEXT = countNote ? countNote.textContent : "";
  const target = (function () {
    const parts = String(CONFIG.countdownTo || "").match(/\d+/g);
    if (!parts || parts.length < 3) return null;
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 0, 0, 0, 0);
  })();

  let countTimer = null;
  let countDone = false;

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function showStarted() {
    countDone = true;
    if (countTimer) { clearInterval(countTimer); countTimer = null; }
    if (countWrap) countWrap.classList.add("is-started");
    if (countNote) countNote.textContent = "السنة الجديدة بدأت ♡";
    launch(30, 32);
    setTimeout(() => launch(68, 40), 280);
  }

  function tick() {
    if (!target || countDone) return;
    const diff = target.getTime() - Date.now();
    if (diff <= 0) { showStarted(); return; }
    const total = Math.floor(diff / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = total % 60;
    if (cdDays) cdDays.textContent = String(d);
    if (daysCell) daysCell.style.display = d === 0 ? "none" : "";
    if (cdHours) cdHours.textContent = pad2(h);
    if (cdMins) cdMins.textContent = pad2(m);
    if (cdSecs) cdSecs.textContent = pad2(sec);
  }

  function startCountdown() {
    if (!target || countTimer || countDone) return;
    tick();
    countTimer = setInterval(tick, 1000);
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
    if (countTimer) { clearInterval(countTimer); countTimer = null; }
    countDone = false;
    if (countWrap) countWrap.classList.remove("is-started");
    if (countNote) countNote.textContent = NOTE_TEXT;
    if (daysCell) daysCell.style.display = "";
    if (cdDays) cdDays.textContent = "--";
    if (cdHours) cdHours.textContent = "--";
    if (cdMins) cdMins.textContent = "--";
    if (cdSecs) cdSecs.textContent = "--";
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
    startCountdown();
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
    resetLetterTyping();
    const screen = $("#screen-newyear");
    if (screen && screen.__reset) screen.__reset();

    // الأغنية مبتتقفلش ومبتترجعش من الأول — بتفضل شغالة زي ما هي

    const envelope = $("#envelope");
    if (envelope.__reset) envelope.__reset();
    else {
      envelope.classList.remove("is-open");
      $("#envHint").textContent = "دوس على الظرف ♡";
    }

    const pad = $("#fingerprint");
    if (pad.__reset) pad.__reset();
    else {
      const bar = $("#fpBar");
      bar.style.strokeDashoffset = "578";
      $("#fpHint").textContent = "خليك دابس... ♡";
    }

    const input = $("#dateInput");
    input.value = "";
    $("#lockError").textContent = "";

    const wave = $("#wave");
    Array.from(wave.children).forEach((b) => b.classList.remove("on"));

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
