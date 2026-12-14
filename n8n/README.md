# n8n workflow

`voice-agent-booking.workflow.json` is the "brain" behind the voice agent. Dograh sends it the caller's request; an AI Agent (Groq) decides whether to check Cal.com availability or book a meeting, and replies with one short sentence that the voice agent reads aloud.

```
Webhook (POST /dograh-ask, Header Auth)
   └─► AI Agent ◄── Groq Chat Model
          ├─ tool: check_availability  → GET  Cal.com /v2/slots
          └─ tool: book_meeting        → POST Cal.com /v2/bookings
   └─► Respond to Webhook  → { "answer": "..." }
```

> **Honesty note.** This file was written by hand from the working setup, not exported from a live n8n. n8n changes node versions often, so if an import complains about a node, recreate that node in the editor and copy the settings from the table below.

## Import

1. n8n → **Workflows → ⋯ → Import from file** → pick `voice-agent-booking.workflow.json`.
2. Create three credentials and attach them (the file contains no secrets):

| Node | Credential type | Name / value |
|---|---|---|
| Webhook | Header Auth | Name `X-Api-Key`, Value = a long random secret you invent |
| Groq Chat Model | Groq API | your Groq key |
| `check_availability`, `book_meeting` | Header Auth | Name `Authorization`, Value `Bearer <your Cal.com API key>` |

3. Replace the placeholder event type id **`123456`** in `check_availability` (query param) and in `book_meeting` (JSON body) with your own. Find it in the Cal.com event URL (`/event-types/<id>`).
4. In the **Groq Chat Model** node pick a model from the dropdown. Groq retires models from time to time, so the one in the file may be gone.
5. Click **Publish**. The production URL (`/webhook/...`) only runs the *published* version; the `/webhook-test/...` URL is for the editor.

## Test it

```bash
curl -X POST https://YOUR-TUNNEL.trycloudflare.com/webhook/dograh-ask \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: YOUR_SECRET" \
  -d '{"question":"Book a call on 2026-12-22 at 10:00 for Test, you@example.com"}'
```

On Windows cmd use one line and escape the quotes: `-d "{\"question\":\"what is 2+2\"}"`, and add `--ssl-no-revoke` if curl complains about revocation.

Expected: `{"answer":"..."}`, and a booking in Cal.com → Bookings.

## Why it is built this way

- **`$fromAI(...)`** is what tells n8n that the model fills a value in. Without it the tool sends nothing for that field.
- **IST in, UTC out.** The model only ever speaks India time (`date` + `HH:mm`). The `book_meeting` body converts it to the UTC ISO string Cal.com requires. If you also tell the model to convert to UTC you get a double conversion and "not available" errors.
- **Max iterations = 4** and the "call each tool at most once" rule keep voice latency down. Every tool call is another round trip to Groq.
- **"Never invent a confirmation."** Early on the agent said "booked!" when the Cal.com call had failed. The rule, plus checking n8n **Executions** and Cal.com **Bookings**, is how you catch that.

## Changing the meeting length or timezone

- Length: set it on the Cal.com event type. If the event allows several lengths, add `"lengthInMinutes": 30` to the booking body.
- Timezone: change `Asia/Kolkata`, the `+05:30` offset in the formula, and the timezone in the system message.

The system message is also kept in [`ai-agent-system-message.md`](./ai-agent-system-message.md). In n8n the field must be in **Expression** mode so `{{ $now... }}` is evaluated.
