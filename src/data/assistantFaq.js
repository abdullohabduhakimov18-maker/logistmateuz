// Direct answers to common questions about the site. The assistant checks these first, so
// "How much is the sign-up fee?" gets "It's free", not the whole sign-up guide.
// `match` is tested on the lower-cased question (all three languages); the first match wins.
// Keep answers true to the site; update them when the site changes.

const any = (...words) => new RegExp(words.join('|'), 'i');

const COST = any('cost', 'price', 'fee', 'fees', 'pay\\b', 'paid', 'charge', 'how much', 'free', 'subscription', 'money',
  'стоит', 'стоимост', 'цена', 'платн', 'плата', 'бесплатн', 'деньг', 'подписк', 'сколько',
  'narx', 'pullik', 'bepul', "to'lov", 'tolov', 'qancha', 'obuna', 'pul');
const SITE = any('sign', 'regist', 'account', 'site', 'website', 'course', 'lesson', 'academy', 'test', 'game', 'platform', 'free to use', 'join', 'logistmate', 'glossary', 'profile',
  'регистр', 'аккаунт', 'сайт', 'курс', 'урок', 'академ', 'тест', 'игр', 'платформ', 'обучен', 'учеб',
  "ro'yxat", 'royxat', 'hisob', 'sayt', 'kurs', 'dars', 'akadem', 'test', "o'yin", 'platforma', "o'qish", "o'rganish");

export const FAQ = [
  {
    id: 'who',
    test: (q) => /^(who|what) are you|^who('s| is) (this|it)|^are you (a |an )?(bot|ai|human|real)|^кто ты|^ты кто|^ты (бот|робот|человек)|^sen kimsan|^siz kimsiz|^kimsan/.test(q),
    text: {
      en: "I'm the LogistMate assistant. I answer questions about this website (pages, games, tests, your account) and about what it teaches: freight terms, truck types, states and time zones, tolls and the Academy lessons. My answers come from the site's own content.",
      ru: 'Я помощник LogistMate. Отвечаю на вопросы о сайте (страницы, игры, тесты, аккаунт) и о том, чему он учит: термины, типы грузовиков, штаты и часовые пояса, платные дороги и уроки Академии. Ответы беру из материалов сайта.',
      uz: "Men LogistMate yordamchisiman. Sayt (sahifalar, o'yinlar, testlar, hisob) va u o'rgatadigan narsalar: atamalar, yuk mashinasi turlari, shtatlar va vaqt zonalari, pullik yo'llar va Akademiya darslari haqidagi savollarga javob beraman. Javoblarni sayt materiallaridan olaman.",
    },
    links: ['academy', 'tests'],
  },
  {
    id: 'states-count',
    test: (q) => /how many (us |american )?states|сколько штатов|nechta shtat/.test(q),
    text: {
      en: 'The US has **50 states**, plus Washington, D.C. (a federal district). The State Match game covers all 50 states and D.C., with their abbreviations and capitals.',
      ru: 'В США **50 штатов** плюс Вашингтон, округ Колумбия (федеральный округ). Игра State Match охватывает все 50 штатов и округ Колумбия, с сокращениями и столицами.',
      uz: "AQShda **50 ta shtat** va Vashington, Kolumbiya okrugi (federal okrug) bor. State Match o'yini barcha 50 shtat va okrugni qisqartma va poytaxtlari bilan o'z ichiga oladi.",
    },
    links: ['mapping-game', 'map'],
  },
  {
    id: 'how-long',
    test: (q) => /how long (does it|will it|to) .{0,20}(learn|study|finish|complete|become)|сколько (времени|нужно).{0,20}(учит|обуч|пройти|стать)|qancha vaqt.{0,20}(o'rgan|o'qi|bo'lish)/.test(q),
    text: {
      en: "It depends on your pace; there are no deadlines. The Academy has 45 short lessons across six tracks (the Dispatcher track has 10). Many learners finish one track in a week or two of daily study, then check themselves on the Tests page.",
      ru: 'Зависит от вашего темпа, сроков нет. В Академии 45 коротких уроков в шести треках (у диспетчера — 10). Многие проходят один трек за одну-две недели ежедневных занятий, а потом проверяют себя на странице «Тесты».',
      uz: "Sur'atingizga bog'liq, muddat yo'q. Akademiyada oltita yo'nalishda 45 ta qisqa dars bor (dispetcherda — 10). Ko'pchilik bitta yo'nalishni har kuni o'qib bir-ikki haftada tugatadi, keyin Testlar sahifasida o'zini tekshiradi.",
    },
    links: ['academy', 'tests'],
  },
  {
    id: 'cost',
    // "how much is the sign up fee", "is it free", "сколько стоит курс", "pullikmi"
    test: (q) => COST.test(q) && (SITE.test(q) || /^(is it|is this|it'?s) (free|paid)|^(это )?(бесплатно|платно)|^(bepulmi|pullikmi)/.test(q)) && !/toll|платн(ая|ые|ых) дорог|pullik yo'l|rate per mile|ставк|stavka/.test(q),
    text: {
      en: '**It\'s free.** There is no sign-up fee and no subscription: the Academy, glossary, tools, games, tests and news are all free. An account is optional and also free; it just saves your scores and test results.',
      ru: '**Бесплатно.** Плата за регистрацию и подписка отсутствуют: Академия, глоссарий, инструменты, игры, тесты и новости бесплатны. Аккаунт не обязателен и тоже бесплатный — он просто сохраняет ваши результаты.',
      uz: "**Bepul.** Ro'yxatdan o'tish uchun to'lov ham, obuna ham yo'q: Akademiya, lug'at, vositalar, o'yinlar, testlar va yangiliklar bepul. Hisob majburiy emas va u ham bepul — u faqat natijalaringizni saqlaydi.",
    },
    links: ['signup', 'academy'],
  },
  {
    id: 'need-account',
    test: (q) => /(need|have to|must|required|without).{0,30}(account|sign ?up|regist|log ?in)|(нужн|обязательн|без).{0,30}(аккаунт|регистр)|(kerakmi|shartmi|majburiy|siz).{0,30}(hisob|ro'yxat)|(hisob|ro'yxat).{0,30}(kerakmi|shartmi|majburiymi)/.test(q),
    text: {
      en: 'No. Every page, game and test works without an account. Sign up only if you want your best scores and test results saved on a Profile page.',
      ru: 'Нет. Все страницы, игры и тесты работают без аккаунта. Регистрируйтесь, только если хотите сохранять лучшие результаты и итоги тестов в профиле.',
      uz: "Yo'q. Barcha sahifalar, o'yinlar va testlar hisobsiz ishlaydi. Eng yaxshi natijalar va test natijalari Profilda saqlanishini istasangizgina ro'yxatdan o'ting.",
    },
    links: ['signup'],
  },
  {
    id: 'forgot-password',
    test: (q) => /(forgot|forget|lost|reset|recover).{0,20}(password|pass)|(password).{0,20}(forgot|reset|recover)|(забыл|сброс|восстанов).{0,20}пароль|пароль.{0,20}(забыл|сброс|восстанов)|parol.{0,30}(unut|tiklash)|(unut|tiklash).{0,30}parol/.test(q),
    text: {
      en: 'There is no password reset on the site yet. If you are still signed in, open Profile and change your password there. If you are signed out and can\'t remember it, create a new account (your old results stay with the old one).',
      ru: 'Сброса пароля на сайте пока нет. Если вы ещё вошли в аккаунт, откройте профиль и смените пароль там. Если вы вышли и не помните пароль, создайте новый аккаунт (старые результаты останутся в старом).',
      uz: "Saytda hozircha parolni tiklash yo'q. Agar hali hisobga kirgan bo'lsangiz, Profilni oching va parolni o'sha yerda almashtiring. Chiqib ketgan bo'lsangiz va parolni eslay olmasangiz, yangi hisob oching (eski natijalar eski hisobda qoladi).",
    },
    links: ['profile', 'signup'],
  },
  {
    id: 'change-password',
    test: (q) => /(change|update|new).{0,15}password|сменить пароль|изменить пароль|поменять пароль|parol(ni)? (almashtir|o'zgartir)/.test(q),
    text: {
      en: 'Sign in, open **Profile** (top right), and use the change password section: enter your current password and the new one (at least 8 characters).',
      ru: 'Войдите, откройте **Профиль** (вверху справа) и в разделе смены пароля введите текущий и новый пароль (не короче 8 символов).',
      uz: "Kiring, **Profil**ni oching (yuqori o'ngda) va parolni almashtirish bo'limida joriy va yangi parolni kiriting (kamida 8 belgi).",
    },
    links: ['profile'],
  },
  {
    id: 'delete-account',
    test: (q) => /(delete|remove|close|deactivat).{0,20}(account|profile)|удал.{0,20}(аккаунт|профил)|(hisob|profil).{0,20}(o'chir|ochir)/.test(q),
    text: {
      en: 'The site has no delete-account button. You can sign out at any time (Profile → Sign out). To have an account removed, contact the site team through our Telegram channel.',
      ru: 'Кнопки удаления аккаунта на сайте нет. Выйти можно в любой момент (Профиль → Выйти). Чтобы удалить аккаунт, напишите команде сайта через наш Telegram-канал.',
      uz: "Saytda hisobni o'chirish tugmasi yo'q. Istalgan vaqtda chiqishingiz mumkin (Profil → Chiqish). Hisobni o'chirish uchun Telegram kanalimiz orqali sayt jamoasiga yozing.",
    },
    links: ['profile', 'news'],
  },
  {
    id: 'certificate',
    test: (q) => /certif|diploma|сертификат|диплом|sertifikat|diplom/.test(q),
    text: {
      en: 'The site doesn\'t issue certificates. The Tests page shows whether you passed (70% or more), and if you are signed in your results are saved on your Profile.',
      ru: 'Сайт не выдаёт сертификаты. На странице «Тесты» видно, сдан ли тест (70% и выше), а если вы вошли в аккаунт, результаты сохраняются в профиле.',
      uz: "Sayt sertifikat bermaydi. Testlar sahifasida testdan o'tganingiz (70% va undan yuqori) ko'rinadi, hisobga kirgan bo'lsangiz, natijalar Profilda saqlanadi.",
    },
    links: ['tests', 'profile'],
  },
  {
    id: 'job',
    test: (q) => /(get|find|guarantee|help).{0,20}(a )?job|employ|hire me|трудоустр|работу найти|найти работу|ish (top|topish|beras)|ishga joylash/.test(q),
    text: {
      en: 'The site teaches the skills for office jobs in US trucking (dispatcher, updater, recruiter, ELD/HOS, fleet, accounting) but does not offer jobs or guarantee employment. The Academy\'s Dispatcher track ends with a lesson on your first 90 days and career path.',
      ru: 'Сайт учит навыкам офисных профессий в грузоперевозках США (диспетчер, апдейтер, рекрутер, ELD/HOS, автопарк, бухгалтерия), но не предлагает работу и не гарантирует трудоустройство. Трек «Диспетчер» в Академии заканчивается уроком о первых 90 днях и карьере.',
      uz: "Sayt AQSh yuk tashishidagi ofis kasblari (dispetcher, updater, rekruter, ELD/HOS, avtopark, buxgalteriya) ko'nikmalarini o'rgatadi, lekin ish taklif qilmaydi va ishga joylashni kafolatlamaydi. Akademiyaning Dispetcher yo'nalishi birinchi 90 kun va karyera haqidagi dars bilan tugaydi.",
    },
    links: ['academy'],
  },
  {
    id: 'phone',
    test: (q) => /(phone|mobile|tablet|ipad|android|iphone)|телефон|мобильн|планшет|telefon|planshet/.test(q),
    text: {
      en: 'Yes, the site works on phones and tablets. The menu opens from the ☰ button and your account from the person icon. The trucking game has on-screen touch controls, though a keyboard is easier.',
      ru: 'Да, сайт работает на телефонах и планшетах. Меню открывается кнопкой ☰, аккаунт — значком человека. В игре есть сенсорное управление на экране, но с клавиатурой удобнее.',
      uz: "Ha, sayt telefon va planshetlarda ishlaydi. Menyu ☰ tugmasidan, hisob odam belgisidan ochiladi. O'yinda ekrandagi sensorli boshqaruv bor, lekin klaviatura bilan qulayroq.",
    },
    links: ['home'],
  },
  {
    id: 'progress-saved',
    test: (q) => /(where|how|is|are).{0,25}(saved|stored|kept)|(progress|results|scores|data).{0,25}(save|store|lost|keep)|сохран|где хран|saqlan/.test(q) && !/password|парол|parol/.test(q),
    text: {
      en: 'When you are signed in, your best typing speed, State Match scores, trucking game deliveries and test results are saved to your account and shown on the Profile page. Without an account they are kept only in this browser on this device.',
      ru: 'Если вы вошли в аккаунт, лучшая скорость печати, результаты State Match, доставки в игре и результаты тестов сохраняются и видны в профиле. Без аккаунта они хранятся только в этом браузере на этом устройстве.',
      uz: "Hisobga kirgan bo'lsangiz, eng yaxshi yozish tezligi, State Match natijalari, o'yindagi yetkazishlar va test natijalari saqlanadi va Profilda ko'rinadi. Hisobsiz ular faqat shu qurilmadagi shu brauzerda saqlanadi.",
    },
    links: ['profile', 'signup'],
  },
  {
    id: 'contact',
    test: (q) => /contact|support|reach you|talk to (a )?(human|person|admin)|связ|поддержк|написать вам|bog'lan|aloqa|qo'llab/.test(q),
    text: {
      en: 'The site team posts on our Telegram channel; the News page shows its latest posts. That channel is the way to reach the team.',
      ru: 'Команда сайта ведёт наш Telegram-канал; его последние посты — на странице «Новости». Через этот канал можно связаться с командой.',
      uz: "Sayt jamoasi Telegram kanalimizni yuritadi; uning so'nggi postlari Yangiliklar sahifasida. Jamoa bilan shu kanal orqali bog'lanish mumkin.",
    },
    links: ['news'],
  },
];

/** The first FAQ entry that matches the (lower-cased) question, or null. */
export const findFaq = (q) => FAQ.find((f) => f.test(q)) || null;
