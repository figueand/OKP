<!-- Manuscrito de Etapa 1 (Stage 1) para PCI Registered Reports. Se basa en borrador-en.md y en el prerregistro de
     OSF (10.17605/OSF.IO/5RNCJ). Antes de enviarlo hay que subirlo como preprint (OSF Preprints o Zenodo) y poner
     el enlace en la carta. -->

# Can ordinary phones run offline, source-grounded AI? A Stage 1 Registered Report of an open, crowdsourced measurement protocol

**Author:** Andres Jesus Figueroa¹ · ORCID [0009-0005-7802-1324](https://orcid.org/0009-0005-7802-1324) ·
andjesfig@gmail.com
¹ Independent researcher, Mendoza, Argentina

**Keywords:** on-device inference; retrieval-augmented generation; abstention; mobile devices; crowdsourcing

## Abstract

Small language models can now run inside a phone's web browser, which could bring source-grounded answers to places
without connectivity. Whether this works on the phones people actually own is largely unmeasured: published
benchmarks test a few devices in the laboratory, report speed rather than failures, and seldom check whether the
system abstains when its sources lack the answer. We propose an open, prospective, crowdsourced observational study.
Volunteers open a reference web application that downloads a small, licensed knowledge pack and a 1–1.5-billion-
parameter model, use it offline, and send a structured report containing no personal data (device, browser, memory
class, GPU capabilities, first-attempt load outcome, standardized decode speed). Retrieval quality is measured
separately on test questions written by people who did not write the packs. We pre-specify four primary questions:
the share of installations where the model loads on the first attempt, by memory class (H1); whether median
standardized decode speed reaches 5 tokens/s, a silent-reading rate (H2); exploratory predictors of load success
(H3); and whether retrieval reaches ≥90 % hit@3 and ≥90 % correct abstention per pack (H4). The unit is the
installation (device + browser); estimates carry Wilson or bootstrap 95 % intervals, and each hypothesis has a
pre-specified three-way decision rule (supported, not supported, inconclusive). All code, data and the application
are openly licensed.

## 1. Introduction

On-device language models promise access to information where connectivity is absent, expensive or unreliable:
rural areas, mountains, disasters. Published benchmarks of mobile inference usually test a handful of devices in
controlled settings and report speed rather than failures [Xiao et al., 2026]. They rarely evaluate whether the
system answers from verifiable sources or abstains when it lacks them. Abstention is a known weakness of language
models [Wen et al., 2025], and in retrieval-augmented generation (RAG) [Lewis et al., 2020] models often fail to
decline when the retrieved documents do not contain the answer [Chen et al., 2024]. Meanwhile the device landscape is
heterogeneous and changes quickly: what fails today on a mid-range phone may work in a year.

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

All pilot data come from the author and are reported separately from the main study (they will not be pooled).

- **Generation (one device, Motorola moto g77, Chrome, 4 reports).** Llama 3.2 1B (4-bit) loaded in both completed
  attempts (a third report was copied while still loading); decode speed 1.8–1.9 tokens/s in use and 2.1 tokens/s on
  the standard test; time to first token 108–141 s. Qwen 2.5 1.5B loaded in 548 s and decoded at 1.3 tokens/s on the
  standard test. A native app (PocketPal, Gemma 3 1B) reached
  9.9 tokens/s on the same phone, so browser inference was about five times slower. An earlier 16-bit model produced
  garbled multilingual text and froze the device twice.
- **Retrieval (author-written test sets, 15–31 questions per pack, about 20 % off-topic).** Hit@3 was 91–96 % across
  six packs; correct abstention ranged from 43 % to 100 % depending on pack and threshold.

The pilot shows (i) that the instrument works end to end, (ii) that failures (freezes, garbled output) are frequent
enough to require a first-attempt measure, and (iii) that author-written questions may be optimistic, which is why
H4 uses externally written questions.

## 3. Hypotheses

Primary question: can an ordinary phone run offline RAG that retrieves the right source, abstains when it should,
and generates at a usable speed?

- **H1 (estimation).** Proportion of installations on which the model loads on the first attempt, overall and by
  memory class (≤4, 6, ≥8 GB as reported by the browser).
- **H2.** On the standard speed test, the median decode speed across installations is ≥5 tokens/s. Silent reading is
  about 240 words per minute [Brysbaert, 2019], about 5–6 tokens/s; below this, users wait for text.
- **H3 (exploratory).** First-attempt load success is associated with reported memory, `shader-f16` support, browser
  family and model.
- **H4.** For each pack, hit@3 ≥90 % on on-topic questions and correct abstention ≥90 % on off-topic questions,
  using 50 externally written questions per pack.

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
3. Optionally run the **standard speed test**: the same prompt with exactly 128 output tokens on every device.
4. Tap "Tell how it went on my phone". The application shows a bilingual, labelled plain-text report. The
   participant sends it with one tap ("Send", no account) to an open database, or copies it to a public thread.
   Nothing is sent without that tap.

Before loading a model, the application stores an "in progress" state locally. If the application is reopened with
that state still set, the report records an **interruption** and whether the tab was hidden meanwhile, which
separates likely freezes from the participant switching apps. The application keeps the first-attempt outcome, so
later successes do not hide earlier failures.

### 4.3 Measures

Device model (User-Agent Client Hints where available, otherwise typed by the participant), operating system,
browser and version; `navigator.deviceMemory` (rounded, capped at 8 GB) and logical cores; WebGPU adapter vendor and
architecture, `shader-f16` support and maximum buffer size; model identifier; first-attempt load outcome (loaded,
error, interrupted) and load time; standardized decode speed and time to first token; count of answers cut by a
garbled-text detector; retrieval latency; self-reported phone preparation (restart, apps closed, battery saver,
free storage). A random 8-character identifier stored in the browser links repeated reports from the same
installation without identifying the person.

Retrieval (H4) is computed offline with the reference tools on 50 questions per pack written by people who have not
seen the cards (about 20 % off-topic): hit@3 (an expected card among the top three) and correct abstention (no card
above the pack's preregistered similarity threshold).

### 4.4 Unit of analysis and sampling plan

The unit is the installation (device + browser); the number of distinct device models is reported alongside.
Multiple reports from one installation count once per model, to avoid pseudoreplication [Hurlbert, 1984]. Reports
from the author's devices are flagged and excluded from the main analysis.

The first round closes when **100 installations** with a generation attempt have reported, or after 6 months,
whichever comes first. For a proportion near 50 %, 100 installations give a 95 % interval half-width of about
10 points; 30 per memory class give about 17. H3 is run only with ≥50 installations with a generation attempt.
If the round closes with fewer than 30 installations, results are reported as descriptive only and every hypothesis
is labelled inconclusive.

### 4.5 Analysis plan and decision rules

All analyses are scripted (`investigacion/scripts/analizar.py`) and regenerate the results report from raw data.

- **H1.** Proportion with Wilson 95 % interval [Wilson, 1927], overall and by memory class. Estimation only.
- **H2.** Median standardized decode speed with a percentile bootstrap 95 % interval (10 000 resamples of
  installations). *Supported* if the lower bound is ≥5 tokens/s; *not supported* if the upper bound is <5 tokens/s;
  otherwise *inconclusive*. Shares at ≥3, ≥5 and ≥10 tokens/s are also reported.
- **H3.** Logistic regression estimated with generalized estimating equations clustered by device model
  [Liang & Zeger, 1986]; adjusted odds ratios with 95 % intervals, explicitly exploratory.
- **H4.** Per pack and metric, Wilson 95 % interval. *Supported* if the point estimate is ≥90 % and the lower bound
  is ≥80 %; *not supported* if the upper bound is <90 %; otherwise *inconclusive*.

Missing values are reported, not imputed. Results by application version and memory class are secondary.
Reporting will follow STROBE [von Elm et al., 2007].

| Question | Hypothesis | Sampling plan | Analysis plan | Rationale for sensitivity | Interpretation given different outcomes | Theory that could be shown wrong |
| --- | --- | --- | --- | --- | --- | --- |
| Does the model load on ordinary phones? | H1: share loading on first attempt, by memory class | 100 installations (≥30 per class if possible) | Wilson 95 % CI | ±10 points overall is enough to tell "most", "about half" or "few" | Low share: browser generation is not yet viable; recommend retrieval-only mode | That browser delivery is a practical path for offline AI on mid-range phones |
| Is generation fast enough to read? | H2: median ≥5 tokens/s | Same installations, standard test | Bootstrap 95 % CI of the median | 5 tokens/s ≈ silent-reading rate; below it users wait | Supported: usable; not supported: too slow on typical phones; inconclusive: need more data | That small models in the browser are usable for reading-speed answers |
| What predicts load success? | H3 (exploratory) | ≥50 installations with an attempt | GEE logistic, clustered by device model | Exploratory; no confirmatory claim | Guides which devices to target; not causal | — |
| Does retrieval find the source and abstain? | H4: hit@3 ≥90 % and abstention ≥90 % per pack | 50 external questions per pack | Wilson 95 % CI | Lower bound ≥80 % excludes clearly unsafe retrieval with n≈40 on-topic | Not supported: thresholds or embedding model must change before field use | That small multilingual embeddings with a fixed threshold suffice for safe retrieval |

### 4.6 Data management, privacy and ethics

Reports contain no questions, answers, names, location or network addresses. The open database accepts only the
report fields, is public to read, and cannot be edited or deleted by anyone. Raw text is archived verbatim; parsed
data are released under CC BY 4.0 with the code (Apache 2.0). The study collects no personal data and involves no
intervention; the author is an independent researcher without an institutional ethics committee and will follow the
recommender's guidance on ethics review before Stage 2.

### 4.7 Timeline and bias control

The protocol was preregistered on OSF on 30 November 2026 (10.17605/OSF.IO/5RNCJ) and the application has been public
since then. As of submission, **no report from anyone other than the author has been received**. The application will
keep accepting reports during Stage 1 review, but the author will not open, download or analyse them (the open
database, the results thread or the analysis scripts) until in-principle acceptance. Any incidental exposure (for
example, a public comment the author happens to see) will be logged with date and content type and reported at
Stage 2. Changes made after registration are logged in section 9 of the protocol.

## 5. Limitations

Participants with bad experiences may not report, so failure rates are lower bounds. Self-selected participants from
technical communities over-represent recent, higher-end devices. Memory reported by the browser is coarse; some
browsers do not expose the device model; browser inference underestimates native performance.

## 6. Availability

Repository: https://github.com/figueand/OKP (protocol in `investigacion/`). Application:
https://figueand.github.io/OKP/. Archived release: https://doi.org/10.5281/zenodo.24690527. Preregistration:
https://doi.org/10.17605/OSF.IO/5RNCJ.

## Author contributions, funding and competing interests

A. J. Figueroa: conceptualization, software, methodology, writing. Software development and drafting were assisted by
an AI coding assistant (Claude, Anthropic) under the author's direction; the author reviewed all content. No funding.
No competing interests.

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
