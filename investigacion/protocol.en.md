# Research protocol · OKP on phones

Version 1.3 · December 20, 2026 · [Español](protocolo.md)

**Preregistered on OSF:** https://osf.io/5rncj (Nov 30, 2026, version 1.1, release v0.3.0; later changes are logged in section 9)

Written **before** data collection so the analysis is not shaped by the results. Later changes are logged in
section 9 with their date. The Spanish version is the reference.

## 1. Question

Can an offline retrieval-augmented (RAG) system on an ordinary phone **find the right card, stay silent when it
doesn't know, and write at a usable speed**? On which phones and browsers does it work today, and how does that
change over time?

This is a **prospective** study: phones improve every year and may already be better in other countries. The
same measurement is repeated every three months.

## 2. Design

Open, crowdsourced **observational** study. People choose their phone, browser and model; nothing is randomized.
Results therefore **describe** what works, but **do not establish causes** (more RAM usually comes with a better
GPU, for instance).

- **A. Phones (field).** People open https://figueand.github.io/OKP/, try the app, tap «Contar cómo anduvo en mi
  teléfono» (Tell how it went), tap “Send” (no account, to an open database) or copy the text and paste it on Reddit or GitHub.
- **B. Retrieval (desktop).** Each pack ships test questions (`preguntas.jsonl`), measured with
  `scripts/busqueda.py`. The result does not depend on the phone.

## 3. Unit of analysis

**The installation** (phone + browser), not the submission. Each browser stores a random test id (`id_prueba`); one
phone with two browsers counts as two installations, and the number of distinct phone models is also reported.
Repeated submissions count **once** per installation and model, avoiding pseudoreplication. In part B the unit is the
question, grouped by pack.

## 4. Measures

See [datos/diccionario.md](datos/diccionario.md). Phone model, OS, browser; RAM (`navigator.deviceMemory`,
rounded, capped at 8 GB) and cores; GPU via WebGPU (vendor, architecture, f16 support); model load outcome
(ok · error · **interrupted**, i.e. the app closed mid-load or mid-answer) with the **first-attempt** outcome, number
of attempts and whether the tab was hidden; a **standard speed test** (same prompt, exactly 128 output tokens on
every phone: decode tokens/s and time to first token, WebLLM); the same on free questions (secondary); battery level
and charging state; garbled answers cut by the app; search latency; hit@3; correct abstention.

## 5. Pre-specified hypotheses

- **H1 (descriptive).** Share of installations where the model loads **on the first attempt** (primary) and on the
  last (secondary), by model and RAM group (≤4, 6, ≥8 GB).
- **H2.** On the standard test, median decode speed is **≥5 tokens/s** (silent reading ≈240 words/min, Brysbaert
  2019; 1.3–1.6 tokens per Spanish word ≈ 5–6 tokens/s); we report shares at ≥3, ≥5 and ≥10 tokens/s.
- **H3 (exploratory).** Load success is associated with RAM, f16 support, browser and model. Only with **≥50
  phones** with an AI attempt.
- **H4.** Per pack, hit@3 ≥ 90 % and correct abstention ≥ 90 % on **new** questions: ≥50 per pack, 20 % off-topic,
  written by people who did not build the cards, collected before being inspected; thresholds frozen at
  registration. The 31 pilot questions per pack are not confirmatory.
- **H5 (phase 2).** Generated answers are faithful to the cards and cite correctly, rated independently by two
  people blind to the model.

## 6. Analysis

All produced by `scripts/analizar.py` → `resultados/informe.md`. Proportions with **95 % Wilson intervals**;
speed as median and IQR per phone; H3 with logistic GEE clustered by phone, reported as association; sensitivity analysis of H1 excluding interruptions with a hidden tab; trends by quarter **within the same exact model
and engine version**; subgroups are descriptive with no multiplicity correction (only H2 and H4 have decision
criteria); before each round, app (JavaScript) and Python retrieval are checked to return the same top-3 cards; missing data reported as missing, never imputed. Sample size: 100 phones give ±10
points on a proportion; 30 per RAM group give ±17. First-round target: 100 phones, ≥30 per group.

## 7. Known limitations

Self-selected sample; people with bad experiences may not report, so failure rates are **lower bounds**;
heat, battery saver and background apps are uncontrolled (battery is logged); `deviceMemory` is rounded and capped; Firefox and Safari do not report the phone model;
test questions were written by the pack author (external questions needed); in-browser inference is slower than
native apps (manual PocketPal measurements are logged for comparison, e.g. Gemma 3 1B at 9.88 tokens/s on an
8 GB Moto G).

## 8. Ethics and privacy

No questions, answers, names, location or IP addresses are collected. From Reddit comments only the result block is
archived, without usernames or the rest of the comment. Nothing is sent automatically: people see
the text and decide whether to post it. The test id is random. Data are public in this repository (CC BY 4.0).
Before submission, check whether the target journal requires ethics review for this kind of data.

## 9. Protocol changes

| Date | Change | Reason |
| --- | --- | --- |
| 2026-11-30 | Version 1 | — |
| 2026-11-30 | Version 1.2, **after** registration and **before** any data: phone preparation (self-reported restart, closed apps, battery saver off; free storage) added as a covariate; hypotheses, primary measures and analyses unchanged; exploratory H1/H2 by preparation added | Reduce noise from memory used by other apps |
| 2026-11-30 | App change (not a protocol change): the model receives 2 cards instead of 3, without the source URL, and the context window drops from 4096 to 2048 tokens. Results are separated by app version | The first result (author's Moto G77) froze on the first model answer |
| 2026-11-30 | App change: if the model says "no information" while retrieval found cards, the card is shown and counted as a "false refusal" in the report (descriptive data for H5) | On the Moto G77, Llama 3.2 1B did this twice with the right card in the prompt |
| 2026-11-30 | App change: the model receives **short cards** (each section up to 45 words, no source line). If the phone has already measured prompt reading below 20 tokens/s, only 1 card and the basic rules are sent. Prefill speed is logged per answer | On the Moto G77 with Qwen 2.5 1.5B prefill was 7.4 tokens/s and the first token took 165 s; author's idea: cards for weaker models |
| 2026-11-30 | Version 1.1, before registration: installation as unit, first attempt, "interrupted", standard speed test, battery, external questions for H4, Reddit privacy | Pre-registration review (revision-previa.md) |
| 2026-12-20 | App change (no change to hypotheses, measures or analysis), **before** any result from another person: a no-account “Send” button. It sends the same text to an open database (Firestore `okp-resultados`, public read, no edits or deletion). “app” is added as an arrival channel; results are also reported by channel | After 20 days no external result had arrived: requiring a GitHub account was a barrier |
| 2026-12-20 | For PCI Registered Reports Stage 1 (`articulo/pci-rr-stage1.md`), before any external data or external question: (1) memory classes ≤2, 4 and 8 GB as reported (`deviceMemory` returns powers of two only, so the “6 GB” group was impossible); (2) H2 is decided per model with the median and a 95 % bootstrap interval (supported if the lower bound ≥5 tokens/s; not supported if the upper bound <5; otherwise inconclusive), needing ≥30 installations per model; (3) confirmatory H4 in 4 packs (water and mountain, Spanish and English) with 50 on-topic and 30 off-topic questions per pack (with 10 off-topic questions the hypothesis could not be decided); supported if the estimate ≥90 % and the Wilson lower bound ≥80 %, not supported if the upper bound <90 %; (4) the confirmatory sample closes at 100 installations with a generation attempt or 6 months after in-principle acceptance; later quarterly rounds are descriptive; (5) GEE clustered by installation, as the code already did; (6) the author will not open or analyse other people's results until in-principle acceptance. Hypothesis thresholds are unchanged. `analizar.py` implements these rules | Registered Report format (explicit decision rules, bias control) and a consistency review before submission |
| 2026-12-20 | After reading the PCI RR policies, before any external data: the app states before sending that the result is public and should be sent only by people aged 18 or older; the manuscript adds ethics (independent committee review or exemption before analysis), feasibility, bias-control Level 4 and an AI-use statement | PCI RR policies for independent researchers |

## 10. Timeline

December 2026: first round (Reddit, Spanish and English); register this protocol on OSF before looking at the
data. March, June and September 2027: repeat rounds. At 100 phones: draft paper and preprint.
