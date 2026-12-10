import { asset } from '../lib/asset'
// Демо-данные MVP (без БД). В продакшене — облачная база контента (API).
export type Level = 'kid' | 'tourist' | 'expert'
export type PlaceType = 'Музеи' | 'Выставки' | 'Галереи' | 'Культурные места' | 'Лекции' | 'Кофейни' | 'Парки'

// Цвет точки на карте по категории
export const typeColors: Record<PlaceType, string> = {
  'Музеи': '#F2B705',
  'Выставки': '#F28C28',
  'Галереи': '#E0569B',
  'Культурные места': '#7B61FF',
  'Лекции': '#1FA39A',
  'Кофейни': '#8B5E3C',
  'Парки': '#43A047',
}

export interface Place {
  id: string
  name: string
  subtitle: string
  type: PlaceType
  tags: string[]
  address: string
  coords: [number, number]
  rating: number
  reviews: number
  popular?: boolean
  small?: boolean
  distance: string
  img: string
  thumb: string
  hours: string
  howTo: string
  price: string
  description: string
  exhibition?: { title: string; dates: string; text: string; img: string }
  audio?: { title: string; duration: string; stops: number; levels: Record<Level, string> }
}

export interface Route { title: string; time: string; walk: string; stops: string[] }

const raw = {
  categories: [
    { id: 'exhibitions', name: 'Выставки', icon: 'frame' },
    { id: 'galleries', name: 'Галереи', icon: 'museum' },
    { id: 'walks', name: 'Прогулки', icon: 'walk' },
    { id: 'lectures', name: 'Лекции', icon: 'bulb' },
  ],

  mapFilters: ['Все', 'Музеи', 'Выставки', 'Галереи', 'Культурные места', 'Лекции', 'Кофейни', 'Парки'],

  places: [
    {
      id: 'fontanka',
      name: 'Галерея на Фонтанке',
      subtitle: 'Галерея современного искусства',
      type: 'Галереи', tags: ['Галерея', 'Современное искусство'],
      address: 'наб. реки Фонтанки, 24',
      coords: [59.9365, 30.3418],
      rating: 4.8, reviews: 320, popular: true, distance: '1,2 км',
      img: asset('img/gallery.jpg'), thumb: asset('img/hall2.jpg'),
      hours: 'Вт–Вс 12:00–20:00', howTo: '5 мин от м. Гостиный двор', price: 'Вход 300 ₽',
      small: true,
      description: 'Галерея на Фонтанке — камерное пространство для современного искусства. Здесь проходят выставки молодых и известных художников, лекции, встречи и специальные события. Пространство занимает анфиладу бывших купеческих комнат с окнами на реку: свет здесь меняется в течение дня, и кураторы строят экспозиции с учётом этого.',
      exhibition: {
        title: '«Тихий свет»', dates: '12 мая — 28 июля 2026',
        text: 'Современные художники о близости, доме и городе.', img: asset('img/tihiy-svet.jpg'),
      },
      audio: {
        title: 'Аудиогид «Тихий свет»', duration: '18 мин', stops: 6,
        levels: {
          kid: 'Привет! Ты в галерее на Фонтанке. Посмотри на большую картину у окна: художница рисовала её целый год и каждое утро добавляла немного света. Попробуй найти на ней спрятанную кошку!',
          tourist: 'Добро пожаловать в Галерею на Фонтанке. Выставка «Тихий свет» объединяет двенадцать петербургских художников. Их общая тема — утренний свет в городских квартирах, тот самый, который знаком каждому, кто жил у воды.',
          expert: 'Экспозиция «Тихий свет» продолжает линию ленинградского камерного интерьера шестидесятых годов. Обратите внимание на работу с рассеянным светом: художники отказываются от контрастной светотени в пользу почти монохромной, тональной живописи.',
        },
      },
    },
    {
      id: 'hollandia',
      name: 'Новая Голландия',
      subtitle: 'Выставки, события, книжный магазин',
      type: 'Культурные места', tags: ['Выставки', 'Культурное пространство'],
      address: 'наб. Адмиралтейского канала, 2',
      coords: [59.9293, 30.2887],
      rating: 4.9, reviews: 1840, popular: true, distance: '680 м',
      img: asset('img/photos/new-holland.jpg'), thumb: asset('img/photos/new-holland.jpg'),
      hours: 'Ежедневно 9:00–22:00', howTo: '12 мин от м. Адмиралтейская', price: 'Вход свободный',
      description: 'Остров в центре города, где в XVIII веке хранили корабельный лес. Сегодня здесь выставки, лекции, книжный магазин, сад и лучшие закаты на Мойке.',
      exhibition: { title: '«Город на воде»', dates: '1 июня — 31 августа 2026', text: 'Архитектура и история острова в фотографиях и макетах.', img: asset('img/photos/new-holland.jpg') },
      audio: {
        title: 'Аудиогид по острову', duration: '25 мин', stops: 8,
        levels: {
          kid: 'Представь: раньше здесь плавали огромные брёвна для кораблей! А вот эта круглая постройка — тюрьма «Бутылка». Как думаешь, почему её так назвали?',
          tourist: 'Новая Голландия — рукотворный остров, построенный при Петре Первом для хранения корабельного леса. Сейчас это одно из самых живых общественных пространств Петербурга.',
          expert: 'Арка Новой Голландии работы Валлен-Деламота — один из ранних образцов русского классицизма. Обратите внимание на тосканский ордер и масштаб: арка рассчитана на взгляд с воды.',
        },
      },
    },
    {
      id: 'erarta-loft',
      name: 'Камерная выставка «Линии»',
      subtitle: 'Графика молодых авторов',
      type: 'Выставки', tags: ['Выставка', 'Графика'],
      address: 'ул. Рубинштейна, 8',
      coords: [59.9312, 30.3462],
      rating: 4.7, reviews: 96, distance: '900 м',
      img: asset('img/photos/exhibition-graphics.jpg'), thumb: asset('img/photos/exhibition-graphics.jpg'),
      hours: 'Ср–Вс 13:00–21:00', howTo: '7 мин от м. Достоевская', price: 'Вход 250 ₽',
      small: true,
      description: 'Небольшая выставка графики в двух залах бывшей коммунальной квартиры. Работы двадцати авторов — от линогравюры до цифровой графики.',
      exhibition: { title: '«Линии»', dates: '3 апреля — 15 июня 2026', text: 'Графика молодых петербургских авторов.', img: asset('img/photos/exhibition-graphics.jpg') },
      audio: { title: 'Аудиогид «Линии»', duration: '12 мин', stops: 4, levels: {
        kid: 'Все эти картины нарисованы только линиями! Попробуй посчитать, сколько линий на самой маленькой работе.',
        tourist: 'Выставка «Линии» — это двадцать молодых художников и один инструмент: линия. Каждая работа — попытка рассказать о городе минимальными средствами.',
        expert: 'Кураторская концепция строится на противопоставлении ручной гравюры и генеративной графики: обратите внимание, как похожи их ритмические структуры.' } },
    },
    {
      id: 'loft-lecture',
      name: 'Лекторий «Открытый город»',
      subtitle: 'Лекции об архитектуре Петербурга',
      type: 'Лекции', tags: ['Лекция', 'Архитектура'],
      address: 'Лиговский пр., 74',
      coords: [59.9218, 30.3555],
      rating: 4.6, reviews: 210, distance: '1,8 км',
      img: asset('img/photos/lecture.jpg'), thumb: asset('img/photos/courtyard.jpg'),
      hours: 'Чт, Сб 19:00', howTo: '6 мин от м. Лиговский проспект', price: 'от 500 ₽',
      description: 'Цикл лекций о малоизвестных зданиях и дворах Петербурга. После лекции — короткая прогулка с лектором.',
      exhibition: { title: 'Лекция «Дворы-колодцы»', dates: 'Каждую субботу', text: 'Как появились знаменитые петербургские дворы.', img: asset('img/photos/courtyard.jpg') },
      audio: { title: 'Запись лекции', duration: '40 мин', stops: 1, levels: {
        kid: 'Дворы-колодцы похожи на коробки без крышки. Если встать в центре и посмотреть вверх, увидишь маленький кусочек неба.',
        tourist: 'Дворы-колодцы появились в XIX веке, когда земля в центре стала очень дорогой и застройщики использовали каждый метр.',
        expert: 'Плотная застройка доходными домами регулировалась лишь противопожарными нормами: минимальный размер двора определялся длиной разворота пожарной повозки.' } },
    },
    {
      id: 'coffee-books',
      name: 'Кофейня «Подписные»',
      subtitle: 'Кофе и книги об искусстве',
      type: 'Кофейни', tags: ['Кофейня', 'Книги'],
      address: 'Литейный пр., 57',
      coords: [59.9381, 30.3485],
      rating: 4.8, reviews: 540, distance: '1,4 км',
      img: asset('img/photos/coffee-books.jpg'), thumb: asset('img/photos/coffee-books.jpg'),
      hours: 'Ежедневно 10:00–22:00', howTo: '8 мин от м. Маяковская', price: '',
      description: 'Уютная кофейня при книжном магазине — хорошее место для паузы между выставками.',
    },
    {
      id: 'hermitage', name: 'Эрмитаж', subtitle: 'Государственный музей', type: 'Музеи', tags: ['Музей'],
      address: 'Дворцовая пл., 2', coords: [59.9398, 30.3146], rating: 4.9, reviews: 25000, distance: '2,1 км',
      img: asset('img/photos/hermitage.jpg'), thumb: asset('img/photos/hermitage.jpg'), hours: 'Вт–Вс 10:30–18:00', howTo: '10 мин от м. Адмиралтейская', price: 'от 500 ₽',
      description: 'Один из крупнейших художественных музеев мира. В CultCode — как ориентир для маршрутов по малым выставкам рядом.',
    },
    {
      id: 'kunstkamera', name: 'Кунсткамера', subtitle: 'Музей антропологии и этнографии', type: 'Музеи', tags: ['Музей', 'Необычное'],
      address: 'Университетская наб., 3', coords: [59.9415, 30.3046], rating: 4.6, reviews: 9800, distance: '2,6 км',
      img: asset('img/photos/kunstkamera.jpg'), thumb: asset('img/photos/kunstkamera.jpg'), hours: 'Вт–Вс 11:00–19:00', howTo: '15 мин от м. Адмиралтейская', price: 'от 300 ₽',
      description: 'Первый музей России, основанный Петром I.',
    },
    {
      id: 'letniy', name: 'Летний сад', subtitle: 'Сад и мраморная скульптура', type: 'Парки', tags: ['Прогулка', 'Сад'],
      address: 'наб. Кутузова', coords: [59.9447, 30.3369], rating: 4.8, reviews: 7600, distance: '1,9 км',
      img: asset('img/photos/letniy-sad.jpg'), thumb: asset('img/photos/letniy-sad.jpg'), hours: 'Ежедневно 10:00–22:00', howTo: '15 мин от м. Гостиный двор', price: 'Вход свободный',
      description: 'Старейший сад Петербурга с мраморной скульптурой XVIII века.',
    },
  ],

  // Готовые маршруты, которые «подбирает» ИИ-помощник
  routes: {
    art: { title: 'Камерное искусство за 3 часа', time: '3 ч', walk: '2,4 км', stops: ['erarta-loft', 'fontanka', 'coffee-books', 'letniy'] },
    walk: { title: 'Вечерняя прогулка у воды', time: '2 ч', walk: '3,1 км', stops: ['hollandia', 'kunstkamera', 'hermitage', 'letniy'] },
    quick: { title: 'Час до встречи', time: '1 ч', walk: '0,9 км', stops: ['fontanka', 'coffee-books'] },
  },

  reviews: [
    { name: 'Анна', rating: 5, text: 'Очень уютно, свет из окон делает выставку особенной. Аудиогид короткий и по делу.' },
    { name: 'Михаил', rating: 5, text: 'Нашёл через CultCode, сам бы не узнал. Отдельное спасибо за маршрут с кофейней.' },
    { name: 'Олеся', rating: 4, text: 'Небольшое пространство, но очень продуманная экспозиция.' },
  ],

  interests: ['Современное искусство', 'Архитектура', 'История', 'Фотография', 'Театр', 'Лекции', 'Прогулки', 'Кофейни'],
}

export const categories = raw.categories
export const mapFilters = raw.mapFilters
export const places = raw.places as unknown as Place[]
export const routes = raw.routes as Record<string, Route>
export const reviews = raw.reviews
export const interests = raw.interests
export const placeById = (id?: string) => places.find((p) => p.id === id)
export const levelNames: Record<Level, string> = { kid: 'С ребёнком', tourist: 'Турист', expert: 'Знаток' }
