type CopyMessageResponse = {
    ok: boolean;
    result?: { message_id: number };
};

export async function sendMessage(BotToken: string, chatId: string, message: string) {

    await fetch(
        `https://api.telegram.org/bot${BotToken}/sendMessage`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: `You sent: ${message}`
            })
        }
    )
}

export async function copyMessage(BotToken: string, destinationChatId: string, from_chat_ids: string, message_ids: string) {
    const messageconfig = await fetch(
        `https://api.telegram.org/bot${BotToken}/copyMessage`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: destinationChatId, // The destination chat where you want to send the copy.
                from_chat_id: from_chat_ids,  //The source chat containing the original message.
                message_id: message_ids, //The ID of the message you want to copy.
            })
        }
    )
    // console.log(`message copied to channel ${destinationChatId} from chat ${from_chat_ids} with message id ${message_ids}`);
    return (await messageconfig.json()) as CopyMessageResponse;
}

export async function sendMessageWithInlineKeyboard(BotToken: string, arrayOfButton: object[], chatId: string) {

    await fetch(
        `https://api.telegram.org/bot${BotToken}/sendMessage`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: `your search results are here`,
                reply_markup: {
                    inline_keyboard: arrayOfButton
                },
            })
        }
    )
}

export async function editInlineKeyboard(BotToken: string, arrayOfButton: object[], chatId: string, messageId: string) {

    await fetch(
        `https://api.telegram.org/bot${BotToken}/editMessageText`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message_id: messageId,
                chat_id: chatId,
                text: `page updated`,
                reply_markup: {
                    inline_keyboard: arrayOfButton
                },
            })
        }
    )
}





export async function setMyCommands(botToken: string) {
    try {
        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/setMyCommands`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    commands: [
                        { command: "add_to_series", description: "enter all the details" }, { command: "create_new_series", description: "create new series" }
                    ]
                })
            }
        );

        const data: any = await response.json();

        if (!data.ok) {
            console.error(`Telegram API error: ${data.description}`);
            return false;
        }

        return data.result; // true
    } catch (error) {
        console.error(`Network error setting bot commands: ${error}`);
        return false;
    }
}


export async function deleteMessage(BotToken: string, chatId: string, message_id: number) {
    await fetch(
        `https://api.telegram.org/bot${BotToken}/deleteMessage`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                message_id: message_id
            })
        }
    )
}

export async function changeVideoCaption(BotToken: string, message_id: string, caption: string) {

    const chatId = "-1003782530865";

    await fetch(
        `https://api.telegram.org/bot${BotToken}/editMessageCaption`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: chatId,
                message_id: `${message_id}`,
                caption: `${caption}`

            })
        }
    )
}

export async function handleCallbackQuery(BotToken: string, callback: any) {

    const callbackId = callback.id;

    await fetch(
        `https://api.telegram.org/bot${BotToken}/answerCallbackQuery`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                callback_query_id: callbackId
            })
        }
    );

}
