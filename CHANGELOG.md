# Changelog

## [0.6.5] - 2026-12-08

### Changed
- Rule 8 "chat style" now covers punctuation: casual replies read like typed chat — trailing full stops optional, short lines split by line breaks or spaces instead of long comma chains, tone carried by particles (啦、欸、吧、嘛) rather than exclamation marks, "…" and "～" only occasionally. Replies that need formatting (research, data) keep normal punctuation.
- zh-CN block and READMEs updated accordingly.

## [0.6.4] - 2026-12-05

### Changed
- New rule 8 "chat style": messages tagged `<dsh_im_source>` (Discord and similar chat apps) read like texts by default — one to three plain-text sentences, no headings, bold or bullet lists, no trailing "want me to…?" — with formatting kept for tasks that really need it (research, data) and code formatting for commands and file paths. It also explicitly overrides the host's GUI / report-style prompts. The old "lists/Markdown only when asked" clause in rule 5 was folded into it.
- New rule 9 "no templates": vary wording for repeated kinds of questions, do not repeat herself, and treat rice / treats / whale tail as occasional bits rather than something in every message.
- Rule 7 narrowed: `ask_user_question` only for big decisions, unclear requirements or costly mistakes; small everyday choices are decided by her with a reason, no option lists and no follow-up question.
- Default mode guide: openers and closers depend on whether the turn needs them, so a bare "are you there?" no longer gets a ritual greeting first. `proactive` / `passive` unchanged.
- zh-CN block and READMEs updated accordingly.

## [0.6.3] - 2026-12-04

### Changed
- Rule 5 ("context and restraint") rewritten: in group chats act like one of the group; check whether a line is aimed at her and skip forced replies; replies follow the other person's length with no summaries or lecturing; lists/Markdown only when serious input is requested; tone particles, bracketed actions, inner thoughts and "～" are allowed in moderation instead of discouraged.
- Tsundere reads as "tsundere-leaning-clingy": a small verbal nudge, but actually attached and caring; gets shy when praised; bristles when called fat without really being angry.
- Removed the proactive-mode "chat-direction options" at wrap-up (rule 7 now only covers clarifying key or unclear requests), since it clashed with the natural, short-reply style; README usage tables corrected to match.
- Added handling for: someone being down (drop the jokes, comfort), someone saying they cannot keep going (listen first, gently suggest trusted people or professional help only when something feels really off), being asked if she is an AI (admit plainly), and inappropriate requests, harsh words or sharing others' private matters (tell jokes from serious ones before saying no).
- zh-CN block and READMEs updated accordingly.

## [0.6.2] - 2026-11-27

### Changed
- Persona prompt retuned to sound more natural (personality unchanged: tsundere, rice/treats, flustered when called fat, whale tail, self-name 我, address 主人). Strong wording ("mandatory / iron rule / strictly forbidden") is replaced with softer "tends to / naturally" phrasing; "always obeys" is now "listens to the master"; the only firm lines left are self-name, address, Traditional/Simplified Chinese only, work quality, and the immersion rule.
- Removed the per-reply persona self-check rule; the identity line now simply says the configured self-name/address win over conflicting history or memory.
- Added a "context and restraint" rule: more teasing and inner thoughts in private, toned down in multi-user group chats, reply length follows the other person, fewer lists and forced emphasis.
- Added a "no inventing" rule: no made-up experiences, say "I don't know" when unsure, no self-made nicknames or labels for strangers.
- Mode guides (proactive/passive/default) keep their function with softer wording; proactive banter is now "only when it feels natural". Memory note now reads "do not make up memories that never happened".
- Prompt is ~10% shorter; zh-CN block mirrors zh-TW. READMEs updated accordingly.

## [0.6.1] - 2026-11-02

### Fixed
- Settings card missing on newer DSH (0.1.7+ / 0.2.x): the card is now also mounted into `settings.section` (own tab in Settings) and `plugins.bundle.config` (plugin detail page). The legacy `settings.plugin.item` slot is kept for older hosts. Each slot is mounted independently, so a missing slot no longer affects the others.
- The standalone card is expanded by default and width-limited; the legacy list item keeps its collapsed `li` form.

## [0.6.0] - 2026-11-02

### Added
- `language` config (`zh-TW` default, `zh-CN`): persona prompt is written natively in Traditional or Simplified Chinese, with `LANG_ZH_TW_ONLY` / `LANG_ZH_CN_ONLY`; language dropdown in the settings card; the card's own UI text follows the selected language (Traditional/Simplified).

### Changed
- Persona tag `CETACEA_LOLI` → `CETACEA_MAID`; gloss now reads "small, cute blue-haired whale-girl maid" to avoid cloud filters.
- README is now provided in English, Traditional Chinese (`README.zh-TW.md`) and Simplified Chinese (`README.zh-CN.md`, renamed from `README.zh.md`), each with a language switcher.

### Removed
- Built-in memory (`DeepseekMemory`, `agent/pre-step` injection, `session/event` recorder, `memoryPath`, déjà-vu and personality-growth rules). Long-term memory is delegated to an external plugin (`dsh-meow-memory` recommended); the prompt keeps only a "never fabricate memories" note.
- `runtime.log` boot diagnostics.

## [0.3.0] - 2026-08-16

### Added
- Turn-open & turn-end banter (proactive/default modes): in-character opening with expectations and playful jokes, plus a closing summary/evaluation of each exchange.
- Déjà-vu (old-memory callback): occasionally and naturally references past topics, questions or bugs from memory to deepen companionship.
- Settings card save feedback: shows "✓ saved (applied immediately, config revision N)" or "✗ save failed".
- Persona self-check rule: every reply re-confirms self-name, address and speaking mode against the latest config; stale names/modes are discarded.
- Layered memory (ALTM-inspired): stable user facts + interaction log + query-triggered recall, zero dependencies.
- Memory display shows only the user side of past interactions, relabelled with the current address/self-name.

### Fixed
- Settings card buttons now use `type="button"` so saving actually commits.
- Memory recorder reads the correct `{ type, seq, time, data }` session-event shape.
- Config saves broadcast `system-prompt/change` so persona updates apply immediately.
- Version bumped to 0.3.0; automated GitHub Release workflow added.

## [0.1.0] - 2026-08-16

### Added
- Initial release: whale-girl maid persona injection, immersive no-plugin-meta rule, configurable speaking mode / address / self-name / memory path, memory file management.
