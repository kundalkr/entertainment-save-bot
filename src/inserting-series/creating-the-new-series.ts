import { sendMessageWithInlineKeyboard } from "../telegram-utilities-functions/api-function";
import { Context } from "hono";

export async function createNewSeries(c: Context, update: any, str: string) {
  const inlineButtonArray: object[] = []
  const message = update.message;
  const chat_Id = message.chat.id || "no chat id";
  
  const oneButton = [{
    text: `create new series`, switch_inline_query_current_chat: `enter the name:`,callback_data: `new_series_created`
  }]

  inlineButtonArray.push(oneButton)

  await sendMessageWithInlineKeyboard(c.env.TELEGRAM_BOT_TOKEN, inlineButtonArray, chat_Id)
  return `New Series Created: ${str}`
}

