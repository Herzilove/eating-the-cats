# Claim Auditor

Kami's entry for the Nebius Future Founders Hackathon. Newsrooms and event moderators can paste text or capture a speaker with ElevenLabs. The live feed shows the model, verdict, quotation and source for each completed audit.

## Run locally

Use Node.js 22.9+ and install dependencies with `npm ci`. Set `NEBIUS_API_KEY` and `TAVILY_API_KEY` in the server environment or in an ignored `.env.local` file. Microphone capture also uses `ELEVENLABS_API_KEY`. Start with `npm start` and open http://127.0.0.1:3018.

## Agent and evaluation

The browser streams newline-delimited JSON events from POST /api/audit. Lightning extracts claims and requests a Tavily search per claim. Nemotron 3.5 Super VL reads the retrieved text passages and issues every final verdict. The validator checks the verdict, source index and exact quote after whitespace normalization. Each invalid structured response gets one correction attempt. A failed check stays pending for the editor.

Visit /eval for the 30-case benchmark, or /demo to replay three recorded examples. Run `node --env-file=.env.local eval/run.mjs` to replace the measurements and `node eval/cache-demo.mjs` to rebuild the demo from successful runs. The benchmark uses live paid services. Run `node --test tests/*.test.mjs` for the offline suite.

Manual input is separate from the live transcript. Failed and cancelled batches remain pending; use **Retry pending research** or copy the retained text. Temporary failures can retry twice automatically (after approximately 3 and 9 seconds); retries consume the research-request allowance and may incur provider charges. Cancel research does not stop the microphone; stop listening separately. Reset is available when recording and research are inactive. Display mode hides editing controls and enlarges evidence cards.

## Limits and privacy

- Provider requests have an 18-second timeout; research has a 52-second overall deadline. Cancellation aborts in-flight fetches, but a provider may still bill work already accepted.
- Exact repeated batches are deduplicated in the tab; completed claim cards are deduplicated by normalized claim text. This is not semantic deduplication.
- Successful results are cached in server memory for five minutes, up to 100 batches. The original assessment time remains visible. Cache contents include submitted text and research results and disappear on process restart; no database is used.
- Queued text is held in tab memory by default. Opt-in device saving retains a single discussion in localStorage, including transcript, results, pending work and elapsed time; it does not store audio or access codes. Restore leaves research paused. Delete removes the device copy. JSON export downloads the current discussion. There is no account-based cloud archive. The transcript preview shows the latest text; expand it to read the full conversation. Research sections are split without dropping remaining text.
- Each server instance allows up to 20 paid-route requests per minute per socket address. On proxies, multiple visitors may share a bucket. This is a demo safeguard, not a distributed quota or a spending cap. Set provider budgets before sharing publicly; a wider launch needs shared rate limiting and individual authentication.
- The app is publicly accessible without a demo code. Same-origin validation and per-instance rate limits remain enabled; they are not authentication or a spending cap.
- Search excerpts are not full-page verification. The app cannot establish that a source is correct merely because its URL was retrieved. Review linked evidence and uncertainty.
- Configuration indicators only show whether variables exist. They do not establish valid credentials, credits or provider availability.

## Tests

Run `node --test`. Tests cover audio conversion, secret-safe errors, transcript queue retention and splitting, deduplication, citation validation, access controls, rate limits, cancellation signals, streaming tool execution, and caching. Provider responses in tests are isolated fixtures; they are never served as successful live results. Live microphone and provider checks must be performed separately with valid credentials.

## Vercel

Import the repository as an Other-framework project. Serve `public` as configured by `vercel.json`; there is no build command. Add the variables above in the project's environment settings, then deploy. Use HTTPS for microphone access. The research handler needs the configured 60-second execution allowance; confirm it is available on your deployment. Check public access and input validation, then run a live claim and microphone test within your provider budget. GitHub pushes trigger deployments only after you connect the repository to Vercel; local edits alone do not publish anything.

## Discussion controls

Live, Evidence and Panel views share a persistent recording control. Pause and wait for the final transcript before changing the manual speaker label. Speaker A/B buttons and custom labels associate future text with that label; this is not automatic diarization. The same statement by different speakers is retained separately. Panel counts are evidence categories, never an honesty rating.

A configurable 20/50/100 research-request allowance pauses automatic research when reached, including failed attempts. It is a tab-level convenience, not a dollar budget or security boundary. Server rate limits and provider budgets still apply. Temporary failures can trigger bounded automatic retries; use Pause checks to stop queued research.

## Parallel research

Streaming checks research up to two extracted claims concurrently and emit each validated assessment immediately. Searches requested together within a claim's tool round also run concurrently. The batch still has at most three Tavily searches: three for one claim, two plus one for two claims, or one each for three claims. This bounds search cost but leaves less room for follow-up evidence when a batch has several claims; insufficient evidence must remain Unverified or Needs Context. Model-call counts may increase for multi-claim batches.

Each claim has its own evidence IDs, remapped when assembling the final batch response. Successful partial results are shown and cached for five minutes even if another claim fails. Failed batches remain queued for bounded automatic retry or manual recovery; completed claims can reuse that cache. The 52-second overall deadline and cancellation signal cover all workers. This reduces waiting between independent work; it does not guarantee provider latency or a fixed speedup.

## Long conversations and coverage

Input is split into sections of at most 700 characters, preferring sentence or word boundaries. Each section remains in the coverage ledger, including repeated sections linked to the original. The last 1,200 characters of preceding context help extraction resolve references; context is not new material to check.

Extraction requests all claims. If more than three are detected, the API returns the complete `deferred` list and the client queues groups of up to three, each with the original section as context. Each group retains the three-search cap; therefore a long section can cost more than three searches overall. Request allowances still pause the queue without deleting pending groups. Truncated or invalid extraction, including more than 30 claims in one section, fails visibly rather than returning a truncated list. JSON clients must also process the `deferred` field.

Coverage distinguishes waiting, researching, partial results, assessed, no checkable claim detected, grouped work, duplicates, cancellation and failure. Assessed means the detected claims were processed, not that the extraction was exhaustive or that the claims are true. The ledger is included in device saving and exports. No model-based extraction can guarantee every implied or ambiguous claim is detected.

The transcript shows a short tail preview with an expandable full transcript. Result cards are expandable, with the initial result open and later cards compact; no automatic scrolling is introduced.

## Focused interface

The English Live view shows one published assessment, current detection, a three-line transcript preview and section progress. Detailed research is collapsed. The Results view shows the complete published feed with verdict filters; Speaker view keeps comparisons separate. Incoming cards are buffered behind a new-results button so reading is not interrupted. They are still included immediately in session history, counts, saving and export. Reset is in session settings. Provider-originated diagnostic messages may retain their original language.

### Continuous single-speaker listening

The default live view prioritizes detection, transcript, and evidence. Optional speaker controls are collapsed inside session settings. Finalized speech is queued at sentence boundaries, with an eight-second maximum wait for an unfinished tail; stopping flushes the tail. Research sections are capped at 700 characters and receive up to 1,200 characters of recent same-speaker context. The extraction prompt can recover assertions completed across section boundaries. During continuous partial speech, an audio chunk requests a commit after 20 seconds without a final transcript. Natural VAD commits reset this deadline. This bounds the request cadence, not provider response latency. Recognition and claim recall are not guaranteed; failed research and request limits remain visible and retryable. Smaller sections can consume the existing research allowance faster.



## Slide review

The home page opens with the jury example ready to compare. Choose a PNG or JPEG up to 2 MB and record a statement for up to 30 seconds or type the claim. Use Live talk for continuous microphone capture and transcript review. The server sends pixels and transcript to Nemotron 3.5 Super VL. The jury example under /demo includes the benchmark slide, a synthesized test utterance transcribed with ElevenLabs Scribe v2, the recorded vision response and a link to run it again.
