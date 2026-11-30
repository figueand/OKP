<!-- Borrador para revista (inglés). Revisar antes de enviar. Tipo de artículo sugerido: protocolo / research
     protocol o «Research Idea» en Research Ideas and Outcomes (RIO); confirmar en la guía de la revista.
     Reporte de resultados futuro: seguir STROBE (estudios observacionales). -->

# A prospective, crowdsourced protocol for measuring offline, source-grounded AI on ordinary phones

**Author:** Andres Jesus Figueroa¹ · ORCID [0009-0005-7802-1324](https://orcid.org/0009-0005-7802-1324)
¹ Independent researcher, Mendoza, Argentina

**Keywords:** on-device inference; retrieval-augmented generation; offline AI; WebGPU; mobile devices; crowdsourcing;
abstention; open protocol

## Abstract

Small language models can now run on phones, but whether an ordinary phone can run *source-grounded* AI
(retrieval-augmented generation, RAG) without connectivity, at a usable speed and with reliable abstention, is
largely unmeasured outside high-end devices. We describe an open, prospective, crowdsourced observational protocol
to answer this across the real device landscape and to track it over time. Participants open a reference web
application that downloads a small licensed knowledge pack (Open Knowledge Pack, `.okp`) and a 1–1.5 B-parameter
model, use it offline, and share a structured, privacy-preserving report (device model, browser, reported memory,
GPU capabilities, model load outcome including interruptions, decode speed and time to first token). Retrieval quality is
measured separately on per-pack test sets (hit@3 and correct abstention). The unit of analysis is the device; we
pre-specify proportions with Wilson intervals, medians with interquartile ranges, and an exploratory clustered
logistic model. Measurements repeat quarterly. The protocol, application, analysis code and data are openly
licensed and designed to be adopted by other on-device AI projects.

## 1. Background

On-device language models promise access to information where connectivity is absent, expensive or unreliable:
rural areas, mountains, disasters. Published benchmarks of mobile inference usually test a handful of flagship
devices in controlled settings, report speed but not failures, and rarely evaluate whether the system answers from
verifiable sources or abstains when it lacks them. Meanwhile the device landscape is heterogeneous and changes
quickly; what fails today on a mid-range phone may work in a year, and may already work in markets with newer
hardware.

The Open Knowledge Pack (OKP) project defines an open format for offline knowledge: short cards, each with a
source, stored as SQLite full-text search plus multilingual embeddings, consulted by a small local model that must
cite them. A browser reference implementation (WebLLM over WebGPU for generation; transformers.js for embeddings)
allows anyone with a link to participate without installing an app. This makes crowdsourced measurement possible.

Pilot observations motivate the protocol: on one mid-range Android phone, in-browser generation froze the device
twice and a 16-bit model produced garbled multilingual output, while retrieval-only mode worked in another browser.
Native inference on the same phone reached 9.9 tokens/s (Gemma 3 1B, 4-bit, PocketPal). Failures of this kind are
invisible in speed-only benchmarks.

## 2. Objectives and pre-specified hypotheses

Primary question: can an ordinary phone run offline RAG that (a) retrieves the right source, (b) abstains when it
should, and (c) generates at a usable speed, and how does this change over time?

- **H1 (descriptive).** Proportion of devices on which the model loads successfully, by model and memory group
  (≤4, 6, ≥8 GB).
- **H2.** On the standard test, median decode speed ≥5 tokens/s (silent reading is about 240 words per minute
  [Brysbaert, 2019], i.e. 5–6 tokens/s in Spanish); we report shares at ≥3, ≥5 and ≥10 tokens/s.
- **H3 (exploratory).** Load success is associated with reported memory, 16-bit shader support, browser and model
  (analysed only with ≥50 devices with a generation attempt).
- **H4.** Per pack, hit@3 ≥90 % and correct abstention ≥90 % on its test set.
- **H5 (phase 2).** Generated answers are faithful to retrieved cards and cite them correctly, as judged by two
  independent raters blind to model.

## 3. Methods

### 3.1 Design

Open, prospective, observational, crowdsourced. Participants self-select their device, browser and model; no
allocation is randomized, so results are descriptive and associations are not causal. Rounds repeat every three
months with the same procedure; the application version (commit hash) is recorded in every report.

### 3.2 Setting and participants

Anyone with a phone and a browser, recruited through public posts in Spanish and English (Reddit communities on
local models and developer communities), the project repository and word of mouth. No inclusion restrictions beyond
access to the application; no compensation.

### 3.3 Procedure

1. Open the application, choose a knowledge pack and a model (or retrieval-only mode). Download once.
2. Optionally switch to airplane mode; ask one or more questions.
3. Tap "Tell how it went on my phone". The application shows a bilingual, labelled plain-text report; the
   participant copies it and posts it publicly (thread comment or repository issue). Nothing is transmitted
   automatically.

Before loading a model, the application records an "in progress" state locally. If the application is reopened
with that state still set, the report records an **interruption** (the page closed during load or generation), and also
whether the tab was hidden meanwhile, which separates likely device freezes from the participant switching apps.
The application counts attempts per model and keeps the first-attempt outcome, so later successes do not hide
earlier failures. An optional **standard speed test** runs the same prompt with exactly 128 output tokens on every
device, making decode speed comparable across participants.

### 3.4 Measures

Device model (User-Agent Client Hints where available; otherwise typed by participant), operating system, browser
and version; `navigator.deviceMemory` (rounded, capped at 8 GB) and logical cores; WebGPU adapter vendor and
architecture, `shader-f16` support and maximum buffer size; model identifier; load outcome (ok, error with message,
freeze) and load time; per-answer decode tokens/s and time to first token reported by the inference engine (median
over up to 20 answers); count of answers cut by a garbled-text detector; retrieval latency. A random 8-character
identifier stored in the browser links repeated reports from the same device without identifying the person.

Retrieval quality (part B) is computed offline with the reference tools on each pack's `preguntas.jsonl`: hit@3
(an expected card among the top three) for on-topic questions, and correct abstention (no card above the pack's
similarity threshold) for off-topic questions.

### 3.5 Unit of analysis and sample size

The device is the unit of analysis. The random identifier lives in the browser, so the unit is strictly an
installation (device + browser); the number of distinct device models is reported alongside. Multiple reports
from one installation count once per model, to avoid pseudoreplication. Load success is analysed on the first
attempt (primary) and the last (secondary). For a proportion near 50 %, 100 devices yield a 95 % interval half-width of about 10
points; 30 devices per memory group yield about 17. The first-round target is 100 devices with at least 30 per
memory group. For part B the unit is the question, grouped by pack.

### 3.6 Statistical analysis

All analyses are scripted (`investigacion/scripts/analizar.py`) and regenerate a results report from the raw data.
Proportions are reported with Wilson 95 % intervals; speeds as medians with interquartile ranges per device. H3 uses
logistic regression estimated with generalized estimating equations clustered by device, reported as adjusted
associations. Trends are reported by quarter and application version. Missing values are reported, not imputed.
Deviations from this protocol are logged with date and reason.

### 3.7 Data management, privacy and ethics

Reports contain no questions, answers, names, location or network addresses, and are posted publicly by the
participants themselves. Raw posted text is archived verbatim; parsed data are released under CC BY 4.0 with the
code (Apache 2.0). Ethics review requirements will be confirmed with the publishing venue before results are
reported.

## 4. Reuse by other projects

The protocol is deliberately implementation-agnostic. Any project that runs a model on the device over its own
sources can adopt it by producing the same labelled report (a drop-in JavaScript module is provided), shipping a
test set in the same format, and preregistering its copy. Shared labels allow results from different projects to
be pooled.

## 5. Limitations

Participants with bad experiences may not report, so failure rates are lower bounds. Self-selected participants from technical communities over-represent recent, higher-end devices and enthusiasts;
memory reported by the browser is coarse; some browsers do not expose the device model; test questions in the pilot
were written by the pack author; browser inference underestimates native performance.

## 6. Availability

Repository: https://github.com/figueand/OKP (protocol in `investigacion/`). Application:
https://figueand.github.io/OKP/. Archived release: https://doi.org/10.5281/zenodo.24690527. Preregistration: https://osf.io/5rncj.

## Author contributions, funding and competing interests

A. J. Figueroa: conceptualization, software, methodology, writing. Software development and drafting were assisted by an
AI coding assistant (Claude, Anthropic) under the author's direction; the author reviewed all content.
No funding. No competing interests.

## References

<!-- Verificar cada una (DOI y páginas) antes de enviar. -->

- Brysbaert, M. (2019). How many words do we read per minute? A review and meta-analysis of reading rate.
  *Journal of Memory and Language*, 109, 104047.
- Hurlbert, S. H. (1984). Pseudoreplication and the design of ecological field experiments. *Ecological
  Monographs*, 54(2), 187–211.
- Lewis, P., et al. (2020). Retrieval-augmented generation for knowledge-intensive NLP tasks. *Advances in Neural
  Information Processing Systems*, 33.
- Liang, K.-Y., & Zeger, S. L. (1986). Longitudinal data analysis using generalized linear models. *Biometrika*,
  73(1), 13–22.
- Ruan, C. F., et al. (2024). WebLLM: A high-performance in-browser LLM inference engine. arXiv:2412.15803.
- von Elm, E., et al. (2007). The Strengthening the Reporting of Observational Studies in Epidemiology (STROBE)
  statement. *The Lancet*, 370(9596), 1453–1457.
- Wang, L., et al. (2024). Multilingual E5 text embeddings: A technical report. arXiv:2402.05672.
- Wilson, E. B. (1927). Probable inference, the law of succession, and statistical inference. *Journal of the
  American Statistical Association*, 22(158), 209–212.
- [Agregar: un estudio de rendimiento de modelos en teléfonos y uno sobre abstención en RAG, verificados.]
