# Launch kit

Everything needed to share Aria. None of this guarantees reach; what it does is make the project easy to understand in three seconds, which is what a post needs.

## 1. Before you post (15 minutes)

- [ ] **Cap the damage.** In Dograh → Configure Widget set a **usage limit** on the embed token and keep **Allowed Domains** on. Anyone who sees the post can start a call, and every call costs LLM, speech and Dograh minutes.
- [ ] **Decide what the public can book.** Either keep the booking tool (spam bookings are possible), or point the public page at a Cal.com event you do not mind filling, or post the scripted demo only.
- [ ] **Rotate any key that appeared in a screenshot** (n8n header secret, Cal.com API key, Groq key).
- [ ] **Run the stack on a stable address.** A free quick tunnel changes on restart and can be rate limited. If n8n is down when people try the link, the first impression is a broken agent.
- [ ] **Test on a real phone**, in Safari and Chrome, and inside the Instagram/X in-app browsers.
- [ ] Rename the Vercel domain from `panda-voice-agent` to something that matches (Vercel project → Settings → Domains), then update the **Live demo** link in `README.md`.

## 2. Repo settings (GitHub UI)

GitHub does not let git push these, so set them in **Settings**:

- **Description:** `Aria: an open-source AI voice agent that books meetings by voice. Dograh + n8n + Groq + Cal.com. One HTML file.`
- **Website:** your Vercel URL
- **Topics:** `voice-agent` `ai-voice-agent` `voice-ai` `ai-assistant` `conversational-ai` `webrtc` `dograh` `n8n` `groq` `cal-com`
- **Social preview** (Settings → General → Social preview → Upload): `assets/social-preview.png` (1280×640). This is the image shown when the repo link is shared.

## 3. The video (the thing that gets watched)

`assets/demo.mp4` is a 24-second, 780×1688 portrait recording of the scripted demo. It plays without sound, so the captions carry it. For a stronger clip:

1. Open the live page on your phone, screen-record, and do a real call: say *"Book me a call tomorrow at 3"* and let her answer.
2. Cut to Cal.com's Bookings page showing the new booking. That cut is the proof.
3. Keep it under 30 seconds; start on her face, not on a title card.
4. Post natively (upload the file to X), not as a link.

## 4. Post drafts

**Short**
> I built an AI voice agent with a face.
> You tap, talk, and she books a real meeting on my calendar. In the browser, no app, no phone number.
> Dograh + n8n + Groq + Cal.com. Open source, one HTML file.
> [video] [repo link]

**Builder angle**
> The whole voice agent is: a single index.html, a Dograh agent, an n8n workflow, a Cal.com key.
> Repo has the workflow JSON, the prompts, and a table of every error I hit getting it to work.
> [video] [repo link]

**Thread outline**
1. The video and one line of what it does
2. The architecture diagram (from the README)
3. The hardest bug: the agent said "booked!" when nothing was booked (and the fix)
4. Why the page uses a headless widget and what is decorative
5. Costs, limits and what is not done yet (phone numbers, a stable backend)
6. Repo link

Be straight about what is demo and what is live. People notice, and it builds trust.

## 5. After launch

- Watch Dograh minutes, Groq usage and Cal.com bookings the first day; be ready to flip the page back to demo mode (`WIDGET_SRC: ""`) with one commit.
- Reply to issues with the troubleshooting table first; most problems are tunnel, certificate or "not published" problems.
