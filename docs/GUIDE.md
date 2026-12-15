# JARVIS user guide

## Start and stop

```bash
cd jarvis   # the folder you cloned into
PORT=5180 npm start
```

Open <http://localhost:5180> in Chrome, click **INITIALISE** (or clap), and allow
the microphone. Press **Ctrl+C** in the terminal to stop. Closing the tab turns
the microphone off.

## Talking to him

- Say **"Hey Jarvis"**, then your request. "Jarvis, what's the weather" in one breath also works.
- After an answer he keeps listening for about 11 seconds, so no wake word is needed.
- Say **"stop"** to cut him off.
- Use headphones if he interrupts himself.

| Key | Does |
|---|---|
| Space | Talk without the wake word |
| Escape | Stand down |
| V | Change the voice |
| T | Voice self-test |
| D | Diagnostics: whether he hears you and makes sound |
| G | Hand gestures |

## What you can ask

| Area | Say |
|---|---|
| Memory | "Remember that I prefer short answers." "What do you remember?" "Forget that." |
| Reminders | "Remind me in 20 minutes to stretch." "Remind me daily at 8 to take medicine." |
| Morning briefing | "Give me my briefing every day at 8." |
| Lists | "Add milk to my shopping list." "What's on my to-do list?" |
| Research | "Research the best laptop for video editing." |
| Mail and calendar | "What's on my calendar?" "Summarise my unread mail." |
| Drafting | "Draft a note to my team saying I'll be late." |
| Mac | "Open Safari." "Set volume to 40." "Take a screenshot." "What's my battery?" |
| Browser | "Open my GitHub notifications." |
| Camera | "What am I holding?" |
| Interface | "Make it red." "Clear the screen." "Reset the interface." |

Reminders and briefings only fire while JARVIS is running, powered up and idle.

## Skills

A skill is a short set of steps he follows. Yours are in `skills/`:
`morning-briefing`, `mail-and-calendar`, `research`, `mac-control`,
`notes-and-lists` and `drafting`. The skills in `~/.claude/skills` are offered too
(`JARVIS_USER_SKILLS=1`). Many of those are for programming.

To add one, create `skills/<name>/SKILL.md`:

```markdown
---
name: <name>
description: When to use it.
---
The steps.
```

Restart JARVIS to pick it up.

## Settings

All in `.env.local`. Restart after changing.

| Line | Effect |
|---|---|
| `JARVIS_ALLOW_WRITES=1` | Action mode: he can run commands, click, type and edit files |
| `JARVIS_ACCOUNT_CONNECTORS=1` | Your claude.ai connectors (mail, calendar, Drive) |
| `JARVIS_USER_SKILLS=1` | Your Claude Code skills |
| `JARVIS_USER_NAME` | The name he calls you |
| `VITE_SPEECH_LANG` | The accent he listens for (`en-IN`) |
| `ELEVENLABS_API_KEY` | Better voice and hearing. Paste your own key |

## Safety

Action mode lets him run commands as you. He is instructed to ask before
sending, deleting, paying or changing settings, but that is an instruction to the
model, not a lock. A misheard sentence or a malicious web page could still cause
harm. Delete `JARVIS_ALLOW_WRITES=1` when you do not need it, and do not leave
him listening in a room with other people or a TV.

## Voice and hearing

- **Better Mac voice (free):** System Settings → Accessibility → Spoken Content →
  System Voice → Manage Voices → download *Daniel (Enhanced)*.
- **Best:** an ElevenLabs key, which also improves hearing.
- The film's own JARVIS voice is a real actor's and is not copied.
- A built-in neural voice exists (`VITE_TTS_ENGINE=kokoro`) but took 22 seconds
  for one short sentence on this Mac, so it is off.

## When something is wrong

| Problem | Try |
|---|---|
| He doesn't hear you | Press D. Check the microphone permission and use Chrome |
| Speech breaks up | Use headphones; press V to change voice |
| Page loads but never answers | Check the terminal is still running `npm start` |
| Port already in use | Change `JARVIS_BRIDGE_PORT` and `VITE_BRIDGE_URL` together |
| A tool says it needs authorisation | Authorise it in Claude Code (`/mcp`) |
