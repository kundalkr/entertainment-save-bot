import { Hono } from 'hono'
import { copyMessage } from './telegram-utilities-functions/api-function'
import { findTheMovieFromDatabase, insertTheValue } from './Database-functions/database-utilities-function'

type Bindings = {
  TELEGRAM_BOT_TOKEN: string
  TELEGRAM_WEBHOOK_SECRET: string
  TELEGRAM_STORAGE: R2Bucket
  entertainmentsavebot_kv_namespace: KVNamespace;
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
  return c.json({
    message: 'Telegram API is running!'
  })
})

// Telegram webhook

app.post('/telegram/webhook', async (c) => {
  const update = await c.req.json()
  const message = update.message

  const chatId = update.message ? update.message.from.id : update.callback_query.from.id;

  if (message?.text) { await findTheMovieFromDatabase(c, message.text) }

  if (update.callback_query) {
    await copyMessage(c.env.TELEGRAM_BOT_TOKEN, chatId, "-1003782530865", update.callback_query.data);
  }
  if (update.message?.video || update.message?.audio || update.message?.document) {
    await insertTheValue(c);
  }
  return c.json({ ok: true })
})

export default app