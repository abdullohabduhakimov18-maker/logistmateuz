// What the assistant knows about the website itself: every page, how the games, tests, news and
// accounts work. Text is { en, ru, uz }; `keys` are extra search words in all three languages.
// Keep this in step with the pages when they change.

export const SITE_GUIDE = [
  {
    id: 'site', route: 'home',
    title: { en: 'About LogistMate', ru: 'О LogistMate', uz: 'LogistMate haqida' },
    text: {
      en: 'LogistMate is a free learning platform for US trucking logistics: dispatching, freight terms, truck types, maps and time zones. It has an Academy with six career tracks, a glossary, tools, three games, tests, and a news feed from our Telegram channel. The site works in English, Russian and Uzbek; switch the language in the menu.',
      ru: 'LogistMate — бесплатная платформа для изучения логистики грузоперевозок США: диспетчеризация, термины, типы грузовиков, карты и часовые пояса. Здесь есть Академия с шестью профессиями, глоссарий, инструменты, три игры, тесты и новости из нашего Telegram-канала. Сайт работает на английском, русском и узбекском; язык переключается в меню.',
      uz: "LogistMate — AQSh yuk tashish logistikasini o'rganish uchun bepul platforma: dispetcherlik, atamalar, yuk mashinasi turlari, xarita va vaqt zonalari. Unda oltita kasb yo'nalishli Akademiya, lug'at, vositalar, uchta o'yin, testlar va Telegram kanalimizdan yangiliklar bor. Sayt ingliz, rus va o'zbek tillarida ishlaydi; tilni menyuda almashtiring.",
    },
    keys: 'what is this site website about platform logistmate who are you learn here what can i learn чему научиться изучить nimani o\'rgansa o\'rganish сайт платформа что это sayt nima haqida',
  },
  {
    id: 'language', route: 'home',
    title: { en: 'Changing the language', ru: 'Смена языка', uz: "Tilni o'zgartirish" },
    text: {
      en: 'Use the language switcher in the top menu (English, Русский, O\'zbekcha). Pages, tests and this assistant follow the chosen language. Industry terms such as BOL or TONU stay in English, as they are used at work.',
      ru: 'Используйте переключатель языка в верхнем меню (English, Русский, O\'zbekcha). Страницы, тесты и этот помощник переходят на выбранный язык. Отраслевые термины вроде BOL или TONU остаются на английском, как на работе.',
      uz: "Yuqori menyudagi til tanlagichdan foydalaning (English, Русский, O'zbekcha). Sahifalar, testlar va bu yordamchi tanlangan tilga o'tadi. BOL yoki TONU kabi soha atamalari ishdagidek ingliz tilida qoladi.",
    },
    keys: 'language russian uzbek english translate switch язык перевод русский узбекский til tarjima ruscha',
  },
  {
    id: 'academy', route: 'academy',
    title: { en: 'Academy: How to become', ru: 'Академия: как стать', uz: 'Akademiya: qanday bo‘lish' },
    text: {
      en: 'The Academy teaches six office jobs in US trucking, in simple words: Dispatcher (10 lessons), Updater (6), ELD & HOS (6), Driver Recruiter (9), Fleet Specialist (7) and Accounting Specialist (7). Each lesson explains the job step by step, with examples and check questions. Open it from Learn → Academy.',
      ru: 'Академия простыми словами учит шести офисным профессиям в грузоперевозках США: Диспетчер (10 уроков), Апдейтер (6), ELD и HOS (6), Рекрутер водителей (9), Специалист автопарка (7) и Бухгалтер (7). Каждый урок объясняет работу шаг за шагом, с примерами и проверочными вопросами. Откройте: Обучение → Академия.',
      uz: "Akademiya AQSh yuk tashishidagi oltita ofis kasbini oddiy so'zlar bilan o'rgatadi: Dispetcher (10 dars), Updater (6), ELD va HOS (6), Haydovchi rekruteri (9), Avtopark mutaxassisi (7) va Buxgalter (7). Har bir dars ishni bosqichma-bosqich, misollar va savollar bilan tushuntiradi. Ochish: O'rganish → Akademiya.",
    },
    keys: 'academy course courses lesson lessons learn study career job become dispatcher updater recruiter fleet accounting eld track академия курс урок обучение профессия стать akademiya kurs dars kasb',
  },
  {
    id: 'glossary', route: 'dictionary',
    title: { en: 'Glossary, All Terms and Abbreviations', ru: 'Глоссарий, все термины и аббревиатуры', uz: "Lug'at, barcha atamalar va qisqartmalar" },
    text: {
      en: 'Learn has three reference pages: the Glossary (key words with examples), All Terms (the full A–Z list) and Abbreviations (BOL, POD, TONU, FCFS and more). You can also just ask me what a term means.',
      ru: 'В разделе «Обучение» три справочника: Глоссарий (ключевые слова с примерами), Все термины (полный список от A до Z) и Аббревиатуры (BOL, POD, TONU, FCFS и др.). Можно просто спросить меня, что значит термин.',
      uz: "O'rganish bo'limida uchta ma'lumotnoma bor: Lug'at (misollar bilan asosiy so'zlar), Barcha atamalar (A–Z ro'yxat) va Qisqartmalar (BOL, POD, TONU, FCFS va boshqalar). Atama ma'nosini mendan so'rashingiz ham mumkin.",
    },
    keys: 'glossary dictionary terms abbreviations words meaning definition глоссарий словарь термины аббревиатуры lug\'at atama qisqartma',
  },
  {
    id: 'trucks', route: 'truck-types',
    title: { en: 'Truck Types page', ru: 'Страница «Типы грузовиков»', uz: '«Yuk mashinasi turlari» sahifasi' },
    text: {
      en: 'Tools → Truck Types shows real photos of seven equipment types: dry van, reefer, flatbed, step deck, tanker, box truck and Sprinter cargo van, with sizes, payload, typical freight, pros and cons, and a dispatcher tip for each. It also lists the federal weight limits: 80,000 lb gross, 12,000 lb steer axle, 34,000 lb per tandem.',
      ru: 'Инструменты → Типы грузовиков: реальные фото семи типов — драй-ван, рефрижератор, флэтбед, степ-дек, цистерна, бокс-трак и грузовой фургон Sprinter — с размерами, грузоподъёмностью, типичными грузами, плюсами и минусами и советом диспетчеру. Там же федеральные лимиты веса: 80 000 фунтов общий, 12 000 на рулевую ось, 34 000 на тандем.',
      uz: "Vositalar → Yuk mashinasi turlari: yettita turning haqiqiy rasmlari — dry van, reefer, flatbed, step deck, tanker, box truck va Sprinter yuk furgoni — o'lchamlari, yuk ko'tarish, odatiy yuklar, afzallik va kamchiliklar hamda dispetcher maslahati bilan. U yerda federal og'irlik chegaralari ham bor: umumiy 80 000 funt, rul o'qi 12 000, tandem 34 000.",
    },
    keys: 'truck trucks trailer trailers equipment types van reefer flatbed weight limit axle грузовик прицеп трейлер тип вес ось yuk mashinasi tirkama turi og\'irlik',
  },
  {
    id: 'map', route: 'map',
    title: { en: 'Map & Time Zones page', ru: 'Страница «Карта и часовые пояса»', uz: '«Xarita va vaqt zonalari» sahifasi' },
    text: {
      en: 'Tools → Map & Time Zones shows the US time zones (Eastern, Central, Mountain, Pacific, Alaska, Hawaii) with live clocks, a 12h/24h switch, which states are in each zone, and the states split between two zones. Arizona and Hawaii do not use daylight saving time.',
      ru: 'Инструменты → Карта и часовые пояса: пояса США (Eastern, Central, Mountain, Pacific, Alaska, Hawaii) с живыми часами, переключателем 12/24 ч, списком штатов по поясам и штатами, разделёнными между двумя поясами. Аризона и Гавайи не переводят часы.',
      uz: "Vositalar → Xarita va vaqt zonalari: AQSh vaqt zonalari (Eastern, Central, Mountain, Pacific, Alaska, Hawaii) jonli soatlar, 12/24 soat tugmasi, har zonadagi shtatlar va ikki zonaga bo'lingan shtatlar bilan. Arizona va Gavayi soatni o'zgartirmaydi.",
    },
    keys: 'map time zone zones clock eastern central pacific mountain daylight saving карта часовой пояс время xarita vaqt zona soat',
  },
  {
    id: 'tolls', route: 'tolls',
    title: { en: 'Tolls page', ru: 'Страница «Платные дороги»', uz: "«Pullik yo'llar» sahifasi" },
    text: {
      en: 'Tools → Tolls Guide explains which US roads charge tolls (turnpikes, bridges and tunnels, express lanes; most Interstates are free), the three ways to pay (transponder, toll by plate, cash), when you are charged (gantries, ticket and barrier systems, one-direction crossings, peak and overnight rates), real 2026 truck tolls you can compare by payment method and axles, a rate-per-mile calculator with tolls, and a dispatcher checklist.',
      ru: 'Инструменты → Платные дороги: какие дороги США платные (тёрнпайки, мосты и тоннели, экспресс-полосы; большинство межштатных трасс бесплатны), три способа оплаты (транспондер, по номеру, наличные), когда берут плату (рамки, билетная и барьерная системы, переправы в одну сторону, пик и ночной тариф), реальные тарифы 2026 года для грузовиков с выбором оплаты и осей, калькулятор ставки за милю с учётом платных дорог и чек-лист диспетчера.',
      uz: "Vositalar → Pullik yo'llar: AQShning qaysi yo'llari pullik (turnpike'lar, ko'prik va tunnellar, ekspress yo'laklar; ko'pchilik magistrallar bepul), uch to'lov usuli (transponder, raqam bo'yicha, naqd), to'lov qachon olinadi (ramkalar, chiptali va to'siqli tizimlar, bir yo'nalishli o'tishlar, tig'iz va tungi tarif), to'lov usuli va o'qlar bo'yicha solishtiriladigan 2026 yilgi yuk mashinasi tariflari, pullik yo'llar bilan milga stavka kalkulyatori va dispetcher nazorat ro'yxati.",
    },
    keys: 'toll tolls ezpass e-zpass fastrak ipass turnpike road cost платная дорога платные pullik yo\'l',
  },
  {
    id: 'freightzones', route: 'freight-zones',
    title: { en: 'Freight Regions & Dead Zones page', ru: 'Страница «Грузовые регионы и мёртвые зоны»', uz: "«Yuk hududlari va o'lik zonalar» sahifasi" },
    text: {
      en: 'Tools → Freight Regions & Dead Zones explains what a dead zone is (an area where far more freight comes in than goes out), deadhead and load-to-truck ratio. It has an interactive map of the six US freight regions with strong hubs and dead zones, a month-by-month map of outbound strength (produce, harvest, holiday imports, winter), a dead-zone explorer showing the nearest reload markets and empty miles, a round-trip calculator, a dispatcher playbook and a test.',
      ru: 'Инструменты → Грузовые регионы и мёртвые зоны: что такое мёртвая зона (район, куда груза приходит гораздо больше, чем уходит), порожний пробег и соотношение грузов и машин. Есть интерактивная карта шести грузовых регионов США с сильными хабами и мёртвыми зонами, карта силы выхода по месяцам (урожай, уборочная, праздничный импорт, зима), обзор мёртвых зон с ближайшими рынками загрузки и пустыми милями, калькулятор круга, правила диспетчера и тест.',
      uz: "Vositalar → Yuk hududlari va o'lik zonalar: o'lik zona nima (chiqqanidan ancha ko'p yuk kiradigan hudud), bo'sh yurish va yuk-mashina nisbati. AQShning olti yuk hududi, kuchli markazlar va o'lik zonalar bilan interaktiv xarita, oylar bo'yicha chiqish kuchi xaritasi (hosil, yig'im, bayram importi, qish), eng yaqin yuklanish bozorlari va bo'sh millarni ko'rsatadigan o'lik zonalar sharhi, aylana kalkulyatori, dispetcher qoidalari va test bor.",
    },
    keys: 'dead zone dead zones freight region regions deadhead backhaul outbound market мёртвая зона мертвые зоны регион o\'lik zona hudud',
  },
  {
    id: 'statematch', route: 'mapping-game',
    title: { en: 'State Match game', ru: 'Игра State Match', uz: "State Match o'yini" },
    text: {
      en: 'Games → State Match helps you learn the 50 US states. Modes: By name, By abbreviation, By capital (click the right state on the map) and Type the name (type the highlighted state). The question is read aloud; use 🔊 to hear it again or the Read aloud switch to turn the voice off. Your best scores are saved to your profile.',
      ru: 'Игры → State Match помогает выучить 50 штатов США. Режимы: По названию, По сокращению, По столице (нажмите нужный штат на карте) и Напишите название (введите выделенный штат). Вопрос читается вслух; 🔊 повторяет его, переключатель «Читать вслух» выключает голос. Лучшие результаты сохраняются в профиле.',
      uz: "O'yinlar → State Match AQShning 50 shtatini o'rganishga yordam beradi. Rejimlar: Nomiga qarab, Qisqartma, Poytaxtiga qarab (xaritada to'g'ri shtatni bosing) va Nomini yozish (belgilangan shtatni yozing). Savol ovozda o'qiladi; 🔊 qayta eshittiradi, «Ovozda o'qish» tugmasi ovozni o'chiradi. Eng yaxshi natijalar profilda saqlanadi.",
    },
    keys: 'state match mapping game states quiz map game play игра штаты карта o\'yin shtat',
  },
  {
    id: 'longhaul', route: 'trucking-game',
    title: { en: 'Long Haul trucking game', ru: 'Игра Long Haul', uz: "Long Haul o'yini" },
    text: {
      en: 'Games → Trucking Game (Long Haul) is a 3D driving game: take a load from the job board, follow the GPS, back into the numbered bay and set the parking brake (Space) to deliver. Keys: W/S gas and brake (hold S to reverse), A/D steer, Q/E indicators, Space parking brake, G automatic/manual, C camera, L lights, F refuel at a pump, R recover the truck, K driving assist, P pause, F1 all controls. You are fined for red lights, speeding, turning without signalling and collisions. Each session starts at a random depot.',
      ru: 'Игры → Trucking Game (Long Haul) — 3D-симулятор: возьмите груз на доске заказов, следуйте GPS, задом заедьте в номерной док и включите стояночный тормоз (Space). Клавиши: W/S газ и тормоз (удерживайте S для заднего хода), A/D руль, Q/E поворотники, Space стояночный тормоз, G автомат/механика, C камера, L фары, F заправка у колонки, R вернуть грузовик на дорогу, K ассистент, P пауза, F1 все клавиши. Штрафы за красный свет, превышение скорости, поворот без сигнала и аварии. Каждый раз старт с случайной базы.',
      uz: "O'yinlar → Trucking Game (Long Haul) — 3D haydash o'yini: buyurtmalar taxtasidan yuk oling, GPS bo'yicha boring, raqamli joyga orqa bilan kiring va to'xtash tormozini (Space) bosing. Tugmalar: W/S gaz va tormoz (orqaga yurish uchun S ni bosib turing), A/D rul, Q/E burilish chirog'i, Space to'xtash tormozi, G avtomat/mexanika, C kamera, L faralar, F kolonkada yoqilg'i quyish, R yuk mashinasini yo'lga qaytarish, K yordamchi, P pauza, F1 barcha tugmalar. Qizil chiroq, tezlik oshirish, signalsiz burilish va to'qnashuv uchun jarima. Har safar tasodifiy bazadan boshlanadi.",
    },
    keys: 'trucking game long haul drive driving simulator controls keys how to play deliver reverse park fuel игра симулятор управление клавиши o\'yin haydash tugma boshqaruv yetkazish yetkazaman yetkazib доставить доставка доставлять',
  },
  {
    id: 'typing', route: 'typing-game',
    title: { en: 'Typing Test', ru: 'Тест печати', uz: 'Yozish testi' },
    text: {
      en: 'Games → Typing Test builds typing speed with real freight and dispatch words. Pick a test length and start typing; the timer starts with your first key. You get words per minute, accuracy, consistency and a speed chart. Esc restarts. Best results are saved to your profile.',
      ru: 'Игры → Тест печати тренирует скорость набора на реальных словах грузоперевозок. Выберите длительность и начните печатать — таймер стартует с первой клавиши. Итог: слов в минуту, точность, стабильность и график скорости. Esc — заново. Лучшие результаты сохраняются в профиле.',
      uz: "O'yinlar → Yozish testi yuk tashish so'zlarida yozish tezligini oshiradi. Davomiylikni tanlang va yozishni boshlang — taymer birinchi tugmadan boshlanadi. Natija: daqiqadagi so'zlar, aniqlik, barqarorlik va tezlik grafigi. Esc — qaytadan. Eng yaxshi natijalar profilda saqlanadi.",
    },
    keys: 'typing test speed wpm keyboard печать скорость клавиатура yozish tezlik',
  },
  {
    id: 'tests', route: 'tests',
    title: { en: 'Tests', ru: 'Тесты', uz: 'Testlar' },
    text: {
      en: 'The Tests page has 12 tests: one for each Academy track, Glossary terms, Abbreviations, Truck types & DOT limits, Tolls, US time zones, and a 30-question Dispatcher final exam. You pass with 70%. Questions change every time, you see explanations after answering, and results are saved to your profile.',
      ru: 'На странице «Тесты» 12 тестов: по каждому треку Академии, термины глоссария, аббревиатуры, типы грузовиков и лимиты DOT, платные дороги, часовые пояса США и итоговый экзамен диспетчера на 30 вопросов. Проходной балл — 70%. Вопросы каждый раз новые, после ответа есть объяснение, результаты сохраняются в профиле.',
      uz: "Testlar sahifasida 12 ta test bor: Akademiyaning har bir yo'nalishi, lug'at atamalari, qisqartmalar, yuk mashinasi turlari va DOT chegaralari, pullik yo'llar, AQSh vaqt zonalari va 30 savollik dispetcher yakuniy imtihoni. O'tish bali — 70%. Savollar har safar yangi, javobdan keyin izoh bor, natijalar profilda saqlanadi.",
    },
    keys: 'test tests exam quiz pass score final exam тест тесты экзамен балл test imtihon ball',
  },
  {
    id: 'news', route: 'news',
    title: { en: 'News', ru: 'Новости', uz: 'Yangiliklar' },
    text: {
      en: 'The News page shows posts from our Telegram channel: logistics news, regulations, education and safety. New channel posts appear automatically. Filter by topic or search by word.',
      ru: 'На странице «Новости» — посты из нашего Telegram-канала: новости логистики, законодательство, обучение и безопасность. Новые посты канала появляются автоматически. Фильтруйте по теме или ищите по слову.',
      uz: "Yangiliklar sahifasida Telegram kanalimiz postlari: logistika yangiliklari, qonunchilik, ta'lim va xavfsizlik. Kanaldagi yangi postlar avtomatik chiqadi. Mavzu bo'yicha saralang yoki so'z bo'yicha qidiring.",
    },
    keys: 'news telegram channel posts latest новости телеграм канал yangilik kanal',
  },
  {
    id: 'account', route: 'signup',
    title: { en: 'Account: sign up and sign in', ru: 'Аккаунт: регистрация и вход', uz: "Hisob: ro'yxatdan o'tish va kirish" },
    text: {
      en: 'Press Sign up in the top right (the person icon on phones), enter your name, email and a password of at least 8 characters. Then use Sign in with the same email. An account saves your best game scores and test results on the Profile page. Signing out asks you to confirm first.',
      ru: 'Нажмите «Регистрация» вверху справа (на телефоне — значок человека), введите имя, email и пароль не короче 8 символов. Потом входите через «Войти» с тем же email. Аккаунт сохраняет лучшие результаты игр и тестов на странице профиля. Выход из аккаунта нужно подтвердить.',
      uz: "Yuqori o'ngdagi «Ro'yxatdan o'tish» tugmasini bosing (telefonda — odam belgisi), ism, email va kamida 8 belgili parol kiriting. Keyin xuddi shu email bilan «Kirish» orqali kiring. Hisob o'yin va test natijalarini Profil sahifasida saqlaydi. Hisobdan chiqishni tasdiqlash kerak.",
    },
    keys: 'account sign up signup register sign in signin login log in password create account регистрация войти вход аккаунт пароль ro\'yxatdan kirish hisob parol зарегистрироваться регистрироваться создать завести royxatdan o\'tish o\'taman ochish',
  },
  {
    id: 'profile', route: 'profile',
    title: { en: 'Profile', ru: 'Профиль', uz: 'Profil' },
    text: {
      en: 'The Profile page shows your name, email and stats: best typing speed, State Match scores, trucking game deliveries and test results. You can edit your name and other details and change your password there.',
      ru: 'На странице профиля — имя, email и статистика: лучшая скорость печати, результаты State Match, доставки в игре и результаты тестов. Там же можно изменить имя и другие данные и сменить пароль.',
      uz: "Profil sahifasida ismingiz, email va statistika: eng yaxshi yozish tezligi, State Match natijalari, o'yindagi yetkazishlar va test natijalari. U yerda ism va boshqa ma'lumotlarni tahrirlash va parolni almashtirish mumkin.",
    },
    keys: 'profile stats statistics progress results edit name change password профиль статистика результаты сменить пароль profil statistika natija parol almashtirish',
  },
  {
    id: 'assistant', route: 'home',
    title: { en: 'About this assistant', ru: 'Об этом помощнике', uz: 'Bu yordamchi haqida' },
    text: {
      en: 'I answer questions about this website and what it teaches: pages, games, tests, accounts, freight terms, truck types, states, time zones, tolls and the Academy lessons. Ask in English, Russian or Uzbek.',
      ru: 'Я отвечаю на вопросы об этом сайте и том, чему он учит: страницы, игры, тесты, аккаунт, термины, типы грузовиков, штаты, часовые пояса, платные дороги и уроки Академии. Спрашивайте на английском, русском или узбекском.',
      uz: "Men bu sayt va u o'rgatadigan narsalar haqidagi savollarga javob beraman: sahifalar, o'yinlar, testlar, hisob, atamalar, yuk mashinasi turlari, shtatlar, vaqt zonalari, pullik yo'llar va Akademiya darslari. Ingliz, rus yoki o'zbek tilida so'rang.",
    },
    keys: 'help assistant bot chatbot what can you do помощь помощник бот что умеешь yordam yordamchi bot nima qila olasan',
  },
];
