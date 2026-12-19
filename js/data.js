/* =========================================================
   Bonjour ! 기초 프랑스어 체험 — 자기소개 학습 데이터
   - fr: 프랑스어 / ko: 한국어 뜻 / pr: 한글 발음 도우미
   - {name} {age} {agePr} {ageKo} {nat} {natPr} {ench}: 학생 프로필로 바뀜
   - {tname}: 선생님 이름 (비워 두면 ___ 로 표시)
   - 대화의 who: "A" = 프랑스 사람(선생님), "B" = 관광객(학생)
   ========================================================= */

// 학생 나이(7~19세) → 프랑스어 "숫자 + ans" 와 발음
const AGES = {
  7:  { fr: "sept ans",      pr: "쎄땅" },
  8:  { fr: "huit ans",      pr: "위땅" },
  9:  { fr: "neuf ans",      pr: "뇌방" },
  10: { fr: "dix ans",       pr: "디장" },
  11: { fr: "onze ans",      pr: "옹장" },
  12: { fr: "douze ans",     pr: "두장" },
  13: { fr: "treize ans",    pr: "트레장" },
  14: { fr: "quatorze ans",  pr: "까또르장" },
  15: { fr: "quinze ans",    pr: "깽장" },
  16: { fr: "seize ans",     pr: "쎄장" },
  17: { fr: "dix-sept ans",  pr: "디쎄땅" },
  18: { fr: "dix-huit ans",  pr: "디즈위땅" },
  19: { fr: "dix-neuf ans",  pr: "디즈뇌방" },
};

const LESSON = {
  emoji: "👋",
  titleFr: "Se présenter",
  titleKo: "자기소개하기",
  desc: "프랑스에 여행 온 관광객이 되어 프랑스 사람과 인사하고 자기소개를 해 봐요.",

  roles: { A: "프랑스 사람 (선생님)", B: "관광객 (나)" },

  /* ---------- 1. 기본 어휘 ---------- */
  vocab: [
    { emoji: "👋", fr: "Bonjour", ko: "안녕하세요", pr: "봉주르" },
    { emoji: "😊", fr: "Comment ça va ?", ko: "어떻게 지내?", pr: "꼬망 싸 바?" },
    { emoji: "🙌", fr: "Moi aussi", ko: "나도 그래", pr: "무아 오씨" },
    { emoji: "🏷️", fr: "Je m'appelle…", ko: "내 이름은 …야", pr: "쥬 마뺄" },
    { emoji: "🎂", fr: "J'ai … ans", ko: "나는 …살이야", pr: "졔 … 앙" },
    { emoji: "🇰🇷", fr: "{nat}", ko: "한국 사람", pr: "{natPr}" },
    { emoji: "🤝", fr: "{ench}", ko: "만나서 반가워", pr: "앙샹떼" },
    { emoji: "☀️", fr: "Bonne journée", ko: "좋은 하루 보내", pr: "본 쥬르네" },
    { emoji: "🙋", fr: "Au revoir", ko: "안녕히 가세요", pr: "오 르부아" },
  ],

  /* ---------- 2. 기본 문장 (학생이 말할 문장) ---------- */
  sentences: [
    { fr: "Comment ça va ?", ko: "어떻게 지내?", pr: "꼬망 싸 바?" },
    { fr: "Moi aussi. Comment tu t'appelles ?", ko: "나도 그래. 너는 이름이 뭐야?", pr: "무아 오씨. 꼬망 뛰 따뺄?" },
    { fr: "Je m'appelle {name}. Tu as quel âge ?", ko: "내 이름은 {name}(이)야. 너는 몇 살이야?", pr: "쥬 마뺄 {name}. 뛰 아 깰 아쥬?" },
    { fr: "J'ai {age}.", ko: "나는 {ageKo}살이야.", pr: "졔 {agePr}." },
    { fr: "Je suis {nat}.", ko: "나는 한국 사람이야.", pr: "쥬 쒸 {natPr}." },
    { fr: "{ench} !", ko: "만나서 반가워!", pr: "앙샹떼!" },
    { fr: "Bonne journée ! Au revoir !", ko: "좋은 하루 보내! 잘 가!", pr: "본 쥬르네! 오 르부아!" },
  ],

  /* ---------- 3. 역할 대화 (A 선생님 · B 학생) ---------- */
  dialogue: [
    { who: "A", fr: "Bonjour !", ko: "안녕!", pr: "봉주르!" },
    { who: "B", fr: "Comment ça va ?", ko: "어떻게 지내?", pr: "꼬망 싸 바?" },
    { who: "A", fr: "Très bien, merci. Et toi ?", ko: "아주 잘 지내, 고마워. 너는?", pr: "트레 비앙, 메르씨. 에 뚜아?" },
    { who: "B", fr: "Moi aussi. Comment tu t'appelles ?", ko: "나도 그래. 너는 이름이 뭐야?", pr: "무아 오씨. 꼬망 뛰 따뺄?" },
    { who: "A", fr: "Je m'appelle {tname}.", ko: "내 이름은 {tname}(이)야.", pr: "쥬 마뺄 {tname}." },
    { who: "B", fr: "Je m'appelle {name}. Tu as quel âge ?", ko: "내 이름은 {name}(이)야. 너는 몇 살이야?", pr: "쥬 마뺄 {name}. 뛰 아 깰 아쥬?" },
    { who: "A", fr: "J'ai ___ ans. Et toi ?", ko: "나는 ___살이야. 너는?", pr: "졔 ___ 앙. 에 뚜아?" },
    { who: "B", fr: "J'ai {age}.", ko: "나는 {ageKo}살이야.", pr: "졔 {agePr}." },
    { who: "A", fr: "Tu es d'où ?", ko: "너는 어디에서 왔어?", pr: "뛰 에 두?" },
    { who: "B", fr: "Je suis {nat}.", ko: "나는 한국 사람이야.", pr: "쥬 쒸 {natPr}." },
    { who: "A", fr: "Enchantée !", ko: "만나서 반가워!", pr: "앙샹떼!" },
    { who: "B", fr: "{ench} !", ko: "나도 만나서 반가워!", pr: "앙샹떼!" },
    { who: "A", fr: "Bonne journée ! Au revoir !", ko: "좋은 하루 보내! 잘 가!", pr: "본 쥬르네! 오 르부아!" },
    { who: "B", fr: "Bonne journée ! Au revoir !", ko: "좋은 하루 보내! 잘 가!", pr: "본 쥬르네! 오 르부아!" },
  ],

  /* ---------- 4. 말하기 퀴즈 ----------
     cue: 선생님이 먼저 하는 말 / mission: 학생이 할 일 / answer: 정답 문장
     통과 여부는 선생님이 버튼으로 결정 */
  quiz: [
    { emoji: "😊", cue: "Bonjour !", mission: "어떻게 지내는지 물어보세요", answer: "Comment ça va ?", pr: "꼬망 싸 바?" },
    { emoji: "🙌", cue: "Très bien, merci. Et toi ?", mission: "“나도 그래!”라고 말해 보세요", answer: "Moi aussi.", pr: "무아 오씨." },
    { emoji: "🏷️", cue: "Comment tu t'appelles ?", mission: "내 이름을 말해 보세요", answer: "Je m'appelle {name}.", pr: "쥬 마뺄 {name}." },
    { emoji: "🎂", cue: "Tu as quel âge ?", mission: "내 나이를 말해 보세요", answer: "J'ai {age}.", pr: "졔 {agePr}." },
    { emoji: "🇰🇷", cue: "Tu es d'où ?", mission: "한국 사람이라고 말해 보세요", answer: "Je suis {nat}.", pr: "쥬 쒸 {natPr}." },
    { emoji: "🤝", cue: "Enchantée !", mission: "나도 반갑다고 말해 보세요", answer: "{ench} !", pr: "앙샹떼!" },
    { emoji: "👋", cue: "Bonne journée ! Au revoir !", mission: "좋은 하루 보내라고 하며 작별 인사를 해요", answer: "Bonne journée ! Au revoir !", pr: "본 쥬르네! 오 르부아!" },
  ],
};
