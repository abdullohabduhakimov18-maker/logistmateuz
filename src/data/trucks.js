// Equipment types for the Truck Types page. Figures are typical US industry values (equipment and
// state rules vary); payloads assume the 80,000 lb gross limit without permits.
// Text fields are { en, ru, uz }.

/** Every type we have notes for; only types with a real photo are shown (see SHOWN_TRUCKS). */
export const ALL_TRUCKS = [
  {
    id: 'dryvan', photo: '/media/truck_dryvan.jpg', share: 1,
    name: { en: 'Dry van', ru: 'Драй-ван (сухой фургон)', uz: 'Dry van (yopiq tirkama)' },
    summary: {
      en: 'An enclosed, non-refrigerated box trailer. The workhorse of US freight: most loads on the load boards are dry van.',
      ru: 'Закрытый фургон без холодильника. Основа грузоперевозок США: большинство грузов на биржах — для драй-ванов.',
      uz: "Sovutgichsiz yopiq tirkama. AQSh yuk tashishining asosi: yuk birjalaridagi yuklarning ko'pchiligi dry van uchun.",
    },
    specs: { length: '53 ft (also 48 ft)', inside: '52′6″ × 8′2″ × 9′', payload: '≈ 45,000 lb', pallets: '26 (single stack)', loading: 'Rear doors at a dock', cdl: 'Class A' },
    freight: { en: ['Packaged consumer goods', 'Paper and boxes', 'Beverages', 'Non-perishable food', 'Retail freight'], ru: ['Упакованные товары', 'Бумага и коробки', 'Напитки', 'Непортящиеся продукты', 'Товары для магазинов'], uz: ['Qadoqlangan tovarlar', "Qog'oz va qutilar", 'Ichimliklar', 'Buzilmaydigan oziq-ovqat', "Do'kon tovarlari"] },
    pros: { en: ['Most loads available', 'Protects cargo from weather and theft', 'Simple to dispatch'], ru: ['Больше всего грузов', 'Защищает от погоды и кражи', 'Просто диспетчеризовать'], uz: ["Eng ko'p yuk", "Ob-havo va o'g'irlikdan himoya", 'Dispetcherlik oson'] },
    cons: { en: ['Most competition, so rates are lower', 'Cannot take tall or oversize freight'], ru: ['Высокая конкуренция — ставки ниже', 'Не берёт высокие и негабаритные грузы'], uz: ["Raqobat yuqori — stavkalar pastroq", 'Baland va katta yuklarni ololmaydi'] },
    tip: { en: 'Check the trailer is clean, dry and odour-free before food-grade loads; ask whether the load is floor-loaded or palletised.', ru: 'Перед пищевыми грузами убедитесь, что трейлер чистый, сухой и без запаха; уточните, груз на паллетах или навалом.', uz: "Oziq-ovqat yukidan oldin tirkama toza, quruq va hidsizligini tekshiring; yuk paletdami yoki to'kma ekanini so'rang." },
  },
  {
    id: 'reefer', photo: '/media/truck_reefer.jpg', share: 2,
    name: { en: 'Reefer (refrigerated)', ru: 'Рефрижератор', uz: 'Reefer (sovutgichli)' },
    summary: {
      en: 'An insulated van with its own diesel refrigeration unit, holding a set temperature from deep-frozen to cool.',
      ru: 'Изотермический фургон с собственной дизельной холодильной установкой: держит заданную температуру от глубокой заморозки до прохлады.',
      uz: "O'z dizel sovutish qurilmasiga ega izolyatsiyalangan furgon: chuqur muzlatishdan salqingacha belgilangan haroratni ushlaydi.",
    },
    specs: { length: '53 ft', inside: '52′ × 8′2″ × 8′10″', payload: '≈ 42,000–44,000 lb', pallets: '26', loading: 'Rear doors at a dock', cdl: 'Class A', temp: '−20 °F to +70 °F' },
    freight: { en: ['Fresh produce', 'Meat and seafood', 'Frozen food', 'Dairy', 'Pharmaceuticals', 'Flowers'], ru: ['Свежие овощи и фрукты', 'Мясо и морепродукты', 'Замороженные продукты', 'Молочные продукты', 'Лекарства', 'Цветы'], uz: ['Yangi meva-sabzavot', "Go'sht va dengiz mahsulotlari", 'Muzlatilgan oziq-ovqat', 'Sut mahsulotlari', 'Dori-darmon', 'Gullar'] },
    pros: { en: ['Higher rates than dry van', 'Steady freight all year', 'Can haul dry freight too'], ru: ['Ставки выше, чем у драй-вана', 'Стабильные грузы весь год', 'Может везти и сухие грузы'], uz: ['Dry vandan yuqori stavka', "Yil bo'yi barqaror yuklar", 'Quruq yuk ham olishi mumkin'] },
    cons: { en: ['Reefer fuel and maintenance cost more', 'Temperature claims if the unit fails', 'Strict appointment times'], ru: ['Топливо и ремонт установки дороже', 'Претензии при сбое температуры', 'Строгие окна погрузки'], uz: ["Sovutgich yoqilg'isi va ta'miri qimmat", 'Harorat buzilsa da’vo', 'Qat’iy yuklash vaqtlari'] },
    tip: { en: 'Confirm the set temperature and mode (continuous or cycle) on the rate confirmation, and have the driver pre-cool the trailer.', ru: 'Проверьте температуру и режим (постоянный или циклический) в rate confirmation; водитель должен заранее охладить трейлер.', uz: "Rate confirmation'da harorat va rejimni (doimiy yoki tsiklik) tekshiring; haydovchi tirkamani oldindan sovitsin." },
  },
  {
    id: 'flatbed', photo: '/media/truck_flatbed.jpg', share: 3,
    name: { en: 'Flatbed', ru: 'Флэтбед (платформа)', uz: 'Flatbed (platforma)' },
    summary: {
      en: 'An open deck with no walls or roof, loaded from the sides or top by forklift or crane. Freight is secured with chains, straps and tarps.',
      ru: 'Открытая платформа без стен и крыши; грузят сбоку или сверху погрузчиком или краном. Груз крепят цепями, ремнями и тентами.',
      uz: "Devor va tomsiz ochiq platforma; yon yoki yuqoridan yuklagich yoki kran bilan yuklanadi. Yuk zanjir, kamar va brezent bilan mahkamlanadi.",
    },
    specs: { length: '48 ft (also 53 ft)', inside: 'Deck 48′ × 8′6″, ≈ 5′ high', payload: '≈ 48,000 lb', pallets: '24', loading: 'Sides or top: forklift, crane', cdl: 'Class A', height: 'Legal freight height ≈ 8′6″' },
    freight: { en: ['Steel and pipe', 'Lumber', 'Building materials', 'Machinery', 'Bricks and blocks'], ru: ['Сталь и трубы', 'Пиломатериалы', 'Стройматериалы', 'Техника', 'Кирпич и блоки'], uz: ["Po'lat va quvurlar", "Yog'och", 'Qurilish materiallari', 'Texnika', "G'isht va bloklar"] },
    pros: { en: ['Higher rates than van', 'Tarp pay and extra stops pay', 'Fits odd-shaped freight'], ru: ['Ставки выше, чем у фургона', 'Доплата за тент', 'Подходит для грузов сложной формы'], uz: ['Furgondan yuqori stavka', "Brezent uchun qo'shimcha to'lov", "Noodatiy shakldagi yuklar uchun"] },
    cons: { en: ['Securement takes skill and time', 'Weather exposure', 'Physically demanding for the driver'], ru: ['Крепление требует навыка и времени', 'Груз открыт погоде', 'Тяжело физически для водителя'], uz: ['Mahkamlash mahorat va vaqt talab qiladi', "Yuk ob-havoga ochiq", 'Haydovchi uchun jismonan og‘ir'] },
    tip: { en: 'Ask about tarps (4, 6 or 8 ft drop), straps vs chains, and whether the shipper loads with a crane or forklift.', ru: 'Уточните тенты (4, 6 или 8 футов), ремни или цепи и чем грузит отправитель — краном или погрузчиком.', uz: "Brezent (4, 6 yoki 8 fut), kamar yoki zanjir, jo'natuvchi kran yoki yuklagich bilan yuklashini so'rang." },
  },
  {
    id: 'stepdeck', photo: '/media/truck_stepdeck.jpg', share: 4,
    name: { en: 'Step deck (drop deck)', ru: 'Степ-дек (низкая платформа)', uz: 'Step deck (pastlatilgan platforma)' },
    summary: {
      en: 'A flatbed with a lower main deck behind a short upper deck, so taller freight stays under the 13′6″ height limit.',
      ru: 'Платформа с пониженной основной частью за коротким верхним деком: более высокий груз остаётся в пределах высоты 13′6″.',
      uz: "Qisqa yuqori qism ortidan pastroq asosiy qismli platforma: balandroq yuk 13′6″ balandlik chegarasida qoladi.",
    },
    specs: { length: '48–53 ft', inside: 'Lower deck ≈ 37′, ≈ 3′6″ high', payload: '≈ 48,000 lb', pallets: '—', loading: 'Sides, top, or ramps', cdl: 'Class A', height: 'Legal freight height ≈ 10′' },
    freight: { en: ['Tall machinery', 'Tractors and farm equipment', 'Prefab structures', 'Large crates'], ru: ['Высокая техника', 'Тракторы и сельхозтехника', 'Сборные конструкции', 'Крупные ящики'], uz: ['Baland texnika', "Traktor va qishloq xo'jaligi texnikasi", 'Yig‘ma konstruksiyalar', 'Katta yashiklar'] },
    pros: { en: ['Hauls freight too tall for a flatbed', 'Ramps for drive-on equipment'], ru: ['Берёт грузы, слишком высокие для флэтбеда', 'Рампы для техники своим ходом'], uz: ['Flatbed uchun baland yuklarni oladi', "O'zi yuradigan texnika uchun rampalar"] },
    cons: { en: ['Less deck space on the upper level', 'Fewer loads than flatbed'], ru: ['Меньше места на верхнем деке', 'Грузов меньше, чем для флэтбеда'], uz: ["Yuqori qismda joy kam", "Flatbedga qaraganda yuk kamroq"] },
    tip: { en: 'Get exact freight dimensions: a load over 10′ high on a step deck may need an RGN or permits.', ru: 'Получите точные размеры: груз выше 10′ на степ-деке может потребовать RGN или разрешений.', uz: "Aniq o'lchamlarni oling: step deckda 10′ dan baland yuk RGN yoki ruxsatnoma talab qilishi mumkin." },
  },
  {
    id: 'rgn', share: 5,
    name: { en: 'RGN / Lowboy', ru: 'RGN / Лоубой (трал)', uz: 'RGN / Lowboy (tral)' },
    summary: {
      en: 'A very low deck for heavy equipment. On an RGN (removable gooseneck) the front detaches so machines can drive straight on.',
      ru: 'Очень низкая платформа для тяжёлой техники. У RGN передняя часть отсоединяется, и техника заезжает своим ходом.',
      uz: "Og'ir texnika uchun juda past platforma. RGN'da old qismi ajraladi va texnika o'zi kirib boradi.",
    },
    specs: { length: '≈ 29 ft well (48–53 ft overall)', inside: 'Deck ≈ 18–24″ high', payload: '≈ 40,000 lb (far more with permits and extra axles)', pallets: '—', loading: 'Drive on over the detached front', cdl: 'Class A', height: 'Legal freight height ≈ 11′6″' },
    freight: { en: ['Excavators and bulldozers', 'Cranes', 'Transformers', 'Oversize machinery'], ru: ['Экскаваторы и бульдозеры', 'Краны', 'Трансформаторы', 'Негабаритная техника'], uz: ['Ekskavator va buldozerlar', 'Kranlar', 'Transformatorlar', 'Katta o‘lchamli texnika'] },
    pros: { en: ['Highest rates of the open-deck trailers', 'Specialised, less competition'], ru: ['Самые высокие ставки среди открытых платформ', 'Узкая ниша, меньше конкурентов'], uz: ['Ochiq platformalar ichida eng yuqori stavka', 'Maxsus soha, raqobat kam'] },
    cons: { en: ['Permits, escorts and route surveys for oversize', 'Slow loading', 'Expensive equipment'], ru: ['Разрешения, сопровождение и обследование маршрута', 'Долгая погрузка', 'Дорогое оборудование'], uz: ['Ruxsatnoma, kuzatuv va yo‘nalish tekshiruvi', 'Sekin yuklash', 'Qimmat uskuna'] },
    tip: { en: 'Oversize loads need state permits, sometimes pilot cars, and travel only in daylight on many routes: plan extra days.', ru: 'Негабарит требует разрешений штатов, иногда машин сопровождения, и на многих маршрутах едет только днём — закладывайте лишние дни.', uz: "Katta o'lchamli yuklar shtat ruxsatnomasi, ba'zan kuzatuv mashinasini talab qiladi va ko'p yo'llarda faqat kunduzi yuradi — qo'shimcha kun rejalang." },
  },
  {
    id: 'conestoga', share: 6,
    name: { en: 'Conestoga', ru: 'Конестога', uz: 'Conestoga' },
    summary: {
      en: 'A flatbed or step deck with a rolling tarp system: it slides back like an accordion for side loading, then closes to protect the freight.',
      ru: 'Платформа или степ-дек со сдвижным тентом: он складывается гармошкой для боковой погрузки и закрывает груз от погоды.',
      uz: "Siljiydigan brezent tizimli platforma yoki step deck: yon yuklash uchun garmondek yig'iladi va yukni ob-havodan yopadi.",
    },
    specs: { length: '48–53 ft', inside: '≈ 47′ × 8′2″ × 8′4″', payload: '≈ 44,000 lb', pallets: '24–26', loading: 'Sides or top, then the tarp closes', cdl: 'Class A' },
    freight: { en: ['High-value machinery', 'Weather-sensitive building materials', 'Aerospace parts', 'Freight that needs crane loading but cover'], ru: ['Дорогая техника', 'Стройматериалы, боящиеся влаги', 'Авиадетали', 'Грузы под кран, но с укрытием'], uz: ['Qimmatbaho texnika', 'Namlikdan qo‘rqadigan materiallar', 'Aviatsiya qismlari', 'Kran bilan yuklanib, yopiq kerak bo‘lgan yuklar'] },
    pros: { en: ['No tarping work for the driver', 'Premium rates', 'Flatbed access with van protection'], ru: ['Водителю не нужно натягивать тент', 'Повышенные ставки', 'Доступ как у платформы, защита как у фургона'], uz: ['Haydovchi brezent tortmaydi', 'Yuqori stavkalar', 'Platforma kabi kirish, furgon kabi himoya'] },
    cons: { en: ['Heavier trailer, so less payload', 'Fewer trucks available'], ru: ['Тяжелее, поэтому меньше полезной нагрузки', 'Таких машин мало'], uz: ["Og'irroq, shuning uchun yuk kamroq", 'Bunday mashinalar kam'] },
    tip: { en: 'Check the inside height with the tarp closed: it is lower than an open flatbed’s legal height.', ru: 'Проверьте внутреннюю высоту с закрытым тентом — она ниже, чем у открытой платформы.', uz: "Brezent yopiq holdagi ichki balandlikni tekshiring — u ochiq platformanikidan past." },
  },
  {
    id: 'tanker', photo: '/media/truck_tanker.jpg', share: 7,
    name: { en: 'Tanker', ru: 'Цистерна (танкер)', uz: 'Tanker (sisterna)' },
    summary: {
      en: 'A cylindrical tank for liquids or gases. Liquid surge makes it harder to drive, so drivers need a tanker endorsement.',
      ru: 'Цилиндрическая цистерна для жидкостей или газов. Из-за перетекания жидкости водить сложнее — нужна отметка Tanker.',
      uz: "Suyuqlik yoki gaz uchun silindrsimon sisterna. Suyuqlik chayqalishi sababli haydash qiyin — Tanker belgisi kerak.",
    },
    specs: { length: '≈ 42 ft', inside: '≈ 9,000 gallons (fuel)', payload: '≈ 45,000 lb', pallets: '—', loading: 'Pumped in and out', cdl: 'Class A + N (tanker), H for hazmat' },
    freight: { en: ['Fuel and oil', 'Milk', 'Chemicals', 'Liquid food (juice, syrup)', 'Compressed gas'], ru: ['Топливо и масло', 'Молоко', 'Химикаты', 'Жидкие продукты (сок, сироп)', 'Сжатый газ'], uz: ["Yoqilg'i va moy", 'Sut', 'Kimyoviy moddalar', 'Suyuq oziq-ovqat (sharbat, sirop)', 'Siqilgan gaz'] },
    pros: { en: ['Well-paid, steady contracts', 'Less loading and unloading wait'], ru: ['Хорошо оплачиваемые постоянные контракты', 'Меньше ожидания на погрузке'], uz: ["Yaxshi to'lanadigan doimiy shartnomalar", 'Yuklashda kutish kam'] },
    cons: { en: ['Extra endorsements and training', 'Liquid surge and rollover risk', 'Tank washouts between products'], ru: ['Дополнительные отметки и обучение', 'Перетекание и риск опрокидывания', 'Мойка цистерны между грузами'], uz: ["Qo'shimcha belgilar va o'qish", "Chayqalish va ag'darilish xavfi", 'Yuklar orasida sisternani yuvish'] },
    tip: { en: 'Food-grade tanks need a washout certificate before loading; hazmat loads need placards and an H endorsement.', ru: 'Пищевым цистернам нужен сертификат мойки перед погрузкой; опасным грузам — знаки и отметка H.', uz: "Oziq-ovqat sisternalariga yuklashdan oldin yuvish sertifikati kerak; xavfli yuklarga belgi va H ruxsati kerak." },
  },
  {
    id: 'container', share: 8,
    name: { en: 'Intermodal container', ru: 'Интермодальный контейнер', uz: 'Intermodal konteyner' },
    summary: {
      en: 'A shipping container on a chassis. Drayage trucks move containers between ports, rail yards and warehouses.',
      ru: 'Морской контейнер на шасси. Дрейдж-тягачи возят контейнеры между портами, ж/д терминалами и складами.',
      uz: "Shassidagi dengiz konteyneri. Drayage tyagachlari konteynerlarni port, temir yo'l terminali va omborlar orasida tashiydi.",
    },
    specs: { length: '20, 40 or 53 ft', inside: '40 ft: 39′5″ × 7′8″ × 7′10″', payload: '≈ 44,000 lb (road limit)', pallets: '20–21 (40 ft)', loading: 'Rear doors; crane lifts the box', cdl: 'Class A + TWIC card at ports' },
    freight: { en: ['Imports and exports', 'Retail goods from Asia', 'Rail freight (53 ft domestic)'], ru: ['Импорт и экспорт', 'Товары из Азии', 'Ж/д перевозки (53 ft внутренние)'], uz: ['Import va eksport', 'Osiyodan tovarlar', "Temir yo'l yuklari (53 ft ichki)"] },
    pros: { en: ['Short local runs, home every night', 'Huge volumes near ports'], ru: ['Короткие рейсы, дома каждый вечер', 'Огромные объёмы у портов'], uz: ['Qisqa reyslar, har kecha uyda', 'Portlar yonida katta hajm'] },
    cons: { en: ['Long waits at ports', 'Demurrage and per-diem fees if late'], ru: ['Долгие очереди в портах', 'Штрафы demurrage и per diem за задержку'], uz: ['Portlarda uzoq navbat', "Kechiksa demurrage va per diem to'lovlari"] },
    tip: { en: 'Track the last free day: after it, the port charges demurrage every day the container sits.', ru: 'Следите за last free day: после него порт ежедневно берёт demurrage.', uz: "Last free day'ni kuzating: undan keyin port har kuni demurrage oladi." },
  },
  {
    id: 'boxtruck', photo: '/media/truck_boxtruck.jpg', share: 9,
    name: { en: 'Box truck (straight truck)', ru: 'Бокс-трак (грузовик-фургон)', uz: 'Box truck (yuk furgoni)' },
    summary: {
      en: 'A single truck with the cargo box on the same frame as the cab. Used for local and final-mile delivery; many need no CDL.',
      ru: 'Грузовик, у которого фургон на одной раме с кабиной. Для местной доставки «последней мили»; многим не нужна CDL.',
      uz: "Kabina bilan bitta ramadagi yuk qutili mashina. Mahalliy va oxirgi milya yetkazish uchun; ko'pchiligiga CDL kerak emas.",
    },
    specs: { length: '16–26 ft box', inside: '26′ × 8′ × 8′', payload: '≈ 10,000 lb', pallets: '12', loading: 'Rear roll-up door, liftgate', cdl: 'None under 26,001 lb GVWR (Class B above)' },
    freight: { en: ['Furniture and appliances', 'Final-mile deliveries', 'Moving jobs', 'Expedited LTL'], ru: ['Мебель и техника', 'Доставка «последней мили»', 'Переезды', 'Срочные сборные грузы'], uz: ['Mebel va maishiy texnika', 'Oxirgi milya yetkazish', "Ko'chish xizmatlari", 'Shoshilinch yig‘ma yuklar'] },
    pros: { en: ['Easy entry: often no CDL', 'City-friendly size', 'Liftgate for docks-free delivery'], ru: ['Легко начать: часто без CDL', 'Удобен в городе', 'Гидроборт для доставки без рампы'], uz: ['Boshlash oson: ko‘pincha CDLsiz', 'Shaharga qulay', 'Rampasiz yetkazish uchun gidrobort'] },
    cons: { en: ['Small payload', 'Lower revenue per load'], ru: ['Малая грузоподъёмность', 'Меньше доход с рейса'], uz: ["Kichik yuk ko'tarish", 'Reys daromadi kam'] },
    tip: { en: 'Ask whether the delivery needs a liftgate, pallet jack or inside delivery: these are paid accessorials.', ru: 'Уточните, нужны ли гидроборт, рохля или доставка внутрь — это оплачиваемые доп. услуги.', uz: "Gidrobort, rokla yoki ichkariga yetkazish kerakmi — bular pullik qo'shimcha xizmatlar." },
  },
  {
    id: 'sprinter', photo: '/media/truck_sprinter.jpg', share: 9,
    credit: 'Photo: Vauxford, CC BY-SA 4.0 (background removed)',
    name: { en: 'Sprinter van (cargo van)', ru: 'Спринтер (грузовой фургон)', uz: 'Sprinter (yuk furgoni)' },
    summary: {
      en: 'A large high-roof cargo van such as the Mercedes-Benz Sprinter (also Ford Transit, Ram ProMaster). The smallest equipment in trucking: expedited and hot-shot style parcels and pallets that must arrive fast. No CDL needed.',
      ru: 'Большой грузовой фургон с высокой крышей, например Mercedes-Benz Sprinter (а также Ford Transit, Ram ProMaster). Самый маленький транспорт в грузоперевозках: срочные посылки и паллеты, которые нужно доставить быстро. CDL не нужна.',
      uz: "Mercedes-Benz Sprinter kabi baland tomli katta yuk furgoni (shuningdek Ford Transit, Ram ProMaster). Yuk tashishdagi eng kichik transport: tez yetkazilishi kerak bo'lgan shoshilinch posilka va paletlar. CDL kerak emas.",
    },
    specs: { length: '170″ wheelbase, ≈ 24 ft overall', inside: '≈ 15′ × 5′10″ × 6′3″ (high roof)', payload: '≈ 3,000–4,500 lb', pallets: '2–3 (48″ × 40″)', loading: 'Rear and side doors, by hand or pallet jack', cdl: 'None (regular licence)' },
    freight: {
      en: ['Expedited and time-critical freight', 'Auto and machine parts for lines that stopped', 'Medical and lab supplies', 'Small LTL shipments and parcels', 'Trade-show and event materials'],
      ru: ['Срочные и критичные по времени грузы', 'Запчасти для остановившихся линий и заводов', 'Медицинские и лабораторные материалы', 'Небольшие сборные грузы и посылки', 'Материалы для выставок и мероприятий'],
      uz: ['Shoshilinch va vaqtga bog\'liq yuklar', 'To\'xtab qolgan liniyalar uchun ehtiyot qismlar', 'Tibbiy va laboratoriya materiallari', 'Kichik yig\'ma yuklar va posilkalar', "Ko'rgazma va tadbir materiallari"],
    },
    pros: {
      en: ['Cheapest way to start: no CDL, low fuel and insurance costs', 'Fast and easy in cities; parks almost anywhere', 'Urgent loads pay well per mile'],
      ru: ['Самый дешёвый старт: без CDL, мало топлива и дешёвая страховка', 'Быстрый и удобный в городе, паркуется почти везде', 'Срочные грузы хорошо платят за милю'],
      uz: ["Eng arzon boshlanish: CDLsiz, yoqilg'i va sug'urta arzon", 'Shaharda tez va qulay, deyarli hamma joyda to\'xtaydi', "Shoshilinch yuklar milga yaxshi to'laydi"],
    },
    cons: {
      en: ['Very small payload and space', 'Lower revenue per load than a semi', 'Many loads are one-way: watch the deadhead home'],
      ru: ['Очень мало места и грузоподъёмности', 'Доход с рейса ниже, чем у фуры', 'Много грузов в одну сторону — следите за пустым пробегом'],
      uz: ["Juda kam joy va yuk ko'tarish", 'Reys daromadi furadan kam', "Ko'p yuklar bir tomonlama — bo'sh qaytishga e'tibor bering"],
    },
    tip: {
      en: 'Always confirm weight and dimensions before booking: a Sprinter fills up fast. A van over 10,000 lb GVWR used for hire across state lines is a commercial motor vehicle: it needs a USDOT number, a DOT medical card for the driver and hours-of-service logs, even without a CDL.',
      ru: 'Всегда уточняйте вес и габариты до бронирования: Sprinter быстро заполняется. Фургон с GVWR больше 10 000 lb, который возит грузы за плату между штатами, считается коммерческим транспортом: нужен номер USDOT, медкарта DOT у водителя и учёт рабочего времени (HOS), даже без CDL.',
      uz: "Band qilishdan oldin vazn va o'lchamlarni doim tasdiqlang: Sprinter tez to'ladi. GVWR 10,000 lb dan oshgan va shtatlararo pullik yuk tashiydigan furgon tijorat transporti hisoblanadi: CDL bo'lmasa ham USDOT raqami, haydovchining DOT tibbiy kartasi va ish vaqti (HOS) hisobi kerak.",
    },
  },
  {
    id: 'hotshot', share: 10,
    name: { en: 'Hotshot', ru: 'Хотшот', uz: 'Hotshot' },
    summary: {
      en: 'A heavy-duty pickup pulling a gooseneck flatbed. Fast, smaller, often urgent loads; cheaper to start than a semi.',
      ru: 'Мощный пикап с гусиной платформой. Быстрые небольшие, часто срочные грузы; дешевле начать, чем с фурой.',
      uz: "Gooseneck platformali kuchli pikap. Tez, kichik, ko'pincha shoshilinch yuklar; furadan arzonroq boshlanadi.",
    },
    specs: { length: '30–40 ft gooseneck', inside: 'Deck 40′ × 8′6″', payload: '≈ 10,000–16,000 lb', pallets: '—', loading: 'Sides or ramps', cdl: 'Class A if combined GVWR over 26,000 lb' },
    freight: { en: ['Oilfield parts', 'Small machinery', 'Expedited construction loads', 'Vehicles'], ru: ['Детали для нефтянки', 'Небольшая техника', 'Срочные стройгрузы', 'Автомобили'], uz: ['Neft konlari uchun qismlar', 'Kichik texnika', 'Shoshilinch qurilish yuklari', 'Avtomobillar'] },
    pros: { en: ['Low start-up cost', 'Good rates for urgent loads'], ru: ['Низкие стартовые вложения', 'Хорошие ставки на срочные грузы'], uz: ['Boshlash arzon', 'Shoshilinch yuklar uchun yaxshi stavka'] },
    cons: { en: ['Small capacity', 'Freight volume swings with industries like oil'], ru: ['Малая вместимость', 'Объём зависит от отраслей вроде нефти'], uz: ['Kichik sig‘im', 'Hajm neft kabi sohalarga bog‘liq'] },
    tip: { en: 'Watch the combined weight: over 26,000 lb GVWR the driver needs a Class A CDL and full DOT compliance.', ru: 'Следите за общей массой: выше 26 000 lb GVWR нужна CDL класса A и полное соответствие DOT.', uz: "Umumiy vaznga e'tibor bering: 26,000 lb GVWR dan oshsa A toifali CDL va DOT talablari kerak." },
  },
  {
    id: 'carhauler', share: 11,
    name: { en: 'Car hauler (auto transport)', ru: 'Автовоз', uz: 'Avtovoz' },
    summary: {
      en: 'A two-level open trailer with hydraulic ramps, carrying up to 9–10 cars. Enclosed versions carry high-value vehicles.',
      ru: 'Двухъярусный открытый прицеп с гидравлическими рампами, до 9–10 машин. Закрытые версии — для дорогих авто.',
      uz: "Gidravlik rampali ikki qavatli ochiq tirkama, 9–10 tagacha mashina. Yopiq turlari qimmat avtomobillar uchun.",
    },
    specs: { length: '≈ 53 ft (with the tractor ≈ 75 ft)', inside: '2 decks', payload: '7–10 cars', pallets: '—', loading: 'Cars drive up hydraulic ramps', cdl: 'Class A' },
    freight: { en: ['New cars from factories and ports', 'Dealer transfers', 'Auction vehicles', 'Private car moves'], ru: ['Новые авто с заводов и портов', 'Перевозки между дилерами', 'Авто с аукционов', 'Перевозка личных машин'], uz: ['Zavod va portlardan yangi avtolar', 'Dilerlar orasida', 'Auksion avtolari', 'Shaxsiy avto tashish'] },
    pros: { en: ['Paid per car: high revenue per trip', 'Steady dealer and auction freight'], ru: ['Оплата за машину — высокий доход с рейса', 'Стабильные грузы от дилеров и аукционов'], uz: ["Har mashina uchun to'lov — reys daromadi yuqori", 'Dilerlardan barqaror yuk'] },
    cons: { en: ['Damage claims on every vehicle', 'Complex loading order', 'Expensive insurance'], ru: ['Претензии за каждое повреждение', 'Сложный порядок погрузки', 'Дорогая страховка'], uz: ['Har bir shikast uchun da’vo', 'Murakkab yuklash tartibi', "Qimmat sug'urta"] },
    tip: { en: 'Inspect and photograph every car at pickup and note damage on the bill of lading before signing.', ru: 'Осмотрите и сфотографируйте каждую машину при погрузке и отметьте повреждения в BOL до подписи.', uz: "Yuklashda har bir mashinani ko'rib, suratga oling va imzodan oldin shikastlarni BOLga yozing." },
  },
  {
    id: 'poweronly', share: 12,
    name: { en: 'Power only', ru: 'Power only (только тягач)', uz: 'Power only (faqat tyagach)' },
    summary: {
      en: 'The carrier supplies only the tractor and driver; the trailer belongs to the shipper or broker and is already loaded.',
      ru: 'Перевозчик даёт только тягач и водителя; трейлер принадлежит отправителю или брокеру и уже загружен.',
      uz: "Tashuvchi faqat tyagach va haydovchini beradi; tirkama jo'natuvchi yoki brokerniki va allaqachon yuklangan.",
    },
    specs: { length: 'Any trailer the customer provides', inside: '—', payload: 'Per the trailer (up to 80,000 lb gross)', pallets: '—', loading: 'Hook a pre-loaded trailer (drop and hook)', cdl: 'Class A' },
    freight: { en: ['Pre-loaded trailers from big shippers', 'Trailer repositioning', 'Amazon and retail networks'], ru: ['Готовые трейлеры крупных отправителей', 'Перегон трейлеров', 'Сети Amazon и ритейла'], uz: ["Yirik jo'natuvchilarning tayyor tirkamalari", 'Tirkamalarni ko‘chirish', 'Amazon va chakana savdo tarmoqlari'] },
    pros: { en: ['No trailer to buy or maintain', 'Fast drop-and-hook, no loading wait'], ru: ['Не нужно покупать и обслуживать трейлер', 'Быстрый drop and hook без ожидания'], uz: ['Tirkama sotib olish shart emas', 'Tez drop and hook, kutishsiz'] },
    cons: { en: ['You depend on the customer’s trailer condition', 'Rates can be lower'], ru: ['Зависите от состояния чужого трейлера', 'Ставки бывают ниже'], uz: ['Begona tirkama holatiga bog‘liqsiz', 'Stavkalar pastroq bo‘lishi mumkin'] },
    tip: { en: 'Have the driver do a full pre-trip on the customer’s trailer (tyres, lights, brakes) and report defects before leaving the yard.', ru: 'Водитель должен полностью осмотреть чужой трейлер (шины, свет, тормоза) и сообщить о неисправностях до выезда.', uz: "Haydovchi begona tirkamani to'liq ko'rikdan o'tkazsin (shina, chiroq, tormoz) va chiqishdan oldin nosozliklarni xabar qilsin." },
  },
];

/** Equipment shown on the page: those with a real photo (add a `photo` to show more). */
export const TRUCKS = ALL_TRUCKS.filter((t) => t.photo);

/** DOT/FMCSA federal weight limits (interstates, without permits). */
export const AXLE_LIMITS = [
  { key: 'steer', lb: 12000 },
  { key: 'drive', lb: 34000 },
  { key: 'trailer', lb: 34000 },
];
export const GROSS_LIMIT = 80000;
