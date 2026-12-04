/**
 * Game text in English, Russian and Uzbek. The game is written in English; `tr()` turns any English
 * string it shows into the chosen language: exact phrases from the dictionary, messages with numbers
 * or names through patterns, and "a · b · c" lines part by part. Place, road and company names stay
 * in English, as they appear on real signs.
 *
 * The language is shared with the LogistMate website (the same 'lm-lang' setting).
 */
export type Lang = 'en' | 'ru' | 'uz';

const KEY = 'lm-lang';
let lang: Lang = (() => {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'ru' || v === 'uz' || v === 'en') return v;
  } catch { /* storage blocked */ }
  return 'en';
})();
const listeners = new Set<() => void>();

export const getLang = (): Lang => lang;

export function setLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  cache.clear();
  try { localStorage.setItem(KEY, next); } catch { /* this session only */ }
  listeners.forEach((f) => f());
}

export function onLangChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

// The website's language switch, changed in another tab or the page around the game.
try {
  addEventListener('storage', (e) => {
    if (e.key === KEY && (e.newValue === 'en' || e.newValue === 'ru' || e.newValue === 'uz')) setLang(e.newValue);
  });
} catch { /* no window (tests) */ }

type Pair = [ru: string, uz: string];

/** Exact phrases. */
const WORDS: Record<string, Pair> = {
  // Title screen and menus
  'Trucking simulator': ['Симулятор грузоперевозок', 'Yuk tashish simulyatori'],
  'LONG HAUL': ['LONG HAUL', 'LONG HAUL'],
  'Haul real freight across Colorado. Plan the route, follow the rules of the road, deliver on time.': ['Возите настоящие грузы по Колорадо. Планируйте маршрут, соблюдайте правила дорожного движения, доставляйте вовремя.', "Kolorado bo'ylab haqiqiy yuklarni tashing. Marshrutni rejalang, yo'l qoidalariga rioya qiling, o'z vaqtida yetkazing."],
  'Learn to run real freight: plan the route, obey the rules of the road and deliver on time.': ['Учитесь возить настоящие грузы: планируйте маршрут, соблюдайте правила и доставляйте вовремя.', "Haqiqiy yuk tashishni o'rganing: marshrutni rejalang, qoidalarga rioya qiling va o'z vaqtida yetkazing."],
  'American trucking · logistics training': ['Американские грузоперевозки · обучение логистике', "Amerika yuk tashish · logistika ta'limi"],
  'Start career': ['Начать карьеру', 'Karyerani boshlash'],
  'Continue career': ['Продолжить карьеру', 'Karyerani davom ettirish'],
  'Your first load is waiting': ['Ваш первый груз ждёт', 'Birinchi yukingiz kutmoqda'],
  'Job board': ['Биржа грузов', 'Buyurtmalar taxtasi'],
  'Pick a load from the freight market': ['Выберите груз на рынке перевозок', 'Yuk bozoridan yuk tanlang'],
  'Garage': ['Гараж', 'Garaj'],
  'Free upgrades: engine, brakes, winter tyres': ['Бесплатные улучшения: двигатель, тормоза, зимние шины', 'Bepul yaxshilashlar: dvigatel, tormoz, qishki shinalar'],
  'Driving school': ['Автошкола', 'Haydovchilik maktabi'],
  'Rules of the road, hours of service, controls': ['Правила дорог, режим труда и отдыха, управление', "Yo'l qoidalari, ish va dam olish rejimi, boshqaruv"],
  'Settings': ['Настройки', 'Sozlamalar'],
  'Season, graphics quality and sound': ['Сезон, качество графики и звук', 'Fasl, grafika sifati va ovoz'],
  'Language, season, graphics and sound': ['Язык, сезон, графика и звук', 'Til, fasl, grafika va ovoz'],
  'or press Enter': ['или нажмите Enter', 'yoki Enter tugmasini bosing'],
  ' start  ·  ': [' старт  ·  ', ' boshlash  ·  '],
  ' controls': [' управление', ' boshqaruv'],
  'Loading Colorado…': ['Загружаем Колорадо…', 'Kolorado yuklanmoqda…'],
  'Driver': ['Водитель', 'Haydovchi'],
  'Driver tip': ['Совет водителю', 'Haydovchiga maslahat'],
  'Bank': ['Банк', 'Hisob'],
  'Bank balance': ['Баланс', 'Hisobdagi pul'],
  'Deliveries': ['Доставки', 'Yetkazishlar'],
  'Experience': ['Опыт', 'Tajriba'],
  'Close': ['Закрыть', 'Yopish'],
  'Your truck': ['Ваш грузовик', 'Yuk mashinangiz'],
  'Conventional sleeper tractor': ['Капотный тягач со спальником', 'Uxlash joyli kapotli tyagach'],
  '12-speed · air brakes · 200 gal tanks · governed at 85 mph': ['12 передач · пневмотормоза · баки 200 галлонов · ограничитель 85 миль/ч', "12 tezlik · havo tormozi · 200 gallonlik baklar · 85 mil/soat cheklagich"],
  'Engine remap': ['Чип-тюнинг двигателя', 'Dvigatel sozlamasi'],
  'Brake upgrade': ['Улучшение тормозов', 'Tormozni yaxshilash'],
  'Winter tyres': ['Зимние шины', 'Qishki shinalar'],
  'Fitted': ['Установлено', "O'rnatilgan"],
  'Maxed': ['Максимум', 'Maksimal'],
  'Fit · Free': ['Установить · Бесплатно', "O'rnatish · Bepul"],
  'Fitted in the garage': ['Установлено в гараже', "Garajda o'rnatildi"],
  'Fitted: far better grip on snow and ice': ['Установлены: гораздо лучше сцепление на снегу и льду', "O'rnatilgan: qor va muzda ancha yaxshi ilashish"],
  'Studded tyres for snow and the ice road': ['Шипованные шины для снега и ледовой дороги', "Qor va muz yo'li uchun tishli shinalar"],
  'Season': ['Сезон', 'Fasl'],
  'Auto': ['Авто', 'Avto'],
  'Summer': ['Лето', 'Yoz'],
  'Winter': ['Зима', 'Qish'],
  'Green country, open lakes and rivers': ['Зелёные просторы, открытые озёра и реки', "Yashil dalalar, ochiq ko'l va daryolar"],
  'Snow everywhere, frozen lakes, slippery roads': ['Снег повсюду, замёрзшие озёра, скользкие дороги', "Hamma joyda qor, muzlagan ko'llar, sirpanchiq yo'llar"],
  'Language': ['Язык', 'Til'],
  'Graphics quality': ['Качество графики', 'Grafika sifati'],
  'High': ['Высокое', 'Yuqori'],
  'Balanced': ['Сбалансированное', 'Muvozanatli'],
  'Performance': ['Производительность', 'Tezkor'],
  'Bloom, colour grading, sharp shadows': ['Свечение, цветокоррекция, чёткие тени', "Yorug'lik effekti, rang sozlash, aniq soyalar"],
  'Softer shadows, no post-processing': ['Мягкие тени, без постобработки', 'Yumshoq soyalar, qayta ishlovsiz'],
  'For older computers and phones': ['Для старых компьютеров и телефонов', 'Eski kompyuter va telefonlar uchun'],
  'Volume': ['Громкость', 'Ovoz balandligi'],
  'Speed limits in this game': ['Ограничения скорости в игре', "O'yindagi tezlik cheklovlari"],
  'Where': ['Где', 'Qayerda'],
  'Truck limit': ['Для грузовика', 'Yuk mashinasi uchun'],
  'Depot yards': ['Территории складов', 'Ombor hovlilari'],
  'City streets': ['Городские улицы', "Shahar ko'chalari"],
  'Interstates and highways': ['Межштатные трассы и шоссе', 'Shtatlararo magistral va avtomobil yollari'],
  'Interstates through the mountains': ['Межштатные трассы в горах', "Tog'lardagi shtatlararo magistrallar"],
  'Towns and mountain pass roads': ['Города и горные перевалы', "Shaharchalar va tog' dovonlari"],
  'Ice road': ['Ледовая дорога', "Muz yo'li"],
  'You are fined for': ['Штрафы за', 'Jarima solinadi'],
  'Running a red light': ['Проезд на красный', "Qizil chiroqdan o'tish"],
  'Turning without signalling': ['Поворот без сигнала', 'Signalsiz burilish'],
  'Speeding more than 10 mph over the limit (the first time is a warning)': ['Превышение скорости более чем на 10 миль/ч (в первый раз — предупреждение)', "Tezlikni 10 mil/soatdan ortiq oshirish (birinchi marta — ogohlantirish)"],
  'Driving on the pavement or the wrong side': ['Езда по тротуару или по встречной', "Trotuar yoki qarama-qarshi tomondan yurish"],
  'Hitting another vehicle ($250 plus damage)': ['Столкновение с другой машиной ($250 плюс ущерб)', "Boshqa mashinaga urilish ($250 va zarar)"],
  'Hours of service (US federal rules)': ['Режим труда и отдыха (федеральные правила США)', 'Ish va dam olish rejimi (AQSh federal qoidalari)'],
  'Delivering a load': ['Как доставить груз', 'Yukni yetkazish'],
  'Take a load on the job board.': ['Возьмите груз на бирже.', 'Buyurtmalar taxtasidan yuk oling.'],
  'Follow the GPS: arrows and the blue line on the map.': ['Следуйте GPS: стрелки и синяя линия на карте.', "GPS bo'yicha yuring: strelkalar va xaritadagi ko'k chiziq."],
  'Back into the numbered bay with the whole rig inside the lines.': ['Заедьте задом в пронумерованный док, весь автопоезд внутри линий.', "Raqamli joyga orqa bilan kiring, butun avtopoyezd chiziqlar ichida."],
  'Set the parking brake (Space) to finish the delivery.': ['Включите стояночный тормоз (Space), чтобы завершить доставку.', "Yetkazishni tugatish uchun to'xtash tormozini (Space) bosing."],
  'Controls': ['Управление', 'Boshqaruv'],
  'Key': ['Клавиша', 'Tugma'],
  'Action': ['Действие', 'Harakat'],
  'Press F1 or Esc to close': ['Нажмите F1 или Esc, чтобы закрыть', 'Yopish uchun F1 yoki Esc ni bosing'],
  'Paused': ['Пауза', 'Pauza'],
  'Resume': ['Продолжить', 'Davom etish'],
  'The road will wait.': ['Дорога подождёт.', "Yo'l kutib turadi."],
  'Turn your phone sideways to drive': ['Поверните телефон горизонтально', 'Haydash uchun telefonni yotqizing'],
  // Controls (key help)
  'Gas / brake (hold S when stopped to reverse)': ['Газ / тормоз (удерживайте S на месте для заднего хода)', "Gaz / tormoz (orqaga yurish uchun to'xtab S ni bosib turing)"],
  'Steer': ['Руль', 'Rul'],
  'Left / right indicator': ['Левый / правый поворотник', "Chap / o'ng burilish chirog'i"],
  'Hazard lights': ['Аварийка', 'Avariya chiroqlari'],
  'Parking brake on / off': ['Стояночный тормоз вкл / выкл', "To'xtash tormozi yoq / o'chir"],
  'Engine brake on / off': ['Моторный тормоз вкл / выкл', "Dvigatel tormozi yoq / o'chir"],
  'Automatic / manual gearbox': ['Автомат / механика', 'Avtomat / mexanika'],
  'Shift up / down (manual)': ['Передача вверх / вниз (механика)', 'Uzatmani oshirish / pasaytirish (mexanika)'],
  'Headlights: off, dipped, main beam': ['Фары: выкл, ближний, дальний', "Faralar: o'chiq, yaqin, uzoq"],
  'Mirrors on / off': ['Зеркала вкл / выкл', "Oynalar yoq / o'chir"],
  'Camera: chase, cab, high': ['Камера: сзади, из кабины, сверху', 'Kamera: orqadan, kabinadan, yuqoridan'],
  'Horn': ['Гудок', 'Signal'],
  'Hold at a truck-stop pump to refuel': ['Удерживайте у колонки, чтобы заправиться', "Yoqilg'i quyish uchun kolonka yonida bosib turing"],
  'Recover the truck onto the road': ['Вернуть грузовик на дорогу', "Yuk mashinasini yo'lga qaytarish"],
  'Choose another load (press twice)': ['Выбрать другой груз (нажмите дважды)', 'Boshqa yuk tanlash (ikki marta bosing)'],
  'Engine sound on or off': ['Звук двигателя вкл или выкл', "Dvigatel ovozi yoq yoki o'chir"],
  'Driving assist: cruise → follow speed limit → autopilot (highways) → off': ['Ассистент: круиз → по ограничению → автопилот (трассы) → выкл', "Yordamchi: kruiz → cheklov bo'yicha → avtopilot (magistral) → o'chiq"],
  'Sound on / off': ['Звук вкл / выкл', "Ovoz yoq / o'chir"],
  'Volume down / up': ['Громкость тише / громче', 'Ovoz past / baland'],
  'Pause': ['Пауза', 'Pauza'],
  // HUD
  'Deliver to': ['Доставить в', 'Yetkazish joyi'],
  'Pick up': ['Забрать', 'Olish'],
  'Pick up at': ['Забрать в', 'Olish joyi'],
  'Fuel': ['Топливо', "Yoqilg'i"],
  'Damage': ['Повреждения', 'Shikast'],
  'Cargo': ['Груз', 'Yuk'],
  'Trailer': ['Прицеп', 'Tirkama'],
  'Distance': ['Расстояние', 'Masofa'],
  'Pays': ['Оплата', "To'lov"],
  'Deliver within': ['Доставить за', 'Yetkazish muddati'],
  'Available loads': ['Доступные грузы', 'Mavjud yuklar'],
  'Tap a load to take it': ['Нажмите на груз, чтобы взять его', 'Yukni olish uchun ustiga bosing'],
  '↻ Show other loads': ['↻ Показать другие грузы', "↻ Boshqa yuklarni ko'rsatish"],
  'New loads posted': ['Опубликованы новые грузы', "Yangi yuklar e'lon qilindi"],
  'Delivery complete!': ['Доставка выполнена!', 'Yetkazish bajarildi!'],
  'Delivered, but late': ['Доставлено, но с опозданием', 'Yetkazildi, lekin kechikib'],
  'Delivered to': ['Доставлено в', 'Yetkazildi'],
  'Job pay': ['Оплата рейса', "Reys to'lovi"],
  'Late penalty': ['Штраф за опоздание', 'Kechikish jarimasi'],
  'Truck repair': ['Ремонт грузовика', "Yuk mashinasini ta'mirlash"],
  'Time taken': ['Время в пути', "Yo'lda o'tgan vaqt"],
  'You earned': ['Вы заработали', 'Siz ishladingiz'],
  'Back to the job board': ['Назад к бирже грузов', 'Buyurtmalar taxtasiga qaytish'],
  'Start your shift': ['Начать смену', 'Smenani boshlash'],
  'Clear': ['Ясно', 'Ochiq'],
  'Clear night': ['Ясная ночь', 'Ochiq tun'],
  'Overcast': ['Пасмурно', 'Bulutli'],
  'Rain': ['Дождь', "Yomg'ir"],
  'Snow': ['Снег', 'Qor'],
  'Frosty': ['Морозно', 'Sovuq'],
  'FOLLOW LIMIT': ['ПО ОГРАНИЧЕНИЮ', "CHEKLOV BO'YICHA"],
  'AUTOPILOT': ['АВТОПИЛОТ', 'AVTOPILOT'],
  'auto': ['авто', 'avto'],
  'manual': ['механика', 'mexanika'],
  'mph': ['миль/ч', 'mil/soat'],
  'Off road': ['Вне дороги', "Yo'ldan tashqarida"],
  'off the highway': ['вне трассы', 'magistraldan tashqarida'],
  'junction ahead': ['впереди развязка', 'oldinda chorraha'],
  'City': ['Город', 'Shahar'],
  'City centre': ['Центр города', 'Shahar markazi'],
  'Hazards': ['Аварийка', 'Avariya'],
  'Headlights': ['Фары', 'Faralar'],
  'Engine brake': ['Моторный тормоз', 'Dvigatel tormozi'],
  'Parking brake': ['Стояночный тормоз', "To'xtash tormozi"],
  'Mirrors': ['Зеркала', 'Oynalar'],
  'Camera': ['Камера', 'Kamera'],
  'Air': ['Воздух', 'Havo'],
  'Top gear': ['Высшая передача', 'Eng yuqori uzatma'],
  'Choose another load': ['Выбрать другой груз', 'Boshqa yuk tanlash'],
  'Recover onto the road': ['Вернуться на дорогу', "Yo'lga qaytish"],
  'Hold at a pump to refuel': ['Удерживайте у колонки для заправки', "Kolonkada bosib turing — yoqilg'i quyiladi"],
  'Cruise, speed limit, autopilot': ['Круиз, ограничение, автопилот', 'Kruiz, cheklov, avtopilot'],
  'Tilt: on': ['Наклон: вкл', 'Egish: yoqilgan'],
  'Tilt: off': ['Наклон: выкл', "Egish: o'chiq"],
  'Tilt: blocked': ['Наклон: заблокирован', 'Egish: bloklangan'],
  'you are steering': ['вы рулите', 'siz boshqaryapsiz'],
  'Press ': ['Нажмите ', 'Bosing: '],
  ' for controls': [' — управление', ' — boshqaruv'],
  ' for all controls': [' — всё управление', ' — barcha boshqaruv'],
  ' to take a load · ': [', чтобы взять груз · ', ' — yuk olish · '],
  'Drag the wheel or turn Tilt on to steer · hold GAS and BRAKE (hold BRAKE when stopped to reverse) · P parking brake · EB engine brake · ↺ back onto the road · 📋 choose another load': ['Крутите руль или включите наклон · удерживайте ГАЗ и ТОРМОЗ (ТОРМОЗ на месте — задний ход) · P стояночный тормоз · EB моторный тормоз · ↺ на дорогу · 📋 другой груз', "Rulni aylantiring yoki egishni yoqing · GAZ va TORMOZni bosib turing (to'xtab TORMOZ — orqaga) · P to'xtash tormozi · EB dvigatel tormozi · ↺ yo'lga qaytish · 📋 boshqa yuk"],
  // Toasts and prompts
  'Amber light: stop if you safely can': ['Жёлтый: остановитесь, если это безопасно', "Sariq chiroq: xavfsiz bo'lsa to'xtang"],
  'Red light: stop at the line': ['Красный: остановитесь у линии', "Qizil chiroq: chiziq oldida to'xtang"],
  'Keep to the right-hand side of the road': ['Держитесь правой стороны дороги', "Yo'lning o'ng tomonidan yuring"],
  'You are on the pavement!': ['Вы на тротуаре!', 'Siz trotuardasiz!'],
  'Ice road: 30 mph, no sudden braking or steering': ['Ледовая дорога: 30 миль/ч, без резких торможений и поворотов', "Muz yo'li: 30 mil/soat, keskin tormoz va burilishsiz"],
  'Snow on the road: take it slowly (winter tyres are free in the garage)': ['Снег на дороге: не спешите (зимние шины бесплатно в гараже)', "Yo'lda qor: sekin yuring (qishki shinalar garajda bepul)"],
  'Winter roads: braking takes longer (winter tyres are free in the garage)': ['Зимняя дорога: тормозной путь длиннее (зимние шины бесплатно в гараже)', "Qishki yo'l: tormoz yo'li uzunroq (qishki shinalar garajda bepul)"],
  'Bridge deck: it ices over first, ease off': ['Мост обледеневает первым, сбавьте скорость', "Ko'prik birinchi muzlaydi, sekinlang"],
  'Sliding on the ice! Ease off': ['Занос на льду! Сбавьте скорость', 'Muzda sirpanyapsiz! Sekinlang'],
  'Too fast for this corner!': ['Слишком быстро для этого поворота!', 'Bu burilish uchun juda tez!'],
  'Hit the bridge rail!': ['Удар об ограждение моста!', "Ko'prik to'sig'iga urildingiz!"],
  'Serious crash!': ['Серьёзная авария!', "Jiddiy avariya!"],
  'Caused a collision': ['Стали причиной столкновения', "To'qnashuvga sabab bo'ldingiz"],
  'Ran a red light': ['Проезд на красный', "Qizil chiroqdan o'tdingiz"],
  'Drove on the pavement': ['Езда по тротуару', 'Trotuardan yurdingiz'],
  'Driving on the wrong side of the road': ['Езда по встречной полосе', "Qarama-qarshi tomondan yurish"],
  'Jack-knifed! Pull forward to straighten up': ['Складывание автопоезда! Проедьте вперёд, чтобы выпрямиться', "Avtopoyezd buklandi! To'g'rilash uchun oldinga yuring"],
  'Low air pressure: spring brakes applied': ['Низкое давление воздуха: сработали пружинные тормоза', 'Havo bosimi past: prujinali tormozlar ishladi'],
  'Parking brake applied while moving!': ['Стояночный тормоз на ходу!', "Harakatda to'xtash tormozi bosildi!"],
  'Scraping the wall: back up and swing wider': ['Трётесь о стену: сдайте назад и поворачивайте шире', "Devorga ishqalanyapsiz: orqaga yuring va kengroq buriling"],
  'Traffic is queuing behind you': ['Сзади собирается очередь', "Orqangizda tirbandlik yig'ilmoqda"],
  'Stop first to recover': ['Сначала остановитесь', "Avval to'xtang"],
  'Recovered onto the road': ['Возвращены на дорогу', "Yo'lga qaytarildingiz"],
  'Recovered in the yard': ['Возвращены во двор склада', 'Ombor hovlisiga qaytarildingiz'],
  'The truck is badly damaged: towed back to the depot': ['Грузовик сильно повреждён: отбуксирован на склад', 'Yuk mashinasi qattiq shikastlandi: omborga sudrab keltirildi'],
  'Roadside service delivered 40 gal of diesel: $350': ['Техпомощь привезла 40 галлонов дизеля: $350', "Yo'l xizmati 40 gallon dizel olib keldi: $350"],
  'Tanks are full': ['Баки полные', "Baklar to'la"],
  'Stop alongside a pump to refuel': ['Остановитесь у колонки для заправки', "Yoqilg'i quyish uchun kolonka yonida to'xtang"],
  'Load handed back: pick another': ['Груз возвращён: выберите другой', 'Yuk qaytarildi: boshqasini tanlang'],
  'Engine brake on': ['Моторный тормоз включён', 'Dvigatel tormozi yoqildi'],
  'Engine brake off': ['Моторный тормоз выключен', "Dvigatel tormozi o'chirildi"],
  'Automatic gearbox': ['Автоматическая коробка', 'Avtomat uzatmalar qutisi'],
  'Manual gearbox: Shift up, Z down': ['Механика: Shift вверх, Z вниз', 'Mexanika: Shift yuqoriga, Z pastga'],
  'Engine would over-rev': ['Двигатель уйдёт в перекрут', "Dvigatel o'ta aylanib ketadi"],
  'Lights off': ['Фары выключены', "Faralar o'chirildi"],
  'Dipped headlights': ['Ближний свет', 'Yaqin chiroq'],
  'Main beam': ['Дальний свет', 'Uzoq chiroq'],
  'Left signal': ['Левый поворотник', "Chap burilish chirog'i"],
  'Right signal': ['Правый поворотник', "O'ng burilish chirog'i"],
  'Sound on': ['Звук включён', 'Ovoz yoqildi'],
  'Sound off': ['Звук выключен', "Ovoz o'chirildi"],
  'Engine sound on': ['Звук двигателя включён', 'Dvigatel ovozi yoqildi'],
  'Engine sound off (other sounds stay on)': ['Звук двигателя выключен (остальные звуки остаются)', "Dvigatel ovozi o'chirildi (boshqa ovozlar qoladi)"],
  'Driving assist off': ['Ассистент выключен', "Yordamchi o'chirildi"],
  'Following the speed limit': ['Едем по ограничению скорости', "Tezlik cheklovi bo'yicha"],
  'Autopilot: keeping the lane and the limit': ['Автопилот: держит полосу и ограничение', "Avtopilot: bo'lak va cheklovni ushlaydi"],
  'Autopilot works on highways only: driving assist off': ['Автопилот работает только на трассах: ассистент выключен', "Avtopilot faqat magistrallarda ishlaydi: yordamchi o'chirildi"],
  'Turn around when it is safe': ['Развернитесь, когда будет безопасно', "Xavfsiz bo'lganda orqaga buriling"],
  'Wrong way: turn around when it is safe': ['Не туда: развернитесь, когда будет безопасно', "Noto'g'ri yo'nalish: xavfsiz bo'lganda orqaga buriling"],
  'Get back onto the road': ['Вернитесь на дорогу', "Yo'lga qayting"],
  'Across town · Denver streets': ['По городу · улицы Денвера', "Shahar bo'ylab · Denver ko'chalari"],
  'Across town': ['По городу', "Shahar bo'ylab"],
  'Denver streets': ['Улицы Денвера', "Denver ko'chalari"],
  'left': ['налево', 'chapga'],
  'right': ['направо', "o'ngga"],
  'load up': ['загрузиться', 'yuklash'],
  'deliver': ['доставить', 'yetkazish'],
  // Driver tips
  'A pre-trip inspection checks tyres, brakes, lights, coupling and air lines before every trip.': ['Предрейсовый осмотр: шины, тормоза, фары, сцепка и пневмолинии перед каждым рейсом.', "Har bir reysdan oldin ko'rik: shinalar, tormozlar, chiroqlar, ilmoq va havo quvurlari."],
  'The Bill of Lading (BOL) lists what you carry and travels with the load.': ['Коносамент (BOL) описывает груз и едет вместе с ним.', 'Yuk xati (BOL) nimani tashiyotganingizni yozadi va yuk bilan birga yuradi.'],
  'Deadhead miles are miles driven empty, with no paying load behind you.': ['Холостой пробег (deadhead) — мили без оплачиваемого груза.', "Bo'sh yurish (deadhead) — pullik yuksiz bosilgan millar."],
  'Detention pay usually starts after two free hours of waiting at the dock.': ['Оплата простоя обычно начинается после двух бесплатных часов ожидания.', "Kutish to'lovi odatda ikki bepul soatdan keyin boshlanadi."],
  'Gross weight on US interstates is capped at 80,000 lb without a special permit.': ['Полная масса на межштатных трассах США — не более 80 000 фунтов без спецразрешения.', "AQSh magistrallarida umumiy og'irlik maxsus ruxsatsiz 80 000 funtdan oshmaydi."],
  'On long downgrades use the engine brake (B) to keep the service brakes cool.': ['На длинных спусках используйте моторный тормоз (B), чтобы не перегреть тормоза.', "Uzun qiyaliklarda tormozlar qizimasligi uchun dvigatel tormozidan (B) foydalaning."],
  'Hours of service: after 10 hours off duty you may drive up to 11 hours.': ['Режим труда: после 10 часов отдыха можно ехать до 11 часов.', "Ish rejimi: 10 soat dam olgandan keyin 11 soatgacha haydash mumkin."],
  'Take a 30-minute break once you have driven 8 hours in total.': ['После 8 часов за рулём сделайте перерыв 30 минут.', "Jami 8 soat haydagandan keyin 30 daqiqa tanaffus qiling."],
  'The 14-hour window: all driving must end within 14 hours of starting your day.': ['Окно 14 часов: вождение должно закончиться в течение 14 часов от начала смены.', "14 soatlik oyna: haydash ish kuni boshlanganidan 14 soat ichida tugashi kerak."],
  'Signal before every turn and swing wide: the trailer cuts inside the corner.': ['Включайте поворотник и поворачивайте широко: прицеп срезает угол.', "Har burilishdan oldin signal bering va keng buriling: tirkama burchakni kesadi."],
  'When a weigh station sign says OPEN, every commercial truck must pull in.': ['Если весовой пункт открыт (OPEN), все грузовики обязаны заехать.', "Tarozi punktida OPEN yozuvi bo'lsa, barcha yuk mashinalari kirishi shart."],
  // Routes and regions
  'Colorado interstates': ['Межштатные трассы Колорадо', 'Kolorado magistrallari'],
  'City deliveries': ['Городские доставки', 'Shahar ichida yetkazish'],
  'Rocky Mountain passes': ['Перевалы Скалистых гор', "Qoyali tog'lar dovonlari"],
  'Downtown Denver: lights, traffic and tight turns': ['Центр Денвера: светофоры, пробки и крутые повороты', "Denver markazi: svetoforlar, tirbandlik va tor burilishlar"],
  'Up I-25 and out to the farm town': ['По I-25 на север к фермерскому городку', "I-25 bo'ylab fermer shaharchasigacha"],
  'North on I-25, over the Cache la Poudre': ['На север по I-25, через реку Каш-ла-Пудр', "I-25 bo'ylab shimolga, Cache la Poudre ustidan"],
  'Across the state line into Wyoming': ['Через границу штата в Вайоминг', 'Shtat chegarasidan Vayomingga'],
  'I-76 and US-85 to the refinery and rail yards': ['По I-76 и US-85 к НПЗ и железнодорожным путям', "I-76 va US-85 orqali neftni qayta ishlash zavodi va temir yo'l bekatiga"],
  'The long haul out across the plains to Nebraska': ['Долгий рейс через равнины в Небраску', "Tekisliklar bo'ylab Nebraskaga uzoq reys"],
  'East on I-70 into Kansas wheat country': ['На восток по I-70 в пшеничный Канзас', "I-70 bo'ylab sharqqa, Kanzas bug'doyzorlariga"],
  'Down I-25 past Castle Rock': ['На юг по I-25 мимо Касл-Рока', "I-25 bo'ylab janubga, Castle Rock yonidan"],
  'South on I-25, across the Arkansas River': ['На юг по I-25 через реку Арканзас', "I-25 bo'ylab janubga, Arkanzas daryosi ustidan"],
  'Over Raton Pass into New Mexico': ['Через перевал Ратон в Нью-Мексико', 'Raton dovoni orqali Nyu-Meksikoga'],
  'Steep Rocky Mountain climb, snow on the road': ['Крутой подъём в Скалистые горы, снег на дороге', "Qoyali tog'larga tik ko'tarilish, yo'lda qor"],
  'I-70 into the Rockies, then across the frozen lake': ['По I-70 в Скалистые горы, затем через замёрзшее озеро', "I-70 bo'ylab tog'larga, so'ng muzlagan ko'l orqali"],
  'Over the Divide and down Glenwood Canyon': ['Через Континентальный водораздел и вниз по каньону Гленвуд', "Suvayirg'ichdan oshib, Glenwood kanyoni bo'ylab pastga"],
  'All the way across the Rockies into Utah': ['Через все Скалистые горы в Юту', "Qoyali tog'lar orqali to Yutagacha"],
  'Frozen Lake Dillon': ['Замёрзшее озеро Диллон', "Muzlagan Dillon ko'li"],
  // Trailers and cargo
  'Box trailer': ['Фургон', 'Furgon'],
  'Refrigerated': ['Рефрижератор', 'Sovutgichli'],
  'Flatbed': ['Платформа', 'Platforma'],
  'Tanker': ['Цистерна', 'Sisterna'],
  'Container': ['Контейнер', 'Konteyner'],
  'Groceries': ['Продукты', 'Oziq-ovqat'],
  'Supermarket groceries': ['Продукты для супермаркета', 'Supermarket mahsulotlari'],
  'Frozen food': ['Замороженные продукты', 'Muzlatilgan oziq-ovqat'],
  'Cattle feed': ['Корм для скота', 'Chorva ozuqasi'],
  'Lumber': ['Пиломатериалы', "Yog'och-taxta"],
  'Steel coils': ['Стальные рулоны', "Po'lat o'ramlar"],
  'Steel billets': ['Стальные заготовки', "Po'lat quymalar"],
  'Rail steel': ['Рельсовая сталь', "Temir yo'l po'lati"],
  'Railroad ties': ['Шпалы', "Temir yo'l shpallari"],
  'Building supplies': ['Стройматериалы', 'Qurilish materiallari'],
  'Building pipes': ['Строительные трубы', 'Qurilish quvurlari'],
  'Water pipes': ['Водопроводные трубы', 'Suv quvurlari'],
  'Oilfield pipe': ['Нефтепромысловые трубы', 'Neft koni quvurlari'],
  'Natural-gas pipe': ['Газовые трубы', 'Gaz quvurlari'],
  'Machine parts': ['Детали машин', 'Mashina qismlari'],
  'Electronics': ['Электроника', 'Elektronika'],
  'Office furniture': ['Офисная мебель', 'Ofis mebeli'],
  'Clothing': ['Одежда', 'Kiyim-kechak'],
  'Hospital supplies': ['Медицинские товары', 'Shifoxona jihozlari'],
  'University lab equipment': ['Лабораторное оборудование университета', 'Universitet laboratoriya jihozlari'],
  'Aerospace parts': ['Авиакосмические детали', 'Aviakosmik qismlar'],
  'Gallery art crates': ['Ящики с картинами для галереи', 'Galereya uchun san’at qutilari'],
  'Craft beer kegs': ['Кеги крафтового пива', 'Pivo bochkalari'],
  'Brewing malt': ['Пивоваренный солод', 'Pivo soladi'],
  'Diesel fuel': ['Дизельное топливо', "Dizel yoqilg'isi"],
  'Farm diesel': ['Дизель для ферм', 'Ferma dizeli'],
  'Heating oil': ['Печное топливо', "Isitish yoqilg'isi"],
  'Propane': ['Пропан', 'Propan'],
  'Industrial gas': ['Технический газ', 'Sanoat gazi'],
  'Anhydrous ammonia': ['Безводный аммиак', 'Suvsiz ammiak'],
  'Refinery chemicals': ['Химикаты для НПЗ', 'Neftni qayta ishlash kimyoviy moddalari'],
  'Drilling mud': ['Буровой раствор', "Burg'ulash eritmasi"],
  'Fertilizer': ['Удобрения', "O'g'itlar"],
  'Seed corn': ['Семенная кукуруза', "Urug'lik makkajo'xori"],
  'Wheat seed': ['Семена пшеницы', "Bug'doy urug'i"],
  'Sweet corn': ['Сладкая кукуруза', "Shirin makkajo'xori"],
  'Combine harvester parts': ['Детали комбайнов', 'Kombayn qismlari'],
  'Grain bin steel': ['Сталь для зернохранилищ', "Don ombori po'lati"],
  'Orchard machinery': ['Садовая техника', "Bog'dorchilik texnikasi"],
  'Ranch fencing': ['Ограждения для ранчо', "Ranch to'siqlari"],
  'Rodeo arena supplies': ['Оборудование для родео', 'Rodeo maydoni jihozlari'],
  'Palisade peaches': ['Персики из Палисейда', 'Palisade shaftolilari'],
  'Green River melons': ['Дыни из Грин-Ривер', "Green River qovunlari"],
  'Pueblo chile peppers': ['Перец чили из Пуэбло', 'Pueblo achchiq qalampiri'],
  'Hatch green chile': ['Зелёный чили из Хэтча', "Hatch yashil qalampiri"],
  'Winery barrels': ['Винные бочки', 'Vino bochkalari'],
  'Ski equipment': ['Лыжное снаряжение', "Chang'i jihozlari"],
  'Ice-fishing gear': ['Снаряжение для подлёдной рыбалки', 'Muz ostida baliq ovlash jihozlari'],
  'Lodge food supplies': ['Продукты для горной базы', "Tog' uyi uchun oziq-ovqat"],
  'Marina food stores': ['Продукты для пристани', 'Marina uchun oziq-ovqat'],
  'Motel linens': ['Бельё для мотеля', 'Motel choyshablari'],
  'Timber for chalets': ['Брус для шале', "Shale uchun yog'och"],
  'Vigas (log beams)': ['Виги (бревенчатые балки)', "Vigalar (yog'och to'sinlar)"],
  'Adobe bricks': ['Саманный кирпич', "Somon g'isht"],
  'Locomotive parts': ['Детали локомотивов', 'Lokomotiv qismlari'],
  'Mining equipment': ['Горное оборудование', 'Kon jihozlari'],
  'Road salt': ['Дорожная соль', "Yo'l tuzi"],
  'Scrap for the mill': ['Металлолом для завода', 'Zavod uchun metallolom'],
};

type Rule = [RegExp, string, string];
/** Messages with numbers or names: $1 keeps a captured part as is, @1 translates it too. */
const PATTERNS: Rule[] = [
  [/^Fined (\$[\d,.]+): (.+)$/, 'Штраф $1: @2', 'Jarima $1: @2'],
  [/^Speeding: (\d+) mph in a (\d+) zone$/, 'Превышение: $1 миль/ч при ограничении $2', 'Tezlikni oshirish: $2 cheklovda $1 mil/soat'],
  [/^Police radar: (\d+) mph in a (\d+) zone\. Slow down or you will be fined$/, 'Полицейский радар: $1 миль/ч при ограничении $2. Сбавьте скорость, иначе будет штраф', "Politsiya radari: $2 cheklovda $1 mil/soat. Sekinlang, aks holda jarima"],
  [/^Speed limit (\d+) mph: you are doing (\d+)\. Slow down \((.+?) follows the limit for you\)$/, 'Ограничение $1 миль/ч, у вас $2. Сбавьте скорость ($3 держит ограничение за вас)', "Cheklov $1 mil/soat, sizda $2. Sekinlang ($3 cheklovni siz uchun ushlaydi)"],
  [/^Turned (left|right) without signalling$/, 'Поворот @1 без сигнала', '@1 signalsiz burildingiz'],
  [/^Signal (left|right) \((.+)\) before you turn, and swing wide with the trailer$/, 'Включите поворотник @1 ($2) перед поворотом и поворачивайте широко', "Burilishdan oldin @1 signal bering ($2) va tirkama bilan keng buriling"],
  [/^Turn (left|right) onto (.+)$/, 'Поверните @1 на $2', '@1 burilib, $2 ga chiqing'],
  [/^Turn (left|right) into (.+)$/, 'Поверните @1 в $2', '@1 burilib, $2 ga kiring'],
  [/^At the junction, turn (left|right) onto (.+?) towards (.+)$/, 'На развязке поверните @1 на $2 в сторону $3', "Chorrahada @1 burilib, $2 ga chiqing, $3 tomon"],
  [/^At the junction, keep straight on (.+?) towards (.+)$/, 'На развязке прямо по $1 в сторону $2', "Chorrahada to'g'ri $1 bo'ylab, $2 tomon"],
  [/^Turn (left|right) onto (.+?) towards (.+)$/, 'Поверните @1 на $2 в сторону $3', "@1 burilib, $2 ga chiqing, $3 tomon"],
  [/^At the junction, turn (left|right) onto (.+)$/, 'На развязке поверните @1 на $2', "Chorrahada @1 burilib, $2 ga chiqing"],
  [/^At the junction, keep straight on (.+)$/, 'На развязке прямо по $1', "Chorrahada to'g'ri $1 bo'ylab"],
  [/^Continue on (.+?) to (.+)$/, 'Продолжайте по $1 до $2', "$1 bo'ylab $2 gacha davom eting"],
  [/^Continue into the city towards (.+)$/, 'Продолжайте в город к $1', 'Shaharga $1 tomon davom eting'],
  [/^Continue into the city, then follow the GPS towards (.+)$/, 'Въезжайте в город, затем следуйте GPS к $1', "Shaharga kiring, so'ng GPS bo'yicha $1 tomon yuring"],
  [/^Leave the city towards (.+)$/, 'Выезжайте из города в сторону $1', 'Shahardan $1 tomon chiqing'],
  [/^Leave through the gate and turn (left|right) onto (.+)$/, 'Выезжайте через ворота и поверните @1 на $2', "Darvozadan chiqib, @1 burilib $2 ga chiqing"],
  [/^Leave through the gate onto (.+)$/, 'Выезжайте через ворота на $1', 'Darvozadan $1 ga chiqing'],
  [/^Park the whole rig inside bay (\d+), then set the parking brake$/, 'Поставьте весь автопоезд в док $1 и включите стояночный тормоз', "Butun avtopoyezdni $1-joyga qo'ying va to'xtash tormozini bosing"],
  [/^(.+) is ahead: drive in through the gate$/, '$1 впереди: заезжайте через ворота', '$1 oldinda: darvozadan kiring'],
  [/^In bay (\d+): stop$/, 'В доке $1: остановитесь', "$1-joydasiz: to'xtang"],
  [/^Apply the parking brake \((.+)\) to (load up|deliver)$/, 'Включите стояночный тормоз ($1), чтобы @2', "@2 uchun to'xtash tormozini bosing ($1)"],
  [/^Line the whole rig up inside bay (\d+) \(forwards or reversing\), then stop to (load up|deliver)$/, 'Поставьте весь автопоезд в док $1 (передом или задом) и остановитесь, чтобы @2', "Butun avtopoyezdni $1-joyga joylang (oldinga yoki orqaga), so'ng @2 uchun to'xtang"],
  [/^Release the parking brake: (.+)$/, 'Снимите стояночный тормоз: $1', "To'xtash tormozini qo'yib yuboring: $1"],
  [/^Low air pressure ([\d.]+) bar: ease off the brakes$/, 'Низкое давление воздуха $1 бар: меньше тормозите', "Havo bosimi past $1 bar: tormozni kamroq bosing"],
  [/^Out of fuel! (.+): call roadside fuel delivery \(\$350\)$/, 'Топливо кончилось! $1: вызвать доставку топлива ($350)', "Yoqilg'i tugadi! $1: yoqilg'i yetkazishni chaqirish ($350)"],
  [/^Hold (.+) to fill up: diesel \$([\d.]+)\/gal$/, 'Удерживайте $1 для заправки: дизель $$2/галлон', "To'ldirish uchun $1 ni bosib turing: dizel $$2/gallon"],
  [/^Refuelling: (\d+) \/ (\d+) gal · (.+)$/, 'Заправка: $1 / $2 галлонов · $3', "Yoqilg'i quyilmoqda: $1 / $2 gallon · $3"],
  [/^Filled (\d+) gal of diesel: (.+)$/, 'Залито $1 галлонов дизеля: $2', '$1 gallon dizel quyildi: $2'],
  [/^Fuel low: (\d+) gal, about (\d+) mi left\. Nearest truck stop: (.+), (.+)$/, 'Мало топлива: $1 галлонов, примерно на $2 миль. Ближайшая заправка: $3, $4', "Yoqilg'i kam: $1 gallon, taxminan $2 milga. Eng yaqin yoqilg'i shoxobchasi: $3, $4"],
  [/^Fuel low: (\d+) gal, about (\d+) mi left\.$/, 'Мало топлива: $1 галлонов, примерно на $2 миль.', "Yoqilg'i kam: $1 gallon, taxminan $2 milga."],
  [/^Steep descent: switch the engine brake on \((.+)\)$/, 'Крутой спуск: включите моторный тормоз ($1)', "Tik qiyalik: dvigatel tormozini yoqing ($1)"],
  [/^It is dark: switch your headlights on \((.+)\)$/, 'Темно: включите фары ($1)', "Qorong'i: faralarni yoqing ($1)"],
  [/^(.+) again to drop this load and choose another$/, '$1 ещё раз, чтобы отказаться от груза и выбрать другой', "Bu yukdan voz kechib boshqasini tanlash uchun yana $1"],
  [/^Autopilot off: (.+)\. Still following the limit$/, 'Автопилот выключен: $1. Ограничение по-прежнему соблюдается', "Avtopilot o'chdi: $1. Cheklovga rioya davom etmoqda"],
  [/^Cruise set: (\d+) mph$/, 'Круиз: $1 миль/ч', 'Kruiz: $1 mil/soat'],
  [/^Cruise control: (\d+) mph$/, 'Круиз-контроль: $1 миль/ч', 'Kruiz-nazorat: $1 mil/soat'],
  [/^CRUISE (\d+)$/, 'КРУИЗ $1', 'KRUIZ $1'],
  [/^Volume (\d+)%$/, 'Громкость $1%', 'Ovoz $1%'],
  [/^Loaded (.+) of (.+)\. Deliver to (.+), bay (\d+)$/, 'Загружено $1: @2. Доставьте в $3, док $4', "$1 yuklandi: @2. $3 ga, $4-joyga yetkazing"],
  [/^First pick up (.+) at (.+), bay (\d+)$/, 'Сначала заберите @1 в $2, док $3', "Avval @1 ni $2 dan oling, $3-joy"],
  [/^Level (\d+): new destinations unlocked$/, 'Уровень $1: открыты новые направления', "$1-daraja: yangi yo'nalishlar ochildi"],
  [/^Level (\d+) driver$/, 'Водитель $1 уровня', '$1-darajali haydovchi'],
  [/^(\d+) XP to level (\d+)$/, '$1 XP до уровня $2', '$2-darajagacha $1 XP'],
  [/^Due by (.+)$/, 'Срок: до $1', 'Muddat: $1 gacha'],
  [/^(.+) left$/, 'осталось @1', '@1 qoldi'],
  [/^Late by (.+)$/, 'Опоздание $1', 'Kechikish $1'],
  [/^Cargo damage \((\d+)%\)$/, 'Повреждение груза ($1%)', 'Yuk shikasti ($1%)'],
  [/^bay (\d+)$/, 'док $1', '$1-joy'],
  [/^then to (.+)$/, 'затем в $1', "so'ng $1 ga"],
  [/^Install stage (\d+) · Free$/, 'Установить ступень $1 · Бесплатно', "$1-bosqichni o'rnatish · Bepul"],
  [/^\+12% pulling power per stage \(stage (\d)\/3\)$/, '+12% тяги за ступень (ступень $1/3)', "Har bosqichda +12% tortish kuchi ($1/3 bosqich)"],
  [/^\+12% stopping power per stage \(stage (\d)\/3\)$/, '+12% тормозной силы за ступень (ступень $1/3)', "Har bosqichda +12% tormoz kuchi ($1/3 bosqich)"],
  [/^Follows the calendar \(now (winter|summer)\)$/, 'По календарю (сейчас @1)', "Taqvim bo'yicha (hozir @1)"],
  [/^Day (\d+)$/, 'День $1', '$1-kun'],
  [/^(\d+) h (\d+) min$/, '$1 ч $2 мин', '$1 soat $2 daq'],
  [/^(\d+) h$/, '$1 ч', '$1 soat'],
  [/^(\d+) min$/, '$1 мин', '$1 daq'],
  [/^(\d+) h (\d+) min left$/, 'осталось $1 ч $2 мин', '$1 soat $2 daq qoldi'],
  [/^([\d.,]+) mi$/, '$1 миль', '$1 mil'],
  [/^([\d,]+) lb$/, '$1 фунтов', '$1 funt'],
  [/^(\d+) mph$/, '$1 миль/ч', '$1 mil/soat'],
  [/^(\d+) mi to junction$/, '$1 миль до развязки', 'Chorrahagacha $1 mil'],
];

const EXTRA: Record<string, Pair> = { winter: ['зима', 'qish'], summer: ['лето', 'yoz'] };

const cache = new Map<string, string>();

function exact(text: string): string | null {
  const w = WORDS[text] ?? EXTRA[text];
  if (w) return w[lang === 'ru' ? 0 : 1];
  return null;
}

function translate(text: string): string {
  const e = exact(text);
  if (e !== null) return e;
  const apply = (rules: Rule[]): string | null => {
    for (const [re, ru, uz] of rules) {
      const m = re.exec(text);
      if (!m) continue;
      const tpl = lang === 'ru' ? ru : uz;
      return tpl.replace(/([$@])(\d)/g, (_, kind: string, n: string) => {
        const g = m[Number(n)] ?? '';
        return kind === '@' ? translate(g) : g;
      });
    }
    return null;
  };
  // Patterns written for whole "a · b" lines first, then "a · b · c" part by part, then the rest.
  const whole = apply(PATTERNS.filter(([re]) => re.source.includes('·') || re.source.includes('towards')));
  if (whole !== null) return whole;
  if (text.includes(' · ')) return text.split(' · ').map(translate).join(' · ');
  const one = apply(PATTERNS);
  if (one !== null) return one;
  // Keep leading and trailing spaces of fragments ("Press ", " for controls").
  const trimmed = text.trim();
  if (trimmed !== text && trimmed) { const t = translate(trimmed); if (t !== trimmed) return text.replace(trimmed, t); }
  return text;
}

/** The text in the current language (unchanged in English or when no translation is known). */
export function tr(text: string): string {
  if (lang === 'en' || !text) return text;
  const hit = cache.get(text);
  if (hit !== undefined) return hit;
  const out = translate(text);
  if (cache.size > 2000) cache.clear();
  cache.set(text, out);
  return out;
}
