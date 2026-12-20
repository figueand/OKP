<!-- Manuscrito de Etapa 1 (Stage 1) para PCI Registered Reports. Se basa en borrador-en.md y en el prerregistro de
     OSF (10.17605/OSF.IO/5RNCJ), con los cambios de Etapa 1 anotados en la sección 9 del protocolo. Antes de enviarlo
     hay que subirlo como preprint (OSF Preprints o Zenodo) y poner el enlace en la carta. -->

# Can ordinary phones run offline, source-grounded AI? A Stage 1 Registered Report of an open, crowdsourced measurement protocol

**Author:** Andres Jesus Figueroa¹ · ORCID [0009-0005-7802-1324](https://orcid.org/0009-0005-7802-1324) ·
andjesfig@gmail.com
¹ Independent researcher, Mendoza, Argentina

**Keywords:** on-device inference; retrieval-augmented generation; abstention; mobile devices; crowdsourcing

## Abstract

Small language models can now run inside a phone's web browser, which could bring source-grounded answers to places
without connectivity. Whether this works on the phones people actually own is largely unmeasured: published
benchmarks measure selected devices under controlled conditions, not how often inference fails across the phones
people own, and seldom check whether the system abstains when its sources lack the answer. We propose an open, prospective, crowdsourced
observational study. Volunteers open a reference web application that downloads a small, licensed knowledge pack and
a 1–1.5-billion-parameter model, use it offline, and send a structured report containing no personal data (device,
browser, reported memory, GPU capabilities, first-attempt load outcome, standardized decode speed). Retrieval quality
is measured separately on test questions written by people who did not write the packs. We pre-specify four
questions: the share of installations where the model loads on the first attempt, by memory class (H1, estimation);
whether the median standardized decode speed of each model reaches 5 tokens/s, about silent-reading rate (H2);
exploratory predictors of load success (H3); and whether retrieval in four safety-related packs reaches ≥90 % hit@3
and ≥90 % correct abstention (H4). The unit is the installation (device + browser). H2 and H4 have pre-specified
three-way decision rules (supported, not supported, inconclusive); H1 and H3 are reported as estimates. All code,
data and the application are openly licensed.

## 1. Introduction

On-device language models promise access to information where connectivity is absent, expensive or unreliable:
rural areas, mountains, disasters. Measurement studies of mobile inference report throughput, latency,
resource use and battery consumption on selected commercial devices [Xiao et al., 2026]; they do not show how often
in-browser inference fails across the devices people actually own. They also rarely evaluate whether the system
answers from verifiable sources or abstains when it lacks them. Abstention is increasingly seen as a way to reduce
hallucinations and improve safety [Wen et al., 2025], yet in retrieval-augmented generation (RAG)
[Lewis et al., 2020] models struggle to decline when the retrieved documents do not contain the answer
[Chen et al., 2024]. Meanwhile the device landscape is heterogeneous and changes quickly: what fails today on
a mid-range phone may work in a year.

In-browser inference over WebGPU [Ruan et al., 2024] removes the need to install an app, so anyone with a link can
take part. This makes crowdsourced measurement across the real device landscape possible. The Open Knowledge Pack
(OKP) project defines an open format for offline knowledge: short cards, each with a source, stored as SQLite
full-text search plus multilingual embeddings [Wang et al., 2024], consulted by a small local model that must cite
them. Its reference application is the instrument of this study.

The study matters in two ways. Practically, it tells developers and agencies whether browser-delivered offline AI is
viable for safety information on ordinary phones today, or whether retrieval-only display (no generation) is the
safer default. Methodologically, it offers a reusable, preregistered protocol that other on-device AI projects can
adopt and pool.

## 2. Pilot data

All pilot data come from the author. They are reported here only to show feasibility and are excluded from every
confirmatory analysis.

- **Generation (one device: Motorola moto g77, Chrome; 4 reports).** Llama 3.2 1B (4-bit) loaded in both completed
  attempts (a third report was copied while the model was still loading); decode speed was 1.8–1.9 tokens/s during
  free questions and 2.1 tokens/s on the standard test, with 108–141 s to the first token. Qwen 2.5 1.5B (4-bit)
  loaded in 548 s and decoded at 1.3 tokens/s on the standard test. A native app on the same phone (PocketPal, Gemma
  3 1B) reached 9.9 tokens/s, about five times the browser speed. In earlier development tests, a 16-bit build of
  Gemma 3 1B produced garbled multilingual text, and the phone froze twice while loading a model.
- **Retrieval (author-written test sets, seven packs).** Each set had 11–24 on-topic and 4–7 off-topic questions.
  Hit@3 was 91–96 %; correct abstention ranged from 43 % to 100 %. With so few off-topic questions these figures are
  imprecise (for example, 7/7 has a Wilson 95 % interval of 65–100 %).

The pilot shows that the instrument works end to end; that failures (freezes, garbled output) are frequent enough to
require a first-attempt measure; and that author-written, small test sets cannot settle retrieval quality, which is
why H4 uses larger, externally written sets.

## 3. Hypotheses

Primary question: can an ordinary phone run offline RAG that retrieves the right source, abstains when it should,
and generates at a usable speed?

- **H1 (estimation).** Proportion of installations on which the model loads on the first attempt, per model, overall
  and by reported memory class.
- **H2.** For each model, the median decode speed on the standard test is ≥5 tokens/s. Silent reading is about 240
  words per minute [Brysbaert, 2019], about 5–6 tokens/s; below this, users wait for text.
- **H3 (exploratory).** First-attempt load success is associated with reported memory, `shader-f16` support, browser
  family and model.
- **H4.** In each of four safety-related packs (water and emergencies, and mountain and hiking, in Spanish and
  English), hit@3 is ≥90 % on on-topic questions and correct abstention is ≥90 % on off-topic questions, using
  externally written questions.

The preregistration also lists a second-phase question (H5: faithfulness and citation accuracy of generated answers,
judged by two blinded raters). It is not part of this Registered Report.

## 4. Methods

### 4.1 Design and participants

Open, prospective, observational and crowdsourced. Anyone with a phone and a browser can take part, recruited
through public posts in Spanish and English (online communities on local AI models, developers, outdoor and
emergency preparedness, citizen science), the project repository and word of mouth. No inclusion restrictions beyond
access to the application; no compensation. Participants self-select device, browser and model; nothing is
randomized, so results are descriptive and associations are not causal.

### 4.2 Procedure

1. Open https://figueand.github.io/OKP/, choose a pack and a model (or retrieval-only mode); download once.
2. Optionally switch to airplane mode; ask one or more questions.
3. Optionally run the **standard speed test**: the same prompt, temperature 0, exactly 128 output tokens, on every
   device.
4. Tap "Tell how it went on my phone". The application shows a bilingual, labelled plain-text report. The
   participant sends it with one tap ("Send", no account) to an open database, or copies it to a public thread.
   Nothing is sent without that tap.

Before loading a model, the application stores an "in progress" state locally. If the application is reopened with
that state still set, the report records an **interruption** and whether the tab was hidden meanwhile, which
separates likely freezes from the participant switching apps. The application keeps the first-attempt outcome, so
later successes do not hide earlier failures.

### 4.3 Measures

Device model (User-Agent Client Hints where available, otherwise typed by the participant), operating system,
browser and version; `navigator.deviceMemory` and logical cores; WebGPU adapter vendor and architecture,
`shader-f16` support and maximum buffer size; model identifier; first-attempt and last load outcome (loaded, error,
interrupted) and load time; standardized decode speed and time to first token; count of answers cut by a
garbled-text detector; retrieval latency; battery level; self-reported phone preparation (restart, apps closed,
battery saver off, free storage). A random 8-character identifier stored in the browser links repeated reports from
the same installation without identifying the person.

`navigator.deviceMemory` reports only powers of two up to 8 GB, so a 6 GB phone appears as 4 or 8 GB. Memory classes
are therefore **≤2, 4 and 8 GB as reported**, plus "unknown" for browsers that do not expose the value (Firefox and
Safari).

Retrieval (H4) is computed offline with the reference tools. For each of the four H4 packs, people who have not seen
the cards write **50 on-topic and 30 off-topic questions**; on-topic questions are labelled with the expected cards
by the author before retrieval is run. Hit@3 means an expected card is among the top three; correct abstention means
no card exceeds the pack's preregistered similarity threshold. The question sets are published with the results.

### 4.4 Unit of analysis, exclusions and sampling plan

The unit is the installation (device + browser); the number of distinct device models is reported alongside.
Multiple reports from one installation count once per model (the last report, which carries both the first-attempt
and the last outcome), to avoid pseudoreplication [Hurlbert, 1984].

Exclusions, fixed in advance: reports from the author's installations; for H1–H3, reports without a model
identifier (retrieval-only use); for H2, installations without a standard-test value (the test reports a value only when it
finishes; an error leaves it empty). Results are also shown by
exact model build and application version; if a model build changes during the study, H2 is decided on the build
with the most installations and the others are reported descriptively.

The confirmatory sample includes every report received from the first public release (30 November 2026) until the
round closes: **100 installations with a generation attempt, or 6 months after in-principle acceptance, whichever
comes first**. Later quarterly rounds, as in the preregistration, are reported separately and descriptively. For a
proportion near 50 %, 100 installations give a 95 % interval half-width of about 10 points; 30 per memory class give
about 17. H2 needs ≥30 installations with a completed standard test per model; with fewer, it is labelled
inconclusive. H3 is run only with ≥50 installations with a generation attempt.

### 4.5 Analysis plan and decision rules

All analyses are scripted (`investigacion/scripts/analizar.py`, fixed random seed) and regenerate the results report
from raw data; the version used at Stage 2 will be identified by its commit.

- **H1.** Proportion with Wilson 95 % interval [Wilson, 1927], per model, overall and by memory class. Estimation
  only. Sensitivity analysis: excluding interruptions that happened with the tab hidden.
- **H2.** Per model, median standardized decode speed with a percentile bootstrap 95 % interval (10 000 resamples of
  installations). *Supported* if the lower bound is ≥5 tokens/s; *not supported* if the upper bound is <5 tokens/s;
  otherwise *inconclusive*. Shares at ≥3, ≥5 and ≥10 tokens/s are also reported.
- **H3.** Logistic regression estimated with generalized estimating equations clustered by installation
  [Liang & Zeger, 1986]; adjusted odds ratios with 95 % intervals, explicitly exploratory.
- **H4.** Per pack and metric, Wilson 95 % interval. *Supported* if the point estimate is ≥90 % and the lower bound
  is ≥80 %; *not supported* if the upper bound is <90 %; otherwise *inconclusive*. With 50 on-topic questions,
  hit@3 is supported from 46/50 and not supported at 40/50 or fewer; with 30 off-topic questions, abstention is
  supported from 29/30 and not supported at 23/30 or fewer.

Outcome-neutral check: before the analysis, the application (JavaScript) and the Python reference tools must return
the same top-3 cards for every H4 question; any mismatch is fixed and reported before H4 is decided. Missing values
are reported, not imputed. Subgroup results are descriptive, without multiplicity correction; only H2 and H4 carry
decisions. Trends over time are compared only within the same model build and engine version. Reporting will follow
STROBE [von Elm et al., 2007].

| Question | Hypothesis | Sampling plan | Analysis plan | Rationale for sensitivity | Interpretation given different outcomes | Theory that could be shown wrong |
| --- | --- | --- | --- | --- | --- | --- |
| Does the model load on ordinary phones? | H1: share loading on first attempt, per model and memory class | 100 installations with a generation attempt (≥30 per class if possible) | Wilson 95 % CI | ±10 points overall is enough to tell "most", "about half" or "few" | Low share: browser generation is not yet viable on typical phones; recommend retrieval-only mode | That browser delivery is a practical path for offline AI on mid-range phones |
| Is generation fast enough to read? | H2: per-model median ≥5 tokens/s | ≥30 installations with a completed standard test per model | Bootstrap 95 % CI of the median | 5 tokens/s ≈ silent-reading rate; below it users wait | Supported: usable; not supported: too slow on typical phones; inconclusive: more data needed | That small models in the browser give reading-speed answers |
| What predicts load success? | H3 (exploratory) | ≥50 installations with a generation attempt | GEE logistic, clustered by installation | Exploratory; no confirmatory claim | Guides which devices to target; not causal | — |
| Does retrieval find the source and abstain? | H4: hit@3 ≥90 % and abstention ≥90 % in each of 4 packs | 50 on-topic + 30 off-topic external questions per pack | Wilson 95 % CI | Lower bound ≥80 % excludes clearly unsafe retrieval; thresholds in counts given in 4.5 | Not supported: the threshold or the embedding model must change before field use | That small multilingual embeddings with a fixed threshold suffice for safe retrieval |

### 4.6 Data management, privacy and ethics

Reports contain no questions, answers, names, location or network addresses. The open database accepts only the
report fields, is public to read, and cannot be edited or deleted through public access; the author's administrative
access was used only to delete two test entries before release and will not be used to alter reports. Raw text is
archived verbatim; parsed data are released under CC BY 4.0 with the code (Apache 2.0).

Participation is voluntary, anonymous and minimal-risk: people use a free application on their own phone and choose
whether to send a technical report about the device. No personal data are collected and there is no intervention.
Before sending, the application shows the exact text that will be sent, states that it will be public and contains
nothing personal, and asks participants to send it only if they are 18 or older. The author is an independent
researcher without an institutional ethics committee. Before any participant report is analysed, the author will
obtain either a review or a written exemption from an independent research ethics committee, following the
recommender's guidance on the appropriate body; the decision will be reported at Stage 2.

### 4.7 Feasibility

The instrument is complete and public: the application, the report, the open database, the import and analysis
scripts and the retrieval test tools work end to end (Section 2). Recruitment relies on public posts in communities
on local AI models, developers, outdoor and emergency preparedness, and citizen science, in Spanish and English,
about one community per week, plus the project repository. Taking part needs only a phone, a browser and a few
minutes. If the 100-installation target is not reached within 6 months of in-principle acceptance, the closing rule
in Section 4.4 applies and results are reported as they stand. The external H4 questions (80 per pack for 4 packs)
will be written by volunteers recruited through the same channels and by people with outdoor-safety or emergency
experience, none of whom will see the cards.

### 4.8 Timeline and bias control

The protocol was preregistered on OSF on 30 November 2026 (10.17605/OSF.IO/5RNCJ) and the application has been public
since then. As of submission, **no report from anyone other than the author has been received**, and no external
retrieval questions exist yet. The application will keep accepting reports during Stage 1 review, but the author
will not open, download or analyse them (the open database, the results thread or the analysis scripts) until
in-principle acceptance. Any incidental exposure (for example, a public comment the author happens to see) will be
logged with date and content type and reported at Stage 2. Because collection started before review, the author
self-certifies **bias-control Level 4** (data to be analysed may already exist, but the author has not accessed
them); if any exposure occurs before in-principle acceptance, the level will be lowered accordingly and reported to
the recommender. All changes made after registration, including those for
this Stage 1 (memory classes, H4 packs and question numbers, decision rules, closing rule), are logged in section 9
of the protocol; hypothesis thresholds are unchanged.

## 5. Limitations

Participants with bad experiences may not report, so failure rates are lower bounds. Self-selected participants from
technical communities over-represent recent, higher-end devices. Reported memory is coarse; some browsers do not
expose the device model or memory; browser inference underestimates native performance. Labels of expected cards for
H4 are assigned by the pack author, which could favour the packs; the labelled sets are published so others can check
them.

## 6. Availability

Repository: https://github.com/figueand/OKP (protocol in `investigacion/`). Application:
https://figueand.github.io/OKP/. Archived release: https://doi.org/10.5281/zenodo.24690527. Preregistration:
https://doi.org/10.17605/OSF.IO/5RNCJ.

## Author contributions, funding and competing interests

A. J. Figueroa (CRediT): conceptualization, methodology, software, investigation, data curation, writing – original
draft, writing – review and editing. No funding. No competing interests.

## Use of AI tools

An AI coding assistant (Claude, Anthropic) was used under the author's direction to write and test parts of the
application and analysis code, to draft and edit the text of this manuscript, to check references against Crossref
and arXiv records, and to review the manuscript for internal consistency (for example, it found that the browser
memory classes and the original number of off-topic H4 questions could not support the planned analyses). It did
not generate data. The author reviewed and takes responsibility for all content, code and references.

## References

- Brysbaert, M. (2019). How many words do we read per minute? A review and meta-analysis of reading rate.
  *Journal of Memory and Language*, 109, 104047. https://doi.org/10.1016/j.jml.2019.104047
- Chen, J., Lin, H., Han, X., & Sun, L. (2024). Benchmarking large language models in retrieval-augmented
  generation. *Proceedings of the AAAI Conference on Artificial Intelligence*, 38(16), 17754–17762.
  https://doi.org/10.1609/aaai.v38i16.29728
- Hurlbert, S. H. (1984). Pseudoreplication and the design of ecological field experiments. *Ecological
  Monographs*, 54(2), 187–211. https://doi.org/10.2307/1942661
- Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., et al. (2020). Retrieval-augmented generation for
  knowledge-intensive NLP tasks. *Advances in Neural Information Processing Systems*, 33. arXiv:2005.11401
- Liang, K.-Y., & Zeger, S. L. (1986). Longitudinal data analysis using generalized linear models. *Biometrika*,
  73(1), 13–22. https://doi.org/10.1093/biomet/73.1.13
- Ruan, C. F., Qin, Y., Parthasarathy, A. R., Zhou, X., Lai, R., et al. (2024). WebLLM: A high-performance in-browser
  LLM inference engine. arXiv:2412.15803
- von Elm, E., Altman, D. G., Egger, M., Pocock, S. J., Gøtzsche, P. C., & Vandenbroucke, J. P. (2007). The
  Strengthening the Reporting of Observational Studies in Epidemiology (STROBE) statement. *The Lancet*,
  370(9596), 1453–1457. https://doi.org/10.1016/S0140-6736(07)61602-X
- Wang, L., Yang, N., Huang, X., Yang, L., Majumder, R., & Wei, F. (2024). Multilingual E5 text embeddings: A
  technical report. arXiv:2402.05672
- Wen, B., Yao, J., Feng, S., Xu, C., Tsvetkov, Y., Howe, B., & Wang, L. L. (2025). Know your limits: A survey of
  abstention in large language models. *Transactions of the Association for Computational Linguistics*, 13,
  529–556. https://doi.org/10.1162/tacl_a_00754
- Wilson, E. B. (1927). Probable inference, the law of succession, and statistical inference. *Journal of the
  American Statistical Association*, 22(158), 209–212. https://doi.org/10.1080/01621459.1927.10502953
- Xiao, J., Huang, Q., Chen, X., & Tian, C. (2026). Understanding large language models in your pockets:
  Performance study on COTS mobile devices. *IEEE Transactions on Mobile Computing*, 25(8), 13077–13094.
  https://doi.org/10.1109/TMC.2026.3674827
