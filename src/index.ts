import { Hono } from 'hono'
import { copyMessage, handleCallbackQuery, sendMessage, setMyCommands } from './telegram-utilities-functions/api-function'
import { findTheMovieFromDatabase, insertTheValue } from './Database-functions/database-utilities-function'
import { createNewSeries } from './inserting-series/creating-the-new-series'

type Bindings = {
  TELEGRAM_BOT_TOKEN: string
  TELEGRAM_WEBHOOK_SECRET: string
  TELEGRAM_STORAGE: R2Bucket
  entertainmentsavebot_kv_namespace: KVNamespace;
  telegrammsgcopyqueue: Queue;
}

export interface Env {
  TELEGRAM_BOT_TOKEN: string
  TELEGRAM_WEBHOOK_SECRET: string
  TELEGRAM_STORAGE: R2Bucket
  entertainmentsavebot_kv_namespace: KVNamespace;
  telegrammsgcopyqueue: Queue;
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
  return c.json({
    message: 'Telegram API is running!'
  })
})

// let ce: any;
// Telegram webhook

try {
  app.post('/telegram/webhook', async (c) => {
    // ce = c;  
    await setMyCommands(c.env.TELEGRAM_BOT_TOKEN);
    const update = await c.req.json()
    const message = update.message;
      await sendMessage(c.env.TELEGRAM_BOT_TOKEN, "573611615", `My Chat Member: ${JSON.stringify(update)}`);
    console.log(`Received update: ${JSON.stringify(update)}`);
          return c.json({ ok: true }, 200);

    if (update.my_chat_member) {
      await sendMessage(c.env.TELEGRAM_BOT_TOKEN, "573611615", `My Chat Member: ${JSON.stringify(update)}`);
      return c.json({ ok: true }, 200);
    }

    const chatId = update.message ? update.message.from.id : update.callback_query.from.id;

    if (update.message?.text) {
      if (`${update.message.text}`.includes("/add_to_series") && update.message?.entities[0].type == "bot_command") {
        await createNewSeries(c, update, `dsafdsfsd`);
        return c.json({ ok: true }, 200);
      }
      else if (`${update.message.text}`.includes("copyright infringement")) {
        await sendMessage(c.env.TELEGRAM_BOT_TOKEN, "573611615", `copyright things`);
        return c.json({ ok: true }, 200);
      } else {
        await findTheMovieFromDatabase(c, update.message.text);
      }
      return c.json({ ok: true }, 200);


    }



    if (message?.text) {
      if (`${message.text}`.includes("/add_to_series") && message?.entities[0].type == "bot_command") {
        await createNewSeries(c, update, `dsafdsfsd`);
        return c.json({ ok: true }, 200);
      }
      else if (`${message.text}`.includes("copyright infringement")) {
        await sendMessage(c.env.TELEGRAM_BOT_TOKEN, "573611615", `copyright things`);
        return c.json({ ok: true }, 200);
      } else {
        await findTheMovieFromDatabase(c, message.text);
      }
      return c.json({ ok: true }, 200);
    }

    if (update.callback_query) {
      await handleCallbackQuery(c.env.TELEGRAM_BOT_TOKEN, update.callback_query);
      const callBackQueryData = JSON.parse(update.callback_query.data);
      if (callBackQueryData) {
        if (json.stringify(callBackQueryData).includes("new_series_created")) {
          await sendMessage(c.env.TELEGRAM_BOT_TOKEN, chatId, `New uiui Series iiuoioi Created`);
          return c.json({ ok: true }, 200);
        } else if (JSON.stringify(callBackQueryData).includes("movie_name")) {
          await findTheMovieFromDatabase(c, callBackQueryData.movie_name, callBackQueryData.page);
          return c.json({ ok: true }, 200);
        } else {
          const copym = await copyMessage(c.env.TELEGRAM_BOT_TOKEN, chatId, callBackQueryData.group_chat_id, callBackQueryData.message_id);
        }
      } else {
        await sendMessage(c.env.TELEGRAM_BOT_TOKEN, chatId, `Callback query data: ${JSON.stringify(callBackQueryData)}`);
      }



      return c.json({ ok: true }, 200);
    }

    if (update.message?.video || update.message?.audio || update.message?.document) {
      try {
        await c.env.telegrammsgcopyqueue.send(update);
      } catch (error) {
        await sendMessage(c.env.TELEGRAM_BOT_TOKEN, "573611615", `${error}`);
      }
    }
    return c.json({ ok: true }, 200);
  })
} catch (error) {
  console.log(`ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp`);
  console.error(`Error setting up webhook: ${error}`);
  console.log(`Error setting up webhook: ${error instanceof Error ? error.message : String(error)}`);
  console.log(`ppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp`);
}

export default {
  fetch: app.fetch,

  async queue(batch: MessageBatch<unknown>, env: Env) {
    let i = 0;

    for (const message of batch.messages) {
      const update: any = message.body;

      if (update.message?.video ||
        update.message?.audio ||
        update.message?.document) {

        try {
          const ans = await insertTheValue(env, update);

          if (!ans.success) {
            message.retry({ delaySeconds: 15 });
            continue;
          }

          message.ack();

        } catch (error) {
          // console.error('Queue processing error:', error);
          message.retry({ delaySeconds: 15 });
          continue;
        }
      } else {
        message.ack();
      }

      i++;

      // After every 9 messages, wait 10 seconds
      if (i % 9 === 0) {
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
    }
  }
};