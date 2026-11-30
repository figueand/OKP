---
id: guide-what-is-okp-001
subtema: concepts
titulo: What an OKP pack is
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** an OKP pack is a `.okp` file that holds knowledge on one topic as short cards, ready for a local AI to look up on a phone with no internet.

**How to apply:** 1) Pick a concrete topic, for example urban gardening or first aid. 2) Write one-idea cards, each with its source. 3) Build the pack with the `okp construir` tool. 4) Copy it to the phone and open it with a compatible app.

**Figures:** each card has at most 200 words; ideally between 120 and 180.

**Warnings:** mixing several topics in one pack makes search worse. Copying text from copyrighted books prevents publishing the pack.

**Source:** OKP standard 0.1, section 2 "The `.okp` file", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md

---
id: guide-good-card-001
subtema: cards
titulo: How to write a good card
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** a good card covers a single idea, makes sense on its own and says where each fact comes from. It is short because the phone's model reads every word before answering.

**How to apply:** 1) Start with the key idea in two or three lines. 2) Add concrete steps to apply it. 3) Include figures only if they are in the source. 4) Point out common mistakes. 5) End with the source: title and page, or a web address.

**Figures:** the sources give no single optimal length; the standard sets a 200-word limit.

**Warnings:** absolute statements are often false out of context. If a card needs two ideas, split it into two cards with different identifiers.

**Source:** OKP standard 0.1, section 5 "Cards", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md

---
id: guide-hybrid-search-001
subtema: concepts
titulo: How the app finds cards
nivel: intermedio
idioma: en
revisada: no
---
**Key idea:** the app combines two searches. One finds cards that share words with the question (FTS5). The other finds cards with similar meaning, even with different words (vectors or embeddings).

**How to apply:** 1) The app turns the question into a vector with the shared embedding model. 2) It searches by words and by meaning. 3) It merges both rankings with reciprocal rank fusion (RRF). 4) It passes the two or three best cards to the language model. 5) If none is similar enough, it answers that it has no information.

**Figures:** the reference implementation uses k = 60 in RRF fusion and takes 20 candidates from each search.

**Warnings:** if the pack was built with another embedding model, the vectors are not comparable and the app must reject it.

**Source:** OKP standard 0.1, section 8 "Retrieval", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md

---
id: guide-trust-levels-001
subtema: community
titulo: Trust levels of a pack
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** every pack shows how much it can be trusted. There are four levels: Draft, Community, Reviewed and Validated.

**How to apply:** 1) A pack that passes the automatic validator starts as Draft. 2) It becomes Community when several different people mark it as useful. 3) It reaches Reviewed when someone with experience in the field reviews it fully in public. 4) It is Validated when a professional in the field digitally signs that exact version.

**Figures:** the number of ratings needed for the Community level is not yet defined in standard 0.1.

**Warnings:** if the pack changes after a signature, the signature no longer applies and the level drops until a new review. Sensitive packs at Draft level are shown with a warning.

**Source:** OKP standard 0.1, section 6 "Validation, trust and signatures", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md

---
id: guide-sensitive-001
subtema: safety
titulo: What a sensitive pack is
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** a pack is sensitive when wrong advice could hurt someone: health, sport, nutrition, first aid, electricity or chemistry, among others. Those packs carry rules that the app applies without relying on the model.

**How to apply:** 1) Set `sensible: true` in `paquete.yaml`. 2) Add a `seguridad.json` file with the fixed notice and the risk words. 3) For each group of words, write the message the app must show first, such as advising to see a professional.

**Figures:** the sources give no closed list of sensitive topics; the standard gives examples.

**Warnings:** relying only on the model prompt for safety is not enough, because small models can ignore instructions. The repository does not accept packs meant to cause harm.

**Source:** OKP standard 0.1, section 7 "Safety", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md

---
id: guide-content-licence-001
subtema: community
titulo: What content can be published
nivel: principiante
idioma: en
revisada: no
---
**Key idea:** the public repository only publishes cards that are original summaries, with their citation, under a free licence that allows sharing.

**How to apply:** 1) Use open sources: your own material, public domain, Wikipedia, official guidance from public bodies or openly licensed documentation. 2) Write each card in your own words. 3) State the licence in `paquete.yaml`; CC BY-SA 4.0 is recommended. 4) Cite the source in every card.

**Figures:** the sources give no percentages or limits for verbatim quotes; the standard asks not to copy text.

**Warnings:** a pack built from summaries of copyrighted books can be used personally, but it is not published. If you are unsure about a source, ask someone with legal training.

**Source:** OKP standard 0.1, section 5.2 "Content license", https://github.com/figueand/okp/blob/main/spec/okp-0.1.en.md
