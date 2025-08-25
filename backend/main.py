import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from openai import OpenAI

from schemas import GenerateRequest, GenerateResponse, TestFile
from prompts import SYSTEM_INSTRUCTIONS, LANG_PROFILES, build_user_prompt

load_dotenv()

app = FastAPI(title="LLM TestGen", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = os.getenv("MODEL", "gpt-4o-mini")

_client = None
def get_client() -> OpenAI:
    global _client
    if _client is None:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise RuntimeError("OPENAI_API_KEY missing")
        _client = OpenAI(api_key=api_key)
    return _client


@app.get("/health")
def health():
    return {"ok": True}

@app.post("/generate", response_model=GenerateResponse)
def generate(req: GenerateRequest):
    if req.language not in LANG_PROFILES:
        raise HTTPException(400, "Unsupported language")
    if len(req.code or "") > 120_000:
        raise HTTPException(413, "Code too large")

    framework = req.test_framework or LANG_PROFILES[req.language]["default_framework"]
    file_hint = req.filename_hint or LANG_PROFILES[req.language]["file_hint"] or "test_generated.py"
    user_prompt = build_user_prompt(req.language, framework, req.code)

    try:
        resp = get_client().chat.completions.create(
            model=MODEL,
            response_format={"type": "json_object"},
            temperature=0.2,
            messages=[
                {
                    "role": "system",
                    "content": (
                        SYSTEM_INSTRUCTIONS +
                        "\nRespond with a single JSON object only. "
                        'Keys: test_file{path,content}, rationale, coverage_notes.'
                    ),
                },
                {
                    "role": "user",
                    "content": user_prompt + "\n\nReturn JSON only.",
                },
            ],
        )
        data = json.loads(resp.choices[0].message.content or "{}")
    except Exception as e:
        raise HTTPException(502, f"LLM error: {e}")

    tf = data.get("test_file") or {}
    path = tf.get("path") or file_hint
    content = tf.get("content") or ""
    if not content.strip():
        raise HTTPException(500, "Model returned empty test file")

    usage = getattr(resp, "usage", None)
    tokens_in = getattr(usage, "prompt_tokens", 0) if usage else 0
    tokens_out = getattr(usage, "completion_tokens", 0) if usage else 0

    return GenerateResponse(
        test_file=TestFile(path=path, content=content),
        rationale=data.get("rationale", ""),
        coverage_notes=data.get("coverage_notes", ""),
        tokens_input=int(tokens_in),
        tokens_output=int(tokens_out),
        model=MODEL,
    )
