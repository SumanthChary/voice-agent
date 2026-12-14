<div align="center">

<img src="assets/demo.gif" width="250" alt="Aria, an AI voice agent, taking a booking by voice: the audio ring reacts, her mouth moves, and a Call booked card appears">

# Aria — an AI voice agent that books meetings by voice

**Tap. Talk. Booked.** An open-source voice agent with a face: a conversational AI assistant that listens, thinks and books real Cal.com meetings, running in any mobile browser. No app, no phone number.

![Voice AI](https://img.shields.io/badge/voice-AI%20agent-0a0a0a?style=flat-square) ![Dograh](https://img.shields.io/badge/voice-Dograh-0a0a0a?style=flat-square) ![n8n](https://img.shields.io/badge/logic-n8n-0a0a0a?style=flat-square) ![Groq](https://img.shields.io/badge/LLM-Groq-0a0a0a?style=flat-square) ![Cal.com](https://img.shields.io/badge/calendar-Cal.com-0a0a0a?style=flat-square) ![No build step](https://img.shields.io/badge/frontend-single%20HTML%20file-0a0a0a?style=flat-square)

<img src="assets/preview-idle.png" width="210" alt="Aria idle screen"> <img src="assets/preview-call.png" width="210" alt="Aria speaking, with the live audio ring"> <img src="assets/preview-booked.png" width="210" alt="Call booked confirmation">

[Live demo](https://panda-voice-agent.vercel.app) · [How it works](#architecture) · [Setup](#setup-start-to-finish) · [Troubleshooting](#troubleshooting-things-that-actually-went-wrong) · [Launch kit](docs/launch-kit.md)

</div>

---

## Why this exists

Most "voice agent" demos are a phone number and a wall of config. This one is a face and a button. It shows the whole loop of a modern AI voice assistant in one small repo:

- **Real voice, in the browser** (WebRTC through Dograh), with the mic permission flow handled.
- **Real actions**, not a canned script: the agent calls an n8n workflow that checks Cal.com availability and creates a booking.
- **A character people want to talk to**: an illustrated, animated assistant with a live audio ring, lip movement, blinking, and head and eye tracking.
- **Honest plumbing**: every error we hit while building it is documented in the [troubleshooting table](#troubleshooting-things-that-actually-went-wrong).

## What it does

1. A visitor opens the page and taps **Talk to Aria**.
2. Dograh opens a live voice call in the browser (WebRTC).
3. The visitor says *"Book me a call tomorrow at 3."* Aria asks for a name and email.
4. Dograh's voice agent calls an HTTP tool, `ask_assistant`, which hits an **n8n** webhook.
5. An n8n **AI Agent** (Groq) checks Cal.com availability and creates the booking.
6. Aria reads the result back: *"Done! You're booked for tomorrow at 3 PM."*

No phone number is needed. It runs in the browser.

## Architecture

```mermaid
flowchart LR
    V([Visitor on phone / laptop]) -- "voice (WebRTC)" --> W[Aria page<br/>index.html]
    W -- "DograhWidget.start()" --> D[Dograh voice agent<br/>STT + LLM + TTS]
    D -- "HTTP tool: ask_assistant<br/>POST + X-Api-Key" --> T{{Public tunnel}}
    T --> N[n8n webhook<br/>/webhook/dograh-ask]
    N --> A[n8n AI Agent<br/>Groq LLM]
    A -- check_availability --> C[(Cal.com API v2)]
    A -- book_meeting --> C
    A --> R[Respond to Webhook<br/>answer JSON]
    R --> D
    D -- "spoken answer" --> V
```

| Layer | Tool | Job |
|---|---|---|
| Face | `index.html` | Animated Aria UI, talk button, drives the Dograh widget |
| Voice | Dograh | Speech-to-text, conversation LLM, text-to-speech, the call |
| Brain | n8n + Groq | Decides what to do, calls Cal.com |
| Calendar | Cal.com | Real availability and bookings |
| Bridge | Cloudflare quick tunnel | Lets cloud Dograh reach n8n running on your PC |

## Repository layout

```
.
├── index.html                    # the Aria page (single file, no build step)
├── assets/                       # demo.gif / demo.mp4, screenshots, social-preview.png
├── docs/
│   └── launch-kit.md             # share it: X post copy, video, topics, social preview
├── n8n/
│   ├── voice-agent-booking.workflow.json   # importable n8n workflow
│   ├── ai-agent-system-message.md          # the agent's prompt
│   └── README.md                           # import + credentials guide
├── dograh/
│   ├── README.md                 # workflow, tool, widget settings
│   ├── ask_assistant-tool.md     # exact HTTP tool fields
│   └── agent-prompts.md          # greeting + main agent prompt
└── scripts/
    └── start-n8n-windows.bat     # starts n8n with the tunnel URL
```

## The page (`index.html`)

One self-contained file: HTML, CSS, JS. No framework, no build, no dependencies besides two Google Fonts.

- **Aria** is hand-drawn SVG, black and white, with a headset and a bob. Layers move independently: back hair, front locks, head, eyes, brows, mouth, shoulders.
- **States:** idle (breathing, random natural blinking, head and eyes follow your finger), connecting (eyes search, a sweep runs around the ring), on call (live audio ring, lip movement, head nod while she talks, a tilt while you talk, call timer), failed (sad brows, frown, "tap to retry").
- **Live audio ring:** 72 bars drawn around her at 60 fps. It is mirrored like a spectrum and changes with who is speaking.
- **Captions** appear word by word.
- **Black ⇄ white** theme button, handy for two different takes of the same reel.
- **Demo mode:** if `WIDGET_SRC` is empty (or you add `?demo` to the URL) the page plays an ~18 s scripted call that ends in a "Call booked" card. No mic or network needed, ideal for screen recording.
- **Real mode:** with a widget URL set, the button calls `window.DograhWidget.start()` inside the click handler (required for mic permission) and maps `onStatusChange` / `onError` to her states.
- **Instagram/Facebook in-app browser:** shows an "Open in Chrome / Safari" banner, because those browsers often block the microphone.
- Respects `prefers-reduced-motion`; uses safe-area insets on phones; has Open Graph / Twitter card tags for link previews.

> The ring and mouth movement are decorative. Dograh's headless API does not expose audio levels, so the animation is not tied to the actual voice.

### Make it yours

- Rename her: `CONFIG.NAME` in `index.html` (also update the greeting in Dograh).
- Colours live in the `:root` and `body[data-theme]` tokens at the top of the CSS.
- Her look is the `<svg id="aria">` block. Paths are grouped and commented, so hair, eyes and mouth can be edited separately.
- Demo script: the `DEMO` array in the script (timings, lines, booking card text).

## Setup, start to finish

### Prerequisites

- A [Dograh](https://app.dograh.com) account with an LLM + STT + TTS configured (Models page). A browser test call must already work.
- A [Groq](https://console.groq.com) API key.
- A [Cal.com](https://cal.com) account with one event type, availability set, and an API key.
- n8n (`npm install -g n8n`, Node 20+).
- `cloudflared` for the tunnel (or any other way to give n8n a public HTTPS URL).

### 1. Cal.com

Create an event (e.g. 30 min), set availability, create an API key (Settings → Developer → API keys), and note the **event type id** from the event's URL (`/event-types/<id>`).

Sanity-check the key before touching n8n:

```bash
curl "https://api.cal.com/v2/slots?eventTypeId=<ID>&start=2026-12-22&end=2026-12-23&timeZone=Asia/Kolkata" \
  -H "Authorization: Bearer <KEY>" -H "cal-api-version: 2024-09-04"
```

### 2. n8n

Import [`n8n/voice-agent-booking.workflow.json`](n8n/voice-agent-booking.workflow.json), attach the three credentials, put your event type id in both Cal.com tools, pick a Groq model, and **Publish**. Full guide: [`n8n/README.md`](n8n/README.md).

### 3. Tunnel (Windows, cmd)

Window 1: the tunnel.

```bash
cloudflared.exe tunnel --url http://localhost:5678
```

Copy the `https://…trycloudflare.com` address from the box it prints. Leave the window open.

Window 2: n8n, started with that address (or run [`scripts/start-n8n-windows.bat`](scripts/start-n8n-windows.bat)).

```bash
set NODE_OPTIONS=--use-system-ca
set WEBHOOK_URL=https://YOUR-TUNNEL.trycloudflare.com/
n8n start
```

Check the whole chain (should return `{"answer":"…"}`):

```bash
curl --ssl-no-revoke -X POST https://YOUR-TUNNEL.trycloudflare.com/webhook/dograh-ask -H "Content-Type: application/json" -H "X-Api-Key: YOUR_SECRET" -d "{\"question\":\"what is 2+2\"}"
```

### 4. Dograh

1. Create the **`ask_assistant`** HTTP tool → [`dograh/ask_assistant-tool.md`](dograh/ask_assistant-tool.md).
2. Build the two-node workflow and attach the tool to the main agent → [`dograh/README.md`](dograh/README.md), prompts in [`dograh/agent-prompts.md`](dograh/agent-prompts.md).
3. Click **Run Test** (browser call) and say *"Book a call tomorrow at 3 PM."* Then check **n8n → Executions** and **Cal.com → Bookings**.

### 5. The website

1. Dograh → agent → **Settings → Add to Website → Configure Widget**: type **Voice**, mode **Headless**, enable embedding, save. Copy `js.src`.
2. Paste it into `WIDGET_SRC` in `index.html`.
3. Deploy the repo to any static host over HTTPS (Vercel, Netlify, GitHub Pages). On Vercel, import the repo; it serves `index.html` at `/` with no config.
4. Add the deployed domain to **Allowed Domains** in Dograh.
5. Test on a real phone in Chrome or Safari.

### Starting again the next day

The free tunnel address changes every time. Each session:

1. Start the tunnel, copy the new address.
2. Restart n8n with the new `WEBHOOK_URL`; make sure the workflow is still **Published**.
3. Update the `ask_assistant` **Endpoint URL** in Dograh.
4. Test with the curl above, then a Dograh **Run Test**.

## Configuration reference

| Where | Setting | Meaning |
|---|---|---|
| `index.html` | `CONFIG.NAME` | Mascot name shown in the UI |
| `index.html` | `CONFIG.WIDGET_SRC` | Dograh widget URL. Empty = demo mode |
| URL | `?demo` | Force the scripted demo even when `WIDGET_SRC` is set |
| n8n Webhook | Header Auth `X-Api-Key` | Shared secret between Dograh and n8n |
| n8n tools | event type id | Which Cal.com event gets booked |
| Dograh tool | Timeout `20000` | Gives n8n time to call Groq and Cal.com |

## Troubleshooting (things that actually went wrong)

| Symptom | Cause | Fix |
|---|---|---|
| `quick tunnel provisioning failed with status 429` | Cloudflare rate-limits account-less quick tunnels, usually after many restarts | Stop retrying. Wait 10–15 minutes, try once. Or switch network (phone hotspot). Longer term, use a fixed address (see *Limitations*) |
| Tunnel logs `Unauthorized: Tunnel not found` and keeps retrying | The quick tunnel was dropped server-side | Ctrl+C and start a new tunnel; the address will change |
| `self-signed certificate in certificate chain` (npm/npx/Node) or curl `CRYPT_E_NO_REVOCATION_CHECK` | Network re-signs HTTPS traffic; Node doesn't trust it | `set NODE_OPTIONS=--use-system-ca` before `n8n start`; `curl --ssl-no-revoke`. Do not disable TLS verification |
| Tunnel says `connection refused 127.0.0.1:5678` | n8n isn't running | Start n8n |
| Webhook returns `Authorization data is wrong!` | Header secret mismatch | Use the same value in n8n's credential and Dograh's tool |
| `{"message":"Error in workflow"}` | AI Agent prompt source is "Connected Chat Trigger Node" (`chatInput` undefined) | Source = **Define below**, `{{ $json.body.question }}` in Expression mode |
| AI Agent "No prompt specified" | You clicked *Execute step* with no input | Ignore; test with a real request |
| Groq node "Connection error" | Node can't verify HTTPS certs on this network | `NODE_OPTIONS=--use-system-ca`, restart n8n |
| Reply is the literal text `{{ $json.output }}` | Respond to Webhook body in **Fixed** mode | Switch to **Expression** and republish |
| "Invalid JSON in Response Body" | Same | Same |
| Changes don't take effect on `/webhook/` | Workflow not published (yellow dot) | Click **Publish** |
| Agent says "booked" but Cal.com is empty | Model invented a confirmation | Check n8n **Executions → AI Agent → logs**; keep the "never invent a confirmation" rule |
| `check_availability`: *start/end must be valid ISO 8601* | `start`/`end` params missing | Add them as model-filled (`$fromAI`) query params |
| `book_meeting`: *start must be a valid ISO 8601 date string* | Model sent a date only | Use the date + time formula in the JSON body |
| *User either already has booking at this time or is not available* | Time converted to UTC twice, or genuinely taken | Tell the model **not** to convert; the tool does it |
| Dograh: "String should have at least 1 character", red **No condition** pill | Pathway has no label/condition | Fill both |
| `ask_assistant` does nothing | Endpoint URL empty (grey placeholder) or points to an old tunnel | Set the real URL; update after each tunnel restart |
| Tool times out | Default 5000 ms | Set 20000 ms |
| 7+ Groq calls per request, slow | Agent looping | Max Iterations = 4; "call each tool at most once" rule; pass exact date/time |
| Mic prompt never appears | HTTP / `file://`, or Instagram in-app browser | Use HTTPS; open in Chrome/Safari |
| Widget call rejected | Domain not in **Allowed Domains** | Add it in Configure Widget |

## Security

- **Never put secrets in the page.** `index.html` is public. The Dograh widget URL contains an embed token that is **designed to be public**, but anyone who copies it can start calls against your agent. Set a **usage limit** on the embed token and keep **Allowed Domains** on.
- The n8n `X-Api-Key` and the Cal.com API key live only in Dograh's tool config and n8n credentials. If either ever appeared in a screenshot or chat, **rotate it**.
- Your n8n editor is reachable by anyone with the tunnel URL while the tunnel runs. Use a strong owner password.
- **Spam bookings:** anyone who can start a call can create bookings in your calendar. For a public demo consider removing the `book_meeting` tool, adding a confirmation step, or using the scripted demo for public posting.
- **Disclosure:** tell visitors it's an AI and that calls may be recorded. The page footer says so.

## Limitations & costs

- **Free quick tunnels are fragile.** New address every start, no uptime guarantee, and rate limits (HTTP 429). For anything public, use a stable address: a Cloudflare named tunnel (needs a domain), a reserved ngrok domain, or host n8n somewhere always-on. Verify current free-tier limits yourself before relying on them.
- **Your PC must stay on** for bookings to work (n8n + tunnel run locally).
- **Cost and rate limits** apply per call to Groq, speech-to-text, text-to-speech and Dograh minutes. Check each provider's current pricing and free-tier limits; they change.
- **Latency:** every tool call is another LLM round trip. Prefer a fast Groq model.
- **Phone numbers** are not set up. Dograh supports providers such as Vobiz, Twilio, Plivo, Telnyx and Exotel. If you call Indian numbers, check TRAI/DLT rules first.

## Roadmap ideas

- Fixed public address for n8n (named tunnel or hosted n8n)
- Pass the Dograh `workflow_run_id` to n8n for per-call context
- Add an **End Call** node and a post-call webhook to log calls
- Rate-limit or confirm bookings for public use
- Phone number via a telephony provider

## Credits

- [Dograh](https://github.com/dograh-hq/dograh), open-source voice AI platform (BSD-2-Clause)
- [n8n](https://n8n.io), workflow automation
- [Groq](https://groq.com), fast LLM inference
- [Cal.com](https://cal.com), scheduling API
- Fonts: Bricolage Grotesque and DM Sans via Google Fonts

This project is an independent integration and is not affiliated with those vendors.
