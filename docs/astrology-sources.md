# Astrology interpretation sources

## Purpose

This document records the sources allowed for chart interpretations. The chart engine calculates placements; it does not supply predictions. The app may display an interpretation only when an indexed passage applies to the exact chart factors used by that interpretation. A language model must not fill gaps by combining generic planet, sign, or house keywords.

## Source order

1. **Primary: Bṛhat Jātaka**, Varāhamihira, English translation by N. Chidambaram Aiyar, 1905 second edition. The digitized text includes dedicated chapters for the Moon in signs, planets in signs, aspects, and planets in bhāvas. Scan and searchable text: [Internet Archive](https://archive.org/details/brihatjataka00varaiala). The scan title page marks the edition “Registered Copyright,” so its translation/revised-edition reuse status must be reviewed before distributing copied passages or a derived text corpus. Access to the scan is not, by itself, permission to republish it.
2. **Fallback: Sarvārtha Cintāmaṇi**, Venkateśa Daivajña, English translation by B. Suryanarain Row, 1899. The accessible English translation covers chapters 1–3 (278 verses) and ends partway through chapter 3. It has material on planetary strengths/combinations, the ascendant, and the second house; it does **not** provide the remaining house chapters in this English edition. Scan: [Internet Archive](https://archive.org/details/Astrology_Books_by_B_Suryanarayana_Row). This is a fallback only when an indexed passage in those surviving chapters directly applies.

## Lookup and fallback behavior

- Check the primary source for an applicable passage first.
- If there is no applicable primary passage, check the fallback source only within its documented surviving coverage.
- If neither source contains an applicable passage, show: “We don’t have a directly applicable explanation in our selected references yet.” Do not return an empty panel, invent a combined result, or imply that the references cover every planet × sign × house combination.
- Do not label a planet simply “good” or “bad” from a single placement. A passage must state the condition it discusses, and the result must name any chart factors required by that condition (for example, ascendant, house lord, sign, conjunction, or aspect). If those factors are not evaluated, do not show the passage as a complete prediction.
- Keep source identity and chapter/verse/page with every interpretation record. The user-facing result must show the source and a short citation. Separate faithful source text/translation from any plain-language explanation; the explanation requires review in English, Telugu, and Tamil.
- No remedies are included by these source choices at this stage. Do not generate remedy advice.

## Coverage and reuse notes

“Free to read” and “free to reuse” are different. The 1905 Bṛhat Jātaka scan has a copyright notice on its title page; review the exact edition and territories before bundling its translated text. The 1899 Sarvārtha Cintāmaṇi scan is old, but its title page also asserts rights. Check the applicable term and author/edition history before shipping source text. The official Indian Copyright Act sets the ordinary term for a published literary work at 60 years from the beginning of the year after the author's death; this is a reference point for review, not a legal clearance of either edition. See [Copyright Act, Section 22](https://copyright.gov.in/Copyright_Act_1957/chapter_v.html).

The API now includes a limited first set of house-based paraphrases from *Bṛhat Jātaka*, chapter XX, with chapter/stanza citations. The chart-wide text only states that it groups those notes; it deliberately does not infer a combined good/bad judgment. This implementation is English-only for the interpretive prose. Telugu and Tamil translations need review before they can be presented as localized predictions.

The implementation does not yet use the Sarvārtha Cintāmaṇi fallback. Its surviving English translation stops partway through its second-house chapter, and no passage-level rules from that scan have been reviewed and indexed in the code. Do not treat “fallback source selected” as evidence that an applicable result exists. For unsupported sign-specific placements or Rahu/Ketu, the app must report that its current source coverage has no result.
