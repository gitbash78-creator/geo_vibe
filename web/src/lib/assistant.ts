// Сценарный «ИИ-помощник» для демо. Интерфейс askAssistant() — точка замены на реальный LLM-бэкенд
// (POST /api/assistant с историей диалога, профилем и контекстом места).
import { placeById, type Level, type Place } from '../data/content'

export type BotReply =
  | { kind: 'text'; text: string; link?: { to: string; label: string } }
  | { kind: 'route'; intro: string; routeKey: string }

export interface AssistantContext {
  place?: Place
  level: Level
  interests: string[]
}

export async function askAssistant(message: string, ctx: AssistantContext): Promise<{ replies: BotReply[]; setLevel?: Level }> {
  await new Promise((r) => setTimeout(r, 900 + Math.random() * 500))
  const t = message.toLowerCase()
  const p = ctx.place

  if (p) {
    if (/ребён|ребен|дет/.test(t))
      return { replies: [{ kind: 'text', text: p.audio?.levels.kid ?? `В «${p.name}» детям интересно искать детали на картинах — попробуйте игру «найди предмет».` }] }
    if (/врем|долго|сколько/.test(t))
      return { replies: [{ kind: 'text', text: `На «${p.name}» обычно уходит 40–60 минут. ${p.audio ? `Аудиогид длится ${p.audio.duration}. ` : ''}Часы работы: ${p.hours}.` }] }
    if (/рядом|после|потом|кофе/.test(t))
      return { replies: [{ kind: 'route', intro: 'Рядом есть кофейня и ещё одна камерная выставка. Вот короткий маршрут:', routeKey: 'art' }] }
    return {
      replies: [{
        kind: 'text',
        text: `${p.exhibition ? `Сейчас здесь идёт выставка ${p.exhibition.title} (${p.exhibition.dates}). ` : ''}${p.audio ? p.audio.levels[ctx.level] : p.description}`,
        link: p.audio ? { to: `/audio/${p.id}`, label: '▶ Слушать аудиогид' } : undefined,
      }],
    }
  }

  if (/час до|быстр|1 час|один час|встреч/.test(t))
    return { replies: [{ kind: 'route', intro: 'Успеем! Вот маршрут на час рядом с вами:', routeKey: 'quick' }] }
  if (/прогул|вечер|вод|закат/.test(t))
    return { replies: [{ kind: 'route', intro: 'Отличная идея. Собрал прогулку вдоль воды с остановками в культурных местах:', routeKey: 'walk' }] }
  if (/ребён|ребен|дет/.test(t))
    return {
      setLevel: 'kid',
      replies: [
        { kind: 'text', text: 'С детьми хорошо идут короткие форматы. Включил аудиогиды в режиме «С ребёнком» — с заданиями и играми.' },
        { kind: 'route', intro: 'Вот компактный маршрут:', routeKey: 'quick' },
      ],
    }
  if (/привет|здрав/.test(t))
    return { replies: [{ kind: 'text', text: 'Привет! Расскажите, сколько у вас времени и что хочется: выставки, прогулка, лекция?' }] }

  const levelName = { kid: 'с ребёнком', tourist: 'турист', expert: 'знаток' }[ctx.level]
  const ints = ctx.interests.slice(0, 2).join(', ').toLowerCase() || 'искусство'
  return { replies: [{ kind: 'route', intro: `Учёл ваши интересы (${ints}) и формат «${levelName}». Предлагаю:`, routeKey: 'art' }] }
}

export const greeting = (p?: Place) =>
  p
    ? `Здравствуйте! Я знаю всё о месте «${p.name}». Спросите про выставку, работы или что посмотреть рядом.`
    : 'Здравствуйте! Я подберу культурный маршрут по Петербургу. Расскажите, сколько у вас времени и что вам интересно — или выберите вариант ниже.'

export const quickPrompts = (p?: Place) =>
  p
    ? ['Что посмотреть в первую очередь?', 'Сколько времени займёт?', 'Что рядом после выставки?', 'Расскажи как ребёнку']
    : ['У меня 3 часа, хочу современное искусство', 'Вечерняя прогулка у воды', 'Есть час до встречи', 'Куда сходить с ребёнком?']

export { placeById }
