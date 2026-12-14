# `ask_assistant` – HTTP API tool

Tools page → **Create** → **HTTP API**. Fill the tabs like this.

## Settings

| Field | Value |
|---|---|
| Name | `ask_assistant` |
| Description | `Use when the caller asks something you can't answer yourself, like a lookup, booking or account question. Pass their request in plain words.` |
| HTTP method | `POST` |
| Endpoint URL | `https://YOUR-TUNNEL.trycloudflare.com/webhook/dograh-ask` (must be the **production** `/webhook/`, not `/webhook-test/`) |
| Timeout | `20000` ms (the default 5000 is too short: n8n has to call Groq and Cal.com) |

> The Endpoint URL is **not** the grey placeholder text (`https://api.example.com/appointments`). If the field only shows grey text it is empty and the tool silently goes nowhere.

## Authentication

Header `X-Api-Key` = the same secret you set in n8n's Webhook Header Auth credential. Keep this secret in Dograh and n8n only, never in the website code.

## Parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `question` | string | yes | The caller's request in plain words, including name, email and preferred time if booking. |

n8n reads this as `{{ $json.body.question }}`.

## Messages

Start message: `One moment, let me check that.` The caller hears this while n8n and Groq work, instead of silence.

## Expected response

```json
{ "answer": "Done! You're booked for tomorrow at 3 PM." }
```

The voice agent reads the answer back. If the tool fails you will see the call transcript show the `ask_assistant()` block with an error; open **Details** under it to see what n8n returned.

## Every time the tunnel restarts

Free Cloudflare quick tunnels get a new address on every start. Update this Endpoint URL, save, and restart n8n with the new `WEBHOOK_URL`. A fixed address (named tunnel, ngrok static domain, or hosted n8n) removes this chore.
