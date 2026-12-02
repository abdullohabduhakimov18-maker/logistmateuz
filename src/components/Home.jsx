import { useSiteLanguage } from '../i18n/index.js';
import { displayName, useAuth } from '../lib/auth.js';
import { media } from '../media.js';
import { topicLabel, useNews } from './News.jsx';
import '../styles/home.css';

// The landing page: what the platform teaches, the practice games, how progress is kept, latest news.
const T = {
  en: {
    eyebrow: 'Logistics education platform',
    title: ['Learn US trucking logistics', 'from the dispatch desk to the driver’s seat'],
    lead: 'Courses, a 248-term glossary, real-world reference guides and practice games, in English, Russian and Uzbek. Free to start.',
    start: 'Start learning', join: 'Create free account', profile: 'Go to my profile', hi: (n) => `Welcome back, ${n}`,
    facts: [['248', 'glossary terms'], ['80', 'abbreviations'], ['6', 'career tracks'], ['3', 'practice games']],
    floatA: ['Dispatcher track', 'Lesson 4 · Rate confirmations'], floatB: ['Typing test', '62 wpm · new best'],
    learnEyebrow: 'Learn', learnTitle: 'Everything a new dispatcher needs to know',
    learnLead: 'Start with the Academy, then keep the references open while you work.',
    paths: [
      ['academy', 'Academy', 'Six career tracks: dispatcher, updater, recruiter, fleet, accounting and safety. Step-by-step lessons with checks.', '/media/home_academy.jpg'],
      ['dictionary', 'Glossary', 'Every term and abbreviation you will hear on a load call, explained plainly, with search and copy.', '/media/home_glossary.jpg'],
      ['truck-types', 'Truck types', 'Dry vans, reefers, flatbeds, tankers and more: what they haul and how they are booked.', '/media/bd1ab2fe3b.webp'],
      ['map', 'Map & time zones', 'US states and time zones at a glance, for planning pickups and delivery windows.', '/media/home_map.jpg'],
      ['tolls', 'Tolls guide', 'E-ZPass, PrePass and toll roads by state, so you can price a route correctly.', '/media/34086814bc.jpg'],
    ],
    open: 'Open',
    playEyebrow: 'Practice', playTitle: 'Learn by playing', playLead: 'Short games that build the skills dispatchers use every day.',
    games: [
      ['mapping-game', 'State Match', 'Find every US state by name, abbreviation or capital, against the clock.', '/media/home_statematch.jpg'],
      ['trucking-game', 'Long Haul', 'Drive a rig out of Denver: follow the GPS, obey the rules, deliver on time.', '/media/home_longhaul.jpg'],
      ['typing-game', 'Typing Test', 'Type freight and dispatch vocabulary faster and more accurately.', '/media/home_typing.jpg'],
    ],
    play: 'Play',
    howEyebrow: 'How it works', howTitle: 'Your progress, in one place',
    steps: [
      ['Create a free account', 'Sign up with your email in under a minute.'],
      ['Learn and practise', 'Work through the Academy and play the games at your own pace.'],
      ['Track your progress', 'Your profile keeps your scores, levels and goals, on any device.'],
    ],
    newsEyebrow: 'News', newsTitle: 'Latest from our channel', allNews: 'All news',
    ctaTitle: 'Ready to start your logistics career?', ctaLead: 'Join free and keep every result in your profile.',
    footer: { learn: 'Learn', tools: 'Tools', games: 'Games', contact: 'Contact', rights: 'Logistics education for Uzbekistan and beyond.' },
  },
  ru: {
    eyebrow: 'Образовательная платформа по логистике',
    title: ['Изучайте логистику грузоперевозок США', 'от диспетчерской до кабины водителя'],
    lead: 'Курсы, глоссарий из 248 терминов, практические справочники и обучающие игры на английском, русском и узбекском. Начать можно бесплатно.',
    start: 'Начать обучение', join: 'Создать аккаунт', profile: 'Мой профиль', hi: (n) => `С возвращением, ${n}`,
    facts: [['248', 'терминов'], ['80', 'аббревиатур'], ['6', 'карьерных треков'], ['3', 'игры для практики']],
    floatA: ['Трек диспетчера', 'Урок 4 · Rate confirmation'], floatB: ['Тест печати', '62 зн/мин · рекорд'],
    learnEyebrow: 'Обучение', learnTitle: 'Всё, что нужно знать начинающему диспетчеру',
    learnLead: 'Начните с Академии, а справочники держите под рукой во время работы.',
    paths: [
      ['academy', 'Академия', 'Шесть карьерных треков: диспетчер, апдейтер, рекрутер, автопарк, бухгалтерия и безопасность. Пошаговые уроки с проверкой.', '/media/home_academy.jpg'],
      ['dictionary', 'Глоссарий', 'Все термины и сокращения, которые звучат на звонках по грузам, простыми словами, с поиском.', '/media/home_glossary.jpg'],
      ['truck-types', 'Типы грузовиков', 'Драй-ваны, рефрижераторы, платформы, цистерны: что они возят и как их бронируют.', '/media/bd1ab2fe3b.webp'],
      ['map', 'Карта и часовые пояса', 'Штаты и часовые пояса США для планирования погрузок и окон доставки.', '/media/home_map.jpg'],
      ['tolls', 'Платные дороги', 'E-ZPass, PrePass и платные дороги по штатам, чтобы правильно считать маршрут.', '/media/34086814bc.jpg'],
    ],
    open: 'Открыть',
    playEyebrow: 'Практика', playTitle: 'Учитесь играя', playLead: 'Короткие игры, развивающие навыки, нужные диспетчеру каждый день.',
    games: [
      ['mapping-game', 'State Match', 'Найдите все штаты США по названию, аббревиатуре или столице на время.', '/media/home_statematch.jpg'],
      ['trucking-game', 'Long Haul', 'Ведите фуру из Денвера: следуйте GPS, соблюдайте правила, доставляйте вовремя.', '/media/home_longhaul.jpg'],
      ['typing-game', 'Тест печати', 'Печатайте лексику грузоперевозок быстрее и точнее.', '/media/home_typing.jpg'],
    ],
    play: 'Играть',
    howEyebrow: 'Как это работает', howTitle: 'Весь прогресс в одном месте',
    steps: [
      ['Создайте аккаунт', 'Регистрация по почте меньше чем за минуту.'],
      ['Учитесь и практикуйтесь', 'Проходите Академию и играйте в своём темпе.'],
      ['Следите за прогрессом', 'Профиль хранит результаты, уровни и цели на любом устройстве.'],
    ],
    newsEyebrow: 'Новости', newsTitle: 'Свежее из нашего канала', allNews: 'Все новости',
    ctaTitle: 'Готовы начать карьеру в логистике?', ctaLead: 'Присоединяйтесь бесплатно, все результаты сохранятся в профиле.',
    footer: { learn: 'Обучение', tools: 'Инструменты', games: 'Игры', contact: 'Контакты', rights: 'Обучение логистике для Узбекистана и не только.' },
  },
  uz: {
    eyebrow: "Logistika bo'yicha ta'lim platformasi",
    title: ["AQSh yuk tashish logistikasini o'rganing", 'dispetcherlikdan haydovchi o‘rindig‘igacha'],
    lead: "Kurslar, 248 atamali lug'at, amaliy qo'llanmalar va o'quv o'yinlari ingliz, rus va o'zbek tillarida. Boshlash bepul.",
    start: "O'qishni boshlash", join: 'Bepul hisob yaratish', profile: 'Mening profilim', hi: (n) => `Xush kelibsiz, ${n}`,
    facts: [['248', 'atama'], ['80', 'qisqartma'], ['6', "kasb yo'nalishi"], ['3', "mashq o'yini"]],
    floatA: ["Dispetcher yo'nalishi", '4-dars · Rate confirmation'], floatB: ['Yozish testi', '62 wpm · yangi rekord'],
    learnEyebrow: "O'rganish", learnTitle: 'Yangi dispetcher bilishi kerak bo‘lgan hamma narsa',
    learnLead: "Akademiyadan boshlang, ishlayotganda qo'llanmalarni ochiq tuting.",
    paths: [
      ['academy', 'Akademiya', "Oltita kasb yo'nalishi: dispetcher, updater, rekruter, avtopark, buxgalteriya va xavfsizlik. Tekshiruvli bosqichma-bosqich darslar.", '/media/home_academy.jpg'],
      ['dictionary', "Lug'at", "Yuk qo'ng'iroqlarida eshitiladigan barcha atama va qisqartmalar oddiy tilda, qidiruv bilan.", '/media/home_glossary.jpg'],
      ['truck-types', 'Yuk mashinasi turlari', "Dry van, reefer, flatbed, tanker: nima tashiydi va qanday bron qilinadi.", '/media/bd1ab2fe3b.webp'],
      ['map', 'Xarita va vaqt zonalari', "Yuklash va yetkazish vaqtlarini rejalash uchun AQSh shtatlari va vaqt zonalari.", '/media/home_map.jpg'],
      ['tolls', "Pullik yo'llar", "E-ZPass, PrePass va shtatlar bo'yicha pullik yo'llar, marshrutni to'g'ri hisoblash uchun.", '/media/34086814bc.jpg'],
    ],
    open: 'Ochish',
    playEyebrow: 'Mashq', playTitle: "O'ynab o'rganing", playLead: "Dispetcher har kuni ishlatadigan ko'nikmalarni rivojlantiruvchi qisqa o'yinlar.",
    games: [
      ['mapping-game', 'State Match', "AQShning barcha shtatlarini nomi, qisqartmasi yoki poytaxti bo'yicha vaqtga toping.", '/media/home_statematch.jpg'],
      ['trucking-game', 'Long Haul', "Denverdan fura haydang: GPS'ga amal qiling, qoidalarga rioya qiling, o'z vaqtida yetkazing.", '/media/home_longhaul.jpg'],
      ['typing-game', 'Yozish testi', "Yuk tashish so'zlarini tezroq va aniqroq yozing.", '/media/home_typing.jpg'],
    ],
    play: "O'ynash",
    howEyebrow: 'Qanday ishlaydi', howTitle: 'Barcha yutuqlaringiz bir joyda',
    steps: [
      ['Bepul hisob yarating', "Email orqali bir daqiqada ro'yxatdan o'ting."],
      ["O'rganing va mashq qiling", "Akademiyani o'ting va o'yinlarni o'z sur'atingizda o'ynang."],
      ['Yutuqlaringizni kuzating', 'Profil natijalar, darajalar va maqsadlaringizni istalgan qurilmada saqlaydi.'],
    ],
    newsEyebrow: 'Yangiliklar', newsTitle: 'Kanalimizdan so‘nggi xabarlar', allNews: 'Barcha yangiliklar',
    ctaTitle: 'Logistika karyerangizni boshlashga tayyormisiz?', ctaLead: "Bepul qo'shiling, barcha natijalar profilingizda saqlanadi.",
    footer: { learn: "O'rganish", tools: 'Vositalar', games: "O'yinlar", contact: 'Aloqa', rights: "O'zbekiston va undan tashqari uchun logistika ta'limi." },
  },
};

const LOCALE = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-Latn-UZ' };
const img = (path) => media(path);

export default function Home() {
  const lang = useSiteLanguage();
  const t = T[lang] || T.en;
  const { user, profile } = useAuth();
  const [{ posts }] = useNews();
  const latest = [...posts].sort((a, b) => b.time - a.time).slice(0, 3);
  const fmt = (ms) => new Date(ms).toLocaleDateString(LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="lm-home">
      {/* ---------------------------------------------------------------- hero */}
      <section className="lm-hx">
        <div className="lm-hx-text">
          <span className="lm-eyebrow">{t.eyebrow}</span>
          <h1>{t.title[0]} <em>{t.title[1]}</em></h1>
          <p>{t.lead}</p>
          <div className="lm-hx-cta">
            <a className="lm-hbtn primary" href="#/academy">{t.start} →</a>
            {user ? (
              <a className="lm-hbtn" href="#/profile">{t.profile}</a>
            ) : (
              <a className="lm-hbtn" href="#/signup">{t.join}</a>
            )}
          </div>
          {user && <p className="lm-hx-hi">👋 {t.hi(displayName(profile, user))}</p>}
          <dl className="lm-hx-facts">
            {t.facts.map(([n, l]) => <div key={l}><dt>{n}</dt><dd>{l}</dd></div>)}
          </dl>
        </div>
        <div className="lm-hx-art">
          <img src={img('/media/8e8c9bb8c8.png')} alt="" />
          <div className="lm-float a"><span>🎓</span><div><b>{t.floatA[0]}</b><small>{t.floatA[1]}</small></div></div>
          <div className="lm-float b"><span>⌨️</span><div><b>{t.floatB[0]}</b><small>{t.floatB[1]}</small></div></div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- learn */}
      <section className="lm-sec">
        <header className="lm-sec-h">
          <span className="lm-eyebrow">{t.learnEyebrow}</span>
          <h2>{t.learnTitle}</h2>
          <p>{t.learnLead}</p>
        </header>
        <div className="lm-paths">
          {t.paths.map(([to, title, text, file], i) => (
            <a key={to} href={`#/${to}`} className={`lm-path${i === 0 ? ' feature' : ''}`}>
              <div className="lm-path-img"><img src={img(file)} alt="" loading="lazy" /></div>
              <div className="lm-path-body">
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="lm-more">{t.open} →</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- games */}
      <section className="lm-sec lm-sec-tint">
        <header className="lm-sec-h">
          <span className="lm-eyebrow">{t.playEyebrow}</span>
          <h2>{t.playTitle}</h2>
          <p>{t.playLead}</p>
        </header>
        <div className="lm-games">
          {t.games.map(([to, title, text, file]) => (
            <a key={to} href={`#/${to}`} className="lm-game">
              <img src={img(file)} alt="" loading="lazy" />
              <div className="lm-game-body">
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="lm-hbtn small">▶ {t.play}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- how it works */}
      <section className="lm-sec">
        <header className="lm-sec-h">
          <span className="lm-eyebrow">{t.howEyebrow}</span>
          <h2>{t.howTitle}</h2>
        </header>
        <ol className="lm-steps">
          {t.steps.map(([title, text], i) => (
            <li key={title}><span className="n">{i + 1}</span><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------------- news */}
      {latest.length > 0 && (
        <section className="lm-sec">
          <header className="lm-sec-h row">
            <div>
              <span className="lm-eyebrow">{t.newsEyebrow}</span>
              <h2>{t.newsTitle}</h2>
            </div>
            <a className="lm-hbtn" href="#/news">{t.allNews} →</a>
          </header>
          <div className="lm-hnews">
            {latest.map((p) => (
              <a key={p.id} href={`#/news/${p.id}`} className="lm-hnews-card">
                {p.imageUrl && <img src={media(p.imageUrl)} alt="" loading="lazy" style={p.thumbPosition ? { objectPosition: p.thumbPosition } : undefined} />}
                <div>
                  <div className="meta">{p.category && <span>{topicLabel(p.category.name, lang)}</span>}<time>{fmt(p.time)}</time></div>
                  <h3>{p.plainTitle}</h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------------- call to action + footer */}
      {!user && (
        <section className="lm-cta">
          <div>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaLead}</p>
          </div>
          <div className="lm-hx-cta">
            <a className="lm-hbtn light" href="#/signup">{t.join}</a>
            <a className="lm-hbtn ghost" href="#/academy">{t.start}</a>
          </div>
        </section>
      )}

      <footer className="lm-foot">
        <div className="lm-foot-brand">
          <img src={media('/media/8278314de4.png')} alt="LogistMate" />
          <p>{t.footer.rights}</p>
        </div>
        <nav>
          <div><h4>{t.footer.learn}</h4><a href="#/academy">{t.paths[0][1]}</a><a href="#/dictionary">{t.paths[1][1]}</a></div>
          <div><h4>{t.footer.tools}</h4><a href="#/truck-types">{t.paths[2][1]}</a><a href="#/map">{t.paths[3][1]}</a><a href="#/tolls">{t.paths[4][1]}</a></div>
          <div><h4>{t.footer.games}</h4>{t.games.map(([to, title]) => <a key={to} href={`#/${to}`}>{title}</a>)}</div>
          <div><h4>{t.footer.contact}</h4><a href="mailto:studybigi@gmail.com">studybigi@gmail.com</a><a href="https://big-i.uz/" target="_blank" rel="noopener noreferrer">BIG-I Study ↗</a></div>
        </nav>
        <div className="lm-foot-copy">© {new Date().getFullYear()} LogistMate</div>
      </footer>
    </div>
  );
}
