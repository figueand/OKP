# Research protocol · OKP on phones

Version 1 · November 30, 2026 · [Español](protocolo.md)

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
  teléfono» (Tell how it went), copy the text and paste it on Reddit or GitHub.
- **B. Retrieval (desktop).** Each pack ships test questions (`preguntas.jsonl`), measured with
  `scripts/busqueda.py`. The result does not depend on the phone.

## 3. Unit of analysis

**The phone**, not the submission. Each browser stores a random test id (`id_prueba`). Repeated submissions from
one phone count **once** per model (latest attempt wins), avoiding pseudoreplication. In part B the unit is the
question, grouped by pack.

## 4. Measures

See [datos/diccionario.md](datos/diccionario.md). Phone model, OS, browser; RAM (`navigator.deviceMemory`,
rounded, capped at 8 GB) and cores; GPU via WebGPU (vendor, architecture, f16 support); model load outcome
(ok · error · **freeze**, i.e. the app closed mid-load or mid-answer); decode tokens/s and time to first token
(WebLLM); garbled answers cut by the app; search latency; hit@3; correct abstention.

## 5. Pre-specified hypotheses

- **H1 (descriptive).** Share of phones where the model loads, by model and RAM group (≤4, 6, ≥8 GB).
- **H2.** Where it loads, median decode speed is **≥5 tokens/s** (roughly reading-aloud speed); we report the
  share of phones above that bar.
- **H3 (exploratory).** Load success is associated with RAM, f16 support, browser and model. Only with **≥50
  phones** with an AI attempt.
- **H4.** Per pack, hit@3 ≥ 90 % and correct abstention ≥ 90 %.
- **H5 (phase 2).** Generated answers are faithful to the cards and cite correctly, rated independently by two
  people blind to the model.

## 6. Analysis

All produced by `scripts/analizar.py` → `resultados/informe.md`. Proportions with **95 % Wilson intervals**;
speed as median and IQR per phone; H3 with logistic GEE clustered by phone, reported as association; trends by
quarter and app version; missing data reported as missing, never imputed. Sample size: 100 phones give ±10
points on a proportion; 30 per RAM group give ±17. First-round target: 100 phones, ≥30 per group.

## 7. Known limitations

Self-selected sample; `deviceMemory` is rounded and capped; Firefox and Safari do not report the phone model;
test questions were written by the pack author (external questions needed); in-browser inference is slower than
native apps (manual PocketPal measurements are logged for comparison, e.g. Gemma 3 1B at 9.88 tokens/s on an
8 GB Moto G).

## 8. Ethics and privacy

No questions, answers, names, location or IP addresses are collected. Nothing is sent automatically: people see
the text and decide whether to post it. The test id is random. Data are public in this repository (CC BY 4.0).
Before submission, check whether the target journal requires ethics review for this kind of data.

## 9. Protocol changes

| Date | Change | Reason |
| --- | --- | --- |
| 2026-11-30 | Version 1 | — |

## 10. Timeline

December 2026: first round (Reddit, Spanish and English); register this protocol on OSF before looking at the
data. March, June and September 2027: repeat rounds. At 100 phones: draft paper and preprint.
