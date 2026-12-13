/**
 * Edge Function send-push
 *
 * Recebe do banco (pg_net) uma lista de notificações já prontas e envia
 * para todos os aparelhos inscritos de cada usuário, pelo padrão Web Push.
 * Quem decide QUEM recebe e O QUE recebe é o SQL (migration de push); aqui
 * só cuidamos da entrega.
 *
 * Secrets necessários (supabase secrets set ...):
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, PUSH_WEBHOOK_SECRET
 * O Supabase já injeta SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.
 *
 * Publicar com: npx supabase functions deploy send-push --no-verify-jwt
 * (a chamada vem do banco, sem usuário logado; a proteção é o PUSH_WEBHOOK_SECRET)
 */
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

type PushNotification = {
  user_id: string
  title: string
  body: string
  url: string
  tag: string
}

type Subscription = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string }

const MAX_NOTIFICATIONS = 500
// Por quanto tempo o serviço de push guarda a mensagem se o celular estiver offline.
const TTL_SECONDS = 12 * 60 * 60

function requireEnv(name: string): string {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Secret ${name} não configurado na Edge Function`)
  return value
}

// Configuração lida uma vez, na primeira chamada.
let config: { secret: string; supabase: ReturnType<typeof createClient> } | null = null
function getConfig() {
  if (!config) {
    webpush.setVapidDetails(requireEnv('VAPID_SUBJECT'), requireEnv('VAPID_PUBLIC_KEY'), requireEnv('VAPID_PRIVATE_KEY'))
    config = {
      secret: requireEnv('PUSH_WEBHOOK_SECRET'),
      supabase: createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    }
  }
  return config
}

/** Compara o segredo em tempo constante (não revela quantos caracteres acertou). */
function safeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a)
  const y = new TextEncoder().encode(b)
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

function isValidNotification(value: unknown): value is PushNotification {
  const n = value as Record<string, unknown>
  return (
    typeof n?.user_id === 'string' &&
    typeof n.title === 'string' &&
    typeof n.body === 'string' &&
    typeof n.url === 'string' &&
    n.url.startsWith('/') && // só links internos do app
    typeof n.tag === 'string'
  )
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'Método não permitido' }, 405)

  let cfg: ReturnType<typeof getConfig>
  try {
    cfg = getConfig()
  } catch (error) {
    console.error(error)
    return json({ error: 'Função sem configuração' }, 500)
  }

  if (!safeEqual(request.headers.get('x-push-secret') ?? '', cfg.secret)) {
    return json({ error: 'Não autorizado' }, 401)
  }

  const payload = await request.json().catch(() => null)
  const notifications: unknown[] = Array.isArray(payload?.notifications) ? payload.notifications : []
  const valid = notifications.filter(isValidNotification).slice(0, MAX_NOTIFICATIONS)
  if (valid.length === 0) return json({ sent: 0, expired: 0 })

  // Todos os aparelhos dos destinatários, numa consulta só.
  const userIds = [...new Set(valid.map((n) => n.user_id))]
  const { data: subscriptions, error } = await cfg.supabase
    .from('push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth')
    .in('user_id', userIds)
  if (error) {
    console.error('Erro ao buscar inscrições', error)
    return json({ error: 'Erro ao buscar inscrições' }, 500)
  }

  const expiredIds: string[] = []
  let sent = 0

  const deliveries = valid.flatMap((notification) =>
    (subscriptions as Subscription[])
      .filter((subscription) => subscription.user_id === notification.user_id)
      .map(async (subscription) => {
        const message = JSON.stringify({
          title: notification.title,
          body: notification.body,
          url: notification.url,
          tag: notification.tag,
        })
        try {
          await webpush.sendNotification(
            { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
            message,
            { TTL: TTL_SECONDS, urgency: 'high' },
          )
          sent++
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode
          // 404/410: o navegador cancelou a inscrição (app desinstalado,
          // permissão revogada...). Apagamos para não tentar de novo.
          if (status === 404 || status === 410) expiredIds.push(subscription.id)
          else console.error(`Falha ao enviar push (status ${status ?? '?'})`, err)
        }
      }),
  )
  await Promise.all(deliveries)

  if (expiredIds.length > 0) {
    await cfg.supabase.from('push_subscriptions').delete().in('id', expiredIds)
  }

  return json({ sent, expired: expiredIds.length })
})
