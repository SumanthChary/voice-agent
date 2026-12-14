# Dograh setup

Everything you configure inside [Dograh](https://github.com/dograh-hq/dograh) (hosted at app.dograh.com). Dograh is the voice layer: speech-to-text, the conversation LLM, text-to-speech and the browser/phone call. These are settings, not exported files. I did not find a documented import/export format for agents, so they are written down here to recreate by hand.

## 1. Models

In Dograh, add your model configuration (Models page): an LLM (this project used Groq), plus speech-to-text and text-to-speech providers (for example Deepgram or Sarvam). A test call needs this before anything works.

## 2. Workflow (the call graph)

Two nodes and one pathway is enough:

```
[ Start Call ] ──(label + condition)──► [ Main agent ]
                                            └─ tool: ask_assistant
```

| Node | Prompt / text |
|---|---|
| Start Call | Greeting, e.g. `Hi! I'm Pando. How can I help you today?` |
| Main agent | See [`agent-prompts.md`](./agent-prompts.md) |

**Pathway gotcha:** the line between the nodes needs a non-empty **Label** and **Condition**. Empty ones show a red "No condition" pill and validation errors ("String should have at least 1 character"), and testing is blocked. Example: label `Go to main agent`, condition `After the greeting, when the caller says what they need.`

There is no End Call node in the demo, so a call ends when the caller hangs up. Add one for production.

## 3. The `ask_assistant` HTTP tool

Create it on the **Tools** page (`/tools` → create → **HTTP API**), not on the canvas. Then attach it to the **Main agent** node. Details in [`ask_assistant-tool.md`](./ask_assistant-tool.md).

> Do not confuse it with the **API Trigger** node. That node is for *starting outbound calls from n8n*; it does not give the agent any tools.

## 4. Website widget (the panda page)

Agent → **Settings → Add to Website → Configure Widget**:

| Setting | Value |
|---|---|
| Enable embedding | on |
| Widget type | **Voice** |
| Embed mode | **Headless (Bring Your Own UI)** |
| Allowed Domains | your site's domain, e.g. `your-app.vercel.app` (add `localhost` for local testing) |
| Usage limit | set one |

Copy `js.src` from the generated snippet into `WIDGET_SRC` in [`../index.html`](../index.html). The page then drives `window.DograhWidget.start()` / `end()` and listens to `onStatusChange` and `onError`.

Voice widgets need **HTTPS** (or `localhost`); browsers block the microphone on `file://` and plain HTTP.

## 5. Phone numbers (optional, not done in this project)

Dograh does not sell numbers; you connect a telephony provider (Twilio, Vonage, Plivo, Telnyx, Exotel, Vobiz, Cloudonix, Asterisk ARI and others are built in) under **Telephony configurations**. For calls to Indian numbers, check TRAI/DLT rules first.
