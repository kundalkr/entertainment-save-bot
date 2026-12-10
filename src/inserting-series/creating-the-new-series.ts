import { sendMessageWithInlineKeyboard } from "../telegram-utilities-functions/api-function";
import { Env } from '../index';

export async function createNewSeries(env: Env, update: any, str: string) {
  const inlineButtonArray: object[] = []
  const message = update.message;
  const chat_Id = message.chat.id || "no chat id";
  
  const oneButton = [{
    text: `create new series`, switch_inline_query_current_chat: `enter the name:`,callback_data: `new_series_created`
  }]

  inlineButtonArray.push(oneButton)

  await sendMessageWithInlineKeyboard(env.TELEGRAM_BOT_TOKEN, inlineButtonArray, chat_Id)

  await sendMessageWithInlineKeyboard(env.TELEGRAM_BOT_TOKEN, [[{ text: `New Series Created: ${str}`, callback_data: `new_series_created` }]], "-1003782530865")
  return `New Series Created: ${str}`
}

