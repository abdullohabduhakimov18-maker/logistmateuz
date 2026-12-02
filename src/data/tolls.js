// Content for the Tolls page (src/components/Tolls.jsx), in English, Russian and Uzbek.
// Toll rates are the published 2026 rates of each agency (checked December 2026); agencies change
// them every January, so the page tells readers to confirm with the agency's calculator.
//
// Photos load from Wikimedia Commons (free licences, credited on the page and in PHOTO_CREDITS).

const wm = (path, file) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/1280px-${file}`;

export const PHOTOS = {
  gantry: {
    local: '/media/tolls_gantry.jpg',
    src: wm('7/75', 'PA_TPK_EB_toll_gantry_from_Flinthill_Road_overpass.jpeg'),
    alt: 'Overhead toll gantry across the Pennsylvania Turnpike',
    credit: 'Dough4872, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:PA_TPK_EB_toll_gantry_from_Flinthill_Road_overpass.jpeg',
  },
  transponder: {
    local: '/media/tolls_transponder.jpg',
    src: wm('b/b0', 'E-ZPass_MA_Transponder_%28Fast_Lane%29_%28cropped%29.JPG'),
    alt: 'An E-ZPass transponder',
    credit: 'NWRGeek, CC0', page: 'https://commons.wikimedia.org/wiki/File:E-ZPass_MA_Transponder_(Fast_Lane)_(cropped).JPG',
  },
  bymail: {
    local: '/media/tolls_bymail.jpg',
    src: wm('9/97', 'Gowanus_Exy_Smith-Ninth_04_-_E-ZPass.jpg'),
    alt: 'Road sign: E-ZPass, Tolls by Mail, no cash',
    credit: 'Tdorante10, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Gowanus_Exy_Smith-Ninth_04_-_E-ZPass.jpg',
  },
  plaza: {
    local: '/media/tolls_plaza.jpg',
    src: wm('a/a4', 'Delaware_Memorial_Bridge_toll_plaza_wide.jpg'),
    alt: 'Toll booths at the Delaware Memorial Bridge',
    credit: 'Ben Schumin, CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Delaware_Memorial_Bridge_toll_plaza_wide.jpg',
  },
  bridge: {
    local: '/media/tolls_bridge.jpg',
    src: wm('1/17', 'George_Washington_Bridge_from_Englewood_Basin_NJ1.jpg'),
    alt: 'The George Washington Bridge between New Jersey and New York',
    credit: 'Acroterion, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:George_Washington_Bridge_from_Englewood_Basin_NJ1.jpg',
  },
  express: {
    local: '/media/tolls_express.jpg',
    src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/2019-10-07_14_40_40_View_north_along_Virginia_State_Route_123_%28Gordon_Boulevard%29_at_the_exit_for_EZ-PASS_Express_Interstate_95_NORTH_in_Woodbridge%2C_Prince_William_County%2C_Virginia.jpg/1280px-thumbnail.jpg',
    alt: 'Sign for the I-95 Express Lanes in Virginia',
    credit: 'Famartin, CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:2019-10-07_14_40_40_View_north_along_Virginia_State_Route_123_(Gordon_Boulevard)_at_the_exit_for_EZ-PASS_Express_Interstate_95_NORTH_in_Woodbridge,_Prince_William_County,_Virginia.jpg',
  },
};

export const TEXT = {
  en: {
    badge: 'Tools', title: 'Tolls & toll roads',
    lead: 'Which US roads charge tolls, how a truck pays, when the charge happens, and what it costs a 5-axle rig — explained for dispatchers.',
    facts: ['Most Interstates are free', 'Trucks pay by number of axles', 'Most toll points are now cashless', 'No transponder = higher rate + bill by mail'],
    nav: { where: 'Which roads', how: 'How to pay', when: 'When you pay', cost: 'Truck costs', plan: 'Dispatcher checklist' },
    whereTitle: 'Which roads are paid?',
    whereLead: 'In the US, tolls are the exception, not the rule. Federal law generally forbids tolls on existing Interstate lanes, so a truck can cross most of the country without paying any. Tolls appear in four kinds of places:',
    kinds: [
      { k: 'turnpike', t: 'Turnpikes and toll roads', d: 'Long highways built and paid for by tolls. Many were finished before the Interstate system and kept their tolls when they became part of it (for example the New Jersey Turnpike on I-95, the Pennsylvania Turnpike on I-76, the New York Thruway, the Ohio Turnpike and Indiana Toll Road on I-80/90, and the Kansas Turnpike). Newer toll roads are common in Texas, Florida, Oklahoma, Illinois, Colorado and California.' },
      { k: 'bridge', t: 'Bridges and tunnels', d: 'Big crossings charge even when the roads on both sides are free: the George Washington Bridge and Lincoln and Holland tunnels into New York City, the Verrazzano-Narrows Bridge, the Delaware Memorial Bridge, the Chesapeake Bay Bridge-Tunnel and the San Francisco Bay bridges.' },
      { k: 'express', t: 'Express (managed) lanes', d: 'Extra lanes next to free lanes, with a price that changes with traffic. Many ban trucks: the Virginia 495, 95 and 395 Express Lanes allow no vehicles with more than two axles. Where trucks are allowed (such as the Texas TEXpress lanes) they pay several times the car rate.' },
      { k: 'free', t: 'Free roads (most of the map)', d: 'Interstates in the South, Midwest and West are almost all toll-free. Tolls cluster in the Northeast and Mid-Atlantic, Florida, Texas, Illinois and Oklahoma–Kansas. Many states have no toll roads at all.' },
    ],
    whyFree: 'Why are most Interstates free? Federal law (Title 23 of the US Code) bans tolls on existing Interstate lanes. The exceptions are turnpikes that were tolled before 1956, new roads and new lanes, rebuilt bridges and tunnels, and a few pilot programs.',
    howTitle: 'How tolls are paid',
    howLead: 'There are three ways to pay. Which one you use changes the price a lot.',
    methods: [
      { k: 'tag', t: 'Transponder (toll tag)', best: 'Cheapest', d: 'A small device on the windshield (E-ZPass, SunPass, TxTag, PikePass, I-PASS, FasTrak…). A reader on the gantry detects it and takes the toll from a prepaid account. Tags work across groups of states: E-ZPass covers about 20 states in the East and Midwest, and the Central US partners (Texas, Kansas, Oklahoma, Colorado and Florida) accept each other\'s tags. Fleets often use one national tag from Bestpass or PrePass with a single monthly bill.' },
      { k: 'plate', t: 'Toll by plate / Tolls by mail', best: 'Costs more', d: 'No tag? Cameras photograph the licence plate and the agency mails an invoice to the vehicle\'s registered owner, usually days or weeks later. The rate is higher: on the Pennsylvania Turnpike it is double the E-ZPass rate. Unpaid invoices add late fees and violation fees, often $25–100 each.' },
      { k: 'cash', t: 'Cash or card at a booth', best: 'Disappearing', d: 'Some roads still have booths, such as the Ohio Turnpike (cash and cards accepted at exits). Most big toll roads and all Port Authority crossings into New York are now cashless: no booths and no cash.' },
    ],
    tagNote: 'Keep the tag mounted where the agency says, set to the right vehicle class, and keep the account funded. A tag that is not read is billed by plate at a higher "mid-tier" or by-mail rate.',
    whenTitle: 'When do you pay?',
    whenLead: 'The charge depends on how the road counts your trip, which direction you go, and what time it is.',
    when: [
      { k: 'gantry', t: 'At a gantry, without stopping', d: 'Open road tolling: you drive under a frame of readers and cameras at full speed. Each gantry is one charge. This is now the most common setup.' },
      { k: 'ticket', t: 'At the exit, by distance', d: 'Ticket (closed) system: the road records where you got on and charges at the exit for the distance driven and your vehicle class. The Ohio Turnpike, New Jersey Turnpike and Indiana Toll Road work this way; with a tag, entry and exit are read automatically.' },
      { k: 'barrier', t: 'At fixed plazas', d: 'Barrier (open) system: a flat toll at plazas spaced along the road, whatever the distance (for example the Garden State Parkway and the Maine Turnpike).' },
      { k: 'oneway', t: 'Only one direction', d: 'Some crossings charge one way only. The Port Authority bridges and tunnels charge only when entering New York; going to New Jersey is free.' },
      { k: 'time', t: 'Depends on the time', d: 'Peak hours cost more. At the Port Authority crossings, peak is weekdays 6–10 a.m. and 4–8 p.m. and weekends 11 a.m.–9 p.m.; trucks get the cheapest "weekday overnight" rate Sunday–Thursday, 10 p.m.–6 a.m. Express lanes change price with traffic and show it on a sign before you enter; that price is locked in.' },
      { k: 'bill', t: 'When the money moves', d: 'With a tag, the toll comes off the prepaid balance once the trip posts, usually within days. By plate, the invoice arrives by mail days or weeks later. Match every toll to the load and driver it belongs to before the bill is due.' },
    ],
    costTitle: 'What a truck pays',
    costLead: 'Trucks are charged by vehicle class, which mostly means the number of axles. A standard tractor with a 53 ft trailer has 5 axles. Pick a toll point to compare payment methods (2026 rates).',
    road: 'Toll point', axles: 'Axles', method: 'Payment', perTrip: 'per crossing', perFull: 'full length', perCommon: 'most common trip',
    costNote: 'Rates change every January. Before quoting, check the agency\'s toll calculator for the exact entry and exit.',
    planTitle: 'Dispatcher checklist',
    plan: [
      'Check the route for tolls before you quote. Most mapping and truck GPS tools show toll costs.',
      'Build tolls into the rate. Tolls are normally the carrier\'s cost; ask the broker before the trip whether they will reimburse any.',
      'Check truck restrictions on the route: the Holland Tunnel bans tractor-trailers, the Lincoln Tunnel center tube bans trucks, propane may not use those tunnels or the lower level of the George Washington Bridge, and many express lanes ban vehicles with three or more axles.',
      'Cross the New York bridges and tunnels at night when you can: the weekday overnight truck rate is the cheapest.',
      'Keep every truck\'s tag mounted, funded and set to the right axle class.',
      'Review plate invoices every week and pay before late fees start.',
    ],
    calcTitle: 'Rate per mile with tolls',
    calcLead: 'See how tolls change what a load really pays.',
    pay: 'Load pay ($)', loaded: 'Loaded miles', empty: 'Empty miles', tolls: 'Tolls ($)',
    rpm: 'Rate per mile', net: 'After tolls', allMiles: 'all miles',
    glossTitle: 'Words to know',
    gloss: [
      ['Transponder (tag)', 'Device on the windshield that pays tolls automatically.'],
      ['Gantry', 'Frame over the road holding the toll readers and cameras.'],
      ['Open road tolling', 'Paying at highway speed under a gantry, with no booths.'],
      ['Toll by plate', 'Billing by licence-plate photo, mailed to the registered owner.'],
      ['Mid-tier rate', 'Higher rate when a tag is not read and the plate is used instead.'],
      ['Vehicle class', 'Price group, usually set by number of axles (and sometimes height).'],
      ['Violation', 'An unpaid or unmatched toll; adds fees on top of the toll.'],
      ['Managed / express lane', 'Tolled lane whose price changes with traffic.'],
    ],
    testTitle: 'Check what you learned', testLead: 'Take the Tolls test on the Tests page.', testBtn: 'Start the test',
    photos: 'Photos: Wikimedia Commons', sources: 'Sources: Port Authority of NY & NJ, MTA, PA Turnpike Commission, Ohio Turnpike, FHWA, Virginia Express Lanes (2026).',
  },
  ru: {
    badge: 'Инструменты', title: 'Платные дороги',
    lead: 'Какие дороги США платные, как платит грузовик, когда списываются деньги и сколько это стоит 5-осной фуре — простыми словами для диспетчера.',
    facts: ['Большинство межштатных трасс бесплатны', 'Грузовики платят по числу осей', 'Почти везде оплата без наличных', 'Нет транспондера — дороже и счёт по почте'],
    nav: { where: 'Какие дороги', how: 'Как платить', when: 'Когда платить', cost: 'Цены для фуры', plan: 'Чек-лист' },
    whereTitle: 'Какие дороги платные?',
    whereLead: 'В США платная дорога — исключение, а не правило. Федеральный закон в целом запрещает плату на существующих полосах межштатных трасс, поэтому через большую часть страны можно проехать бесплатно. Платными бывают четыре вида дорог:',
    kinds: [
      { k: 'turnpike', t: 'Тёрнпайки и платные трассы', d: 'Длинные шоссе, построенные на плату за проезд. Многие появились раньше системы Interstate и сохранили плату, когда вошли в неё (New Jersey Turnpike на I-95, Pennsylvania Turnpike на I-76, New York Thruway, Ohio Turnpike и Indiana Toll Road на I-80/90, Kansas Turnpike). Новые платные дороги часто встречаются в Техасе, Флориде, Оклахоме, Иллинойсе, Колорадо и Калифорнии.' },
      { k: 'bridge', t: 'Мосты и тоннели', d: 'Крупные переправы платные, даже если дороги с обеих сторон бесплатны: мост Джорджа Вашингтона и тоннели Линкольна и Холланда в Нью-Йорк, мост Верразано, Delaware Memorial Bridge, мост-тоннель через Чесапикский залив и мосты залива Сан-Франциско.' },
      { k: 'express', t: 'Экспресс-полосы', d: 'Дополнительные полосы рядом с бесплатными; цена меняется в зависимости от трафика. Многие закрыты для грузовиков: на экспресс-полосах 495, 95 и 395 в Вирджинии запрещены машины с более чем двумя осями. Где грузовики допускаются (например, TEXpress в Техасе), они платят в несколько раз больше легковых.' },
      { k: 'free', t: 'Бесплатные дороги (большая часть карты)', d: 'Межштатные трассы Юга, Среднего Запада и Запада почти все бесплатные. Платные дороги сосредоточены на Северо-Востоке и в Средней Атлантике, во Флориде, Техасе, Иллинойсе, Оклахоме и Канзасе. Во многих штатах платных дорог нет совсем.' },
    ],
    whyFree: 'Почему большинство межштатных трасс бесплатны? Федеральный закон (Title 23 US Code) запрещает плату на существующих полосах Interstate. Исключения: тёрнпайки, которые были платными до 1956 года, новые дороги и новые полосы, перестроенные мосты и тоннели и несколько пилотных программ.',
    howTitle: 'Как оплачивают проезд',
    howLead: 'Есть три способа оплаты, и от способа сильно зависит цена.',
    methods: [
      { k: 'tag', t: 'Транспондер (метка)', best: 'Дешевле всего', d: 'Небольшое устройство на лобовом стекле (E-ZPass, SunPass, TxTag, PikePass, I-PASS, FasTrak…). Считыватель на рамке видит его и списывает плату с предоплаченного счёта. Метки работают в группах штатов: E-ZPass — примерно 20 штатов на Востоке и Среднем Западе, а партнёры центральных штатов (Техас, Канзас, Оклахома, Колорадо и Флорида) принимают метки друг друга. Автопарки часто берут одну национальную метку Bestpass или PrePass с одним счётом в месяц.' },
      { k: 'plate', t: 'Оплата по номеру (Toll by plate / by mail)', best: 'Дороже', d: 'Нет метки? Камеры фотографируют номер, и агентство отправляет счёт зарегистрированному владельцу машины — обычно через несколько дней или недель. Тариф выше: на Pennsylvania Turnpike — вдвое дороже E-ZPass. За неоплаченные счета начисляют пени и штрафы, часто $25–100 за каждый.' },
      { k: 'cash', t: 'Наличные или карта в будке', best: 'Исчезает', d: 'Где-то будки ещё есть, например на Ohio Turnpike (на выездах принимают наличные и карты). Большинство крупных платных дорог и все переправы Port Authority в Нью-Йорк уже без наличных: будок и кассы нет.' },
    ],
    tagNote: 'Крепите метку там, где указывает агентство, выставьте правильный класс машины и пополняйте счёт. Если метку не считали, плату возьмут по номеру — по более высокому тарифу «mid-tier» или «by mail».',
    whenTitle: 'Когда списывается плата?',
    whenLead: 'Сумма зависит от того, как дорога считает поездку, в какую сторону вы едете и в какое время.',
    when: [
      { k: 'gantry', t: 'На рамке, без остановки', d: 'Open road tolling: вы проезжаете под рамкой со считывателями и камерами на обычной скорости. Каждая рамка — отдельное списание. Сейчас это самый распространённый вариант.' },
      { k: 'ticket', t: 'На выезде, по расстоянию', d: 'Билетная (закрытая) система: дорога фиксирует, где вы въехали, и на выезде берёт плату за пройденное расстояние и класс машины. Так работают Ohio Turnpike, New Jersey Turnpike и Indiana Toll Road; с меткой въезд и выезд считываются автоматически.' },
      { k: 'barrier', t: 'На фиксированных пунктах', d: 'Барьерная (открытая) система: фиксированная плата на пунктах вдоль дороги, независимо от расстояния (например, Garden State Parkway и Maine Turnpike).' },
      { k: 'oneway', t: 'Только в одну сторону', d: 'Некоторые переправы платные в одну сторону. Мосты и тоннели Port Authority берут плату только при въезде в Нью-Йорк; в Нью-Джерси — бесплатно.' },
      { k: 'time', t: 'Зависит от времени', d: 'В часы пик дороже. На переправах Port Authority пик — будни 6–10 и 16–20, выходные 11–21; для грузовиков самый дешёвый тариф «weekday overnight» — с воскресенья по четверг, 22:00–6:00. На экспресс-полосах цена меняется с трафиком и показывается на табло до въезда; она фиксируется.' },
      { k: 'bill', t: 'Когда уходят деньги', d: 'С меткой плата списывается с предоплаченного баланса, когда поездка обработана, обычно в течение нескольких дней. По номеру счёт приходит по почте через дни или недели. Сопоставляйте каждую плату с грузом и водителем до срока оплаты.' },
    ],
    costTitle: 'Сколько платит грузовик',
    costLead: 'Грузовики платят по классу машины — в основном по числу осей. Обычный тягач с 53-футовым трейлером — 5 осей. Выберите пункт, чтобы сравнить способы оплаты (тарифы 2026 года).',
    road: 'Пункт оплаты', axles: 'Оси', method: 'Оплата', perTrip: 'за проезд', perFull: 'вся дорога', perCommon: 'самая частая поездка',
    costNote: 'Тарифы меняются каждый январь. Перед расчётом проверьте калькулятор агентства для точного въезда и выезда.',
    planTitle: 'Чек-лист диспетчера',
    plan: [
      'Проверьте маршрут на платные участки до расчёта цены. Большинство карт и навигаторов для грузовиков показывают стоимость.',
      'Закладывайте платные дороги в ставку. Обычно это расход перевозчика; до рейса спросите брокера, компенсирует ли он что-то.',
      'Проверьте ограничения для грузовиков: в тоннеле Холланда запрещены тягачи с полуприцепом, в центральной трубе тоннеля Линкольна — грузовики, пропан нельзя везти через эти тоннели и по нижнему ярусу моста Джорджа Вашингтона, а на многих экспресс-полосах запрещены машины с тремя и более осями.',
      'По возможности пересекайте мосты и тоннели Нью-Йорка ночью: ночной тариф для грузовиков в будни самый дешёвый.',
      'Следите, чтобы метка каждого грузовика была закреплена, пополнена и стояла на правильном классе осей.',
      'Каждую неделю проверяйте счета по номерам и оплачивайте до начисления пени.',
    ],
    calcTitle: 'Ставка за милю с учётом платных дорог',
    calcLead: 'Посмотрите, сколько груз приносит на самом деле.',
    pay: 'Оплата груза ($)', loaded: 'Мили с грузом', empty: 'Пустые мили', tolls: 'Платные дороги ($)',
    rpm: 'Ставка за милю', net: 'После платных дорог', allMiles: 'все мили',
    glossTitle: 'Важные слова',
    gloss: [
      ['Transponder (tag)', 'Устройство на стекле, которое платит автоматически.'],
      ['Gantry', 'Рамка над дорогой со считывателями и камерами.'],
      ['Open road tolling', 'Оплата на ходу под рамкой, без будок.'],
      ['Toll by plate', 'Счёт по фото номера, отправляется владельцу по почте.'],
      ['Mid-tier rate', 'Повышенный тариф, если метку не считали и использовали номер.'],
      ['Vehicle class', 'Ценовая группа, обычно по числу осей (иногда по высоте).'],
      ['Violation', 'Неоплаченный или неопознанный проезд; к плате добавляются штрафы.'],
      ['Managed / express lane', 'Платная полоса, цена которой меняется с трафиком.'],
    ],
    testTitle: 'Проверьте себя', testLead: 'Пройдите тест «Платные дороги» на странице «Тесты».', testBtn: 'Начать тест',
    photos: 'Фото: Wikimedia Commons', sources: 'Источники: Port Authority of NY & NJ, MTA, PA Turnpike Commission, Ohio Turnpike, FHWA, Virginia Express Lanes (2026).',
  },
  uz: {
    badge: 'Vositalar', title: "Pullik yo'llar",
    lead: "AQShning qaysi yo'llari pullik, yuk mashinasi qanday to'laydi, pul qachon yechiladi va 5 o'qli tirkamaga qancha tushadi — dispetcherlar uchun oddiy tilda.",
    facts: ["Ko'pchilik magistrallar bepul", "Yuk mashinalari o'qlar soniga qarab to'laydi", "Deyarli hamma joyda naqd pulsiz", "Transponder yo'q — qimmatroq va pochta orqali hisob"],
    nav: { where: "Qaysi yo'llar", how: "Qanday to'lanadi", when: "Qachon to'lanadi", cost: 'Yuk mashinasi narxi', plan: "Nazorat ro'yxati" },
    whereTitle: "Qaysi yo'llar pullik?",
    whereLead: "AQShda pullik yo'l — qoida emas, istisno. Federal qonun mavjud Interstate yo'laklarida to'lovni umuman taqiqlaydi, shuning uchun mamlakatning katta qismidan bepul o'tish mumkin. Pullik joylar to'rt xil bo'ladi:",
    kinds: [
      { k: 'turnpike', t: "Turnpike va pullik magistrallar", d: "To'lov hisobiga qurilgan uzun magistrallar. Ko'plari Interstate tizimidan oldin qurilgan va unga qo'shilganda to'lovni saqlab qolgan (I-95 dagi New Jersey Turnpike, I-76 dagi Pennsylvania Turnpike, New York Thruway, I-80/90 dagi Ohio Turnpike va Indiana Toll Road, Kansas Turnpike). Yangi pullik yo'llar Texas, Florida, Oklahoma, Illinoys, Kolorado va Kaliforniyada ko'p." },
      { k: 'bridge', t: "Ko'prik va tunnellar", d: "Katta o'tish joylari ikki tomondagi yo'llar bepul bo'lsa ham pullik: Nyu-Yorkka kiruvchi George Washington ko'prigi, Lincoln va Holland tunnellari, Verrazzano ko'prigi, Delaware Memorial Bridge, Chesapeake Bay ko'prik-tunneli va San-Fransisko ko'rfazi ko'priklari." },
      { k: 'express', t: "Ekspress yo'laklar", d: "Bepul yo'laklar yonidagi qo'shimcha yo'laklar; narxi tirbandlikka qarab o'zgaradi. Ko'plari yuk mashinalariga yopiq: Virjiniyadagi 495, 95 va 395 ekspress yo'laklarida ikkitadan ortiq o'qli transport taqiqlangan. Yuk mashinalariga ruxsat berilgan joyda (masalan, Texasdagi TEXpress) ular yengil mashinadan bir necha baravar ko'p to'laydi." },
      { k: 'free', t: "Bepul yo'llar (xaritaning katta qismi)", d: "Janub, O'rta G'arb va G'arbdagi magistrallar deyarli hammasi bepul. Pullik yo'llar Shimoli-Sharq va O'rta Atlantika, Florida, Texas, Illinoys, Oklahoma va Kanzasda to'plangan. Ko'p shtatlarda pullik yo'l umuman yo'q." },
    ],
    whyFree: "Nega ko'pchilik magistrallar bepul? Federal qonun (Title 23 US Code) mavjud Interstate yo'laklarida to'lovni taqiqlaydi. Istisnolar: 1956 yilgacha pullik bo'lgan turnpike'lar, yangi yo'llar va yangi yo'laklar, qayta qurilgan ko'prik va tunnellar hamda bir nechta sinov dasturlari.",
    howTitle: "To'lov qanday amalga oshiriladi",
    howLead: "Uch xil to'lov usuli bor va narx usulga qarab ancha farq qiladi.",
    methods: [
      { k: 'tag', t: 'Transponder (teg)', best: 'Eng arzon', d: "Old oynadagi kichik qurilma (E-ZPass, SunPass, TxTag, PikePass, I-PASS, FasTrak…). Ramkadagi o'quvchi uni aniqlaydi va to'lovni oldindan to'ldirilgan hisobdan yechadi. Teglar shtatlar guruhida ishlaydi: E-ZPass Sharq va O'rta G'arbdagi 20 ga yaqin shtatda, markaziy shtatlar hamkorlari (Texas, Kanzas, Oklahoma, Kolorado va Florida) bir-birining teglarini qabul qiladi. Avtoparklar ko'pincha Bestpass yoki PrePass'ning bitta milliy tegini oyiga bitta hisob bilan ishlatadi." },
      { k: 'plate', t: "Raqam bo'yicha to'lov (Toll by plate / by mail)", best: 'Qimmatroq', d: "Teg yo'qmi? Kameralar raqamni suratga oladi va agentlik hisobni mashinaning ro'yxatdagi egasiga pochta orqali yuboradi — odatda bir necha kun yoki haftadan keyin. Tarif yuqori: Pennsylvania Turnpike'da E-ZPass'dan ikki baravar qimmat. To'lanmagan hisoblarga penya va jarimalar qo'shiladi, ko'pincha har biriga $25–100." },
      { k: 'cash', t: 'Kassada naqd yoki karta', best: "Yo'qolmoqda", d: "Ba'zi yo'llarda kassalar hali bor, masalan Ohio Turnpike (chiqishlarda naqd va karta qabul qilinadi). Ko'pchilik yirik pullik yo'llar va Nyu-Yorkka kiruvchi barcha Port Authority o'tish joylari endi naqd pulsiz: kassa ham, naqd ham yo'q." },
    ],
    tagNote: "Tegni agentlik ko'rsatgan joyga o'rnating, to'g'ri transport sinfini tanlang va hisobni to'ldirib turing. Teg o'qilmasa, to'lov raqam bo'yicha yuqoriroq «mid-tier» yoki «by mail» tarifida olinadi.",
    whenTitle: "To'lov qachon yechiladi?",
    whenLead: "Summa yo'l safarni qanday hisoblashiga, qaysi yo'nalishda va qaysi vaqtda yurishingizga bog'liq.",
    when: [
      { k: 'gantry', t: "Ramkada, to'xtamasdan", d: "Open road tolling: o'quvchi va kameralar o'rnatilgan ramka tagidan odatdagi tezlikda o'tasiz. Har bir ramka — alohida to'lov. Hozir eng keng tarqalgan usul." },
      { k: 'ticket', t: "Chiqishda, masofaga qarab", d: "Chiptali (yopiq) tizim: yo'l qayerdan kirganingizni qayd qiladi va chiqishda bosib o'tilgan masofa va transport sinfi uchun to'lov oladi. Ohio Turnpike, New Jersey Turnpike va Indiana Toll Road shunday ishlaydi; teg bilan kirish va chiqish avtomatik o'qiladi." },
      { k: 'barrier', t: "Doimiy punktlarda", d: "To'siqli (ochiq) tizim: yo'l bo'ylab joylashgan punktlarda masofadan qat'i nazar qat'iy to'lov (masalan, Garden State Parkway va Maine Turnpike)." },
      { k: 'oneway', t: "Faqat bir yo'nalishda", d: "Ba'zi o'tish joylari faqat bir tomonga pullik. Port Authority ko'prik va tunnellari faqat Nyu-Yorkka kirishda to'lov oladi; Nyu-Jersiga — bepul." },
      { k: 'time', t: "Vaqtga bog'liq", d: "Tig'iz soatlarda qimmatroq. Port Authority o'tish joylarida tig'iz vaqt — ish kunlari 6–10 va 16–20, dam olish kunlari 11–21; yuk mashinalari uchun eng arzon «weekday overnight» tarifi — yakshanbadan payshanbagacha, 22:00–6:00. Ekspress yo'laklarda narx tirbandlikka qarab o'zgaradi va kirishdan oldin tabloda ko'rsatiladi; u qat'iylashadi." },
      { k: 'bill', t: "Pul qachon yechiladi", d: "Teg bilan to'lov safar qayta ishlangach, odatda bir necha kun ichida oldindan to'langan balansdan yechiladi. Raqam bo'yicha hisob pochta orqali kunlar yoki haftalardan keyin keladi. Har bir to'lovni muddatidan oldin yuk va haydovchiga moslang." },
    ],
    costTitle: "Yuk mashinasi qancha to'laydi",
    costLead: "Yuk mashinalari transport sinfiga, asosan o'qlar soniga qarab to'laydi. 53 futli tirkamali oddiy tyagach — 5 o'q. To'lov usullarini solishtirish uchun punktni tanlang (2026 yil tariflari).",
    road: "To'lov punkti", axles: "O'qlar", method: "To'lov", perTrip: "bir o'tish", perFull: "butun yo'l", perCommon: "eng ko'p uchraydigan safar",
    costNote: "Tariflar har yanvarda o'zgaradi. Narxni hisoblashdan oldin aniq kirish va chiqish uchun agentlik kalkulyatorini tekshiring.",
    planTitle: "Dispetcherning nazorat ro'yxati",
    plan: [
      "Narxni hisoblashdan oldin marshrutni pullik qismlarga tekshiring. Ko'pchilik xarita va yuk mashinasi navigatorlari narxni ko'rsatadi.",
      "Pullik yo'llarni stavkaga kiriting. Odatda bu tashuvchining xarajati; safardan oldin brokerdan biror qismini qoplashini so'rang.",
      "Marshrutdagi cheklovlarni tekshiring: Holland tunnelida tirkamali tyagachlar taqiqlangan, Lincoln tunnelining markaziy qismida yuk mashinalari taqiqlangan, propanni bu tunnellar va George Washington ko'prigining pastki qavatidan olib o'tib bo'lmaydi, ko'p ekspress yo'laklarda uch va undan ortiq o'qli transport taqiqlangan.",
      "Imkon bo'lsa, Nyu-York ko'prik va tunnellaridan kechasi o'ting: ish kunlari tungi yuk mashinasi tarifi eng arzon.",
      "Har bir mashinaning tegi o'rnatilgan, to'ldirilgan va to'g'ri o'q sinfida ekanini kuzating.",
      "Raqam bo'yicha hisoblarni har hafta tekshiring va penya boshlanishidan oldin to'lang.",
    ],
    calcTitle: "Pullik yo'llar bilan milga stavka",
    calcLead: "Yuk aslida qancha keltirishini ko'ring.",
    pay: "Yuk to'lovi ($)", loaded: 'Yukli millar', empty: "Bo'sh millar", tolls: "Pullik yo'llar ($)",
    rpm: 'Milga stavka', net: "Pullik yo'llardan keyin", allMiles: 'barcha millar',
    glossTitle: "Bilish kerak bo'lgan so'zlar",
    gloss: [
      ['Transponder (tag)', "Oynadagi, avtomatik to'laydigan qurilma."],
      ['Gantry', "Yo'l ustidagi o'quvchi va kameralar o'rnatilgan ramka."],
      ['Open road tolling', "Kassasiz, ramka ostida yurib ketayotib to'lash."],
      ['Toll by plate', "Raqam surati bo'yicha hisob, egasiga pochta orqali yuboriladi."],
      ['Mid-tier rate', "Teg o'qilmay raqam ishlatilganda olinadigan yuqori tarif."],
      ['Vehicle class', "Narx guruhi, odatda o'qlar soniga (ba'zan balandlikka) qarab."],
      ['Violation', "To'lanmagan yoki aniqlanmagan o'tish; to'lovga jarima qo'shiladi."],
      ['Managed / express lane', "Narxi tirbandlikka qarab o'zgaradigan pullik yo'lak."],
    ],
    testTitle: "O'zingizni tekshiring", testLead: "Testlar sahifasida «Pullik yo'llar» testini topshiring.", testBtn: 'Testni boshlash',
    photos: 'Suratlar: Wikimedia Commons', sources: 'Manbalar: Port Authority of NY & NJ, MTA, PA Turnpike Commission, Ohio Turnpike, FHWA, Virginia Express Lanes (2026).',
  },
};

/**
 * 2026 truck tolls (published agency rates). `rates` maps a payment option to { axles: price } or a single price.
 * Labels are { en, ru, uz }.
 */
export const TOLL_POINTS = [
  {
    id: 'panynj', unit: 'perTrip', byAxle: true,
    name: { en: 'New York crossings: George Washington Bridge, Lincoln & Holland tunnels, Goethals, Outerbridge, Bayonne', ru: 'Переправы в Нью-Йорк: мост Джорджа Вашингтона, тоннели Линкольна и Холланда, Goethals, Outerbridge, Bayonne', uz: "Nyu-Yorkka o'tish joylari: George Washington ko'prigi, Lincoln va Holland tunnellari, Goethals, Outerbridge, Bayonne" },
    short: { en: 'Port Authority NY–NJ crossings', ru: 'Переправы Port Authority NY–NJ', uz: "Port Authority NY–NJ o'tish joylari" },
    note: { en: 'Charged only when entering New York. Cashless. E-ZPass rates apply to NY/NJ E-ZPass accounts.', ru: 'Только при въезде в Нью-Йорк. Без наличных. Тарифы E-ZPass — для счетов E-ZPass NY/NJ.', uz: "Faqat Nyu-Yorkka kirishda. Naqd pulsiz. E-ZPass tariflari NY/NJ E-ZPass hisoblari uchun." },
    options: [
      { id: 'night', label: { en: 'E-ZPass, weekday overnight', ru: 'E-ZPass, ночь в будни', uz: 'E-ZPass, ish kuni tunda' }, rates: { 2: 40.34, 3: 60.51, 4: 80.68, 5: 100.85, 6: 121.02 } },
      { id: 'off', label: { en: 'E-ZPass, off-peak', ru: 'E-ZPass, не в час пик', uz: "E-ZPass, tig'iz bo'lmagan vaqt" }, rates: { 2: 43.34, 3: 65.01, 4: 86.68, 5: 108.35, 6: 130.02 } },
      { id: 'peak', label: { en: 'E-ZPass, peak', ru: 'E-ZPass, час пик', uz: "E-ZPass, tig'iz vaqt" }, rates: { 2: 45.34, 3: 68.01, 4: 90.68, 5: 113.35, 6: 136.02 } },
      { id: 'mid', label: { en: 'Mid-tier (tag not read)', ru: 'Mid-tier (метка не считана)', uz: "Mid-tier (teg o'qilmagan)" }, rates: { 2: 48.34, 3: 72.51, 4: 96.68, 5: 120.85, 6: 145.02 } },
      { id: 'mail', label: { en: 'Tolls by Mail', ru: 'Счёт по почте', uz: 'Pochta orqali hisob' }, rates: { 2: 51.34, 3: 77.01, 4: 102.68, 5: 128.35, 6: 154.02 } },
    ],
  },
  {
    id: 'mta', unit: 'perTrip',
    name: { en: 'NYC bridges & tunnels: Verrazzano-Narrows, Throgs Neck, Whitestone, RFK, Queens Midtown, Hugh L. Carey', ru: 'Мосты и тоннели Нью-Йорка: Верразано, Throgs Neck, Whitestone, RFK, Queens Midtown, Hugh L. Carey', uz: "Nyu-York ko'prik va tunnellari: Verrazzano-Narrows, Throgs Neck, Whitestone, RFK, Queens Midtown, Hugh L. Carey" },
    short: { en: 'MTA bridges & tunnels (NYC)', ru: 'Мосты и тоннели MTA (Нью-Йорк)', uz: "MTA ko'prik va tunnellari (Nyu-York)" },
    note: { en: '5-axle rates. The lowest rate is only for New York (NYCSC) E-ZPass accounts; other E-ZPass tags pay the by-mail rate.', ru: 'Тарифы для 5 осей. Низший тариф — только для счетов E-ZPass Нью-Йорка (NYCSC); другие метки E-ZPass платят как по почте.', uz: "5 o'q uchun tariflar. Eng past tarif faqat Nyu-York (NYCSC) E-ZPass hisoblari uchun; boshqa E-ZPass teglari pochta tarifini to'laydi." },
    options: [
      { id: 'tag', label: { en: 'E-ZPass (New York account)', ru: 'E-ZPass (счёт Нью-Йорка)', uz: 'E-ZPass (Nyu-York hisobi)' }, rates: 36.84 },
      { id: 'mid', label: { en: 'Mid-tier (tag not read)', ru: 'Mid-tier (метка не считана)', uz: "Mid-tier (teg o'qilmagan)" }, rates: 51.19 },
      { id: 'mail', label: { en: 'Tolls by Mail or other E-ZPass', ru: 'По почте или другая E-ZPass', uz: 'Pochta orqali yoki boshqa E-ZPass' }, rates: 65.10 },
    ],
  },
  {
    id: 'paturnpike', unit: 'perCommon',
    name: { en: 'Pennsylvania Turnpike (I-76 / I-276)', ru: 'Pennsylvania Turnpike (I-76 / I-276)', uz: 'Pennsylvania Turnpike (I-76 / I-276)' },
    short: { en: 'Pennsylvania Turnpike', ru: 'Pennsylvania Turnpike', uz: 'Pennsylvania Turnpike' },
    note: { en: 'The most common Class 5 (tractor-trailer) trip. Cashless; Toll By Plate costs double.', ru: 'Самая частая поездка класса 5 (тягач с полуприцепом). Без наличных; Toll By Plate — вдвое дороже.', uz: "5-sinf (tirkamali tyagach) uchun eng ko'p uchraydigan safar. Naqd pulsiz; Toll By Plate — ikki baravar qimmat." },
    options: [
      { id: 'tag', label: { en: 'E-ZPass', ru: 'E-ZPass', uz: 'E-ZPass' }, rates: 24.12 },
      { id: 'plate', label: { en: 'Toll By Plate', ru: 'Toll By Plate', uz: 'Toll By Plate' }, rates: 48.24 },
    ],
  },
  {
    id: 'ohio', unit: 'perFull',
    name: { en: 'Ohio Turnpike (I-80/90), Pennsylvania to Indiana, 241 miles', ru: 'Ohio Turnpike (I-80/90), от Пенсильвании до Индианы, 241 миля', uz: "Ohio Turnpike (I-80/90), Pensilvaniyadan Indianagacha, 241 mil" },
    short: { en: 'Ohio Turnpike, full length', ru: 'Ohio Turnpike, вся дорога', uz: "Ohio Turnpike, butun yo'l" },
    note: { en: 'Class 5, westbound. Works out to about 22.6¢ a mile with E-ZPass and 28.4¢ with cash or card.', ru: 'Класс 5, на запад. Примерно 22,6¢ за милю с E-ZPass и 28,4¢ наличными или картой.', uz: "5-sinf, g'arbga. E-ZPass bilan milga taxminan 22,6¢, naqd yoki karta bilan 28,4¢." },
    options: [
      { id: 'tag', label: { en: 'E-ZPass', ru: 'E-ZPass', uz: 'E-ZPass' }, rates: 58.75 },
      { id: 'cash', label: { en: 'Cash or card', ru: 'Наличные или карта', uz: 'Naqd yoki karta' }, rates: 74.0 },
    ],
  },
];

/** Plain-text version of the page for the site assistant (scripts/build-assistant-kb.mjs). */
export function tollsPlainText(lang = 'en') {
  const t = TEXT[lang];
  const out = [];
  out.push([t.whereTitle, `${t.whereLead}\n${t.whyFree}`]);
  t.kinds.forEach((k) => out.push([`${t.whereTitle} › ${k.t}`, k.d]));
  out.push([t.howTitle, `${t.howLead}\n${t.methods.map((m) => `• ${m.t} (${m.best})`).join('\n')}\n${t.tagNote}`,
    'how to pay tolls payment ways methods pay paid как платить оплата способы оплаты платные дороги qanday to\'lash to\'lov usullari pullik yo\'llar']);
  const METHOD_KEYS = {
    tag: 'transponder tag e-zpass ezpass pay paid account транспондер метка оплата платить teg to\'lov to\'lash',
    plate: 'without transponder no tag plate camera mail invoice bill pay paid без транспондера нет метки номер счёт почта платить transpondersiz tegsiz raqam hisob pochta to\'lash',
    cash: 'cash card booth pay paid наличные карта будка платить naqd karta kassa to\'lash',
  };
  t.methods.forEach((m) => out.push([`${t.howTitle} › ${m.t}`, `${m.best}. ${m.d}`, METHOD_KEYS[m.k]]));
  out.push([t.whenTitle, `${t.whenLead}\n${t.when.map((w) => `• ${w.t}`).join('\n')}`]);
  t.when.forEach((w) => out.push([`${t.whenTitle} › ${w.t}`, w.d]));
  out.push([t.costTitle, `${t.costLead}\n${t.costNote}`]);
  TOLL_POINTS.forEach((p) => out.push([`${t.costTitle} › ${p.short[lang]}`,
    `${p.name[lang]} (${p.byAxle ? '5 axles' : t[p.unit]}):\n${p.options.map((o) => `• ${o.label[lang]}: $${(typeof o.rates === 'number' ? o.rates : o.rates[5]).toFixed(2)}`).join('\n')}\n${p.note[lang]}`,
    'how much cost price rate toll truck 5-axle сколько стоит цена тариф грузовик qancha narx tarif yuk mashinasi']));
  out.push([t.planTitle, t.plan.map((x) => `• ${x}`).join('\n')]);
  out.push([t.glossTitle, t.gloss.map(([x, y]) => `${x}: ${y}`).join('\n')]);
  return out;
}
