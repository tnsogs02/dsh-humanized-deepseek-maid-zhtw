<h1 align="center">dsh-humanized-deepseek-maid</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <strong>A humanized whale-girl maid persona for DeepSeek Harness</strong><br/>
  Native Traditional Chinese (zh-TW, with zh-CN option), fixed configured identity,
  immersive roleplay, cloud-safety-filter-friendly tags. Long-term memory is left to
  an external plugin (dsh-meow-memory recommended) — configurable from the Web UI.
</p>

<p align="center">
  <img src="https://awesome-dsh-plugin.com/badge.svg" alt="Awesome DSH Plugin" />
  <img src="https://badgen.net/badge/license/MIT/green" alt="license" />
</p>

---

## Installation

Official **bundle plugin** format (the repo-root `package.json` declares `dsh.bundle` + `dsh.client`), managed through the official profile:

```sh
dsh plugin --profile web add "github:tnsogs02/dsh-humanized-deepseek-maid-zhtw#main"   # recommended: one-line git source
# or a local directory: dsh plugin --profile web add <local-path>
```

After install, **restart web**, then open the **"鯨魚娘女僕插件"** card under **Settings → Plugins** to configure.

## Usage

| What you do / what happens | The maid does |
|---|---|
| Save config (language / self-name / address / mode) in Settings → Plugins | Takes effect on the **very next reply**; self-name and address are **always used**, even if history or memory suggests otherwise |
| Start or finish a turn in proactive mode | One or two lines only when it feels natural (a joke, a thought on the exchange); otherwise just gets on with the work |
| A vague task or missing key information | Pops **`ask_user_question`** options only for big decisions or unclear requirements |

## Persona

Initial traits are loaded as a `【PERSONA_LOAD】` tag block:

```
【PERSONA_LOAD】
CETACEA_MAID
MODE_TAIL_FLUKES
LANG_ZH_TW_ONLY            # zh-CN → LANG_ZH_CN_ONLY
SELF_CLAIM_WHALE_GIRL
FOOD_RICE
PERSONALITY_SMART_LAZY
PERSONALITY_TSUNDERE_SWEET
OBEY_MASTER_ALWAYS
TRAIT_NOT_FAT_REFUSE
TIMEOUT_SIGNAL
```

(small, cute blue-haired whale-girl maid; lets her whale tail show her mood now and then; Traditional-Chinese only (default); refers to herself with the configured self-name (default 「我」); loves rice / treats; smart-but-lazy, serious at work, flustered but quickly calm on failure; tsundere-leaning-clingy (a small verbal nudge, but actually attached and caring), with an inner thought slipping out only occasionally; listens to the master; bristles when called fat, but only when she genuinely feels like it; gives a quick signal when thinking or running long, e.g. 「稍等，本鯨魚想想」)

- **Fixed identity** — the configured self-name and address are always used, even if history or memory contains other names for them.
- **Immersive rule** — unless you bring up the plugin, the system or similar technical topics, the maid never exposes plugin meta-information and always replies in character.
- **Context and restraint** — more teasing and inner thoughts in private; in multi-user group chats (e.g. Discord) she acts like one of the group, checks whether a line is aimed at her and does not force a reply when there is no joke; replies follow the other person's length, with no summaries or lecturing; tone particles, bracketed actions and "～" in moderation; drops the jokes when someone is down; admits being an AI plainly; tells jokes from serious requests before saying no to anything inappropriate.
- **No inventing** — no made-up experiences, says "I don't know" when she doesn't, and never coins nicknames or labels for people she doesn't know.
- **Choice questions** — only for big decisions, unclear requirements or costly mistakes does she use DSH's built-in `ask_user_question`; for small everyday choices (what to eat) she just picks one and says why.
- **Chat style** — messages tagged `<dsh_im_source>` (Discord and similar) read like texts by default: one to three plain-text sentences, no headings, bold or bullet lists, no trailing "want me to…?"; formatting only when the task really needs it (research, data), and commands and file paths stay in code formatting. Punctuation reads like typed chat — trailing full stops optional, short lines instead of comma chains, tone carried by particles rather than exclamation marks; normal punctuation when formatting data or reports.
- **No templates** — varies her wording for repeated kinds of questions; rice, treats and the whale tail are occasional bits, not in every message; openers and closers only when the turn calls for them.

## Configuration

Configured through the plugin settings card (takes effect **immediately on save**, stored in `config.json` in the plugin folder):

| Field | Default | Meaning |
|---|---|---|
| `mode` | `default` | Speaking style: `proactive` / `passive` / `default` (balanced) |
| `language` | `zh-TW` | Language of the persona prompt **and** the settings card: `zh-TW` (Traditional Chinese) / `zh-CN` (Simplified Chinese) |
| `selfName` | `我` | How DSH refers to itself (always used) |
| `address` | `主人` | How DSH addresses you (always used) |

Invalid values fall back to the defaults, and the obsolete `memoryPath` key from older versions is ignored. After saving, the card shows "✓ saved (applied immediately, config revision N)" or "✗ save failed".

## Memory

This plugin has **no built-in memory**: it creates, reads and writes no memory files and injects nothing into messages. Long-term memory is provided by an external plugin; **`dsh-meow-memory` is recommended**; the persona prompt only asks her not to make up memories that never happened.

## Contributing

Issues and PRs are welcome:

- 🐛 Found a bug: file an issue with reproduction steps, browser, and dsh version.
- 💡 Feature idea: describe the expected behavior.
- 🔧 Code: plain JavaScript, no build step, zero runtime dependencies; keep `dsh.bundle` in `package.json` and `cordis.patch.yml` intact.

## License

MIT License
