# CultCode — PWA-прототип

Персональный культурный гид по Петербургу: малые выставки, карта, аудиогиды, ИИ-подбор маршрута.
Это кликабельный прототип по макетам. Базы данных нет: контент лежит в `src/data/content.ts`, профиль хранится в `localStorage`.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173 (с --host откроется и с телефона в той же Wi-Fi сети)
npm run build && npm run preview   # прод-сборка с service worker (офлайн + установка)
```

Перед запуском создайте `.env.local` с публичным токеном Mapbox (пример в `.env.example`):

```
VITE_MAPBOX_TOKEN=pk....
```

Установка на телефон: откройте ссылку в Chrome (Android) и нажмите «Установить» или «Добавить на главный экран». На iPhone: Safari → «Поделиться» → «На экран Домой». Для установки нужен HTTPS, поэтому для показа удобнее всего задеплоить `dist/` на Vercel или Netlify.

## Стек MVP

| Слой | Выбор | Почему |
|---|---|---|
| UI | React 19 + TypeScript | один код для веба и PWA; потом можно перенести логику в React Native |
| Сборка | Vite | быстрый dev-сервер, простая конфигурация |
| PWA | vite-plugin-pwa (Workbox) | манифест, офлайн-кэш, кэш тайлов карты, автообновление |
| Роутинг | React Router | у каждого экрана своя ссылка: место, маршрут, аудиогид |
| Карта | Mapbox GL JS v3 (стили streets / light, подписи на русском) | векторная карта, маркеры, линия маршрута; грузится отдельным чанком |
| Состояние | React Context + localStorage | без бэкенда; позже заменить на API |
| Аудиогид | Web Speech API (демо) | в MVP заменить на заранее записанные или синтезированные аудиофайлы |
| ИИ-помощник | сценарный движок `src/lib/assistant.ts` | функция `askAssistant()` — место, где потом подключается LLM-бэкенд |

## Адаптив

- Телефон (меньше 600px): приложение во весь экран с нижним таб-баром.
- Планшет (600–959px): тот же интерфейс, контент по центру, списки в 2 колонки.
- Десктоп (от 960px): сайт с шапкой и подвалом, сетки карточек, карта с боковой панелью, страницы места и аудиогида в две колонки.

## Хостинг

- **Vercel:** импортируйте папку `web`, добавьте переменную `VITE_MAPBOX_TOKEN` в Settings → Environment Variables. Файл `vercel.json` уже настраивает SPA-роутинг.
- **Netlify:** build command `npm run build`, publish directory `dist`, та же переменная окружения. Файл `public/_redirects` уже настроен. Можно и просто перетащить локально собранную папку `dist` на app.netlify.com/drop: токен уже будет внутри сборки.
- **GitHub Pages:** файл `.github/workflows/deploy.yml` в корне репозитория собирает `web/` и публикует его при каждом push в `main`. Один раз нужно: (1) Settings → Pages → Source: **GitHub Actions**; (2) Settings → Secrets and variables → Actions → New repository secret `VITE_MAPBOX_TOKEN`. Адрес сайта: `https://<логин>.github.io/<репозиторий>/`.
- В аккаунте Mapbox (Access tokens) ограничьте токен доменом хостинга (URL restrictions). Токен публичный и всё равно виден в браузере, а ограничение не даст использовать его на чужих сайтах.

Следующие шаги к MVP: бэкенд (Supabase или Node + Postgres) для контента площадок и профилей, CMS для партнёров, LLM-эндпоинт для помощника, аналитика.

## Структура

```
src/
  data/content.ts      площадки, выставки, маршруты, тексты аудиогидов на 3 уровня
  lib/store.tsx        профиль, избранное, тосты, установка PWA
  lib/assistant.ts     сценарный ИИ-помощник
  components/          иконки, таб-бар, карточки
  screens/             Onboarding, Home, Search, MapScreen, PlaceScreen, Assistant, Audio, Account
```

Фото: Wikimedia Commons (`public/img` и `public/img/photos`). Авторы и лицензии перечислены в `public/img/photos/CREDITS.md`. Большинство фото под CC BY-SA, поэтому при публикации нужно указывать авторов.
