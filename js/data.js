/* =========================================================
   Bonjour ! 기초 프랑스어 체험 — 상황별 학습 데이터
   - fr: 프랑스어 / ko: 한국어 뜻 / pr: 한글 발음 도우미
   - 자기소개의 {name} {age} 등은 학생 프로필로 바뀝니다.
   ========================================================= */

// 나이(7~19세) → 프랑스어 "숫자 + ans" 와 발음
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

const SCENARIOS = [
  /* ---------------------------------------------------- 1. 자기소개 */
  {
    id: "intro",
    emoji: "👋",
    titleFr: "Se présenter",
    titleKo: "자기소개하기",
    desc: "프랑스 친구를 만났어요! 이름과 나이를 말해 봐요.",
    color: "blue",
    vocab: [
      { emoji: "👋", fr: "Bonjour", ko: "안녕하세요", pr: "봉주르" },
      { emoji: "🏷️", fr: "Je m'appelle…", ko: "제 이름은 …예요", pr: "쥬 마뺄" },
      { emoji: "🎂", fr: "J'ai … ans", ko: "저는 …살이에요", pr: "졔 … 앙" },
      { emoji: "🇰🇷", fr: "{nat}", ko: "한국 사람", pr: "{natPr}" },
      { emoji: "🤝", fr: "{ench}", ko: "만나서 반가워요", pr: "앙샹떼" },
      { emoji: "🙋", fr: "Au revoir", ko: "안녕히 가세요", pr: "오 르부아" },
    ],
    sentences: [
      { fr: "Bonjour ! Comment tu t'appelles ?", ko: "안녕! 이름이 뭐야?", pr: "봉주르! 꼬망 뛰 따뺄?" },
      { fr: "Je m'appelle {name}.", ko: "내 이름은 {name}(이)야.", pr: "쥬 마뺄 {name}." },
      { fr: "Tu as quel âge ?", ko: "몇 살이야?", pr: "뛰 아 깰 아쥬?" },
      { fr: "J'ai {age}.", ko: "나는 {ageKo}살이야.", pr: "졔 {agePr}." },
      { fr: "Je suis {nat}.", ko: "나는 한국 사람이야.", pr: "쥬 쒸 {natPr}." },
      { fr: "{ench} !", ko: "만나서 반가워!", pr: "앙샹떼!" },
    ],
    roles: { A: "레아 (프랑스 친구)", B: "나 (한국 학생)" },
    dialogue: [
      { who: "A", fr: "Bonjour ! Je m'appelle Léa. Et toi, comment tu t'appelles ?", ko: "안녕! 나는 레아야. 너는 이름이 뭐야?", pr: "봉주르! 쥬 마뺄 레아. 에 뚜아, 꼬망 뛰 따뺄?" },
      { who: "B", fr: "Bonjour ! Je m'appelle {name}.", ko: "안녕! 내 이름은 {name}(이)야.", pr: "봉주르! 쥬 마뺄 {name}." },
      { who: "A", fr: "Enchantée ! Tu as quel âge ?", ko: "반가워! 몇 살이야?", pr: "앙샹떼! 뛰 아 깰 아쥬?" },
      { who: "B", fr: "J'ai {age}. Et toi ?", ko: "나는 {ageKo}살이야. 너는?", pr: "졔 {agePr}. 에 뚜아?" },
      { who: "A", fr: "J'ai treize ans. Tu es d'où ?", ko: "나는 13살이야. 너는 어디서 왔어?", pr: "졔 트레장. 뛰 에 두?" },
      { who: "B", fr: "Je suis {nat}. J'habite à Séoul.", ko: "나는 한국 사람이야. 서울에 살아.", pr: "쥬 쒸 {natPr}. 자비뜨 아 쎄울." },
      { who: "A", fr: "Super ! Au revoir, {name} !", ko: "멋지다! 잘 가, {name}!", pr: "쒸뻬르! 오 르부아, {name}!" },
      { who: "B", fr: "Au revoir, Léa !", ko: "잘 가, 레아!", pr: "오 르부아, 레아!" },
    ],
    quiz: [
      { type: "meaning", q: "Bonjour", answer: "안녕하세요", options: ["안녕하세요", "고맙습니다", "안녕히 가세요", "미안합니다"] },
      { type: "listen", q: "Au revoir", answer: "Au revoir", options: ["Au revoir", "Bonjour", "Merci", "Enchanté"] },
      { type: "situation", q: "친구에게 내 이름을 말할 때는?", answer: "Je m'appelle…", options: ["Je m'appelle…", "J'ai … ans", "Tu as quel âge ?", "Au revoir"] },
      { type: "reverse", q: "몇 살이야?", answer: "Tu as quel âge ?", options: ["Tu as quel âge ?", "Comment tu t'appelles ?", "Tu es d'où ?", "C'est combien ?"] },
      { type: "build", q: "“만나서 반가워, 나는 레아야.” 순서대로 눌러 보세요", answer: ["Enchantée", "!", "Je", "m'appelle", "Léa"] },
    ],
  },

  /* ---------------------------------------------------- 2. 빵집 */
  {
    id: "bakery",
    emoji: "🥐",
    titleFr: "À la boulangerie",
    titleKo: "빵집에서",
    desc: "갓 구운 바게트와 크루아상! 빵을 주문해 봐요.",
    color: "gold",
    vocab: [
      { emoji: "🥖", fr: "une baguette", ko: "바게트", pr: "윈 바게뜨" },
      { emoji: "🥐", fr: "un croissant", ko: "크루아상", pr: "앙 크루아쌍" },
      { emoji: "🍫", fr: "un pain au chocolat", ko: "초콜릿 빵", pr: "앙 빵 오 쇼꼴라" },
      { emoji: "🙏", fr: "s'il vous plaît", ko: "~주세요 / 부탁해요", pr: "씰 부 쁠레" },
      { emoji: "💶", fr: "C'est combien ?", ko: "얼마예요?", pr: "쎄 꽁비앙?" },
      { emoji: "😊", fr: "Merci", ko: "고맙습니다", pr: "메르씨" },
    ],
    sentences: [
      { fr: "Bonjour, madame !", ko: "안녕하세요! (여성에게)", pr: "봉주르, 마담!" },
      { fr: "Je voudrais un croissant, s'il vous plaît.", ko: "크루아상 하나 주세요.", pr: "쥬 부드레 앙 크루아쌍, 씰 부 쁠레." },
      { fr: "C'est combien ?", ko: "얼마예요?", pr: "쎄 꽁비앙?" },
      { fr: "Ça fait deux euros.", ko: "2유로입니다.", pr: "싸 페 되 쥐로." },
      { fr: "Voilà.", ko: "여기 있어요.", pr: "부알라." },
      { fr: "Merci, bonne journée !", ko: "고맙습니다, 좋은 하루 보내세요!", pr: "메르씨, 본 쥬르네!" },
    ],
    roles: { A: "제빵사 (빵집 주인)", B: "손님 (여행자)" },
    dialogue: [
      { who: "A", fr: "Bonjour ! Qu'est-ce que vous désirez ?", ko: "안녕하세요! 무엇을 드릴까요?", pr: "봉주르! 께스끄 부 데지레?" },
      { who: "B", fr: "Bonjour, madame ! Je voudrais une baguette, s'il vous plaît.", ko: "안녕하세요! 바게트 하나 주세요.", pr: "봉주르, 마담! 쥬 부드레 윈 바게뜨, 씰 부 쁠레." },
      { who: "A", fr: "Voilà ! Et avec ceci ?", ko: "여기요! 더 필요하신 건요?", pr: "부알라! 에 아베끄 쓰씨?" },
      { who: "B", fr: "Un croissant, s'il vous plaît. C'est combien ?", ko: "크루아상 하나요. 얼마예요?", pr: "앙 크루아쌍, 씰 부 쁠레. 쎄 꽁비앙?" },
      { who: "A", fr: "Ça fait deux euros cinquante.", ko: "2유로 50센트입니다.", pr: "싸 페 되 쥐로 쌩깡뜨." },
      { who: "B", fr: "Voilà. Merci, bonne journée !", ko: "여기 있어요. 고맙습니다, 좋은 하루 보내세요!", pr: "부알라. 메르씨, 본 쥬르네!" },
      { who: "A", fr: "Merci, au revoir !", ko: "고맙습니다, 안녕히 가세요!", pr: "메르씨, 오 르부아!" },
    ],
    quiz: [
      { type: "meaning", q: "un croissant", answer: "크루아상", options: ["크루아상", "바게트", "초콜릿 빵", "케이크"] },
      { type: "listen", q: "une baguette", answer: "une baguette", options: ["une baguette", "un croissant", "un pain au chocolat", "une crêpe"] },
      { type: "situation", q: "빵 가격을 물어볼 때는?", answer: "C'est combien ?", options: ["C'est combien ?", "Bonne journée !", "Voilà.", "Enchanté !"] },
      { type: "reverse", q: "~주세요 / 부탁해요", answer: "s'il vous plaît", options: ["s'il vous plaît", "merci", "au revoir", "bonjour"] },
      { type: "build", q: "“크루아상 하나 주세요.” 순서대로 눌러 보세요", answer: ["Je", "voudrais", "un", "croissant", "s'il vous plaît"] },
    ],
  },

  /* ---------------------------------------------------- 3. 식당 */
  {
    id: "restaurant",
    emoji: "🍽️",
    titleFr: "Au restaurant",
    titleKo: "식당에서",
    desc: "파리의 식당에서 크레페와 주스를 주문해 봐요.",
    color: "red",
    vocab: [
      { emoji: "📖", fr: "la carte", ko: "메뉴판", pr: "라 까르뜨" },
      { emoji: "💧", fr: "de l'eau", ko: "물", pr: "드 로" },
      { emoji: "🥞", fr: "une crêpe", ko: "크레페", pr: "윈 크레쁘" },
      { emoji: "🍊", fr: "un jus d'orange", ko: "오렌지 주스", pr: "앙 쥐 도랑쥬" },
      { emoji: "😋", fr: "délicieux", ko: "맛있어요", pr: "델리씨외" },
      { emoji: "🧾", fr: "l'addition", ko: "계산서", pr: "라디씨옹" },
    ],
    sentences: [
      { fr: "Une table pour deux, s'il vous plaît.", ko: "두 명 자리 부탁해요.", pr: "윈 따블르 뿌르 되, 씰 부 쁠레." },
      { fr: "La carte, s'il vous plaît.", ko: "메뉴판 주세요.", pr: "라 까르뜨, 씰 부 쁠레." },
      { fr: "Je vais prendre une crêpe.", ko: "저는 크레페로 할게요.", pr: "쥬 베 프렁드르 윈 크레쁘." },
      { fr: "De l'eau, s'il vous plaît.", ko: "물 주세요.", pr: "드 로, 씰 부 쁠레." },
      { fr: "C'est délicieux !", ko: "맛있어요!", pr: "쎄 델리씨외!" },
      { fr: "L'addition, s'il vous plaît.", ko: "계산서 주세요.", pr: "라디씨옹, 씰 부 쁠레." },
    ],
    roles: { A: "웨이터 (직원)", B: "손님 (여행자)" },
    dialogue: [
      { who: "A", fr: "Bonjour ! Vous êtes combien ?", ko: "안녕하세요! 몇 분이세요?", pr: "봉주르! 부 제뜨 꽁비앙?" },
      { who: "B", fr: "Bonjour ! Nous sommes deux.", ko: "안녕하세요! 두 명이에요.", pr: "봉주르! 누 쏨 되." },
      { who: "A", fr: "Voici la carte. Vous avez choisi ?", ko: "메뉴판 여기 있습니다. 고르셨어요?", pr: "부아씨 라 까르뜨. 부 자베 슈아지?" },
      { who: "B", fr: "Oui. Je vais prendre une crêpe au chocolat.", ko: "네. 초콜릿 크레페로 할게요.", pr: "위. 쥬 베 프렁드르 윈 크레쁘 오 쇼꼴라." },
      { who: "A", fr: "Et comme boisson ?", ko: "음료는요?", pr: "에 꼼 부아쏭?" },
      { who: "B", fr: "Un jus d'orange, s'il vous plaît.", ko: "오렌지 주스 주세요.", pr: "앙 쥐 도랑쥬, 씰 부 쁠레." },
      { who: "A", fr: "C'est bon ?", ko: "맛있으세요?", pr: "쎄 봉?" },
      { who: "B", fr: "Oui, c'est délicieux ! L'addition, s'il vous plaît.", ko: "네, 맛있어요! 계산서 주세요.", pr: "위, 쎄 델리씨외! 라디씨옹, 씰 부 쁠레." },
    ],
    quiz: [
      { type: "meaning", q: "l'addition", answer: "계산서", options: ["계산서", "메뉴판", "물", "디저트"] },
      { type: "listen", q: "un jus d'orange", answer: "un jus d'orange", options: ["un jus d'orange", "de l'eau", "une crêpe", "la carte"] },
      { type: "situation", q: "음식이 정말 맛있을 때는?", answer: "C'est délicieux !", options: ["C'est délicieux !", "C'est combien ?", "Nous sommes deux.", "Excusez-moi."] },
      { type: "reverse", q: "메뉴판", answer: "la carte", options: ["la carte", "l'addition", "la table", "le métro"] },
      { type: "build", q: "“저는 크레페로 할게요.” 순서대로 눌러 보세요", answer: ["Je", "vais", "prendre", "une", "crêpe"] },
    ],
  },

  /* ---------------------------------------------------- 4. 길 묻기 */
  {
    id: "directions",
    emoji: "🗼",
    titleFr: "Demander son chemin",
    titleKo: "길 묻기",
    desc: "에펠탑은 어디일까요? 길을 묻고 대답해 봐요.",
    color: "navy",
    vocab: [
      { emoji: "🙇", fr: "Excusez-moi", ko: "실례합니다", pr: "엑스뀌제 무아" },
      { emoji: "❓", fr: "Où est… ?", ko: "…은(는) 어디예요?", pr: "우 에…?" },
      { emoji: "⬅️", fr: "à gauche", ko: "왼쪽으로", pr: "아 고슈" },
      { emoji: "➡️", fr: "à droite", ko: "오른쪽으로", pr: "아 드루아뜨" },
      { emoji: "⬆️", fr: "tout droit", ko: "곧장 / 직진", pr: "뚜 드루아" },
      { emoji: "🚇", fr: "le métro", ko: "지하철", pr: "르 메트로" },
    ],
    sentences: [
      { fr: "Excusez-moi, monsieur.", ko: "실례합니다. (남성에게)", pr: "엑스뀌제 무아, 므씨외." },
      { fr: "Où est la tour Eiffel ?", ko: "에펠탑은 어디예요?", pr: "우 에 라 뚜르 에펠?" },
      { fr: "Allez tout droit.", ko: "곧장 가세요.", pr: "알레 뚜 드루아." },
      { fr: "Tournez à gauche.", ko: "왼쪽으로 도세요.", pr: "뚜르네 아 고슈." },
      { fr: "Tournez à droite.", ko: "오른쪽으로 도세요.", pr: "뚜르네 아 드루아뜨." },
      { fr: "Merci beaucoup !", ko: "정말 고맙습니다!", pr: "메르씨 보꾸!" },
    ],
    roles: { A: "파리 시민 (행인)", B: "여행자 (길을 묻는 사람)" },
    dialogue: [
      { who: "B", fr: "Excusez-moi, monsieur. Où est le métro, s'il vous plaît ?", ko: "실례합니다. 지하철역이 어디예요?", pr: "엑스뀌제 무아, 므씨외. 우 에 르 메트로, 씰 부 쁠레?" },
      { who: "A", fr: "Le métro ? Allez tout droit, puis tournez à gauche.", ko: "지하철역이요? 곧장 가다가 왼쪽으로 도세요.", pr: "르 메트로? 알레 뚜 드루아, 쀠 뚜르네 아 고슈." },
      { who: "B", fr: "Tout droit, puis à gauche. C'est loin ?", ko: "곧장 가다가 왼쪽이요. 멀어요?", pr: "뚜 드루아, 쀠 아 고슈. 쎄 루앙?" },
      { who: "A", fr: "Non, c'est à cinq minutes.", ko: "아니요, 5분 거리예요.", pr: "농, 쎄 따 쌩끄 미뉘뜨." },
      { who: "B", fr: "Merci beaucoup, monsieur !", ko: "정말 고맙습니다!", pr: "메르씨 보꾸, 므씨외!" },
      { who: "A", fr: "De rien. Bonne visite !", ko: "천만에요. 즐거운 여행 되세요!", pr: "드 리앙. 본 비지뜨!" },
    ],
    quiz: [
      { type: "meaning", q: "à droite", answer: "오른쪽으로", options: ["오른쪽으로", "왼쪽으로", "곧장", "뒤로"] },
      { type: "listen", q: "tout droit", answer: "tout droit", options: ["tout droit", "à gauche", "à droite", "le métro"] },
      { type: "situation", q: "길을 묻기 전에 말을 걸 때는?", answer: "Excusez-moi", options: ["Excusez-moi", "Au revoir", "C'est délicieux !", "De rien"] },
      { type: "reverse", q: "지하철", answer: "le métro", options: ["le métro", "la tour Eiffel", "la carte", "le bus"] },
      { type: "build", q: "“에펠탑은 어디예요?” 순서대로 눌러 보세요", answer: ["Où", "est", "la", "tour", "Eiffel", "?"] },
    ],
  },
];
