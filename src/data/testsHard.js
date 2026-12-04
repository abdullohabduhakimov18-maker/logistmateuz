// Harder answer options for the tests: every wrong answer is a plausible near-miss (a real term,
// a nearby number, a common mistake) instead of an obviously silly choice. The right answer is
// always first here; tests.js shuffles the options. Keyed by the English question text.
// Each entry: { en: [...], ru: [...], uz: [...] } with the same option order in every language.

export const HARD = {
  // ---------------------------------------------------------------- Academy
  'Who needs a special government licence and a safety deposit (bond) to work between shippers and trucks?': {
    en: ['A broker', 'A carrier’s in-house dispatcher', 'A shipper', 'A factoring company'],
    ru: ['Брокеру', 'Штатному диспетчеру перевозчика', 'Отправителю груза', 'Факторинговой компании'],
    uz: ['Brokerga', 'Tashuvchining shtatdagi dispetcheriga', "Yuk jo'natuvchiga", 'Faktoring kompaniyasiga'],
  },
  'What does TONU mean?': {
    en: ['Truck Ordered, Not Used', 'Truck On, Not Unloaded', 'Trailer Ordered, Not Unloaded', 'Time Over, No Unloading'],
    ru: ['Truck Ordered, Not Used — машину заказали, но не использовали', 'Truck On, Not Unloaded — машина на месте, но не разгружена', 'Trailer Ordered, Not Unloaded — трейлер заказан, но не разгружен', 'Time Over, No Unloading — время вышло, разгрузки нет'],
    uz: ['Truck Ordered, Not Used — mashina chaqirildi, lekin ishlatilmadi', "Truck On, Not Unloaded — mashina joyida, lekin tushirilmagan", "Trailer Ordered, Not Unloaded — tirkama chaqirilgan, lekin tushirilmagan", "Time Over, No Unloading — vaqt tugadi, tushirish yo'q"],
  },
  'The driver has to wait a whole night because the warehouse can only load tomorrow. Which extra payment fits?': {
    en: ['Layover', 'Detention', 'Lumper', 'TONU'],
    ru: ['Layover', 'Detention', 'Lumper', 'TONU'],
    uz: ['Layover', 'Detention', 'Lumper', 'TONU'],
  },
  'What should you do before taking a load from a broker you do not know?': {
    en: ['Check that the broker is real and get the price in writing', 'Ask for the rate confirmation after delivery', 'Book it if the rate is above the market average', 'Agree the rate by phone and start the trip'],
    ru: ['Проверить, что брокер настоящий, и получить цену письменно', 'Попросить rate confirmation после доставки', 'Брать, если ставка выше средней по рынку', 'Договориться о цене по телефону и выезжать'],
    uz: ["Broker haqiqiyligini tekshirish va narxni yozma olish", "Rate confirmation'ni yetkazishdan keyin so'rash", "Stavka bozordan yuqori bo'lsa olish", 'Narxni telefonda kelishib, yo‘lga chiqish'],
  },
  'Which tool shows where a truck is and how many driving hours are left?': {
    en: ['An ELD tracker like Samsara or Motive', 'A load board like DAT', 'The FMCSA SAFER website', 'The rate confirmation in the TMS'],
    ru: ['ELD-трекер, например Samsara или Motive', 'Биржа грузов, например DAT', 'Сайт FMCSA SAFER', 'Rate confirmation в TMS'],
    uz: ['Samsara yoki Motive kabi ELD treker', 'DAT kabi yuk birjasi', 'FMCSA SAFER sayti', "TMS'dagi rate confirmation"],
  },
  'A “broker” with a free email address says: hurry, take it now, and the address changed. What do you do?': {
    en: ['Look up the MC number on the FMCSA website and call the official phone number', 'Call the phone number in the email signature to confirm', 'Reply to the email and ask them to confirm their MC number', 'Book it, but only with quick pay'],
    ru: ['Проверить MC-номер на сайте FMCSA и позвонить по официальному номеру', 'Позвонить по номеру из подписи письма', 'Ответить на письмо и попросить подтвердить MC-номер', 'Брать, но только с быстрой оплатой'],
    uz: ["MC raqamini FMCSA saytida tekshirib, rasmiy raqamga qo'ng'iroq qilish", "Xat imzosidagi raqamga qo'ng'iroq qilish", "Xatga javob yozib, MC raqamini tasdiqlashni so'rash", "Olish, lekin faqat tez to'lov bilan"],
  },
  'Many loads go INTO Florida but few come OUT. What should you do?': {
    en: ['Ask for a higher price or plan the way out first', 'Take it and look for a reload after delivery', 'Take it only if the rate per loaded mile is above average', 'Never take loads into Florida'],
    ru: ['Просить цену выше или заранее планировать выезд', 'Брать, а обратный груз искать после доставки', 'Брать, только если ставка за милю с грузом выше средней', 'Никогда не брать грузы во Флориду'],
    uz: ["Yuqoriroq narx so'rash yoki chiqishni oldindan rejalash", "Olish, qaytish yukini yetkazgandan keyin izlash", "Faqat yukli milga stavka o'rtachadan yuqori bo'lsa olish", 'Floridaga hech qachon yuk olmaslik'],
  },
  'Which area is usually best for finding the next load quickly?': {
    en: ['A big hub like Chicago, Atlanta or Dallas', 'A tourist city like Las Vegas or Orlando', 'An oil-field town like Williston', 'A port town in Maine'],
    ru: ['Крупный хаб: Чикаго, Атланта или Даллас', 'Туристический город: Лас-Вегас или Орландо', 'Нефтяной город, например Уиллистон', 'Портовый город в Мэне'],
    uz: ['Chikago, Atlanta yoki Dallas kabi katta markaz', 'Las-Vegas yoki Orlando kabi turistik shahar', 'Uilliston kabi neft shaharchasi', 'Meyndagi port shaharcha'],
  },
  'Which is worse for a team?': {
    en: ['A missing update', 'An update that is 10 minutes late', 'An update sent by text instead of email', 'An update with a typo in the street name'],
    ru: ['Пропущенный апдейт', 'Апдейт с опозданием на 10 минут', 'Апдейт по SMS вместо почты', 'Апдейт с опечаткой в названии улицы'],
    uz: ["O'tkazib yuborilgan apdeyt", '10 daqiqa kechikkan apdeyt', "Pochta o'rniga SMS bilan yuborilgan apdeyt", "Ko'cha nomida xato bor apdeyt"],
  },
  'When should you tell a bigger person (escalate)?': {
    en: ['The driver is quiet after two tries', 'The driver is 15 minutes behind but still on time', 'The receiver moved the appointment and the driver can still make it', 'The driver asks about the next load'],
    ru: ['Водитель молчит после двух попыток связаться', 'Водитель отстаёт на 15 минут, но успевает', 'Получатель перенёс время, и водитель всё равно успевает', 'Водитель спрашивает о следующем грузе'],
    uz: ["Haydovchi ikki urinishdan keyin ham javob bermasa", "Haydovchi 15 daqiqa orqada, lekin ulguradi", "Qabul qiluvchi vaqtni surdi, haydovchi baribir ulguradi", "Haydovchi keyingi yuk haqida so'rasa"],
  },
  'Which status means the boxes are on the truck and the paper is signed?': {
    en: ['Loaded', 'Booked', 'At shipper', 'Dispatched'],
    ru: ['Loaded', 'Booked', 'At shipper', 'Dispatched'],
    uz: ['Loaded', 'Booked', 'At shipper', 'Dispatched'],
  },
  'What should every update message include?': {
    en: ['Load number, place, time and next update time', 'Load number, rate and broker name', 'Driver name, truck number and fuel level', 'Place and time only'],
    ru: ['Номер груза, место, время и время следующего апдейта', 'Номер груза, ставку и имя брокера', 'Имя водителя, номер машины и уровень топлива', 'Только место и время'],
    uz: ['Yuk raqami, joy, vaqt va keyingi apdeyt vaqti', 'Yuk raqami, stavka va broker nomi', "Haydovchi ismi, mashina raqami va yoqilg'i darajasi", 'Faqat joy va vaqt'],
  },
  'Which source often brings people who stay the longest?': {
    en: ['Referrals from current drivers', 'Job board ads', 'Social media ads', 'Driving-school job fairs'],
    ru: ['Рекомендации от текущих водителей', 'Объявления на сайтах вакансий', 'Реклама в соцсетях', 'Ярмарки вакансий в автошколах'],
    uz: ['Hozirgi haydovchilarning tavsiyalari', "Ish saytlaridagi e'lonlar", 'Ijtimoiy tarmoqlardagi reklama', "Haydovchilik maktablaridagi ish yarmarkalari"],
  },
  'The Clearinghouse says a driver is not allowed to drive. What do you do?': {
    en: ['Do not let the driver do driving work', 'Hire if a new drug test comes back clean', 'Hire for local routes only', 'Hire and report it within 30 days'],
    ru: ['Не допускать водителя к вождению', 'Нанять, если новый тест на наркотики чистый', 'Нанять только на местные маршруты', 'Нанять и сообщить об этом в течение 30 дней'],
    uz: ["Haydovchini haydashga qo'ymaslik", "Yangi giyohvandlik testi toza bo'lsa ishga olish", 'Faqat mahalliy yo‘nalishlarga olish', "Ishga olib, 30 kun ichida xabar berish"],
  },
  'Why should you be honest about pay and routes in a job offer?': {
    en: ['If you promise too much, people quit fast', 'Job boards reject offers without a pay range', 'It lowers the cost of the background check', 'It speeds up the MVR review'],
    ru: ['Если обещать слишком много, люди быстро уходят', 'Сайты вакансий отклоняют объявления без вилки зарплаты', 'Это удешевляет проверку прошлого', 'Это ускоряет проверку MVR'],
    uz: ["Ortiqcha va'da bersangiz, odamlar tez ketadi", "Ish saytlari maosh oralig'isiz e'lonlarni rad etadi", "Bu o'tmishni tekshirishni arzonlashtiradi", 'Bu MVR tekshiruvini tezlashtiradi'],
  },
  'Which number tells you if the people you hired are still here?': {
    en: ['90-day retention', 'Cost per hire', 'Time to hire', 'Number of applications'],
    ru: ['Удержание за 90 дней', 'Стоимость найма', 'Время найма', 'Число заявок'],
    uz: ['90 kunlik saqlanish', 'Bir yollash narxi', 'Yollash vaqti', 'Arizalar soni'],
  },
  'A person’s story is different on the phone and in the papers. What do you do?': {
    en: ['Treat it as a red flag, ask why, and check the papers', 'Trust the papers and skip the question', 'Trust what they said on the phone', 'Reject them without asking'],
    ru: ['Считать это тревожным сигналом, спросить почему и проверить документы', 'Верить документам и не спрашивать', 'Верить тому, что сказали по телефону', 'Отказать, не спрашивая'],
    uz: ["Buni xavf belgisi deb bilish, sababini so'rash va hujjatlarni tekshirish", "Hujjatlarga ishonib, so'ramaslik", 'Telefonda aytilganiga ishonish', "So'ramasdan rad etish"],
  },
  'Which is NOT a fair reason to say no to someone?': {
    en: ['Their religion or age', 'A failed drug test', 'A suspended licence', 'Several preventable accidents'],
    ru: ['Религия или возраст', 'Проваленный тест на наркотики', 'Приостановленные права', 'Несколько предотвратимых аварий'],
    uz: ['Dini yoki yoshi', "Giyohvandlik testidan o'ta olmagani", "Guvohnomasi to'xtatilgani", "Bir necha oldini olsa bo'ladigan avariya"],
  },
  'A driver starts work at 06:00 after a full 10-hour rest. When does the 14-hour window end?': {
    en: ['20:00', '19:00', '17:00', '16:00'],
    ru: ['20:00', '19:00', '17:00', '16:00'],
    uz: ['20:00', '19:00', '17:00', '16:00'],
  },
  'The ELD stops working. What should the driver do?': {
    en: ['Write down the problem, tell the company within 24 hours and use paper logs', 'Use paper logs; there is no need to tell anyone', 'Stop driving until the ELD is repaired', 'Keep driving and let the ELD rebuild the logs later'],
    ru: ['Записать проблему, сообщить компании в течение 24 часов и вести бумажные логи', 'Вести бумажные логи, никому сообщать не нужно', 'Не ехать, пока ELD не починят', 'Ехать дальше, ELD восстановит логи потом'],
    uz: ["Muammoni yozib, 24 soat ichida kompaniyaga aytish va qog'oz loglarga o'tish", "Qog'oz loglarga o'tish, hech kimga aytish shart emas", "ELD tuzatilmaguncha haydamaslik", "Haydashda davom etish, ELD loglarni keyin tiklaydi"],
  },
  'A customer says: get the driver there no matter what. The driver is out of hours. What do you do?': {
    en: ['Explain the driver’s legal limit and suggest a new time or a rest plan', 'Move the driver to personal conveyance for the last miles', 'Log the extra driving as on-duty, not driving', 'Use the 30-minute break to reset the hours'],
    ru: ['Объяснить законный лимит водителя и предложить новое время или план отдыха', 'Перевести водителя в personal conveyance на последние мили', 'Записать лишнее вождение как on-duty, not driving', 'Использовать 30-минутный перерыв, чтобы обнулить часы'],
    uz: ["Haydovchining qonuniy chegarasini tushuntirib, yangi vaqt yoki dam olish rejasini taklif qilish", "Oxirgi millar uchun personal conveyance holatiga o'tkazish", "Ortiqcha haydashni on-duty, not driving deb yozish", "Soatlarni nolga tushirish uchun 30 daqiqalik tanaffusdan foydalanish"],
  },
  'A driver reports bad brakes. What should happen?': {
    en: ['The truck stays parked until it is fixed', 'Drive slowly to the nearest shop with the load', 'Finish the delivery, then repair', 'Adjust the brakes and continue if they feel better'],
    ru: ['Машина стоит, пока её не починят', 'Медленно доехать с грузом до ближайшего сервиса', 'Сначала доставить груз, потом ремонт', 'Подтянуть тормоза и ехать, если стало лучше'],
    uz: ["Mashina tuzatilguncha turadi", "Yuk bilan eng yaqin ustaxonaga sekin borish", "Avval yetkazish, keyin ta'mirlash", "Tormozni sozlab, yaxshilansa davom etish"],
  },
  'What does a DVIR record?': {
    en: ['The driver’s inspection of the truck', 'A roadside inspection by the police', 'The driver’s hours of service', 'The truck’s maintenance schedule'],
    ru: ['Осмотр машины водителем', 'Дорожную проверку полицией', 'Рабочие часы водителя', 'График техобслуживания'],
    uz: ["Haydovchining mashinani ko'rigi", "Politsiyaning yo'ldagi tekshiruvi", 'Haydovchining ish soatlari', "Mashinaning texnik xizmat jadvali"],
  },
  'Why set reminders 60, 30 and 7 days before a paper runs out?': {
    en: ['So the truck never has to stop for a late renewal', 'Because insurers require three written warnings', 'So the fine is smaller if the renewal is late', 'Because the state sends the forms on those days'],
    ru: ['Чтобы машине никогда не пришлось стоять из-за просроченного документа', 'Потому что страховщики требуют три письменных напоминания', 'Чтобы штраф за просрочку был меньше', 'Потому что штат присылает формы в эти дни'],
    uz: ["Mashina hujjat kechikkani uchun hech qachon to'xtab qolmasligi uchun", "Sug'urtachilar uch marta yozma ogohlantirishni talab qilgani uchun", "Kechikish jarimasi kamroq bo'lishi uchun", "Shtat shakllarni o'sha kunlari yuborgani uchun"],
  },
  'Which is the better way to compare an old and a new truck?': {
    en: ['The total cost per mile', 'The purchase price', 'The monthly payment', 'The fuel economy alone'],
    ru: ['Полная стоимость на милю', 'Цена покупки', 'Ежемесячный платёж', 'Только расход топлива'],
    uz: ['Bir milga umumiy xarajat', 'Sotib olish narxi', "Oylik to'lov", "Faqat yoqilg'i sarfi"],
  },
  'An invoice is dated Nov 10 with Net 30 terms. When is it due?': {
    en: ['Dec 10', 'Dec 9', 'Dec 1', 'Nov 30'],
    ru: ['10 декабря', '9 декабря', '1 декабря', '30 ноября'],
    uz: ['10 dekabr', '9 dekabr', '1 dekabr', '30 noyabr'],
  },
  'An email says: “We changed our bank. Pay the new account.” What do you do?': {
    en: ['Call the known number and check first', 'Ask them to send a signed letter on company paper', 'Send a small test payment to the new account', 'Ask your factoring company to pay them instead'],
    ru: ['Сначала позвонить по известному номеру и проверить', 'Попросить письмо с подписью на бланке компании', 'Отправить небольшой тестовый платёж на новый счёт', 'Попросить факторинговую компанию заплатить вместо вас'],
    uz: ["Avval ma'lum raqamga qo'ng'iroq qilib tekshirish", "Kompaniya blankasida imzoli xat so'rash", "Yangi hisobga kichik sinov to'lovini yuborish", "Faktoring kompaniyasidan siz o'rningizga to'lashni so'rash"],
  },
  'What does A/R mean?': {
    en: ['Money customers owe you', 'Money you owe others', 'Money already received in the bank', 'Money set aside for taxes'],
    ru: ['Деньги, которые клиенты должны вам', 'Деньги, которые вы должны другим', 'Деньги, уже поступившие в банк', 'Деньги, отложенные на налоги'],
    uz: ['Mijozlar sizga qarzdor pul', 'Siz boshqalarga qarzdor pul', 'Bankka allaqachon tushgan pul', 'Soliqlar uchun ajratilgan pul'],
  },
  'What is reconciliation?': {
    en: ['Matching your books with the bank', 'Matching the rate confirmation with the BOL', 'Matching driver pay with miles driven', 'Closing invoices that were never paid'],
    ru: ['Сверка учёта с банком', 'Сверка rate confirmation с BOL', 'Сверка оплаты водителя с милями', 'Закрытие неоплаченных счетов'],
    uz: ['Hisob-kitobni bank bilan solishtirish', 'Rate confirmation’ni BOL bilan solishtirish', "Haydovchi maoshini millar bilan solishtirish", "To'lanmagan hisoblarni yopish"],
  },
  'What do we call the path a driver follows from first contact to the first day of work?': {
    en: ['The pipeline', 'The driver qualification file', 'The onboarding packet', 'The roster'],
    ru: ['Воронка (pipeline)', 'Квалификационное дело водителя', 'Пакет документов для оформления', 'Список водителей (roster)'],
    uz: ['Pipeline (voronka)', 'Haydovchining malaka fayli', "Ishga qabul hujjatlar to'plami", "Haydovchilar ro'yxati (roster)"],
  },

  // ---------------------------------------------------------------- Truck types
  'What is the most common trailer in US trucking?': {
    en: ['53′ dry van', '53′ reefer', '48′ flatbed', '28′ pup trailer'],
    ru: ['53′ драй-ван', '53′ рефрижератор', '48′ флэтбед', '28′ прицеп-«пап» (pup)'],
    uz: ['53′ dry van', '53′ reefer', '48′ flatbed', '28′ pup tirkama'],
  },
  'What is the maximum legal payload of a 53′ dry van?': {
    en: ['About 45,000 lb', 'About 38,000 lb', 'About 52,000 lb', 'About 34,000 lb'],
    ru: ['Около 45 000 lb', 'Около 38 000 lb', 'Около 52 000 lb', 'Около 34 000 lb'],
    uz: ['Taxminan 45,000 lb', 'Taxminan 38,000 lb', 'Taxminan 52,000 lb', 'Taxminan 34,000 lb'],
  },
  'What is the maximum gross weight (truck + trailer + load) without a special permit?': {
    en: ['80,000 lb', '73,280 lb', '88,000 lb', '105,500 lb'],
    ru: ['80 000 lb', '73 280 lb', '88 000 lb', '105 500 lb'],
    uz: ['80,000 lb', '73,280 lb', '88,000 lb', '105,500 lb'],
  },
  'What is the weight limit on the steer (front) axle?': {
    en: ['12,000 lb', '10,000 lb', '14,000 lb', '20,000 lb'],
    ru: ['12 000 lb', '10 000 lb', '14 000 lb', '20 000 lb'],
    uz: ['12,000 lb', '10,000 lb', '14,000 lb', '20,000 lb'],
  },
  'What is the weight limit on the drive tandem axles?': {
    en: ['34,000 lb', '30,000 lb', '36,000 lb', '40,000 lb'],
    ru: ['34 000 lb', '30 000 lb', '36 000 lb', '40 000 lb'],
    uz: ['34,000 lb', '30,000 lb', '36,000 lb', '40,000 lb'],
  },
  'Why does a dry van carry about 2,500 lb more than a reefer?': {
    en: ['It has no insulation or refrigeration unit, so it is lighter', 'Reefer loads must leave space for airflow', 'Reefers have a lower federal gross weight limit', 'A dry van floor is rated for heavier forklifts'],
    ru: ['У него нет изоляции и холодильной установки, он легче', 'В рефрижераторе нужно оставлять место для потока воздуха', 'Для рефрижераторов ниже федеральный лимит полной массы', 'Пол драй-вана рассчитан на более тяжёлые погрузчики'],
    uz: ["Izolyatsiya va sovutgichi yo'q, shuning uchun yengilroq", "Reeferda havo aylanishi uchun joy qoldirish kerak", "Reeferlar uchun federal to'liq vazn chegarasi pastroq", "Dry van poli og'irroq yuklagichlarga mo'ljallangan"],
  },
  'How do flatbeds usually load, compared with dry vans?': {
    en: ['From the sides or top, often by crane or forklift', 'From the rear at a dock, like a van', 'Only from the rear with a forklift on a ramp', 'From the side, but only with a liftgate'],
    ru: ['Сбоку или сверху, часто краном или погрузчиком', 'Сзади у рампы, как фургон', 'Только сзади погрузчиком по трапу', 'Сбоку, но только с гидробортом'],
    uz: ["Yon yoki yuqoridan, ko'pincha kran yoki yuklagich bilan", 'Orqadan rampada, furgon kabi', 'Faqat orqadan, trap orqali yuklagich bilan', 'Yondan, lekin faqat gidrobort bilan'],
  },
  'Which licence is needed to drive a tractor-trailer?': {
    en: ['Class A CDL', 'Class B CDL', 'Class B CDL with a doubles endorsement', 'Class C CDL with an air-brake endorsement'],
    ru: ['CDL класса A', 'CDL класса B', 'CDL класса B с отметкой на сцепки (doubles)', 'CDL класса C с отметкой на пневмотормоза'],
    uz: ['A toifali CDL', 'B toifali CDL', 'Doubles belgisi bor B toifali CDL', 'Pnevmotormoz belgisi bor C toifali CDL'],
  },
  'How much cargo does a typical 26′ box truck carry?': {
    en: ['About 10,000 lb', 'About 6,000 lb', 'About 16,000 lb', 'About 26,000 lb'],
    ru: ['Около 10 000 lb', 'Около 6 000 lb', 'Около 16 000 lb', 'Около 26 000 lb'],
    uz: ['Taxminan 10,000 lb', 'Taxminan 6,000 lb', 'Taxminan 16,000 lb', 'Taxminan 26,000 lb'],
  },
  'What is the usual height limit of a dry van trailer?': {
    en: ['13′ 6″', '13′ 0″', '14′ 0″', '12′ 6″'],
    ru: ['13′ 6″', '13′ 0″', '14′ 0″', '12′ 6″'],
    uz: ['13′ 6″', '13′ 0″', '14′ 0″', '12′ 6″'],
  },
  'Which trailer would you book for frozen food?': {
    en: ['Reefer (refrigerated)', 'Insulated dry van without a cooling unit', 'Dry van, if it is winter', 'Conestoga (covered flatbed)'],
    ru: ['Рефрижератор', 'Утеплённый драй-ван без холодильника', 'Драй-ван, если зима', 'Conestoga (крытый флэтбед)'],
    uz: ['Reefer (sovutgichli)', 'Sovutgichsiz izolyatsiyali dry van', "Qish bo'lsa, dry van", "Conestoga (yopiq flatbed)"],
  },

  // ---------------------------------------------------------------- Tolls
  'Are most US Interstate highways toll roads?': {
    en: ['No: federal law bans tolls on existing Interstate lanes, with exceptions', 'Yes: most Interstates east of the Mississippi charge trucks', 'No, but every Interstate bridge charges trucks', 'Yes: trucks pay on every Interstate, cars do not'],
    ru: ['Нет: закон запрещает плату на существующих полосах, есть исключения', 'Да: большинство трасс восточнее Миссисипи платные для грузовиков', 'Нет, но все мосты на трассах платные для грузовиков', 'Да: грузовики платят на всех трассах, легковые — нет'],
    uz: ["Yo'q: qonun mavjud yo'laklarda to'lovni taqiqlaydi, istisnolar bor", "Ha: Missisipidan sharqdagi ko'p magistrallar yuk mashinalari uchun pullik", "Yo'q, lekin magistraldagi barcha ko'priklar pullik", "Ha: yuk mashinalari hamma magistralda to'laydi, yengil mashinalar emas"],
  },
  'What sets the toll class of a truck on most toll roads?': {
    en: ['The number of axles', 'The gross weight on the bill of lading', 'The length of the trailer alone', 'The type of freight carried'],
    ru: ['Число осей', 'Полная масса по накладной (BOL)', 'Только длина трейлера', 'Тип перевозимого груза'],
    uz: ["O'qlar soni", "Yuk xatidagi (BOL) to'liq vazn", 'Faqat tirkama uzunligi', 'Tashilayotgan yuk turi'],
  },
  'What happens when a truck without a transponder passes a cashless toll gantry?': {
    en: ['Cameras record the plate and a higher-rate bill is mailed to the owner', 'The camera bills the plate owner at the transponder rate', 'A violation notice is mailed instead, with no toll charged', 'The toll is billed to the broker on the load'],
    ru: ['Камеры снимут номер, и владельцу придёт счёт по повышенному тарифу', 'Камера выставит владельцу счёт по тарифу транспондера', 'Придёт только уведомление о нарушении, без платы за проезд', 'Плату выставят брокеру этого груза'],
    uz: ["Kameralar raqamni suratga oladi va egasiga yuqoriroq tarifda hisob yuboriladi", "Kamera egasiga transponder tarifida hisob yuboradi", "To'lovsiz, faqat qoidabuzarlik xabari yuboriladi", "To'lov shu yukning brokeriga yoziladi"],
  },
  'On the Pennsylvania Turnpike, how does Toll By Plate compare with E-ZPass?': {
    en: ['It costs double', 'About 25% more', 'About 50% more', 'The same price'],
    ru: ['Вдвое дороже', 'Примерно на 25% дороже', 'Примерно на 50% дороже', 'Столько же'],
    uz: ['Ikki baravar qimmat', 'Taxminan 25% qimmat', 'Taxminan 50% qimmat', 'Bir xil narx'],
  },
  'In which direction do the Port Authority bridges and tunnels (George Washington Bridge, Lincoln, Holland) charge tolls?': {
    en: ['Only when entering New York', 'Only when entering New Jersey', 'Both directions, half price each way', 'Eastbound by day, westbound at night'],
    ru: ['Только при въезде в Нью-Йорк', 'Только при въезде в Нью-Джерси', 'В обе стороны, по полцены', 'Днём на восток, ночью на запад'],
    uz: ['Faqat Nyu-Yorkka kirishda', 'Faqat Nyu-Jersiga kirishda', 'Ikki tomonga, yarim narxda', 'Kunduzi sharqqa, tunda gʻarbga'],
  },
  'When is the cheapest truck rate at the Port Authority crossings into New York?': {
    en: ['Weekday overnight: Sunday–Thursday, 10 p.m.–6 a.m.', 'All weekend, Saturday and Sunday', 'Weekday off-peak, 9 a.m.–3 p.m.', 'It is the same at every hour'],
    ru: ['Ночью в будни: с воскресенья по четверг, 22:00–6:00', 'Все выходные, суббота и воскресенье', 'В будни вне пика, 9:00–15:00', 'В любое время одинаково'],
    uz: ['Ish kunlari tunda: yakshanbadan payshanbagacha, 22:00–6:00', 'Butun dam olish kunlari, shanba va yakshanba', "Ish kunlari tig'iz bo'lmagan vaqtda, 9:00–15:00", 'Har soatda bir xil'],
  },
  'How does a ticket (closed) toll system charge you?': {
    en: ['It records where you enter and charges at the exit by distance and class', 'A flat toll at each plaza you pass', 'A fixed amount by class when you enter', 'By the time spent on the road'],
    ru: ['Запоминает въезд и при выезде берёт плату по расстоянию и классу', 'Фиксированная плата на каждом пункте', 'Фиксированная сумма по классу при въезде', 'По времени, проведённому на дороге'],
    uz: ["Kirish joyini yozib oladi va chiqishda masofa va sinf bo'yicha oladi", "Har bir punktda qat'iy to'lov", "Kirishda sinf bo'yicha qat'iy summa", "Yo'lda o'tkazilgan vaqt bo'yicha"],
  },
  'Can a 5-axle truck use the Virginia 495, 95 and 395 Express Lanes?': {
    en: ['No: vehicles with more than two axles are not allowed', 'Yes, but only outside rush hour', 'Yes, at three times the car price', 'Only with an E-ZPass Flex set to HOV'],
    ru: ['Нет: машинам с более чем двумя осями нельзя', 'Да, но только вне часа пик', 'Да, по тройному тарифу легковой', 'Только с E-ZPass Flex в режиме HOV'],
    uz: ["Yo'q: ikkitadan ortiq o'qli mashinalarga mumkin emas", "Ha, lekin faqat tig'iz vaqtdan tashqari", 'Ha, yengil mashina narxining uch baravarida', 'Faqat HOV rejimidagi E-ZPass Flex bilan'],
  },
  'Which toll system is used in California?': {
    en: ['FasTrak', 'E-ZPass', 'TxTag', 'SunPass'],
    ru: ['FasTrak', 'E-ZPass', 'TxTag', 'SunPass'],
    uz: ['FasTrak', 'E-ZPass', 'TxTag', 'SunPass'],
  },
  'Which tunnel bans tractor-trailers in both directions?': {
    en: ['Holland Tunnel', 'Lincoln Tunnel', 'Fort McHenry Tunnel', 'Hampton Roads Bridge-Tunnel'],
    ru: ['Тоннель Холланд', 'Тоннель Линкольна', 'Тоннель Форт-Мак-Генри', 'Мост-тоннель Хэмптон-Роудс'],
    uz: ['Holland tunneli', 'Linkoln tunneli', 'Fort-MakGenri tunneli', "Xempton-Rouds ko'prik-tunneli"],
  },
  'Where should toll costs go when you quote a load?': {
    en: ['Into the rate: they are normally the carrier’s cost', 'Into the fuel surcharge line', 'Billed to the receiver as a lumper fee', 'Deducted from the driver’s settlement'],
    ru: ['В ставку: обычно это расход перевозчика', 'В строку топливной надбавки', 'Выставить получателю как lumper', 'Вычесть из расчёта водителя'],
    uz: ["Stavkaga: odatda bu tashuvchining xarajati", "Yoqilg'i ustamasi qatoriga", "Qabul qiluvchiga lumper sifatida yozish", "Haydovchi hisob-kitobidan ushlab qolish"],
  },
  'When it is 9:00 in New York (Eastern), what time is it in California (Pacific)?': {
    en: ['6:00', '7:00', '5:00', '12:00'],
    ru: ['6:00', '7:00', '5:00', '12:00'],
    uz: ['6:00', '7:00', '5:00', '12:00'],
  },

  // ---------------------------------------------------------------- Freight regions
  'What is a "dead zone" in trucking?': {
    en: ['An area where much more freight comes in than goes out', 'An area with more trucks than loads in both directions', 'A market where loads are few but outbound rates are high', 'An area where trucks may not run at night'],
    ru: ['Район, куда груза приходит гораздо больше, чем уходит', 'Район, где машин больше, чем грузов, в обе стороны', 'Рынок, где грузов мало, но ставки на выход высокие', 'Район, где грузовикам нельзя ездить ночью'],
    uz: ["Chiqqanidan ancha ko'p yuk kiradigan hudud", "Ikki tomonga ham mashina yukdan ko'p hudud", "Yuk kam, lekin chiqish stavkalari yuqori bozor", "Tunda yuk mashinalari yurishi mumkin bo'lmagan hudud"],
  },
  'What is deadhead?': {
    en: ['Driving with an empty trailer to the next pickup', 'Driving the tractor with no trailer attached', 'Waiting at the dock without detention pay', 'A loaded trip the broker did not pay for'],
    ru: ['Езда с пустым прицепом до следующей погрузки', 'Езда тягача без прицепа', 'Ожидание у рампы без оплаты простоя', 'Рейс с грузом, который брокер не оплатил'],
    uz: ["Keyingi yuklashga bo'sh tirkama bilan yurish", 'Tyagachning tirkamasiz yurishi', "Rampada to'lovsiz kutish", "Broker to'lamagan yukli reys"],
  },
  'When does South Florida have its best outbound freight?': {
    en: ['January to May, during produce season', 'June to September, during summer tourism', 'October to December, before the holidays', 'All year: Florida has strong outbound'],
    ru: ['С января по май, в сезон урожая', 'С июня по сентябрь, в летний туристический сезон', 'С октября по декабрь, перед праздниками', 'Круглый год: у Флориды сильный выход'],
    uz: ['Yanvardan maygacha, hosil mavsumida', 'Iyundan sentyabrgacha, yozgi turizm mavsumida', 'Oktyabrdan dekabrgacha, bayramlardan oldin', "Butun yil: Floridada chiqish kuchli"],
  },
  'Which city is the most connected freight hub in the US, with loads every day of the year?': {
    en: ['Chicago', 'Denver', 'Phoenix', 'Salt Lake City'],
    ru: ['Чикаго', 'Денвер', 'Финикс', 'Солт-Лейк-Сити'],
    uz: ['Chikago', 'Denver', 'Feniks', 'Solt-Leyk-Siti'],
  },
  'You deliver to Las Vegas. Where are the nearest reliable reloads?': {
    en: ['Los Angeles or Phoenix', 'Salt Lake City or Denver', 'Reno or Sacramento', 'Albuquerque or El Paso'],
    ru: ['Лос-Анджелес или Финикс', 'Солт-Лейк-Сити или Денвер', 'Рино или Сакраменто', 'Альбукерке или Эль-Пасо'],
    uz: ['Los-Anjeles yoki Feniks', 'Solt-Leyk-Siti yoki Denver', 'Reno yoki Sakramento', 'Albukerke yoki El-Paso'],
  },
  'What does a low load-to-truck ratio in an area tell you?': {
    en: ['Trucks compete for few loads, so rates are low', 'Shippers compete for trucks, so rates are high', 'Loads and trucks are balanced, so rates are average', 'Brokers are holding loads back, so rates will jump'],
    ru: ['Машины борются за мало грузов, ставки низкие', 'Отправители борются за машины, ставки высокие', 'Грузов и машин поровну, ставки средние', 'Брокеры придерживают грузы, ставки скоро вырастут'],
    uz: ["Mashinalar kam yuk uchun kurashadi, stavkalar past", "Jo'natuvchilar mashina uchun kurashadi, stavkalar yuqori", "Yuk va mashina teng, stavkalar o'rtacha", "Brokerlar yukni ushlab turibdi, stavkalar sakraydi"],
  },
  'Why does a load into a dead zone often pay more per mile?': {
    en: ['The truck will struggle to find a load out, so the rate must cover the way back', 'Tolls are higher on roads into those areas', 'Receivers there must pay detention by law', 'Fuel there costs much more than elsewhere'],
    ru: ['Машине будет трудно найти груз обратно, ставка должна покрыть выезд', 'На дорогах туда выше платные сборы', 'Получатели там по закону платят за простой', 'Топливо там намного дороже'],
    uz: ["Mashina qaytish yukini qiyin topadi, stavka chiqishni qoplashi kerak", "U yerga boradigan yo'llarda to'lovlar yuqori", "U yerdagi qabul qiluvchilar qonun bo'yicha kutish uchun to'laydi", "U yerda yoqilg'i ancha qimmat"],
  },
  'Which region is described as the biggest dead-zone area, where most freight is just passing through?': {
    en: ['Mountain West & Plains', 'Northeast', 'Southeast', 'West Coast & Pacific Northwest'],
    ru: ['Горный Запад и Равнины', 'Северо-Восток', 'Юго-Восток', 'Западное побережье и Северо-Запад'],
    uz: ["Tog'li G'arb va Tekisliklar", 'Shimoli-sharq', 'Janubi-sharq', "G'arbiy sohil va Shimoli-g'arb"],
  },
};
