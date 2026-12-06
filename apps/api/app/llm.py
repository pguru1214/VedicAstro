"""LLM access for AI readings and chat: Claude (primary) with Google Gemini as the automatic fallback.

Every call asks for JSON that matches a schema. Answers are written in English with locked term markers
(see terms.py); translate_strings() then turns them into Telugu or Tamil while keeping the markers.
Privacy: only computed chart facts and the model's own English answers are sent. Prompts and answers are never
logged; on failure only the provider name and status code are printed.
"""
from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor

from app.settings import settings

LANGUAGE_NAMES = {"te": "Telugu (తెలుగు script)", "ta": "Tamil (தமிழ் script)"}


class LlmNotConfigured(Exception):
    pass


class LlmRateLimited(Exception):
    pass


class LlmFailed(Exception):
    pass


def _claude_ready() -> bool:
    return bool(settings.anthropic_api_key)


def _gemini_ready() -> bool:
    return bool(settings.gemini_api_key)


def providers() -> list[str]:
    """Configured providers in order: LLM_PROVIDER first (default Claude), then the other one as fallback."""
    ready = {"anthropic": _claude_ready(), "gemini": _gemini_ready()}
    first = settings.llm_provider if settings.llm_provider in ready else "anthropic"
    order = [first, "gemini" if first == "anthropic" else "anthropic"]
    return [p for p in order if ready[p]]


def llm_available() -> bool:
    return bool(providers())


# ---------- schema helpers ----------
def _claude_schema(schema: dict) -> dict:
    """JSON Schema for Claude structured outputs: every object closed (additionalProperties false)."""
    out = {k: (_claude_schema(v) if isinstance(v, dict) else v) for k, v in schema.items() if k != "properties"}
    if "type" in out:
        out["type"] = str(out["type"]).lower()
    if "properties" in schema:
        out["properties"] = {k: _claude_schema(v) for k, v in schema["properties"].items()}
    if out.get("type") == "object":
        out["additionalProperties"] = False
    return out


def _gemini_schema(schema: dict) -> dict:
    """The same schema in Gemini's dialect (upper-case types, no additionalProperties)."""
    out = {}
    for k, v in schema.items():
        if k == "additionalProperties":
            continue
        if k == "type":
            out[k] = str(v).upper()
        elif k == "properties":
            out[k] = {name: _gemini_schema(sub) for name, sub in v.items()}
        elif isinstance(v, dict):
            out[k] = _gemini_schema(v)
        else:
            out[k] = v
    return out


# ---------- providers ----------
_client = None


def _claude():
    global _client
    if _client is None:
        import anthropic

        # The SDK retries rate limits and overloads itself (max_retries); 120 s covers long readings.
        _client = anthropic.Anthropic(api_key=settings.anthropic_api_key, timeout=120.0, max_retries=2)
    return _client


def _call_claude(model: str, system: str, turns: list[dict], schema: dict, max_tokens: int, cache: bool) -> dict:
    import anthropic

    messages = [{"role": "assistant" if t["role"] == "assistant" else "user", "content": t["text"]} for t in turns]
    kwargs = dict(
        model=model, max_tokens=max_tokens, system=system, messages=messages,
        # The verdicts are computed by our code; the model only explains them, so no thinking step is needed.
        thinking={"type": "disabled"},
        output_config={"format": {"type": "json_schema", "schema": _claude_schema(schema)}},
    )
    if cache:
        kwargs["cache_control"] = {"type": "ephemeral"}  # chat: repeated chart facts are read from cache
    try:
        response = _claude().messages.create(**kwargs)
    except anthropic.RateLimitError:
        print("AI: Claude rate limited (429)", flush=True)
        raise LlmRateLimited() from None
    except anthropic.APIStatusError as error:
        print(f"AI: Claude returned HTTP {error.status_code}", flush=True)
        raise LlmFailed() from None
    except (anthropic.APIConnectionError, anthropic.APITimeoutError) as error:
        print(f"AI: Claude network/timeout ({type(error).__name__})", flush=True)
        raise LlmFailed() from None
    if response.stop_reason in ("refusal", "max_tokens"):
        print(f"AI: Claude stopped ({response.stop_reason})", flush=True)
        raise LlmFailed()
    text = next((b.text for b in response.content if b.type == "text"), "")
    try:
        return json.loads(text)
    except ValueError:
        raise LlmFailed() from None


def _call_gemini(system: str, turns: list[dict], schema: dict, max_tokens: int) -> tuple[dict, str]:
    from app.ai_reading import AiFailed, AiRateLimited, _call_with_fallback

    contents = [{"role": "model" if t["role"] == "assistant" else "user", "parts": [{"text": t["text"]}]} for t in turns]
    config = {"temperature": 0.4, "maxOutputTokens": max(max_tokens, 4096), "responseMimeType": "application/json",
              "responseSchema": _gemini_schema(schema)}
    try:
        payload, model = _call_with_fallback({"parts": [{"text": system}]}, contents, config)
    except AiRateLimited:
        raise LlmRateLimited() from None
    except AiFailed:
        raise LlmFailed() from None
    try:
        parts = payload["candidates"][0]["content"]["parts"]
        return json.loads("".join(p.get("text", "") for p in parts if not p.get("thought"))), model
    except (KeyError, IndexError, ValueError, TypeError):
        raise LlmFailed() from None


def generate_json(*, system: str, turns: list[dict], schema: dict, max_tokens: int = 8192,
                  cache: bool = False, model: str | None = None) -> tuple[dict, str]:
    """Run one structured call: Claude first, Gemini if Claude fails. Returns (parsed JSON, model name)."""
    order = providers()
    if not order:
        raise LlmNotConfigured()
    limited = False
    for provider in order:
        try:
            if provider == "anthropic":
                name = model or settings.anthropic_model
                return _call_claude(name, system, turns, schema, max_tokens, cache), name
            return _call_gemini(system, turns, schema, max_tokens)
        except LlmRateLimited:
            limited = True
        except LlmFailed:
            pass
    raise LlmRateLimited() if limited else LlmFailed()


# ---------- translation (English -> Telugu / Tamil, markers kept) ----------
TRANSLATE_SYSTEM = """You translate short texts from an astrology app from English into {language}.
Rules:
1. Keep every marker like ⟦planet:mars⟧, ⟦house:7⟧, ⟦dasha:venus-moon⟧ or ⟦lagna⟧ EXACTLY as written (do not translate,
   change or remove it); the app replaces markers with the right words. Treat each marker as a noun in the sentence.
   Never write a planet, house, sign, star, dasha or dosha name yourself: always keep its marker. Put a case ending
   right after the marker (Tamil: ⟦house:7⟧ இல், ⟦lagna⟧ இலிருந்து; Telugu: ⟦house:7⟧ లో, ⟦house:10⟧ కి).
2. Keep all digits, years and ranges (2027-2030) exactly.
3. Write natural, simple, warm everyday {language} for ordinary readers; translate the meaning, not word by word.
   Address the reader respectfully (Telugu: మీరు; Tamil: நீங்கள்).
4. Return JSON {{"items": [...]}} with exactly one translated string per input string, in the same order.
   Keep line breaks inside a string."""
TRANSLATE_SCHEMA = {"type": "object", "properties": {"items": {"type": "array", "items": {"type": "string"}}}, "required": ["items"]}


_MARKER_RE = re.compile(r"⟦[^⟧]*⟧")


def _markers(text: str) -> list[str]:
    return sorted(m.replace(" ", "").lower() for m in _MARKER_RE.findall(text or ""))


def _chunks(texts: list[str], limit: int = 2500) -> list[list[int]]:
    groups, current, size = [], [], 0
    for i, t in enumerate(texts):
        if current and size + len(t) > limit:
            groups.append(current); current, size = [], 0
        current.append(i); size += len(t)
    if current:
        groups.append(current)
    return groups


def translate_strings(texts: list[str], locale: str) -> tuple[list[str], str]:
    """Translate many strings in parallel chunks. Any chunk that fails stays in English (markers still filled later)."""
    if locale not in LANGUAGE_NAMES or not texts:
        return texts, ""
    system = TRANSLATE_SYSTEM.format(language=LANGUAGE_NAMES[locale])
    model = settings.anthropic_translate_model or settings.anthropic_model
    out = list(texts)
    used = {""}

    def call(items: list[str]) -> tuple[list[str], str]:
        # Telugu/Tamil need several times more tokens than English.
        budget = min(32000, 2000 + sum(len(t) for t in items) * 3)
        result, name = generate_json(system=system, turns=[{"role": "user", "text": json.dumps(items, ensure_ascii=False)}],
                                     schema=TRANSLATE_SCHEMA, max_tokens=budget, model=model)
        got = result.get("items") if isinstance(result, dict) else None
        if not isinstance(got, list) or len(got) != len(items):
            raise LlmFailed()
        return [str(x) for x in got], name

    def run(group: list[int]):
        got, name = call([texts[i] for i in group])
        # A string that lost or changed a marker would show an unlocked term: translate those once more.
        bad = [k for k, i in enumerate(group) if _markers(got[k]) != _markers(texts[i])]
        if bad:
            try:
                again, _ = call([texts[group[k]] for k in bad])
                for k, t in zip(bad, again):
                    if _markers(t) == _markers(texts[group[k]]):
                        got[k] = t
            except (LlmFailed, LlmRateLimited):
                pass
        return group, got, name

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(run, g) for g in _chunks(texts)]
        for future in futures:
            try:
                group, translated, name = future.result()
            except (LlmFailed, LlmRateLimited, LlmNotConfigured):
                continue
            for i, t in zip(group, translated):
                out[i] = t
            used.add(name)
    return out, " + ".join(sorted(used - {""}))
