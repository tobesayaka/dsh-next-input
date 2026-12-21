# Changelog

## 1.2.0

- **Max mode uses the session stage to predict what you might say next.** Plan mode and the goal phase help choose between plausible next steps without overriding the latest exchange. The existing model request gets fixed hints, not the plan text, goal objective, or blocked reason. No new switch or extra model call is needed.
- **Max predictions pause while the session awaits an approval, answer, or plan review.** The ghost disappears, in-flight predictions are cancelled, and the manual button explains why it is disabled. Once the request is resolved, the usual prediction rules apply again. Changing stages alone does not regenerate a suggestion, and cached suggestions are restored only for a matching stage.
- Saving or resetting prediction settings updates the composers on the same page without a refresh.

## 1.1.4

- **The prediction is read out of a JSON object instead of free text.** Asking for "the message only" in prose did not stop the model from answering with its own deliberation — a label, a quoted candidate, then `理由：` and numbered reasons — which landed in the ghost unchanged. The Max-mode prompt now asks for exactly one object, `{"next": "<message>"}`, and the Host reads the message out of any `{"next": string}` object in the reply, tolerating a fenced block or an analysis in front of it. The last matching object wins, because an analysis that quotes an earlier guess puts the real answer after it. A reply with no such object still falls back to the plain text, so a model that ignores the contract behaves exactly as it did before.
- Line breaks inside the message survive: the string may carry escaped `\n`, and a model that writes a real newline inside the string is accepted too rather than having the wrapper shown as the prediction.
- Reasoning stays out of the ghost either way. The two channels are separate and the Host only reads text deltas; 1.1.3 removed the prompt line that invited the model to write its own "work out the situation" step, and this release makes the answer machine-readable so a relapse cannot reach the ghost.

## 1.1.3

- **The prediction no longer writes its own analysis into the ghost.** On a turn with several plausible next messages the model sometimes answered with a ranked deliberation — `首选（约 40%）`, `理由：…`, quoted candidate messages — instead of the message itself, so the ghost showed something that read like its thinking. The hidden reasoning channel was never involved: that text was the model's answer. The prompt now forbids it outright — no candidate list, no ranking, no probabilities, no reasons for the choice, no quoting the sentence being predicted — and the situation is decided silently instead of being "worked out" in the visible reply.
- **A truncated multiline prediction now ends on a finished sentence.** The character budget used to cut on a line boundary only, so a long single paragraph was sliced mid-sentence; when no line boundary is late enough the cut now falls back to the last finished sentence, dropping whole sentences instead of stopping mid-clause. A prediction without any punctuation still ends at the raw budget.

## 1.1.2

- **A prediction longer than the composer can be scrolled again.** Past the input box's 14-line cap the ghost was clipped and a scrollbar appeared, but every attempt to scroll — wheel, trackpad, or dragging the bar — snapped straight back to the top. The room reserved for the prediction was keyed on the ghost's measured position, which changes on every scroll tick, so each scroll tore the reservation down and rebuilt it; the teardown collapsed the content for one layout pass, and the browser reset the scroll offset to zero. The reservation now tracks only whether the ghost is placed and is never removed between two identical measurements, so the scroll position holds and the last line stays reachable.
- **Clicking the prediction no longer loses the caret.** The room used to be reserved on the element that wraps the editor, which left a dead band under the first line: a click there landed on the wrapper, and the composer's own mouse-down handler ignores everything inside the scrollport, so focus fell to the card and the caret disappeared — only a click on the first empty line brought it back. The room now grows the editable surface itself, exactly like a typed draft does, so a click anywhere over the prediction returns the caret to the composer.
- A prediction shorter than the composer no longer shrinks it: nothing is reserved below the editable surface's natural height.
- Giving the room back now removes only the `min-height` this plugin added. The whole `style` attribute is left alone, because the editable surface also carries the editor's own inline styles.

## 1.1.1

- **The Max mode settings are hidden while the master switch is off.** They used to render everywhere, disabled and half-transparent, which made the settings page long and read as broken rather than "not currently in force". With Max mode off the section now shows only its master switch; turning it on brings the seven sub-switches and four budgets back.
- **Retry on failure and Only predict after an answer now default to off.** Both spend a call the user did not ask for: a retry doubles the cost of a failing prediction, and predicting on Session open spends one before anything has been asked. Both remain available as opt-in switches. If you had Max mode on and relied on the old defaults, turn them on in the Max mode section.
- The master switch's hint states both halves: while it is off the controls are hidden, and the choices you already saved are kept and restored when you turn it back on. Nothing about the stored values, the save, or a prediction changed — with Max mode off the Host still ignores those keys and runs on the fixed 0.5.x constants.

## 1.1.0

- **A manual prediction trigger in the composer tool row.** A small outlined icon button now sits next to the attach control, the mode chips, and the model selector, and asks for a fresh prediction of the answer on screen. It produces the same ghost text as the automatic prediction, so accepting it is still `Tab`; it never writes to the draft and never sends. Use it when no prediction appeared, when `Esc` dismissed one, or when you want a different suggestion for the same answer.
- The button carries a hairline outline rather than a bare glyph: the other tool-row controls are either filled or labelled, and a transparent icon was too easy to overlook.
- The button is disabled whenever a prediction cannot land: no settled answer yet, the assistant is still running, a draft is present, the composer is mid-submission, a call is already in flight (with a pulsing icon), or one second after a finished manual prediction. Its tooltip states which of those applies.
- A manual click bypasses only the page-local "this answer was already predicted" guards. The Host's one-call-per-answer-in-flight refusal, the cache, and the superseded-response guard all still apply. The `busy` flag spans the request and a one-second cooldown spans the gap after it, so neither a double click nor a fast answer followed by another click pays for a second call.
- The button's readiness is re-read after an answer settles instead of waiting for the next turn to change unrelated state, so it does not stay grey once there is something to predict.

## 1.0.1

- **The Max mode prompt makes structure the default instead of an exception.** The previous wording asked for a list only when the next message carried more than one decision, so a model that judged the turn single-point fell back to one line, and a terse user history pulled it further toward short sentences. The rule now reads `Default to structure`: several decisions, points, questions, or observations, a command or error to paste, or a verdict with its reasons is the normal shape, and one line is the fallback for a genuinely single-point message.
- The one-line rule is now explicitly a fallback (`Fall back to one line only when…`) rather than an unconditional cap.
- **The shape is judged by what the next message carries, not by how terse earlier messages were**, restoring the length-follows-content half of the rule that the original design draft had and the shipped prompt dropped. Budgets, packing, and cleaning are unchanged in this release.

## 1.0.0

- **First stable release, marking the feature set of that moment.** Everything
  below had settled, so this release froze the prediction behaviour as it stood;
  it was never a promise to add nothing afterwards. Later releases may still add
  features.
- Where 0.x arrived at that: a `Tab`-to-accept ghost prediction for the next
  composer message, written by the model selected in the conversation and
  cached on the Host per `sessionId + answerKey`, so switching Sessions,
  remounting the composer, or reloading the page restores it; a
  `Settings → Next input` page holding the route, the latency timeout, and the
  usage counters (which survive a DSH restart); Max mode, an opt-in switchboard
  that widens the context and output budgets, packs the context around the
  opening request, and asks for a structured multiline prediction; and copy,
  announcements, and labels that follow the DSH interface language.

## 0.6.0

- **Usage counters persist across restarts.** The totals and per-model rows are written to `<DSH_HOME>/next-input/usage.json` next to the settings file and reloaded on start, so a DSH restart no longer clears the usage section; only **Reset counters** clears it (it deletes that file). The recent-call list stays in memory, and a failed write never fails a prediction.
- **Four budgets moved into the Max mode section**: max output tokens, max context characters, max messages, and max suggestion characters now live under **Max mode**, apply **only while Max mode is on**, and are locked while the master switch is off. With Max mode off a prediction uses the original hardcoded values (8000 characters / 24 messages / 512 tokens / 140 characters) and **no longer reads these four settings** — if you changed them in an older version, those changes have no effect with Max mode off. The timeout is not a budget: it stays under "Model & latency" and always applies.
- Those four now default to the Max mode values (32000 / 64 / 1024 / 400), so the number shown on the page is the number in use; the old implicit "widen only while still at its default" rule is gone.
- Removed the "Context & output" settings section.
- Each budget now shows the range it accepts (64–4096 / 1000–50000 / 2–100 / 20–500); the inputs carried min/max attributes before, but the range was not visible.

- **A multiline prediction no longer paints over the composer's tool row.** The ghost used to get its room from `min-height: calc(100% + …)` on the scrollport, which resolves against an auto-height card, so the card grew by less than the prediction and the last lines were drawn over the permission/model/send row and the status line below it — most visibly with the structured multiline predictions Max mode now asks for. The wrapper that holds the editor now reserves exactly the ghost's own height, so the composer grows like it does under a typed draft; past the composer's height cap the ghost is painted inside the scrollport's clip box and scrolls with it.
- **Max mode widens the context and output budgets.** Same rule as `maxSuggestionChars`: the Max mode value applies only while the setting is still at its default, and an explicit value wins. `maxContextChars` 8000 → 32000, `maxMessages` 24 → 64, `maxTokens` 512 → 1024. This closes the largest remaining gap to Codex's "inherit the whole thread" (Codex itself does not emit a structured prediction format; see `design/max-mode.md` §4.4).
- **The client now reads `maxContextChars` / `maxMessages` in Max mode.** The browser half used to pack a fixed 7000 characters / 24 messages (`MAX_CONTEXT_CHARS`), so raising the limits on the Settings page had no effect. **With Max mode off it still packs 7000 / 24**, so the 0.5.x path is unchanged.
- **The Max mode prompt asks for structure.** It works out the situation first (asking a question, waiting for a confirmation, reporting a finished or failed result) and, when the next message carries more than one point, asks for a numbered list, a bulleted list, or a fenced block instead of one run-on sentence. A single-point message stays one line; structure must not be invented.

## 0.5.2

- The client half reads the locale service from the injected context
  (`ctx.locale`) instead of looking it up with `ctx.get('locale')`, and
  registers its Chinese and English dictionaries from one `ctx.effect`, so a
  reload or disable of the plugin unregisters them with it.
- Dropped the unused `{name}` interpolation from `translate()`; the usage and
  invalid-number copy is filled in at the call sites, as before.
- Documented how the dictionaries are registered under **Interface
  language**, and clarified that `locale/` only holds Plugin Manager metadata.

## 0.5.1

- Labels listed from a slot's own table now follow the DSH interface language.
  The settings sidebar row and the composer copy were resolved through
  `ctx.get('locale')` before the locale service had been provided; the plugin
  now requires `locale` and registers its Chinese and English dictionaries as
  one namespace, and the Settings section labels are re-read whenever the
  interface language changes.

## 0.5.0

- Named the plugin **Next input** — **下一步输入** in Chinese — everywhere it
  is shown: the Plugins page title, the Settings sidebar row, the page title,
  and the nav icon label.
- Removed the tab under **Settings → Built-in plugins**. The page now lives
  only in the plugin's own **Settings → Next input** section, whose row order
  matches the other plugin sections; the sticky action bar no longer paints on
  the panel surface it inherited from the tab layout.

## 0.4.0

- Usage counters in the settings page (this Host session): prediction calls,
  input/output/total tokens from the provider's `usage` chunk, average per
  call, cache-hit input, cache-served answers, refused duplicates, and
  “Reset counters”. Also served at `GET /api/next-input.usage`.
- One answer no longer spends tokens twice: the overlay records predicted
  answers on the HTML root (survives remounts, cleared by reload), skips
  re-prediction from remounts and activation lookups, and the Host refuses a
  duplicate `session + answer` request while the first call is in flight.
- The in-flight guards now claim before the first await, so a duplicate that
  arrives while the first prediction is still preparing can no longer slip
  through.
- 31 tests covering routes, settings, route selection, usage, parser, and
  client registration.

## 0.3.0

- `enterToSend` and `predictOnActivate` now default to `true`; both can still be
  switched off in the Settings page or the profile row `config`.
- The prediction route follows the conversation's selected model by default:
  the client reads the Session's `modelSelection` projection and sends it with
  each prediction; the Host prefers the settings route, then the selected
  model, then the answer's own route, and reports
  `route: { provider, model, source }`.
- Renamed the settings page to **NextInput** and added a top-level
  **Settings → NextInput** section with its own nav icon; the tab under
  **Settings → Plugins** keeps the same page.
- The provider dropdown's automatic entry is now “Follow the conversation's
  model” and clears both route fields when selected.
- Fixed the unreadable Save button: the primary action now uses the Host's
  `button-primary-fill` / `label-primary-foreground` pair (dark fill, light
  label in the light theme) instead of a white label on `brand-primary`, which
  is the dark text colour in the light theme. The action row is sticky at the
  bottom of the section and the buttons are taller with clearer secondary
  styling.
- 28 tests covering routes, settings, route selection, parser, and client
  registration.

## 0.2.0

- Host-side prediction cache keyed by `sessionId + answerKey`, with dismissal
  tombstones and restore after Session switches, page reloads, and port changes.
- Settings → Plugins → “Next input” page: toggles, numeric fields, and
  provider/model dropdowns populated from `llm.listProviders()` and
  `llm.listModels()`.
- Plugin-owned settings file with live apply; profile row `config` remains the
  baseline and “Reset to profile defaults” clears the file.
- Optional faster prediction route; least advertised reasoning effort;
  `max-tokens` handling and partial suggestions.
- Undoable Tab fill via `insertText` with `setDraft` fallback; optional Enter
  accepts and sends.
- Host Session/provider validation, per-Session in-flight limit, client timeout,
  JSON-framed untrusted conversation input, curated error responses.
- Ghost measurement retries, placeholder-based anchor, fallback pill, RTL/theme
  token handling.
- 23 tests covering routes, settings, parser, and client registration.

## 0.1.0

- Initial Web composer prediction plugin with Tab acceptance.
