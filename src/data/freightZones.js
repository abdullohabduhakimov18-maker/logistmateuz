// Freight regions, outbound strength and dead zones of the US, for the Tools → Freight Zones page.
// Ratings are a typical pattern drawn from dispatcher guides, not live market data; the page says so
// and tells readers to check current load-to-truck ratios before booking.
// Map coordinates are projected with geoAlbersUsa().scale(1300).translate([487.5, 305]), the same
// projection as the state outlines in usStates.js.

const L = (en, ru, uz) => ({ en, ru, uz });

/** 1 = dead zone, 2 = weak outbound, 3 = balanced, 4 = strong outbound. */
export const LEVELS = [
  null,
  { color: '#dc2626', name: L('Dead zone', 'Мёртвая зона', "O'lik zona"), d: L('Freight goes in, almost nothing comes out. Expect to wait, take a cheap load or drive empty.', 'Груз заходит, а выходит почти ничего. Ждите, берите дешёвый груз или едьте пустым.', "Yuk kiradi, deyarli hech narsa chiqmaydi. Kutish, arzon yuk olish yoki bo'sh yurish kerak bo'ladi.") },
  { color: '#f59e0b', name: L('Weak outbound', 'Слабый выход', 'Chiqish kuchsiz'), d: L('Some loads out, but fewer than come in, and rates are lower.', 'Грузы на выход есть, но их меньше, чем на вход, и ставки ниже.', "Chiquvchi yuk bor, lekin kiruvchidan kam va stavkalar pastroq.") },
  { color: '#86c98f', name: L('Balanced', 'Сбалансированный', 'Muvozanatli'), d: L('Freight moves both ways. Reloads are usually found within a day.', 'Груз идёт в обе стороны. Обратный груз обычно находится за день.', "Yuk ikki tomonga harakatlanadi. Qaytish yuki odatda bir kunda topiladi.") },
  { color: '#166534', name: L('Strong outbound', 'Сильный выход', 'Chiqish kuchli'), d: L('More loads than trucks most of the year. A good place to end a trip.', 'Большую часть года грузов больше, чем машин. Хорошее место, чтобы закончить рейс.', "Yilning ko'p qismida yuk mashinadan ko'p. Reysni tugatish uchun yaxshi joy.") },
];

const BASE = {
  ME: 1, NH: 2, VT: 1, MA: 2, RI: 2, CT: 2, NY: 2, NJ: 4, PA: 4, DE: 3, MD: 3, DC: 2,
  FL: 1, GA: 4, SC: 3, NC: 3, TN: 4, AL: 3, MS: 2, KY: 3, VA: 3, WV: 2,
  OH: 4, IN: 4, IL: 4, MI: 3, WI: 3, MN: 3, IA: 3, MO: 3,
  TX: 4, OK: 3, AR: 3, LA: 3, KS: 3,
  MT: 1, WY: 1, CO: 2, UT: 3, ID: 2, NM: 2, AZ: 2, ND: 1, SD: 1, NE: 3,
  CA: 4, OR: 3, WA: 3, NV: 1,
};
const inM = (m, from, to) => (from <= to ? m >= from && m <= to : m >= from || m <= to);

/** Outbound strength of a state in month m (0 = January); null for Alaska and Hawaii. */
export function strength(abbr, m) {
  let s = BASE[abbr];
  if (!s) return null;
  if (abbr === 'FL') s = inM(m, 0, 4) ? 3 : 1; // produce season
  if (abbr === 'AZ' && inM(m, 10, 2)) s = 3; // Yuma winter vegetables
  if ((abbr === 'ME' || abbr === 'VT') && inM(m, 5, 7)) s = 2; // summer tourism and building
  if (['ND', 'SD', 'MT'].includes(abbr) && inM(m, 8, 10)) s = 2; // harvest
  if (['NE', 'KS', 'IA', 'MN'].includes(abbr) && inM(m, 8, 10)) s = Math.min(4, s + 1);
  if (abbr === 'WA' && inM(m, 7, 11)) s = 4; // apples
  if (abbr === 'ID' && inM(m, 8, 10)) s = 3; // potatoes
  if (abbr === 'MI' && inM(m, 6, 8)) s = 4; // summer fruit
  if (abbr === 'TX' || abbr === 'CA') s = 4;
  return s;
}

export const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  uz: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
};

/** What moves when. `states` are highlighted on the map when the event is active. */
export const SEASON_EVENTS = [
  { from: 0, to: 11, states: ['CA'], t: L('California produce', 'Овощи и фрукты Калифорнии', 'Kaliforniya mevasi va sabzavoti'), d: L('Salinas Valley from spring to fall, Imperial Valley in winter: reefer loads out of California all year.', 'Долина Салинас весной–осенью, Импириал зимой: рефрижераторные грузы из Калифорнии круглый год.', "Bahordan kuzgacha Salinas vodiysi, qishda Imperial vodiysi: Kaliforniyadan butun yil reefer yuklari.") },
  { from: 0, to: 4, states: ['FL'], t: L('Florida produce season', 'Сезон урожая во Флориде', 'Floridada hosil mavsumi'), d: L('Tomatoes, peppers, berries and citrus give Florida real outbound freight. Follow it north.', 'Томаты, перец, ягоды и цитрусовые дают Флориде настоящий выход. Двигайтесь с ним на север.', "Pomidor, qalampir, rezavor va sitrus Floridaga haqiqiy chiquvchi yuk beradi. U bilan shimolga yuring.") },
  { from: 10, to: 2, states: ['AZ'], t: L('Yuma winter vegetables', 'Зимние овощи Юмы', 'Yumaning qishki sabzavotlari'), d: L('Lettuce and leafy greens from Yuma, AZ and the Imperial Valley, November to March.', 'Салат и зелень из Юмы (Аризона) и долины Импириал, с ноября по март.', "Noyabrdan martgacha Yuma (Arizona) va Imperial vodiysidan salat va ko'katlar.") },
  { from: 0, to: 4, states: ['TX'], t: L('Rio Grande Valley produce', 'Урожай долины Рио-Гранде', "Rio-Grande vodiysi hosili"), d: L('Citrus, onions and Mexican produce crossing at McAllen and Laredo.', 'Цитрусовые, лук и мексиканская продукция через Макаллен и Ларедо.', "Sitrus, piyoz va Meksika mahsulotlari McAllen va Laredo orqali.") },
  { from: 4, to: 7, states: ['GA', 'SC'], t: L('Georgia peaches and Vidalia onions', 'Персики и лук Видалия в Джорджии', 'Jorjiya shaftolisi va Vidalia piyozi'), d: L('Reefer demand rises in Georgia and South Carolina from May to August.', 'С мая по август в Джорджии и Южной Каролине растёт спрос на рефрижераторы.', "Maydan avgustgacha Jorjiya va Janubiy Karolinada reeferga talab oshadi.") },
  { from: 5, to: 7, states: ['ME', 'VT', 'NH'], t: L('Northern New England summer', 'Лето в северной Новой Англии', 'Shimoliy Yangi Angliya yozi'), d: L('Tourism and construction add some outbound loads; the rest of the year it is premium-rate only.', 'Туризм и стройка добавляют немного грузов на выход; остальное время туда только за высокую ставку.', "Turizm va qurilish biroz chiquvchi yuk qo'shadi; yilning qolgan qismida faqat yuqori stavkada.") },
  { from: 6, to: 8, states: ['MI'], t: L('Great Lakes fruit', 'Фрукты Великих озёр', "Buyuk ko'llar mevalari"), d: L('Michigan cherries, blueberries and apples bring summer reefer freight.', 'Вишня, черника и яблоки Мичигана дают летние рефрижераторные грузы.', "Michigan olchasi, ko'k rezavori va olmasi yozgi reefer yukini beradi.") },
  { from: 7, to: 11, states: ['WA'], t: L('Washington apples', 'Яблоки Вашингтона', 'Vashington olmalari'), d: L('Harvest in Wenatchee and Yakima from August; stored apples ship all winter.', 'Урожай в Уэнатчи и Якиме с августа; яблоки из хранилищ отгружают всю зиму.', "Avgustdan Venatchi va Yakimada hosil; omborlardagi olma butun qish jo'natiladi.") },
  { from: 8, to: 10, states: ['ID', 'ND', 'SD', 'NE', 'KS', 'IA', 'MN', 'MT'], t: L('Harvest in the Plains', 'Уборочная на Равнинах', 'Tekisliklarda hosil yig\'imi'), d: L('Grain, potatoes and sugar beets: the Plains have their best outbound months of the year.', 'Зерно, картофель и сахарная свёкла: лучшие месяцы года для выезда с Равнин.', "Don, kartoshka va qand lavlagi: Tekisliklardan chiqish uchun yilning eng yaxshi oylari.") },
  { from: 7, to: 11, states: ['CA', 'GA', 'NJ', 'WA', 'TX'], t: L('Import peak and holiday retail', 'Пик импорта и праздничной торговли', "Import cho'qqisi va bayram savdosi"), d: L('Containers for the holidays land at Los Angeles/Long Beach, Savannah, New York/New Jersey, Seattle–Tacoma and Houston. Dry van rates rise from late summer.', 'Контейнеры к праздникам приходят в Лос-Анджелес/Лонг-Бич, Саванну, Нью-Йорк/Нью-Джерси, Сиэтл–Такому и Хьюстон. Ставки на dry van растут с конца лета.', "Bayram uchun konteynerlar Los-Anjeles/Long-Bich, Savanna, Nyu-York/Nyu-Jersi, Sietl–Takoma va Xyustonga keladi. Dry van stavkalari yoz oxiridan o'sadi.") },
  { from: 11, to: 1, states: ['MT', 'WY', 'ND', 'SD', 'CO', 'UT', 'ID'], t: L('Mountain winter', 'Зима в горах', "Tog'dagi qish"), d: L('Snow, chain laws and closures on I-80, I-70 and I-90. Dead zones get harder to leave; add time and rate.', 'Снег, обязательные цепи и закрытия на I-80, I-70 и I-90. Из мёртвых зон выбраться ещё труднее; закладывайте время и ставку.', "I-80, I-70 va I-90 da qor, zanjir talabi va yopilishlar. O'lik zonalardan chiqish qiyinlashadi; vaqt va stavka qo'shing.") },
  { from: 2, to: 9, states: ['TX', 'FL', 'GA', 'NC', 'AZ', 'CO', 'UT'], t: L('Construction season (flatbed)', 'Строительный сезон (флэтбед)', 'Qurilish mavsumi (flatbed)'), d: L('Lumber, steel and building materials keep flatbeds busy from spring to fall, most of all in fast-growing Sun Belt states.', 'Лес, металл и стройматериалы загружают флэтбеды с весны до осени, особенно в быстрорастущих южных штатах.', "Yog'och, po'lat va qurilish materiallari bahordan kuzgacha flatbedlarni band qiladi, ayniqsa tez o'sayotgan janubiy shtatlarda.") },
];

/** Six freight regions, as dispatch guides divide the lower 48. */
export const REGIONS = [
  {
    id: 'ne', color: '#a5b4fc', states: ['ME', 'NH', 'VT', 'MA', 'RI', 'CT', 'NY', 'NJ', 'PA', 'DE', 'MD', 'DC'],
    corridors: 'I-95 · I-78 · I-81 · I-90 · I-80',
    name: L('Northeast', 'Северо-Восток', 'Shimoli-sharq'),
    summary: L('The most people in the least space. Huge inbound consumer freight; outbound is strong only in the distribution belt of New Jersey and eastern Pennsylvania.',
      'Больше всего людей на самой маленькой площади. Огромный входящий потребительский груз; выход сильный только в логистическом поясе Нью-Джерси и восточной Пенсильвании.',
      "Eng kichik hududda eng ko'p odam. Kiruvchi iste'mol yuki juda katta; chiqish faqat Nyu-Jersi va sharqiy Pensilvaniya logistika belbog'ida kuchli."),
    strong: L('Newark–Allentown–Harrisburg triangle (I-78, I-81): warehouses for the whole East Coast. Pittsburgh is the pivot west to the Midwest.',
      'Треугольник Ньюарк–Аллентаун–Харрисберг (I-78, I-81): склады для всего Восточного побережья. Питтсбург — разворот на запад, на Средний Запад.',
      "Nyuark–Allentaun–Harrisberg uchburchagi (I-78, I-81): butun Sharqiy sohil uchun omborlar. Pittsburg — g'arbga, O'rta G'arbga burilish nuqtasi."),
    dead: L('Northern New England: Maine, Vermont, northern New Hampshire, and most places north of Hartford or Albany. New York City itself: easy to deliver, hard and slow to reload.',
      'Северная Новая Англия: Мэн, Вермонт, север Нью-Гэмпшира и почти всё севернее Хартфорда и Олбани. Сам Нью-Йорк: доставить легко, загрузиться трудно и долго.',
      "Shimoliy Yangi Angliya: Meyn, Vermont, Nyu-Gempshir shimoli va Xartford yoki Olbanidan shimoldagi deyarli hamma joy. Nyu-Yorkning o'zi: yetkazish oson, qayta yuklanish qiyin va sekin."),
    tips: {
      en: ['Go north of Albany or Hartford only when the rate also pays the empty miles back to the I-90/I-95 corridor.', 'Summer is the best time for New England; in winter price it as premium only.', 'Tolls are high here (NJ Turnpike, George Washington Bridge, PA Turnpike): add them to the rate.'],
      ru: ['Езжайте севернее Олбани или Хартфорда, только если ставка оплачивает и пустой путь обратно к коридору I-90/I-95.', 'Лучшее время для Новой Англии — лето; зимой берите туда только по высокой ставке.', 'Здесь дорогие платные дороги (NJ Turnpike, мост Джорджа Вашингтона, PA Turnpike): закладывайте их в ставку.'],
      uz: ["Olbani yoki Xartforddan shimolga faqat stavka I-90/I-95 yo'lagiga bo'sh qaytishni ham qoplasa boring.", "Yangi Angliya uchun eng yaxshi vaqt — yoz; qishda faqat yuqori stavkada oling.", "Bu yerda pullik yo'llar qimmat (NJ Turnpike, Jorj Vashington ko'prigi, PA Turnpike): ularni stavkaga qo'shing."],
    },
  },
  {
    id: 'se', color: '#fdba74', states: ['FL', 'GA', 'SC', 'NC', 'TN', 'AL', 'MS', 'KY', 'VA', 'WV'],
    corridors: 'I-75 · I-85 · I-95 · I-40 · I-20',
    name: L('Southeast', 'Юго-Восток', 'Janubi-sharq'),
    summary: L('A fast-growing region with big ports (Savannah, Charleston, Norfolk), car plants and Atlanta as its hub. Florida pulls in far more than it sends out.',
      'Быстро растущий регион с крупными портами (Саванна, Чарлстон, Норфолк), автозаводами и хабом в Атланте. Флорида получает гораздо больше, чем отправляет.',
      "Katta portlari (Savanna, Charlston, Norfolk), avtomobil zavodlari va Atlanta markazi bo'lgan tez o'sayotgan hudud. Florida jo'natganidan ancha ko'p qabul qiladi."),
    strong: L('Atlanta has loads all year for every trailer type. Charlotte, Knoxville and Nashville on I-75/I-85/I-40 are good places to reposition. Savannah port feeds the whole region.',
      'В Атланте грузы круглый год для любого прицепа. Шарлотт, Ноксвилл и Нэшвилл на I-75/I-85/I-40 — хорошие точки для перестановки. Порт Саванны кормит весь регион.',
      "Atlantada har qanday tirkama uchun butun yil yuk bor. I-75/I-85/I-40 dagi Sharlott, Noksvill va Neshvill — joy almashish uchun yaxshi nuqtalar. Savanna porti butun hududni ta'minlaydi."),
    dead: L('South Florida (Miami, Homestead, the Keys) from June to December. Beach towns: Myrtle Beach, the Outer Banks, Hilton Head. Rural Mississippi.',
      'Южная Флорида (Майами, Хомстед, Кис) с июня по декабрь. Курорты: Миртл-Бич, Аутер-Бэнкс, Хилтон-Хед. Сельский Миссисипи.',
      "Iyundan dekabrgacha Janubiy Florida (Mayami, Xomsted, Kis). Kurort shaharlari: Myrtl-Bich, Auter-Benks, Xilton-Xed. Qishloq Missisipi."),
    tips: {
      en: ['From January to May follow Florida produce north on a reefer.', 'Outside produce season, never enter South Florida without a booked outbound; Orlando and Jacksonville are the nearest reliable reloads.', 'A Florida delivery should pay noticeably more than the same miles going north.'],
      ru: ['С января по май везите урожай Флориды на север на рефрижераторе.', 'Вне сезона урожая не заезжайте в Южную Флориду без заранее взятого обратного груза; ближайшие надёжные точки — Орландо и Джэксонвилл.', 'Груз во Флориду должен платить заметно больше, чем те же мили на север.'],
      uz: ["Yanvardan maygacha Florida hosilini reeferda shimolga olib boring.", "Hosil mavsumidan tashqari Janubiy Floridaga oldindan olingan qaytish yukisiz kirmang; eng yaqin ishonchli nuqtalar — Orlando va Jeksonvill.", "Floridaga yuk shimolga xuddi shu millardan sezilarli ko'proq to'lashi kerak."],
    },
  },
  {
    id: 'mw', color: '#93c5fd', states: ['OH', 'IN', 'IL', 'MI', 'WI', 'MN', 'IA', 'MO'],
    corridors: 'I-80 · I-90 · I-94 · I-70 · I-65',
    name: L('Midwest', 'Средний Запад', "O'rta G'arb"),
    summary: L('The manufacturing and food-processing heart of the country, and its crossroads. Freight moves both in and out, so this is where trucks reset.',
      'Промышленное и пищевое сердце страны и её перекрёсток. Груз идёт и туда, и обратно, поэтому здесь машины «перезагружаются».',
      "Mamlakatning sanoat va oziq-ovqat yuragi hamda chorrahasi. Yuk ikki tomonga ham yuradi, shuning uchun mashinalar shu yerda «qayta boshlaydi»."),
    strong: L('Chicago is the most connected freight hub in the US, with loads every day of the year. Indianapolis, Columbus and Memphis (on the edge of the region) are major distribution hubs.',
      'Чикаго — самый связанный грузовой хаб США, грузы каждый день года. Индианаполис, Колумбус и Мемфис (на краю региона) — крупные распределительные центры.',
      "Chikago — AQShning eng bog'langan yuk markazi, yilning har kuni yuk bor. Indianapolis, Kolumbus va Memfis (hudud chetida) — yirik taqsimot markazlari."),
    dead: L("Michigan's Upper Peninsula (Marquette, Sault Ste. Marie). Rural Iowa, Minnesota and Wisconsin away from the Interstates outside harvest.",
      'Верхний полуостров Мичигана (Маркетт, Су-Сент-Мари). Сельские районы Айовы, Миннесоты и Висконсина вдали от трасс вне уборочной.',
      "Michiganning Yuqori yarim oroli (Markett, Su-Sent-Mari). Hosil vaqtidan tashqari magistrallardan uzoq Ayova, Minnesota va Viskonsin qishloqlari."),
    tips: {
      en: ['Use Chicago as your reset point when a trip goes wrong.', 'Take Upper Peninsula loads only at exceptional rates.', 'Expect winter weather on I-80 and I-94 from December to March.'],
      ru: ['Если рейс не задался, возвращайтесь в Чикаго как в точку перезагрузки.', 'Грузы на Верхний полуостров берите только по исключительной ставке.', 'С декабря по март на I-80 и I-94 ждите зимней погоды.'],
      uz: ["Reys yomon ketsa, Chikagoni qayta boshlash nuqtasi sifatida ishlating.", "Yuqori yarim orolga yuklarni faqat juda yuqori stavkada oling.", "Dekabrdan martgacha I-80 va I-94 da qishki ob-havoni kuting."],
    },
  },
  {
    id: 'sc', color: '#fca5a5', states: ['TX', 'OK', 'AR', 'LA', 'KS'],
    corridors: 'I-35 · I-10 · I-20 · I-45 · I-40',
    name: L('Texas & South Central', 'Техас и Южный Центр', 'Texas va Janubiy Markaz'),
    summary: L('The highest-volume freight region in the US: the I-35 corridor to Mexico, Gulf Coast ports and petrochemicals, oil and gas, and huge growing cities.',
      'Регион с самым большим объёмом грузов в США: коридор I-35 в Мексику, порты и нефтехимия побережья Мексиканского залива, нефть и газ, огромные растущие города.',
      "AQShdagi eng katta yuk hajmli hudud: Meksikaga I-35 yo'lagi, Meksika ko'rfazi portlari va neft-kimyo, neft va gaz, ulkan o'sayotgan shaharlar."),
    strong: L('Dallas–Fort Worth and Houston have outbound freight in every season. San Antonio and Austin complete the "Texas Triangle". Laredo is the busiest US–Mexico truck crossing.',
      'Даллас–Форт-Уэрт и Хьюстон имеют грузы на выход в любой сезон. Сан-Антонио и Остин замыкают «Техасский треугольник». Ларедо — самый загруженный автопереход США–Мексика.',
      "Dallas–Fort-Uert va Xyustonda har mavsumda chiquvchi yuk bor. San-Antonio va Ostin «Texas uchburchagi»ni to'ldiradi. Laredo — AQSh–Meksika chegarasidagi eng gavjum yuk o'tish joyi."),
    dead: L('The Permian Basin oil field (Midland, Odessa): freight in is oilfield equipment, almost nothing general comes out. Deep South Texas loads that leave you near the border with few choices.',
      'Нефтяной Пермский бассейн (Мидленд, Одесса): внутрь идёт оборудование для нефтянки, обычного груза наружу почти нет. Грузы в глубь Южного Техаса, после которых вы у границы с малым выбором.',
      "Permian neft havzasi (Midlend, Odessa): ichkariga neft uskunalari kiradi, oddiy yuk deyarli chiqmaydi. Sizni chegarada kam tanlov bilan qoldiradigan Janubiy Texas yuklari."),
    tips: {
      en: ['Book your Dallas or Houston outbound before you accept a Permian delivery.', 'Laredo has plenty of cross-border freight, but many carriers compete for it, so rates can be low.', 'Summer heat and hurricanes (June–November) affect the Gulf Coast.'],
      ru: ['Прежде чем брать груз в Пермский бассейн, заранее найдите обратный груз из Далласа или Хьюстона.', 'В Ларедо много трансграничных грузов, но за них борется много перевозчиков, ставки бывают низкими.', 'Летняя жара и ураганы (июнь–ноябрь) влияют на побережье Мексиканского залива.'],
      uz: ["Permianga yukni olishdan oldin Dallas yoki Xyustondan qaytish yukini band qiling.", "Laredoda chegara orqali yuk ko'p, lekin ko'p tashuvchi raqobatlashadi, stavkalar past bo'lishi mumkin.", "Yozgi issiq va bo'ronlar (iyun–noyabr) Meksika ko'rfazi sohiliga ta'sir qiladi."],
    },
  },
  {
    id: 'mt', color: '#d6c08f', states: ['MT', 'WY', 'CO', 'UT', 'ID', 'NM', 'AZ', 'ND', 'SD', 'NE'],
    corridors: 'I-80 · I-70 · I-25 · I-15 · I-90 · I-94',
    name: L('Mountain West & Plains', 'Горный Запад и Равнины', "Tog'li G'arb va Tekisliklar"),
    summary: L('The biggest dead-zone area in the country: huge distances, few people, mountain passes and long winters. Most freight here is just passing through.',
      'Самая большая мёртвая зона страны: огромные расстояния, мало людей, горные перевалы и долгая зима. Большая часть груза здесь просто проезжает транзитом.',
      "Mamlakatdagi eng katta o'lik zona: ulkan masofalar, kam aholi, tog' dovonlari va uzoq qish. Bu yerdagi yukning ko'pi shunchaki tranzitda o'tadi."),
    strong: L('Denver and Salt Lake City are the only reliable hubs to reposition from. Phoenix is large but sends out less than it takes in. Boise and Albuquerque are mixed.',
      'Денвер и Солт-Лейк-Сити — единственные надёжные хабы для перестановки. Финикс большой, но отправляет меньше, чем получает. Бойсе и Альбукерке — переменчивы.',
      "Denver va Solt-Leyk-Siti — joy almashish uchun yagona ishonchli markazlar. Feniks katta, lekin qabul qilganidan kam jo'natadi. Boyse va Albukerke — o'zgaruvchan."),
    dead: L("North Dakota's Bakken oil field (Williston, Watford City, Dickinson). Montana. Rural Wyoming away from I-80 (Cody, Sheridan, Lander). South Dakota outside harvest.",
      'Нефтяное месторождение Баккен в Северной Дакоте (Уиллистон, Уотфорд-Сити, Дикинсон). Монтана. Сельский Вайоминг вдали от I-80 (Коди, Шеридан, Ландер). Южная Дакота вне уборочной.',
      "Shimoliy Dakotadagi Bakken neft koni (Uilliston, Uotford-Siti, Dikinson). Montana. I-80 dan uzoq qishloq Vayoming (Kodi, Sheridan, Lender). Hosil vaqtidan tashqari Janubiy Dakota."),
    tips: {
      en: ['Always know your next load before you accept the current one: the next market can be 400 miles away.', 'Stay on I-80 when you can; it is the region’s busiest freight lane.', 'Run the Bakken as a planned loop (Minneapolis → Williston → Fargo → Minneapolis) and make the inbound rate cover the empty miles to Fargo.', 'Winter chain laws and closures on I-80 and I-70 can stop you for days.'],
      ru: ['Всегда знайте следующий груз, прежде чем брать текущий: следующий рынок может быть в 400 милях.', 'По возможности держитесь I-80 — это самая загруженная грузовая трасса региона.', 'Ездите в Баккен по продуманному кругу (Миннеаполис → Уиллистон → Фарго → Миннеаполис), и пусть входящая ставка покрывает пустые мили до Фарго.', 'Зимой цепи и закрытия на I-80 и I-70 могут остановить вас на несколько дней.'],
      uz: ["Joriy yukni olishdan oldin har doim keyingisini biling: keyingi bozor 400 mil uzoqda bo'lishi mumkin.", "Iloji bo'lsa I-80 da qoling; bu hududdagi eng gavjum yuk yo'li.", "Bakkenga rejalashtirilgan aylana bo'yicha boring (Minneapolis → Uilliston → Fargo → Minneapolis) va kiruvchi stavka Fargoga bo'sh millarni qoplasin.", "Qishda I-80 va I-70 dagi zanjir talablari va yopilishlar sizni bir necha kunga to'xtatishi mumkin."],
    },
  },
  {
    id: 'wc', color: '#99d6c8', states: ['CA', 'OR', 'WA', 'NV'],
    corridors: 'I-5 · I-10 · I-15 · I-40 · I-84',
    name: L('West Coast & Pacific Northwest', 'Западное побережье и Северо-Запад', "G'arbiy sohil va Shimoli-g'arb"),
    summary: L('The ports of Los Angeles and Long Beach bring in a large share of US imports, and California grows much of the nation’s produce, so outbound freight is strong. Nevada is the exception.',
      'Порты Лос-Анджелеса и Лонг-Бича принимают большую долю импорта США, а Калифорния выращивает значительную часть овощей и фруктов страны, поэтому выход сильный. Исключение — Невада.',
      "Los-Anjeles va Long-Bich portlari AQSh importining katta qismini qabul qiladi, Kaliforniya esa mamlakat meva-sabzavotining ko'p qismini yetishtiradi, shuning uchun chiqish kuchli. Nevada bundan mustasno."),
    strong: L('Los Angeles and Long Beach (ports), the Inland Empire warehouses (Riverside, San Bernardino, Ontario), and the I-5 corridor through Sacramento, Portland and Seattle.',
      'Лос-Анджелес и Лонг-Бич (порты), склады Внутренней империи (Риверсайд, Сан-Бернардино, Онтарио) и коридор I-5 через Сакраменто, Портленд и Сиэтл.',
      "Los-Anjeles va Long-Bich (portlar), Ichki imperiya omborlari (Riversayd, San-Bernardino, Ontario) va Sakramento, Portlend va Sietl orqali I-5 yo'lagi."),
    dead: L('Las Vegas: a big city that makes little freight. The nearest reliable reloads are in Los Angeles (about 270 miles) or Phoenix (about 300 miles). Eastern Oregon and Nevada outside the cities.',
      'Лас-Вегас: большой город, который почти не производит грузов. Ближайшие надёжные обратные грузы — в Лос-Анджелесе (около 270 миль) или Финиксе (около 300 миль). Восточный Орегон и Невада вне городов.',
      "Las-Vegas: kam yuk ishlab chiqaradigan katta shahar. Eng yaqin ishonchli qaytish yuklari Los-Anjelesda (taxminan 270 mil) yoki Feniksda (taxminan 300 mil). Sharqiy Oregon va shaharlardan tashqari Nevada."),
    tips: {
      en: ['Price every Las Vegas delivery to cover the empty miles back to Los Angeles or Phoenix.', 'California has its own rules: CARB emission rules for trucks and a 55 mph truck speed limit.', 'Reefer loads out of California pay best when produce is in season.'],
      ru: ['Считайте каждую доставку в Лас-Вегас так, чтобы она покрыла пустые мили обратно до Лос-Анджелеса или Финикса.', 'В Калифорнии свои правила: экологические нормы CARB для грузовиков и ограничение 55 миль/ч для грузовиков.', 'Рефрижераторные грузы из Калифорнии лучше всего оплачиваются в сезон урожая.'],
      uz: ["Las-Vegasga har bir yetkazishni Los-Anjeles yoki Feniksga bo'sh qaytishni qoplaydigan qilib hisoblang.", "Kaliforniyaning o'z qoidalari bor: yuk mashinalari uchun CARB ekologik qoidalari va soatiga 55 mil tezlik chegarasi.", "Kaliforniyadan reefer yuklari hosil mavsumida eng yaxshi to'lanadi."],
    },
  },
];

export const REGION_OF = Object.fromEntries(REGIONS.flatMap((r) => r.states.map((s) => [s, r.id])));

/** Hubs (kind 'hub'), mixed markets ('mixed') and dead zones ('dead'), with map positions. */
export const CITIES = {
  chicago: { xy: [638.2, 226.1], kind: 'hub', name: L('Chicago', 'Чикаго', 'Chikago') },
  atlanta: { xy: [714.9, 405.1], kind: 'hub', name: L('Atlanta', 'Атланта', 'Atlanta') },
  dallas: { xy: [482.9, 440.5], kind: 'hub', name: L('Dallas–Fort Worth', 'Даллас–Форт-Уэрт', 'Dallas–Fort-Uert') },
  houston: { xy: [510.4, 509.2], kind: 'hub', name: L('Houston', 'Хьюстон', 'Xyuston') },
  la: { xy: [86.8, 366.7], kind: 'hub', name: L('Los Angeles / Long Beach', 'Лос-Анджелес / Лонг-Бич', 'Los-Anjeles / Long-Bich') },
  inland: { xy: [104, 357], kind: 'hub', name: L('Inland Empire', 'Внутренняя империя', 'Ichki imperiya') },
  allentown: { xy: [845.9, 223.8], kind: 'hub', name: L('Allentown / Lehigh Valley', 'Аллентаун / долина Лихай', 'Allentaun / Lixay vodiysi') },
  harrisburg: { xy: [823.9, 236.2], kind: 'hub', name: L('Harrisburg', 'Харрисберг', 'Harrisberg') },
  pittsburgh: { xy: [770.6, 242.2], kind: 'mixed', name: L('Pittsburgh', 'Питтсбург', 'Pittsburg') },
  indy: { xy: [667.7, 271.7], kind: 'hub', name: L('Indianapolis', 'Индианаполис', 'Indianapolis') },
  columbus: { xy: [721.4, 260.9], kind: 'hub', name: L('Columbus', 'Колумбус', 'Kolumbus') },
  memphis: { xy: [607.4, 382.9], kind: 'hub', name: L('Memphis', 'Мемфис', 'Memfis') },
  denver: { xy: [342.9, 273.9], kind: 'hub', name: L('Denver', 'Денвер', 'Denver') },
  slc: { xy: [228.5, 235.3], kind: 'hub', name: L('Salt Lake City', 'Солт-Лейк-Сити', 'Solt-Leyk-Siti') },
  seattle: { xy: [97.6, 46.5], kind: 'hub', name: L('Seattle–Tacoma', 'Сиэтл–Такома', 'Sietl–Takoma') },
  portland: { xy: [79.4, 90.2], kind: 'hub', name: L('Portland, OR', 'Портленд (Орегон)', 'Portlend (Oregon)') },
  sacramento: { xy: [55.6, 248.1], kind: 'hub', name: L('Sacramento', 'Сакраменто', 'Sakramento') },
  charlotte: { xy: [775.4, 362.3], kind: 'hub', name: L('Charlotte', 'Шарлотт', 'Sharlott') },
  jacksonville: { xy: [777.3, 475.2], kind: 'hub', name: L('Jacksonville', 'Джэксонвилл', 'Jeksonvill') },
  orlando: { xy: [788.9, 514.5], kind: 'mixed', name: L('Orlando', 'Орландо', 'Orlando') },
  laredo: { xy: [427.7, 558.5], kind: 'hub', name: L('Laredo', 'Ларедо', 'Laredo') },
  phoenix: { xy: [197.3, 399.7], kind: 'mixed', name: L('Phoenix', 'Финикс', 'Feniks') },
  boise: { xy: [170.2, 157.6], kind: 'mixed', name: L('Boise', 'Бойсе', 'Boyse') },
  albuquerque: { xy: [302.4, 377], kind: 'mixed', name: L('Albuquerque', 'Альбукерке', 'Albukerke') },
  fargo: { xy: [485.7, 118.5], kind: 'mixed', name: L('Fargo', 'Фарго', 'Fargo') },
  albany: { xy: [863.7, 171.7], kind: 'mixed', name: L('Albany', 'Олбани', 'Olbani') },
  hartford: { xy: [886, 187.1], kind: 'mixed', name: L('Hartford', 'Хартфорд', 'Xartford') },
  greenbay: { xy: [626.8, 166.9], kind: 'mixed', name: L('Green Bay', 'Грин-Бей', 'Grin-Bey') },
  miami: { xy: [822.8, 572.6], kind: 'dead', name: L('Miami & South Florida', 'Майами и Южная Флорида', 'Mayami va Janubiy Florida') },
  vegas: { xy: [153, 328.1], kind: 'dead', name: L('Las Vegas', 'Лас-Вегас', 'Las-Vegas') },
  williston: { xy: [381.8, 85.2], kind: 'dead', name: L('Williston (Bakken)', 'Уиллистон (Баккен)', 'Uilliston (Bakken)') },
  midland: { xy: [381.7, 454.8], kind: 'dead', name: L('Midland–Odessa (Permian)', 'Мидленд–Одесса (Пермский бассейн)', 'Midlend–Odessa (Permian)') },
  marquette: { xy: [632.5, 120.1], kind: 'dead', name: L('Marquette (Upper Peninsula)', 'Маркетт (Верхний полуостров)', 'Markett (Yuqori yarim orol)') },
  portlandme: { xy: [913.6, 135], kind: 'dead', name: L('Portland, ME', 'Портленд (Мэн)', 'Portlend (Meyn)') },
  burlington: { xy: [862.5, 129], kind: 'dead', name: L('Burlington, VT', 'Берлингтон (Вермонт)', 'Berlington (Vermont)') },
  cody: { xy: [288, 157.4], kind: 'dead', name: L('Cody & rural Wyoming', 'Коди и сельский Вайоминг', 'Kodi va qishloq Vayoming') },
  myrtle: { xy: [817, 390.9], kind: 'dead', name: L('Myrtle Beach', 'Миртл-Бич', 'Myrtl-Bich') },
};

/** Dead zones: why freight dries up, what comes in, the way out (approximate road miles) and the good months. */
export const DEAD_ZONES = [
  { id: 'miami', exits: [['orlando', 235], ['jacksonville', 345]],
    why: L('Millions of people and tourists, little manufacturing. Everything they buy comes in by truck.', 'Миллионы жителей и туристов, мало производства. Всё, что они покупают, приезжает на грузовиках.', "Millionlab aholi va sayyohlar, kam ishlab chiqarish. Ular sotib oladigan hamma narsa yuk mashinasida keladi."),
    inbound: L('Groceries, retail goods, building materials.', 'Продукты, товары для магазинов, стройматериалы.', "Oziq-ovqat, do'kon mollari, qurilish materiallari."),
    good: L('January to May, when produce ships north.', 'С января по май, когда урожай едет на север.', "Yanvardan maygacha, hosil shimolga jo'natilganda.") },
  { id: 'vegas', exits: [['la', 270], ['phoenix', 300]],
    why: L('A large city built on tourism and conventions, surrounded by desert, with almost no industry.', 'Большой город, живущий туризмом и выставками, посреди пустыни, почти без промышленности.', "Turizm va ko'rgazmalar bilan yashaydigan, cho'l o'rtasidagi deyarli sanoatsiz katta shahar."),
    inbound: L('Food and drink for casinos and hotels, retail goods, construction materials, convention exhibits.', 'Еда и напитки для казино и отелей, товары, стройматериалы, выставочное оборудование.', "Kazino va mehmonxonalar uchun oziq-ovqat va ichimliklar, mollar, qurilish materiallari, ko'rgazma jihozlari."),
    good: L('Some outbound after big conventions (exhibit freight going home).', 'Немного грузов на выход после крупных выставок (оборудование едет обратно).', "Katta ko'rgazmalardan keyin biroz chiquvchi yuk (jihozlar qaytadi).") },
  { id: 'williston', exits: [['fargo', 360]],
    why: L('An oil field far from any big city. Outbound freight is mostly oil-specific and goes on specialised trucks.', 'Нефтяное месторождение далеко от больших городов. Выходящий груз в основном нефтяной и идёт на спецтехнике.', "Katta shaharlardan uzoqdagi neft koni. Chiquvchi yuk asosan neftga oid va maxsus mashinalarda ketadi."),
    inbound: L('Pipe, drilling equipment, sand, chemicals, supplies for work camps.', 'Трубы, буровое оборудование, песок, химия, снабжение рабочих посёлков.', "Quvurlar, burg'ulash uskunalari, qum, kimyoviy moddalar, ishchi shaharchalar uchun ta'minot."),
    good: L('Harvest (September–November) adds grain and sugar beet loads in the region.', 'Уборочная (сентябрь–ноябрь) добавляет в регионе грузы зерна и сахарной свёклы.', "Hosil yig'imi (sentyabr–noyabr) hududga don va qand lavlagi yuklarini qo'shadi.") },
  { id: 'midland', exits: [['dallas', 330]],
    why: L('The Permian Basin is the largest US oil field: lots of equipment goes in, little general freight comes out.', 'Пермский бассейн — крупнейшее нефтяное месторождение США: много оборудования внутрь, мало обычного груза наружу.', "Permian havzasi — AQShdagi eng katta neft koni: ko'p uskuna kiradi, oddiy yuk kam chiqadi."),
    inbound: L('Oilfield equipment, pipe, sand, chemicals.', 'Нефтепромысловое оборудование, трубы, песок, химия.', "Neft koni uskunalari, quvurlar, qum, kimyoviy moddalar."),
    good: L('Short moves between well sites inside the basin can fill the gap.', 'Пробел могут закрыть короткие рейсы между скважинами внутри бассейна.', "Havza ichidagi quduqlar orasidagi qisqa reyslar bo'shliqni to'ldirishi mumkin.") },
  { id: 'marquette', exits: [['greenbay', 180], ['chicago', 380]],
    why: L('A remote peninsula with small towns and one main highway in and out.', 'Отдалённый полуостров с маленькими городами и одной главной дорогой туда и обратно.', "Kichik shaharchalar va bitta asosiy yo'li bor uzoq yarim orol."),
    inbound: L('Groceries, fuel, building materials.', 'Продукты, топливо, стройматериалы.', "Oziq-ovqat, yoqilg'i, qurilish materiallari."),
    good: L('Summer is easier. Great Lakes ferries (Ludington–Manitowoc, Muskegon–Milwaukee) can save backtracking.', 'Летом легче. Паромы через Великие озёра (Лудингтон–Манитовок, Маскигон–Милуоки) экономят обратный путь.', "Yozda osonroq. Buyuk ko'llar paromlari (Ludington–Manitovok, Maskigon–Miluoki) orqaga yurishni tejaydi.") },
  { id: 'portlandme', exits: [['hartford', 200]],
    why: L('The far corner of the country: freight comes in for the people who live there, and the trip back south is long.', 'Дальний угол страны: груз едет для жителей, а путь обратно на юг долгий.', "Mamlakatning chekka burchagi: yuk aholi uchun keladi, janubga qaytish yo'li esa uzoq."),
    inbound: L('Groceries, retail goods, building materials.', 'Продукты, товары для магазинов, стройматериалы.', "Oziq-ovqat, do'kon mollari, qurilish materiallari."),
    good: L('Summer (tourism and building). In winter, price runs north of Concord, NH as premium only.', 'Лето (туризм и стройка). Зимой рейсы севернее Конкорда (Нью-Гэмпшир) — только по высокой ставке.', "Yoz (turizm va qurilish). Qishda Konkord (Nyu-Gempshir)dan shimolga reyslar faqat yuqori stavkada.") },
  { id: 'burlington', exits: [['albany', 155]],
    why: L('A small state with little industry, away from the main freight corridors.', 'Маленький штат с небольшой промышленностью, вдали от главных грузовых коридоров.', "Asosiy yuk yo'laklaridan uzoqda, sanoati kam kichik shtat."),
    inbound: L('Groceries, retail goods, fuel.', 'Продукты, товары, топливо.', "Oziq-ovqat, mollar, yoqilg'i."),
    good: L('Summer and early fall.', 'Лето и начало осени.', "Yoz va kuz boshi.") },
  { id: 'cody', exits: [['slc', 430], ['denver', 460]],
    why: L('Few people and long distances away from I-80. There are not enough shippers to fill the trucks that come in.', 'Мало людей и большие расстояния вдали от I-80. Отправителей не хватает, чтобы загрузить приехавшие машины.', "I-80 dan uzoqda kam aholi va katta masofalar. Kelgan mashinalarni to'ldirish uchun jo'natuvchilar yetarli emas."),
    inbound: L('Groceries, fuel, building materials, supplies for ranches.', 'Продукты, топливо, стройматериалы, снабжение ранчо.', "Oziq-ovqat, yoqilg'i, qurilish materiallari, ranchlar uchun ta'minot."),
    good: L('Summer; winter adds snow and closed roads.', 'Лето; зимой добавляются снег и закрытые дороги.', "Yoz; qishda qor va yopiq yo'llar qo'shiladi.") },
  { id: 'myrtle', exits: [['charlotte', 190]],
    why: L('A beach resort: hotels and restaurants need a lot, but almost nothing is made there.', 'Пляжный курорт: отелям и ресторанам нужно много, а производится там почти ничего.', "Plyaj kurorti: mehmonxona va restoranlarga ko'p narsa kerak, lekin u yerda deyarli hech narsa ishlab chiqarilmaydi."),
    inbound: L('Food and drink, retail goods, building materials.', 'Еда и напитки, товары, стройматериалы.', "Oziq-ovqat va ichimliklar, mollar, qurilish materiallari."),
    good: L('No good season for outbound; treat every trip there as one-way.', 'Хорошего сезона для выхода нет; считайте каждый рейс туда как в одну сторону.', "Chiqish uchun yaxshi mavsum yo'q; u yerga har bir reysni bir tomonlama deb hisoblang.") },
];

/** Example trips for the round-trip calculator. Rates are illustrative, not market quotes. */
export const PRESETS = [
  { id: 'strong', name: L('Strong lane: Chicago ⇄ Atlanta', 'Сильное направление: Чикаго ⇄ Атланта', "Kuchli yo'nalish: Chikago ⇄ Atlanta"), in: { mi: 720, rate: 2.3 }, dh: 25, out: { mi: 720, rate: 2.2 } },
  { id: 'florida', name: L('Into a dead zone: Atlanta → Miami in August', 'В мёртвую зону: Атланта → Майами в августе', "O'lik zonaga: Atlanta → Mayami avgustda"), in: { mi: 660, rate: 2.6 }, dh: 345, out: { mi: 345, rate: 2.1 } },
  { id: 'vegas', name: L('Dallas → Las Vegas, reload in Los Angeles', 'Даллас → Лас-Вегас, обратно из Лос-Анджелеса', "Dallas → Las-Vegas, qaytish Los-Anjelesdan"), in: { mi: 1230, rate: 2.2 }, dh: 270, out: { mi: 1440, rate: 2.0 } },
  { id: 'bakken', name: L('Bakken loop: Minneapolis → Williston → Fargo', 'Круг Баккен: Миннеаполис → Уиллистон → Фарго', "Bakken aylanasi: Minneapolis → Uilliston → Fargo"), in: { mi: 620, rate: 3.0 }, dh: 360, out: { mi: 235, rate: 2.4 } },
];

export const TEXT = {
  en: {
    badge: 'Tools', title: 'Freight regions & dead zones',
    lead: 'Where loads are easy to find, where trucks get stuck, and how dispatchers plan trips so the truck never sits empty in the wrong place.',
    facts: ['6 freight regions in the lower 48', 'Dead zone = freight in, little out', 'Outbound changes month by month', 'Plan the way out before going in'],
    nav: { what: 'What is a dead zone', regions: 'Regions map', months: 'Month by month', dead: 'Dead zones & exits', calc: 'Round-trip calculator', plan: 'Dispatcher playbook' },
    whatTitle: 'What is a dead zone?',
    whatLead: 'Freight follows production. A truck that delivers to a place where little is produced has trouble finding its next load.',
    concepts: [
      { k: 'in', t: 'Inbound vs outbound', d: 'Every market has loads coming in and loads going out. Cities with factories, farms, ports and warehouses ship a lot out. Places with many people or tourists but little industry mostly receive.' },
      { k: 'dead', t: 'Dead zone', d: 'An area where far more freight comes in than goes out. Also called a "freight black hole" or "backhaul trap". Trucks pile up, outbound rates fall, and drivers wait days or leave empty.' },
      { k: 'dh', t: 'Deadhead', d: 'Driving with an empty trailer to the next pickup. You pay for fuel, tyres and time but earn nothing. US trucks typically run 15–20% of their miles empty; dead zones push this much higher.' },
      { k: 'lt', t: 'Load-to-truck ratio', d: 'Loads posted on a load board divided by trucks posted in the same area. A high ratio means shippers compete for trucks (rates go up); a low ratio means trucks compete for loads (a dead zone).' },
    ],
    whyRate: 'This is why a load into Florida or Las Vegas often pays more per mile than the trip out: the broker knows the truck will struggle to leave. A good dispatcher judges the whole round trip, never one leg.',
    regionsTitle: 'The six freight regions',
    regionsLead: 'Click a region or a state on the map. Dark dots are strong hubs, white dots are mixed markets, red rings are dead zones.',
    showNames: 'Show city names', corridors: 'Main corridors', strongTitle: 'Strong markets', deadTitle: 'Dead zones', tipsTitle: 'Dispatcher tips', states: 'States',
    hub: 'Strong hub', mixed: 'Mixed market', deadPin: 'Dead zone', pickRegion: 'Pick a region',
    monthsTitle: 'Outbound strength month by month',
    monthsLead: 'Drag the slider or press play. States change colour with the seasons: produce, harvest, holidays and winter all move freight around the country.',
    play: 'Play', pause: 'Pause', moving: 'What moves this month', clickState: 'Click a state to see its rating this month.', noData: 'Alaska and Hawaii move most freight by ship and barge and are not rated here.',
    monthNote: 'Ratings show a typical year. Real conditions change every week: check today’s load-to-truck ratio on your load board before you book.',
    deadTitle2: 'Dead zones and the way out',
    deadLead: 'Pick a dead zone to see why it is dead, what comes in, and how far it is to the nearest market where you can reload.',
    why: 'Why it is dead', inbound: 'What comes in', exits: 'Nearest reloads', good: 'Better times', mi: 'mi', approx: 'about',
    calcTitle: 'Round-trip calculator',
    calcLead: 'A load into a dead zone only makes sense if the whole trip pays. Enter the load in, the empty miles to the next market, and the load out.',
    presets: 'Examples', legIn: 'Load in', legOut: 'Load out', miles: 'Loaded miles', rate: 'Rate, $/mile', dh: 'Empty miles to reload', cost: 'Your cost, $/mile', target: 'Target, $ per mile driven',
    revenue: 'Revenue', allMiles: 'all miles', rpm: 'Per mile driven', profit: 'Profit', deadPct: 'Empty miles', needIn: 'Rate needed on the load in to reach your target',
    calcNote: 'Example rates are for learning only, not market quotes. Real spot rates change daily.',
    planTitle: 'Dispatcher playbook',
    plan: [
      'Judge the round trip. Add the load in, the empty miles and the load out, then divide by all miles driven.',
      'Find the reload first. Before accepting a load into a weak market, check the load board near the delivery for outbound loads on the right day.',
      'Charge for the way out. Ask a higher rate into dead zones; if the broker will not pay, let another truck take it.',
      'Plan loops, not lines. Chain loads so each delivery puts the truck in a strong market (Bakken: Minneapolis → Williston → Fargo → Minneapolis).',
      'Deadhead on purpose. Driving 150–250 empty miles to a strong hub often beats a cheap local load that leaves you in another weak spot.',
      'Follow the seasons. Produce, harvest and holiday imports move the good freight around the country; be where it is.',
      'Match the trailer to the market. A dead zone for dry vans can be busy for reefers or flatbeds in season.',
      'Watch the weather. Winter in the mountains and hurricanes on the Gulf can trap a truck in a weak market for days.',
    ],
    glossTitle: 'Key terms',
    gloss: [
      ['Headhaul', 'The direction where freight is plentiful and rates are high, e.g. out of Chicago or Los Angeles.'],
      ['Backhaul', 'The return trip from a weaker market, usually at a lower rate.'],
      ['Reload', 'The next load picked up near where you delivered.'],
      ['Hot market', 'An area where loads outnumber trucks right now; load boards mark them on their market maps.'],
      ['Transit freight', 'Loads that only pass through a region, like most freight in the Mountain West.'],
      ['Spot rate', 'The price of a single load booked today on the open market.'],
      ['RPM', 'Revenue per mile. Count all miles driven, empty ones too.'],
      ['Lane', 'A regular origin-to-destination route, e.g. Dallas → Atlanta.'],
    ],
    checkTitle: 'How to check the market today',
    check: ['Load-to-truck ratio and market maps on DAT or Truckstop: high is good for outbound.', 'Number of loads posted near the delivery for the next 1–2 days.', 'Ask the broker if they have a reload out of the delivery area.', 'Weather and road closures on the way out.'],
    testTitle: 'Test yourself', testLead: 'Eight questions on regions, dead zones, deadhead and planning the way out.', testBtn: 'Take the test',
    sources: 'Sources: dispatcher market guides (thecarrierinfo.com, truckdispatchexperts.com), DAT market reports. Regional ratings show a typical year and are not live data.',
  },
  ru: {
    badge: 'Инструменты', title: 'Грузовые регионы и мёртвые зоны',
    lead: 'Где грузы найти легко, где машины застревают, и как диспетчеры планируют рейсы, чтобы грузовик не стоял пустым не в том месте.',
    facts: ['6 грузовых регионов на континенте', 'Мёртвая зона: внутрь много, наружу мало', 'Выход меняется от месяца к месяцу', 'Сначала план выезда, потом заезд'],
    nav: { what: 'Что такое мёртвая зона', regions: 'Карта регионов', months: 'По месяцам', dead: 'Мёртвые зоны и выезд', calc: 'Калькулятор круга', plan: 'Правила диспетчера' },
    whatTitle: 'Что такое мёртвая зона?',
    whatLead: 'Груз идёт за производством. Машина, доставившая груз туда, где мало что производят, с трудом находит следующий.',
    concepts: [
      { k: 'in', t: 'Входящий и исходящий груз', d: 'На каждом рынке есть грузы внутрь и наружу. Города с заводами, фермами, портами и складами много отправляют. Места, где много людей или туристов, но мало промышленности, в основном получают.' },
      { k: 'dead', t: 'Мёртвая зона', d: 'Район, куда груза приходит гораздо больше, чем уходит. Ещё говорят «грузовая чёрная дыра» или «ловушка обратного рейса». Машины скапливаются, ставки на выход падают, водители ждут днями или уезжают пустыми.' },
      { k: 'dh', t: 'Дедхед (порожний пробег)', d: 'Езда с пустым прицепом до следующей погрузки. Вы платите за топливо, шины и время, но не зарабатываете. Грузовики США обычно едут пустыми 15–20% миль; в мёртвых зонах гораздо больше.' },
      { k: 'lt', t: 'Соотношение грузов и машин', d: 'Число грузов на бирже, делённое на число свободных машин в том же районе. Высокое — отправители борются за машины (ставки растут); низкое — машины борются за грузы (мёртвая зона).' },
    ],
    whyRate: 'Поэтому груз во Флориду или Лас-Вегас часто платит больше за милю, чем рейс оттуда: брокер знает, что машине будет трудно уехать. Хороший диспетчер оценивает весь круг, а не одно плечо.',
    regionsTitle: 'Шесть грузовых регионов',
    regionsLead: 'Нажмите на регион или штат на карте. Тёмные точки — сильные хабы, белые — смешанные рынки, красные кольца — мёртвые зоны.',
    showNames: 'Показать названия городов', corridors: 'Главные коридоры', strongTitle: 'Сильные рынки', deadTitle: 'Мёртвые зоны', tipsTitle: 'Советы диспетчеру', states: 'Штаты',
    hub: 'Сильный хаб', mixed: 'Смешанный рынок', deadPin: 'Мёртвая зона', pickRegion: 'Выберите регион',
    monthsTitle: 'Сила выхода по месяцам',
    monthsLead: 'Двигайте ползунок или нажмите «Пуск». Штаты меняют цвет по сезонам: урожай, уборочная, праздники и зима перемещают грузы по стране.',
    play: 'Пуск', pause: 'Пауза', moving: 'Что едет в этом месяце', clickState: 'Нажмите на штат, чтобы увидеть его оценку в этом месяце.', noData: 'Аляска и Гавайи возят большую часть грузов морем и баржами и здесь не оцениваются.',
    monthNote: 'Оценки показывают типичный год. Реальная ситуация меняется каждую неделю: перед бронированием проверьте сегодняшнее соотношение грузов и машин на бирже.',
    deadTitle2: 'Мёртвые зоны и выезд из них',
    deadLead: 'Выберите мёртвую зону: почему она мёртвая, что туда везут и как далеко до ближайшего рынка, где можно загрузиться.',
    why: 'Почему мёртвая', inbound: 'Что туда везут', exits: 'Ближайшая загрузка', good: 'Лучшее время', mi: 'миль', approx: 'около',
    calcTitle: 'Калькулятор круга',
    calcLead: 'Груз в мёртвую зону имеет смысл, только если окупается весь рейс. Введите груз туда, пустые мили до следующего рынка и груз обратно.',
    presets: 'Примеры', legIn: 'Груз туда', legOut: 'Груз обратно', miles: 'Мили с грузом', rate: 'Ставка, $/миля', dh: 'Пустые мили до загрузки', cost: 'Ваши расходы, $/миля', target: 'Цель, $ за пройденную милю',
    revenue: 'Выручка', allMiles: 'всего миль', rpm: 'За пройденную милю', profit: 'Прибыль', deadPct: 'Пустые мили', needIn: 'Ставка на груз туда, нужная для вашей цели',
    calcNote: 'Ставки в примерах учебные, это не рыночные котировки. Реальные спотовые ставки меняются каждый день.',
    planTitle: 'Правила диспетчера',
    plan: [
      'Считайте весь круг. Сложите груз туда, пустые мили и груз обратно и разделите на все пройденные мили.',
      'Сначала найдите обратный груз. Прежде чем брать груз на слабый рынок, проверьте на бирже грузы из района доставки на нужный день.',
      'Берите плату за выезд. Просите более высокую ставку в мёртвые зоны; если брокер не платит, пусть везёт другая машина.',
      'Планируйте круги, а не линии. Связывайте грузы так, чтобы каждая доставка ставила машину на сильный рынок (Баккен: Миннеаполис → Уиллистон → Фарго → Миннеаполис).',
      'Порожний пробег — осознанно. Проехать 150–250 пустых миль до сильного хаба часто выгоднее дешёвого местного груза, который оставит вас в другом слабом месте.',
      'Следите за сезонами. Урожай, уборочная и праздничный импорт перемещают хорошие грузы по стране; будьте там, где они.',
      'Подбирайте прицеп под рынок. Мёртвая зона для dry van в сезон может быть оживлённой для рефрижераторов или флэтбедов.',
      'Следите за погодой. Зима в горах и ураганы на побережье залива могут запереть машину на слабом рынке на несколько дней.',
    ],
    glossTitle: 'Ключевые термины',
    gloss: [
      ['Headhaul', 'Направление, где груза много и ставки высокие, например из Чикаго или Лос-Анджелеса.'],
      ['Backhaul', 'Обратный рейс со слабого рынка, обычно по более низкой ставке.'],
      ['Reload', 'Следующий груз, взятый рядом с местом доставки.'],
      ['Hot market', 'Район, где сейчас грузов больше, чем машин; биржи отмечают их на картах рынка.'],
      ['Transit freight', 'Транзитный груз, который только проезжает регион, как большая часть грузов на Горном Западе.'],
      ['Spot rate', 'Цена разового груза, забронированного сегодня на открытом рынке.'],
      ['RPM', 'Выручка за милю. Считайте все пройденные мили, пустые тоже.'],
      ['Lane', 'Постоянное направление от точки до точки, например Даллас → Атланта.'],
    ],
    checkTitle: 'Как проверить рынок сегодня',
    check: ['Соотношение грузов и машин и карты рынка на DAT или Truckstop: высокое — хорошо для выезда.', 'Сколько грузов выставлено рядом с местом доставки на ближайшие 1–2 дня.', 'Спросите брокера, есть ли у него обратный груз из района доставки.', 'Погода и закрытия дорог на пути выезда.'],
    testTitle: 'Проверьте себя', testLead: 'Восемь вопросов о регионах, мёртвых зонах, порожнем пробеге и планировании выезда.', testBtn: 'Пройти тест',
    sources: 'Источники: рыночные гайды для диспетчеров (thecarrierinfo.com, truckdispatchexperts.com), отчёты DAT. Оценки регионов показывают типичный год, это не данные в реальном времени.',
  },
  uz: {
    badge: 'Vositalar', title: "Yuk hududlari va o'lik zonalar",
    lead: "Yukni qayerda topish oson, mashinalar qayerda qolib ketadi va dispetcherlar mashina noto'g'ri joyda bo'sh turmasligi uchun reyslarni qanday rejalashtiradi.",
    facts: ["Materikda 6 ta yuk hududi", "O'lik zona: kirish ko'p, chiqish kam", "Chiqish oydan oyga o'zgaradi", "Kirishdan oldin chiqishni rejalang"],
    nav: { what: "O'lik zona nima", regions: 'Hududlar xaritasi', months: "Oylar bo'yicha", dead: "O'lik zonalar va chiqish", calc: 'Aylana kalkulyatori', plan: 'Dispetcher qoidalari' },
    whatTitle: "O'lik zona nima?",
    whatLead: "Yuk ishlab chiqarish ortidan boradi. Kam narsa ishlab chiqariladigan joyga yuk yetkazgan mashina keyingi yukni qiyinchilik bilan topadi.",
    concepts: [
      { k: 'in', t: 'Kiruvchi va chiquvchi yuk', d: "Har bir bozorda kiruvchi va chiquvchi yuklar bor. Zavodlar, fermalar, portlar va omborlari bor shaharlar ko'p jo'natadi. Odam yoki sayyoh ko'p, lekin sanoat kam joylar asosan qabul qiladi." },
      { k: 'dead', t: "O'lik zona", d: "Chiqqanidan ancha ko'p yuk kiradigan hudud. «Yuk qora tuynugi» yoki «qaytish tuzog'i» ham deyiladi. Mashinalar to'planadi, chiqish stavkalari tushadi, haydovchilar kunlab kutadi yoki bo'sh ketadi." },
      { k: 'dh', t: 'Dedxed (bo\'sh yurish)', d: "Keyingi yuklashga bo'sh tirkama bilan yurish. Yoqilg'i, shina va vaqtga to'laysiz, lekin pul topmaysiz. AQSh yuk mashinalari odatda millarning 15–20% ini bo'sh yuradi; o'lik zonalarda ancha ko'proq." },
      { k: 'lt', t: 'Yuk va mashina nisbati', d: "Birjadagi yuklar soni o'sha hududdagi bo'sh mashinalar soniga bo'linadi. Yuqori — jo'natuvchilar mashina uchun kurashadi (stavka o'sadi); past — mashinalar yuk uchun kurashadi (o'lik zona)." },
    ],
    whyRate: "Shuning uchun Florida yoki Las-Vegasga yuk ko'pincha u yerdan chiqishdan ko'ra milga ko'proq to'laydi: broker mashina chiqib ketishi qiyin bo'lishini biladi. Yaxshi dispetcher bitta yo'nalishni emas, butun aylanani baholaydi.",
    regionsTitle: 'Olti yuk hududi',
    regionsLead: "Xaritadagi hudud yoki shtatni bosing. To'q nuqtalar — kuchli markazlar, oq nuqtalar — aralash bozorlar, qizil halqalar — o'lik zonalar.",
    showNames: "Shahar nomlarini ko'rsatish", corridors: "Asosiy yo'laklar", strongTitle: 'Kuchli bozorlar', deadTitle: "O'lik zonalar", tipsTitle: 'Dispetcherga maslahatlar', states: 'Shtatlar',
    hub: 'Kuchli markaz', mixed: 'Aralash bozor', deadPin: "O'lik zona", pickRegion: 'Hududni tanlang',
    monthsTitle: "Oylar bo'yicha chiqish kuchi",
    monthsLead: "Slayderni suring yoki «Boshlash»ni bosing. Shtatlar mavsumga qarab rangini o'zgartiradi: hosil, yig'im, bayramlar va qish yukni mamlakat bo'ylab ko'chiradi.",
    play: 'Boshlash', pause: "To'xtatish", moving: 'Bu oyda nima yuradi', clickState: "Bu oydagi bahosini ko'rish uchun shtatni bosing.", noData: "Alyaska va Gavayi yukning ko'p qismini kema va barjada tashiydi, bu yerda baholanmaydi.",
    monthNote: "Baholar odatiy yilni ko'rsatadi. Haqiqiy holat har hafta o'zgaradi: band qilishdan oldin birjada bugungi yuk va mashina nisbatini tekshiring.",
    deadTitle2: "O'lik zonalar va ulardan chiqish",
    deadLead: "O'lik zonani tanlang: nega u o'lik, u yerga nima keladi va qayta yuklanish mumkin bo'lgan eng yaqin bozor qancha uzoqda.",
    why: "Nega o'lik", inbound: 'U yerga nima keladi', exits: 'Eng yaqin yuklanish joyi', good: 'Yaxshiroq vaqt', mi: 'mil', approx: 'taxminan',
    calcTitle: 'Aylana kalkulyatori',
    calcLead: "O'lik zonaga yuk faqat butun reys o'zini oqlasa ma'noli. Borish yukini, keyingi bozorgacha bo'sh millarni va qaytish yukini kiriting.",
    presets: 'Misollar', legIn: 'Borish yuki', legOut: 'Qaytish yuki', miles: 'Yukli millar', rate: 'Stavka, $/mil', dh: "Yuklanishgacha bo'sh millar", cost: 'Xarajatingiz, $/mil', target: "Maqsad, yurilgan milga $",
    revenue: 'Daromad', allMiles: 'jami mil', rpm: 'Yurilgan milga', profit: 'Foyda', deadPct: "Bo'sh millar", needIn: 'Maqsadga yetish uchun borish yukiga kerakli stavka',
    calcNote: "Misollardagi stavkalar o'quv uchun, bozor narxi emas. Haqiqiy spot stavkalar har kuni o'zgaradi.",
    planTitle: 'Dispetcher qoidalari',
    plan: [
      "Butun aylanani hisoblang. Borish yuki, bo'sh millar va qaytish yukini qo'shing va barcha yurilgan millarga bo'ling.",
      "Avval qaytish yukini toping. Kuchsiz bozorga yuk olishdan oldin birjada yetkazish joyi yaqinidan kerakli kunga chiquvchi yuklarni tekshiring.",
      "Chiqish uchun haq oling. O'lik zonalarga yuqoriroq stavka so'rang; broker to'lamasa, boshqa mashina olib borsin.",
      "Chiziq emas, aylana rejalang. Yuklarni har bir yetkazish mashinani kuchli bozorga qo'yadigan qilib bog'lang (Bakken: Minneapolis → Uilliston → Fargo → Minneapolis).",
      "Bo'sh yurishni ongli qiling. Kuchli markazga 150–250 mil bo'sh yurish sizni boshqa kuchsiz joyda qoldiradigan arzon mahalliy yukdan ko'pincha foydaliroq.",
      "Mavsumlarni kuzating. Hosil, yig'im va bayram importi yaxshi yuklarni mamlakat bo'ylab ko'chiradi; ular bor joyda bo'ling.",
      "Tirkamani bozorga moslang. Dry van uchun o'lik zona mavsumda reefer yoki flatbed uchun gavjum bo'lishi mumkin.",
      "Ob-havoni kuzating. Tog'dagi qish va ko'rfaz sohilidagi bo'ronlar mashinani kuchsiz bozorda bir necha kunga qamab qo'yishi mumkin.",
    ],
    glossTitle: 'Asosiy atamalar',
    gloss: [
      ['Headhaul', "Yuk ko'p va stavka yuqori yo'nalish, masalan Chikago yoki Los-Anjelesdan."],
      ['Backhaul', "Kuchsiz bozordan qaytish reysi, odatda pastroq stavkada."],
      ['Reload', "Yetkazilgan joy yaqinida olingan keyingi yuk."],
      ['Hot market', "Hozir yuk mashinadan ko'p bo'lgan hudud; birjalar ularni bozor xaritalarida belgilaydi."],
      ['Transit freight', "Hududdan faqat o'tib ketadigan yuk, Tog'li G'arbdagi ko'p yuklar kabi."],
      ['Spot rate', "Bugun ochiq bozorda band qilingan bitta yukning narxi."],
      ['RPM', "Milga daromad. Barcha yurilgan millarni, bo'shlarini ham hisoblang."],
      ['Lane', "Doimiy yo'nalish, masalan Dallas → Atlanta."],
    ],
    checkTitle: 'Bugungi bozorni qanday tekshirish mumkin',
    check: ["DAT yoki Truckstop'da yuk va mashina nisbati va bozor xaritalari: yuqori — chiqish uchun yaxshi.", "Yetkazish joyi yaqinida keyingi 1–2 kunga nechta yuk joylangan.", "Brokerdan yetkazish hududidan qaytish yuki bormi, so'rang.", "Chiqish yo'lidagi ob-havo va yo'l yopilishlari."],
    testTitle: "O'zingizni sinang", testLead: "Hududlar, o'lik zonalar, bo'sh yurish va chiqishni rejalash bo'yicha sakkiz savol.", testBtn: 'Testni boshlash',
    sources: "Manbalar: dispetcherlar uchun bozor qo'llanmalari (thecarrierinfo.com, truckdispatchexperts.com), DAT hisobotlari. Hudud baholari odatiy yilni ko'rsatadi, real vaqt ma'lumoti emas.",
  },
};

/** Plain-text passages for the site assistant: [title, text, keys]. */
export function freightPlainText(lang) {
  const t = TEXT[lang] || TEXT.en;
  const pick = (o) => o[lang] || o.en;
  const out = [
    [t.whatTitle, `${t.whatLead}\n${t.concepts.map((c) => `${c.t}: ${c.d}`).join('\n')}\n${t.whyRate}`, 'dead zone dead zones deadhead backhaul black hole load-to-truck мёртвая зона мертвые зоны порожний o\'lik zona'],
    ...REGIONS.map((r) => [`${pick(r.name)}`, `${pick(r.summary)}\n${t.strongTitle}: ${pick(r.strong)}\n${t.deadTitle}: ${pick(r.dead)}\n${t.corridors}: ${r.corridors}\n${t.tipsTitle}: ${(r.tips[lang] || r.tips.en).join(' ')}`, `region regions dead zone ${r.states.join(' ').toLowerCase()} регион hudud`]),
    [t.deadTitle2, DEAD_ZONES.map((z) => `${pick(CITIES[z.id].name)}: ${pick(z.why)} ${t.inbound}: ${pick(z.inbound)} ${t.exits}: ${z.exits.map(([c, mi]) => `${pick(CITIES[c].name)} ≈${mi} ${t.mi}`).join(', ')}. ${t.good}: ${pick(z.good)}`).join('\n'), 'dead zone miami florida las vegas williston bakken permian midland maine vermont wyoming myrtle exit'],
    [t.monthsTitle, SEASON_EVENTS.map((e) => `${MONTHS[lang][e.from]}–${MONTHS[lang][e.to]}: ${pick(e.t)}. ${pick(e.d)}`).join('\n'), 'season seasonal produce harvest month сезон урожай mavsum hosil'],
    [t.planTitle, `${t.plan.join('\n')}\n${t.checkTitle}: ${t.check.join(' ')}`, 'dispatcher plan reload round trip strategy'],
  ];
  return out;
}
