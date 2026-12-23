import { Context } from 'hono';
import { sendMessageWithInlineKeyboard, editInlineKeyboard } from '../telegram-utilities-functions/api-function';

type arrayobject = {
  message_id: number;
  file_name: string;
  caption: string;
  group_chat_id: string;
};

function formatFileName(str?: string | null): string {
  if (!str) return "";
  


  const lastDot = str.lastIndexOf(".");

  if (lastDot === -1) return str.replace(/[._]/g, " ");

  return str.slice(0, lastDot).replace(/[._]/g, " ") + str.slice(lastDot);
}

export async function searchAndSendToUser(c: Context, data: arrayobject[], chatid: string, name: string, page: number = 1) {
  const update = await c.req.json()

  const inlineButtonArray: object[] = []
  for (const num of data) {
    const oneButton = [{
      text: `${num.caption === "no caption" ? num.file_name : num.caption}`, callback_data: `${JSON.stringify({
        message_id: num.message_id, group_chat_id: num.group_chat_id
      })}`
    }]
    inlineButtonArray.push(oneButton)
  }

  const lastButton = page > 1 ? [{
    text: `Previous Page`, callback_data: `${JSON.stringify({
      movie_name: name,
      page: page - 1
    })}`
  },

  ...(data.length >= 10 ? [{
    text: `Next Page`, callback_data: `${JSON.stringify({
      movie_name: name,
      page: page + 1
    })}`
  }] : [])
  ] : [
    ...(data.length >= 10 ? [{
      text: `Next Page`, callback_data: `${JSON.stringify({
        movie_name: name,
        page: page + 1
      })}`
    }] : [])
  ]

  inlineButtonArray.push(lastButton)

  if (update.callback_query?.message) {
    await editInlineKeyboard(c.env.TELEGRAM_BOT_TOKEN, inlineButtonArray, chatid, update.callback_query.message.message_id)
  } else { await sendMessageWithInlineKeyboard(c.env.TELEGRAM_BOT_TOKEN, inlineButtonArray, chatid) }
}

export function name_remover(movie_name: string) {
  const name = formatFileName(movie_name);
  // return name.replace(/@Graduate_Movies|@Latest_Movies_Reborn|@Graduate_Request|@SBANIME|@SupplyGang30|@Jay_TvMediaa|@MovieBazarClub/g, "").trim().replace(/\s+/g, " ");

 return name.replace(/@\w+(?=[_.])/g, "").replace(/\s+/g, " ").trim();



}