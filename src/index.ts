import { Hono } from 'hono'

type Bindings = {
	TELEGRAM_BOT_TOKEN: string
	TELEGRAM_WEBHOOK_SECRET: string
	TELEGRAM_STORAGE: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/', (c) => {
	return c.json({
		message: 'Telegram API is running!'
	})
})

// Telegram webhook
app.post('/telegram/webhook', async (c) => {
    try {
        const update = await c.req.json()

        console.log("Telegram Update:", update)

        return c.json({ ok: true })

    } catch (error) {
        console.error("Webhook Error:", error)

        return c.json({
            ok: false,
            error: String(error)
        }, 500)
    }
})

export default app