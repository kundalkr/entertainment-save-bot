import { Context } from 'hono';
import { sendMessageWithInlineKeyboard } from '../telegram-utilities-functions/api-function';

type arrayobject = {
  message_id: number;
  file_name: string;
  caption: string;
};

export async function searchAndSendToUser(c: Context, data: arrayobject[], chatid: string) {

  const inlineButtonArray: object[] = []

  for (let num of data) {
    const oneButton = [{ text: `${num.caption}`, callback_data: `${num.message_id}` }]
    inlineButtonArray.push(oneButton)
  }
  await sendMessageWithInlineKeyboard(c.env.TELEGRAM_BOT_TOKEN, inlineButtonArray, chatid)
}

export function name_remover(name: string) {
  return name.replace(/@Graduate_Movies|@Latest_Movies_Reborn|@Graduate_Request|@SBANIME|@SupplyGang30|@Jay_TvMediaa|@MovieBazarClub/g, "").trim().replace(/\s+/g, " ");
}


