import { Context } from 'hono';
import { changeVideoCaption, copyMessage, deleteMessage, sendMessage } from '../telegram-utilities-functions/api-function';
import { name_remover, searchAndSendToUser } from '../Other-utilities/other-utilities-functions';
import { Env } from '../index';

export async function insertTheValue(env: Env, update: any) {
    // const update = await c.req.json()
    const message = update.message

    const chat_Id = message.chat.id || "no chat id"
    const username = message.chat.username || "no username"
    const first_name = message.chat.first_name || "no first name"
    const last_name = message.chat.last_name || "no last name"
    const file_id = message.video?.file_id || message.audio?.file_id || message.document?.file_id;

    const file_unique_id = message.video?.file_unique_id || message.audio?.file_unique_id || message.document?.file_unique_id;

    const file_name = message.video ? message.video.file_name : message.document?.file_name;

    const caption = message.caption || "no caption";

    const language = message.from.language_code || "no language";

    const file_size = message.video?.file_size || message.audio?.file_size || message.document?.file_size || "null";

    const duration = message.video?.duration || message.audio?.duration || "null";

    const mime_type = message.video?.mime_type || message.audio?.mime_type || message.document?.mime_type || "null";

    const height = message.video?.height || "null";

    const width = message.video?.width || "null";

    let message_id = 0;
    const group_chat_id_Array = ["-1003782530865", "-1005627969461", "-1005794903888"];

    const group_chat_id = group_chat_id_Array[Math.floor(Math.random() * group_chat_id_Array.length)];

    const copymessages = await copyMessage(env.TELEGRAM_BOT_TOKEN, group_chat_id, chat_Id, message.message_id);

    if (copymessages.ok != true || !copymessages.result) {
        await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `not fetching message id`);

        return {
            success: false,
            error: copymessages ?? "Copy failed",
            status: 502
        };
    } else {
        message_id = copymessages.result.message_id;
    }
    let user_detail;
    try {
        user_detail = await env.DB.prepare(`
    INSERT INTO users (chat_id,username,first_name,last_name,created_at,updated_at) VALUES (?,?,?,?,CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT(chat_id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP RETURNING id;`)
            .bind(chat_Id, username, first_name, last_name).run();
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `Error inserting user details: ${msg}`);
        await deleteMessage(env.TELEGRAM_BOT_TOKEN, group_chat_id, message_id);
        return {
            success: true,
            error: "Error inserting user details",
            status: 500
        };
    }
    let movie_details;

    try {
        movie_details = await env.DB.prepare(`
    INSERT INTO movie(user_id,file_id,file_unique_id,file_name,caption, language, created_at) VALUES (?,?,?,?,?,?, CURRENT_TIMESTAMP)  RETURNING id;`).bind(user_detail.results[0].id, file_id, file_unique_id, name_remover(file_name), name_remover(caption), language).run();
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);

        if (msg.includes("UNIQUE constraint failed")) {

            if (msg.includes("movie.file_id")) {
                await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `already exist: ${file_name}`);
                await deleteMessage(env.TELEGRAM_BOT_TOKEN, group_chat_id, message_id);
                return {
                    success: true,
                    error: "File already exists",
                    status: 409
                };
            }

            if (msg.includes("movie.file_unique_id")) {
                await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `already exist: ${file_name}`);
                await deleteMessage(env.TELEGRAM_BOT_TOKEN, group_chat_id, message_id);
                return {
                    success: true,
                    error: "File already exists",
                    status: 409
                };
            }

            return {
                success: true,
                error: "error conflict",
                status: 409
            };
        } else {
            await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `Error inserting movie details: ${msg}`);
            await deleteMessage(env.TELEGRAM_BOT_TOKEN, group_chat_id, message_id);
            return {
                success: true,
                error: "error conflict",
                status: 409
            };
        }
        throw err; // some other error
    }

    try {
        await env.DB.prepare(`
    INSERT INTO message_detail (movie_id,message_id,group_chat_id) VALUES (?,?,?)`).bind(movie_details.results[0].id, message_id, group_chat_id).run();
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await sendMessage(env.TELEGRAM_BOT_TOKEN, "573611615", `${msg}`);
        throw err; // some other error
    }

    try {
        await env.DB.prepare(`INSERT INTO video_details (movie_id,file_size,duration,width,height,mime_type) VALUES (?,?,?,?,?,?)`).bind(movie_details.results[0].id, file_size, duration, width, height, mime_type).run();

        await changeVideoCaption(env.TELEGRAM_BOT_TOKEN, `${message_id}`, `${name_remover(caption || file_name || "No caption")}`);

        await sendMessage(env.TELEGRAM_BOT_TOKEN, chat_Id, `Data inserted successfully for file_id: ${file_name}`);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await sendMessage(env.TELEGRAM_BOT_TOKEN, "573611615", `${msg}`);
        throw err; // some other error
    }


    return {
        success: true,
        error: "data inserted successfully",
        status: 200
    };
}

export async function findTheMovieFromDatabase(c: Context, value: string, page: number = 1) {
    const EXPIRATION_TTL = 3600;
    const update = await c.req.json()
    const message = update.message

    const chat_Id = message.chat.id || update.message ? update.message.from.id : update.callback_query.from.id;
    const search = value.toLowerCase()
    const pageSize = 10;
    const offset = (page - 1) * pageSize;

    const key = JSON.stringify({
        movie_name: search,
        page: page.toString()
    });


    const data = await c.env.entertainmentsavebot_kv_namespace.get(key, { type: 'json' });

    if (data) {
        await searchAndSendToUser(c, data as any[], chat_Id, search, page);
        return c.json(data)
    } else {
        try {
            const result = await c.env.DB.prepare(`SELECT md.message_id,md.group_chat_id, m.file_name,m.caption FROM movie AS m INNER JOIN message_detail AS md ON m.id = md.movie_id WHERE LOWER(m.file_name) LIKE ? OR LOWER(m.caption) LIKE ? Limit 10 OFFSET ?;`).bind(`%${search}%`, `%${search}%`, offset).all()


            const r = c.json(result.results)

            await searchAndSendToUser(c, result.results, chat_Id, search, page);
            if (result.results.length === 0) {
                await sendMessage(c.env.TELEGRAM_BOT_TOKEN, chat_Id, `No results found for: ${search}`);
                return c.json({ message: `No results found for: ${search}` });
            } else {
                await c.env.entertainmentsavebot_kv_namespace.put(key, `${JSON.stringify(result.results)}`, { expirationTtl: EXPIRATION_TTL });
            }
            return c.json(result.results)

        }

        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            await sendMessage(c.env.TELEGRAM_BOT_TOKEN, chat_Id, `Error searching for movie: ${msg}`);
            return c.json({ message: `Error searching for movie: ${msg}` });
        }

    }
}





