/* =========================================================
   Bonjour ! 기초 프랑스어 체험 — 앱 로직 (빌드 도구 없이 동작)
   선생님 = 프랑스 사람(A) · 학생 = 관광객(B)
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");
  const STORE = "bonjour-fr-v2";
  const L = LESSON;

  /* ---------------- 상태 ---------------- */
  const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
  const DEFAULT_PROFILE = { name: "", age: 12, gender: "m" };
  const state = {
    profile: Object.assign({}, DEFAULT_PROFILE, saved.profile),
    teacher: saved.teacher || "",        // '새 학생'을 눌러도 유지
    step: 0,                             // 0 어휘 · 1 문장 · 2 대화 · 3 퀴즈 · 4 결과
    startedAt: null,
    lastScore: null,
  };
  const save = () => localStorage.setItem(STORE, JSON.stringify({ profile: state.profile, teacher: state.teacher }));

  const STEPS = [
    { ko: "기본 어휘", fr: "Vocabulaire", time: "약 1분" },
    { ko: "기본 문장", fr: "Phrases", time: "약 1분" },
    { ko: "역할 대화", fr: "Dialogue", time: "약 2분" },
    { ko: "말하기 퀴즈", fr: "Quiz oral", time: "약 1분" },
  ];

  /* ---------------- 템플릿 치환 (개인화) ---------------- */
  function tpl(s) {
    if (typeof s !== "string") return s;
    const p = state.profile;
    const age = AGES[p.age] || AGES[12];
    const f = p.gender === "f";
    const map = {
      name: p.name.trim() || (f ? "Minji" : "Minjun"),
      age: age.fr,
      agePr: age.pr,
      ageKo: String(p.age),
      nat: f ? "coréenne" : "coréen",
      natPr: f ? "꼬레엔" : "꼬레앙",
      ench: f ? "Enchantée" : "Enchanté",
      tname: state.teacher.trim() || "___",
    };
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (s) => esc(tpl(s));

  /* ---------------- 음성 (TTS) ---------------- */
  let frVoice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^fr(-|_|$)/i.test(v.lang));
    const rank = (v) =>
      (/fr[-_]FR/i.test(v.lang) ? 10 : 0) +
      (/google|premium|enhanced|natural|amélie|amelie|thomas|audrey|denise|henri/i.test(v.name) ? 5 : 0) +
      (v.localService ? 1 : 0);
    frVoice = vs.sort((a, b) => rank(b) - rank(a))[0] || null;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function stopSpeech() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }
  function speak(text, rate = 0.9, btn) {
    if (!("speechSynthesis" in window)) { toast("이 브라우저는 음성 듣기를 지원하지 않아요 🙏"); return; }
    const clean = tpl(text).replace(/…|_+/g, " ").replace(/\s+/g, " ").trim();
    stopSpeech();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "fr-FR";
    if (frVoice) u.voice = frVoice;
    u.rate = rate;
    if (btn) {
      btn.classList.add("playing");
      u.onend = u.onerror = () => btn.classList.remove("playing");
    }
    speechSynthesis.speak(u);
  }

  /* ---------------- 음성 인식 (지원 브라우저만, 문장 연습용) ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const norm = (s) =>
    tpl(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
  function similarity(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }

  /* ---------------- 토스트 ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------------- 타이머 (목표 5분) ---------------- */
  const GOAL = 300;
  let timerInt = null;
  function startTimer() {
    state.startedAt = Date.now();
    $("#timer").hidden = false;
    clearInterval(timerInt);
    tick();
    timerInt = setInterval(tick, 1000);
  }
  function stopTimer(hide = true) {
    clearInterval(timerInt);
    if (hide) $("#timer").hidden = true;
  }
  function tick() {
    const s = Math.floor((Date.now() - state.startedAt) / 1000);
    $("#timerText").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    $("#timerRing").style.strokeDashoffset = 97.4 * (1 - Math.min(s / GOAL, 1));
    $("#timer").classList.toggle("over", s > GOAL);
  }

  /* =========================================================
     홈
     ========================================================= */
  function renderHome() {
    stopTimer();
    stopSpeech();
    const p = state.profile;
    const ageOpts = Object.keys(AGES).map((a) => `<option value="${a}" ${+a === +p.age ? "selected" : ""}>${a}살</option>`).join("");

    app.innerHTML = `
      <section class="view">
        <div class="hero">
          <span class="eyebrow">Voyage en France</span>
          <h1>Bonjour <em>!</em></h1>
          <p>프랑스에 여행 온 <b>관광객</b>이 되어 프랑스 사람과 인사해 볼까요?<br>
             <b>어휘 → 문장 → 역할 대화 → 말하기 퀴즈</b> 순서로 5분 동안 체험해요.</p>
        </div>

        <form class="profile" id="profile" autocomplete="off" onsubmit="return false">
          <label>학생 이름 <input id="pName" maxlength="14" placeholder="예) Minjun" value="${esc(p.name)}" /></label>
          <label>나이 <select id="pAge">${ageOpts}</select></label>
          <div class="seg" role="group" aria-label="성별 (프랑스어 형태가 달라져요)">
            <button type="button" data-g="m" class="${p.gender === "m" ? "on" : ""}">남 · coréen</button>
            <button type="button" data-g="f" class="${p.gender === "f" ? "on" : ""}">여 · coréenne</button>
          </div>
        </form>

        <div class="ornament">✦</div>

        <button class="card hero-card" id="start" data-color="blue">
          <span class="card-num">Leçon</span>
          <span class="card-emoji" aria-hidden="true">${L.emoji}</span>
          <span class="card-fr">${L.titleFr}</span>
          <span class="card-ko">${L.titleKo}</span>
          <span class="card-desc">${L.desc}</span>
          <span class="roles-line">
            <span class="role-chip A"><i>A</i>${esc(L.roles.A)}</span>
            <span class="role-chip B"><i>B</i>${esc(L.roles.B)}</span>
          </span>
          <span class="card-go"><span>어휘 · 문장 · 대화 · 말하기 퀴즈</span><b>Commencer →</b></span>
        </button>

        <div class="teacher-set">
          <label>선생님 이름 (대화에 표시) <input id="tName" maxlength="14" placeholder="비워 두면 ___" value="${esc(state.teacher)}" /></label>
        </div>
      </section>`;

    $("#pName").addEventListener("input", (e) => { state.profile.name = e.target.value; save(); });
    $("#tName").addEventListener("input", (e) => { state.teacher = e.target.value; save(); });
    $("#pAge").addEventListener("change", (e) => { state.profile.age = +e.target.value; save(); });
    app.querySelectorAll(".seg button").forEach((b) =>
      b.addEventListener("click", () => {
        state.profile.gender = b.dataset.g; save();
        app.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
      }));
    $("#start").addEventListener("click", startLesson);
  }

  /* =========================================================
     수업 화면 공통
     ========================================================= */
  function startLesson() {
    state.step = 0;
    startTimer();
    renderScene();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goStep(n) {
    state.step = n;
    stopSpeech();
    renderScene();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderScene() {
    app.innerHTML = `
      <div>
        <div class="scene-head">
          <button class="back-btn" id="backHome" aria-label="처음 화면으로">←</button>
          <span class="scene-emoji" aria-hidden="true">${L.emoji}</span>
          <div class="scene-title"><span class="fr">${L.titleFr}</span><span class="ko">${L.titleKo}</span></div>
        </div>
        <nav class="stepper" aria-label="진행 단계">
          ${STEPS.map((st, i) => `
            <button class="step ${i === state.step ? "active" : ""} ${i < state.step ? "done" : ""}" data-step="${i}">
              <span class="n">${i < state.step ? "✓" : i + 1}</span>
              <span class="l"><b>${st.ko}</b><small>${st.fr} · ${st.time}</small></span>
            </button>`).join("")}
        </nav>
        <section class="panel view" id="panel"></section>
      </div>`;
    $("#backHome").onclick = renderHome;
    app.querySelectorAll(".step").forEach((b) => (b.onclick = () => goStep(+b.dataset.step)));
    [renderVocab, renderSentences, renderDialogue, renderQuiz, renderResult][state.step]($("#panel"));
  }

  const navHTML = (prevLabel, nextLabel, nextClass = "") => `
    <div class="nav">
      ${prevLabel ? `<button class="btn line" id="prev">← ${prevLabel}</button>` : "<span></span>"}
      ${nextLabel ? `<button class="btn ${nextClass}" id="next">${nextLabel} →</button>` : ""}
    </div>`;

  /* ---------------- 1. 기본 어휘 ---------------- */
  function renderVocab(panel) {
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Vocabulaire <small>기본 어휘</small></h2>
        <span class="hint">카드를 눌러 뒤집고, 소리를 들으며 따라 말해 보세요 🔊</span>
      </div>
      <div class="vocab">
        ${L.vocab.map((v, i) => `
          <div class="flip" role="button" tabindex="0" data-i="${i}" aria-label="${T(v.fr)}">
            <div class="flip-in">
              <div class="face front"><span class="em">${v.emoji}</span><span class="w">${T(v.fr)}</span><span class="tap">TOUCHER · 눌러 보기</span></div>
              <div class="face rear"><span class="w">${T(v.fr)}</span><span class="ko">${T(v.ko)}</span><span class="pr">[${T(v.pr)}]</span></div>
            </div>
          </div>`).join("")}
      </div>
      ${navHTML("", "기본 문장으로")}`;
    panel.querySelectorAll(".flip").forEach((f) => {
      const flip = () => {
        f.classList.toggle("on");
        f.classList.add("seen");
        speak(L.vocab[+f.dataset.i].fr, 0.85);
      };
      f.addEventListener("click", flip);
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    });
    $("#next").onclick = () => goStep(1);
  }

  /* ---------------- 2. 기본 문장 ---------------- */
  function renderSentences(panel) {
    let idx = 0;
    const list = L.sentences;
    const seen = new Set([0]);
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Phrases <small>관광객이 말할 문장</small></h2>
        <span class="hint">듣고 → 천천히 듣고 → 큰 소리로 따라 말해요</span>
      </div>
      <div class="sentence-stage">
        <div class="sentence-card" id="sc"></div>
        <div class="s-nav">
          <button class="icon-btn" id="sPrev" aria-label="이전 문장">‹</button>
          <div class="dots" id="dots"></div>
          <button class="icon-btn" id="sNext" aria-label="다음 문장">›</button>
        </div>
      </div>
      ${navHTML("기본 어휘", "역할 대화로")}`;

    function draw() {
      const x = list[idx];
      $("#sc").innerHTML = `
        <span class="count">${idx + 1} / ${list.length}</span>
        <div class="fr">${T(x.fr)}</div>
        <div class="pr">[${T(x.pr)}]</div>
        <div class="ko">${T(x.ko)}</div>
        <div class="controls">
          <button class="pill" id="play">🔊 듣기</button>
          <button class="pill" id="slow">🐢 천천히</button>
          ${SR ? `<button class="pill mic" id="mic">🎤 말해 보기</button>` : ""}
        </div>
        <div class="heard" id="heard"></div>`;
      $("#dots").innerHTML = list.map((_, i) =>
        `<button class="${i === idx ? "on" : ""} ${seen.has(i) ? "seen" : ""}" data-i="${i}" aria-label="${i + 1}번 문장"></button>`).join("");
      $("#dots").querySelectorAll("button").forEach((b) => (b.onclick = () => go(+b.dataset.i)));
      $("#play").onclick = (e) => speak(x.fr, 0.9, e.currentTarget);
      $("#slow").onclick = (e) => speak(x.fr, 0.55, e.currentTarget);
      if (SR) $("#mic").onclick = (e) => listen(x.fr, e.currentTarget);
      $("#sPrev").disabled = idx === 0;
      $("#sNext").disabled = idx === list.length - 1;
    }
    function go(i) {
      idx = Math.max(0, Math.min(list.length - 1, i));
      seen.add(idx);
      draw();
      speak(list[idx].fr, 0.9);
    }
    $("#sPrev").onclick = () => go(idx - 1);
    $("#sNext").onclick = () => go(idx + 1);
    $("#prev").onclick = () => goStep(0);
    $("#next").onclick = () => goStep(2);
    draw();
  }

  let rec = null;
  function listen(target, btn) {
    if (rec) { rec.abort(); return; }
    stopSpeech();
    const out = $("#heard");
    rec = new SR();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    btn.classList.add("rec");
    btn.textContent = "🎙️ 듣고 있어요…";
    out.textContent = "";
    rec.onresult = (e) => {
      const alts = Array.from(e.results[0]);
      const best = alts.map((a) => ({ t: a.transcript, s: similarity(a.transcript, target) })).sort((a, b) => b.s - a.s)[0];
      const stars = best.s > 0.85 ? 3 : best.s > 0.6 ? 2 : 1;
      const msg = ["", "좋은 시작이에요! 한 번 더 💪", "Très bien ! 거의 완벽해요 👏", "Parfait ! 완벽해요 🎉"][stars];
      out.innerHTML = `<span class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span><br>“${esc(best.t)}” — ${msg}`;
    };
    rec.onerror = (e) => {
      out.textContent = e.error === "not-allowed" ? "마이크 권한을 허용해 주세요 🎤" : e.error === "aborted" ? "" : "잘 들리지 않았어요. 다시 해 볼까요?";
    };
    rec.onend = () => {
      btn.classList.remove("rec");
      btn.textContent = "🎤 말해 보기";
      rec = null;
    };
    try { rec.start(); } catch (_) { rec = null; }
  }

  /* ---------------- 3. 역할 대화 (학생 = 관광객 B 고정) ---------------- */
  function renderDialogue(panel) {
    const ME = "B";
    let shown = 0;
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Dialogue <small>A 프랑스 사람(선생님) · <b style="color:var(--rouge)">B 관광객(나)</b></small></h2>
        <div class="chat-tools">
          <button class="toggle on" id="tKo">한국어 뜻</button>
          <button class="toggle on" id="tPr">한글 발음</button>
          <button class="toggle" id="restart">↺ 처음부터</button>
        </div>
      </div>
      <div class="chat" id="chat"></div>
      <div class="turn-banner" id="banner"></div>
      <div class="nav">
        <button class="btn line" id="prev">← 기본 문장</button>
        <button class="btn" id="next">다음 대사 ↓</button>
      </div>`;
    const chat = $("#chat");

    function addLine() {
      const l = L.dialogue[shown];
      const isMe = l.who === ME;
      const div = document.createElement("div");
      div.className = `line ${l.who} ${isMe ? "me" : ""}`;
      div.innerHTML = `
        <div class="avatar">${l.who}</div>
        <div class="bubble">
          <button class="icon-btn say" aria-label="듣기">🔊</button>
          <div class="who">${isMe ? `<span class="me-tag">내 차례!</span>` : ""}<span>${esc(L.roles[l.who])}</span></div>
          <div class="fr">${T(l.fr)}</div>
          <div class="pr">[${T(l.pr)}]</div>
          <div class="ko">${T(l.ko)}</div>
        </div>`;
      $(".say", div).onclick = (e) => speak(l.fr, 0.85, e.currentTarget);
      chat.appendChild(div);
      shown++;
      updateBanner();
      div.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    function updateBanner() {
      const next = L.dialogue[shown];
      const last = L.dialogue[shown - 1];
      const b = $("#banner"), n = $("#next");
      if (!next) {
        b.innerHTML = "Bravo ! 대화를 끝까지 해냈어요 👏";
        n.innerHTML = "말하기 퀴즈 →";
        n.classList.add("red");
        return;
      }
      b.innerHTML = last.who === ME
        ? `큰 소리로 말했나요? 이제 <b>선생님</b>의 차례예요`
        : `선생님 말을 잘 들었나요? 다음은 <b>내 차례!</b> 🎤`;
      n.innerHTML = "다음 대사 ↓";
      n.classList.remove("red");
    }
    $("#next").onclick = () => (shown < L.dialogue.length ? addLine() : goStep(3));
    $("#prev").onclick = () => goStep(1);
    $("#tKo").onclick = (e) => { const on = e.currentTarget.classList.toggle("on"); chat.classList.toggle("hide-ko", !on); };
    $("#tPr").onclick = (e) => { const on = e.currentTarget.classList.toggle("on"); chat.classList.toggle("hide-pr", !on); };
    $("#restart").onclick = () => renderDialogue(panel);
    addLine();
  }

  /* ---------------- 4. 말하기 퀴즈 (통과는 선생님이 결정) ---------------- */
  function renderQuiz(panel) {
    let qi = 0, score = 0;
    const total = L.quiz.length;

    function draw() {
      const q = L.quiz[qi];
      panel.innerHTML = `
        <div class="panel-head"><h2>Quiz oral <small>말하기 퀴즈</small></h2><span class="hint">통과: <b style="color:var(--rouge)">${score}</b> / ${total}</span></div>
        <div class="quiz-top"><div class="bar"><i style="width:${(qi / total) * 100}%"></i></div><span class="qnum">Question ${qi + 1} / ${total}</span></div>

        <div class="oral">
          <div class="cue">
            <span class="cue-who"><i>A</i> 선생님이 말해요</span>
            <span class="cue-fr">${T(q.cue)}</span>
          </div>
          <div class="mission">
            <span class="mission-emoji" aria-hidden="true">${q.emoji}</span>
            <span class="mission-label">🎤 프랑스어로 말해 보세요!</span>
            <span class="mission-ko">${T(q.mission)}</span>
          </div>

          <div class="answer-box" id="ans" hidden>
            <div class="fr">${T(q.answer)}</div>
            <div class="pr">[${T(q.pr)}]</div>
          </div>

          <div class="controls">
            <button class="pill" id="hint">💡 정답 보기</button>
            <button class="pill" id="hear">🔊 정답 듣기</button>
          </div>
        </div>

        <div class="judge">
          <span class="judge-label">선생님 판정</span>
          <div class="judge-btns">
            <button class="btn line" id="retry">🔁 다시 한 번</button>
            <button class="btn line" id="skip">넘어가기</button>
            <button class="btn red" id="pass">⭕ 통과!</button>
          </div>
        </div>
        <div class="feedback" id="fb"></div>
        <div class="nav"><button class="btn line" id="prev">← 역할 대화</button><span></span></div>`;

      $("#prev").onclick = () => goStep(2);
      $("#hint").onclick = () => { $("#ans").hidden = !$("#ans").hidden; };
      $("#hear").onclick = (e) => { $("#ans").hidden = false; speak(q.answer, 0.85, e.currentTarget); };
      $("#retry").onclick = () => {
        $("#ans").hidden = true;
        const fb = $("#fb");
        fb.className = "feedback no";
        fb.textContent = "괜찮아요! 한 번 더 말해 볼까요? 💪";
      };
      $("#pass").onclick = () => decide(true);
      $("#skip").onclick = () => decide(false);
    }

    function decide(ok) {
      if (ok) score++;
      panel.querySelectorAll(".judge button").forEach((b) => (b.disabled = true));
      $("#ans").hidden = false;
      const fb = $("#fb");
      fb.className = `feedback ${ok ? "ok" : ""}`;
      fb.innerHTML = ok ? ["Très bien ! 🎉", "Bravo ! 👏", "Parfait ! ✨", "Super ! 🌟"][Math.floor(Math.random() * 4)] : "다음 문제로 가요 →";
      if (ok) confetti(50);
      setTimeout(() => {
        if (qi < total - 1) { qi++; draw(); }
        else { state.lastScore = { score, total }; goStep(4); }
      }, ok ? 1100 : 700);
    }

    draw();
  }

  /* ---------------- 결과 ---------------- */
  function renderResult(panel) {
    stopTimer(false);
    const { score = 0, total = L.quiz.length } = state.lastScore || {};
    const title = score === total ? "Parfait !" : score >= total - 2 ? "Bravo !" : "Bien joué !";
    const sec = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0;
    const name = state.profile.name.trim();
    panel.innerHTML = `
      <div class="result">
        <div class="big-stamp"><span class="e">${L.emoji}</span><span class="t">${title}</span><span class="s">VALIDÉ · ${new Date().getFullYear()}</span></div>
        <h2>Félicitations${name ? ", " + esc(name) : ""} !</h2>
        <p class="score">말하기 퀴즈 통과 <b>${score}</b> / ${total} · 체험 시간 ${Math.floor(sec / 60)}분 ${sec % 60}초</p>
        <p class="hint">오늘 배운 표현</p>
        <div class="learned">${L.vocab.map((v) => `<span>${T(v.fr)}</span>`).join("")}</div>
        <div class="actions">
          <button class="btn line" id="again">↺ 다시 하기</button>
          <button class="btn" id="home">처음 화면으로 →</button>
        </div>
      </div>`;
    $("#again").onclick = startLesson;
    $("#home").onclick = renderHome;
    confetti(160);
    speak(title.replace("!", "") + " Félicitations !", 0.9);
  }

  /* ---------------- 꽃가루 (파랑·하양·빨강) ---------------- */
  let confettiRun = 0;
  function confetti(count) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const run = ++confettiRun;
    const c = $("#confetti"), ctx = c.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ["#002654", "#ffffff", "#ce1126", "#b08d57"];
    const ps = Array.from({ length: count }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .4,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frame = 0;
    (function loop() {
      if (run !== confettiRun) return;   // 새 꽃가루가 시작되면 이전 것은 중단
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach((p) => {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.strokeStyle = "rgba(0,38,84,.15)";
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++frame < 200) requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }

  /* ---------------- 헤더 버튼 ---------------- */
  $("#homeBtn").onclick = renderHome;
  $("#newStudentBtn").onclick = () => {
    if (!confirm("다음 학생을 위해 학생 이름·나이를 초기화할까요?")) return;
    state.profile = Object.assign({}, DEFAULT_PROFILE);
    state.lastScore = null;
    save();
    renderHome();
    toast("새 학생을 맞이할 준비 완료! Bienvenue 🇫🇷");
  };

  // 첫 음성 재생을 위한 iOS 워밍업 (사용자 첫 터치 시)
  document.addEventListener("pointerdown", () => {
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
  }, { once: true });

  renderHome();
})();
