LANG_PROFILES = {
    "python": {
        "default_framework": "pytest",
        "style": "Use pytest style tests, no unittest.TestCase. Prefer plain functions, clear arrange/act/assert.",
        "file_hint": "test_generated.py"
    },
    "javascript": {
        "default_framework": "jest",
        "style": "Use Jest with ESM, describe/it, expect(). No deprecated APIs.",
        "file_hint": "generated.test.js"
    },
    "java": {
        "default_framework": "junit",
        "style": "Use JUnit 5, assertThrows for exceptions, meaningful method names.",
        "file_hint": "GeneratedTests.java"
    },
    "csharp": {
        "default_framework": "xunit",
        "style": "Use xUnit facts/theories, Arrange-Act-Assert, PascalCase for methods.",
        "file_hint": "GeneratedTests.cs"
    }
}

SYSTEM_INSTRUCTIONS = """\
You are a senior test engineer. Generate production-quality unit tests for the user's code.
Follow the selected language & framework conventions strictly.
Aim for clarity, small focused tests, and edge-case coverage.
Do not rewrite the original code; only produce tests.
If behavior is ambiguous, state reasonable assumptions in rationale.
"""

def build_user_prompt(language: str, framework: str, code: str) -> str:
    rules = LANG_PROFILES[language]["style"]
    return f"""\
LANGUAGE: {language}
TEST_FRAMEWORK: {framework}

STYLE_RULES:
- {rules}
- Include import/setup boilerplate required by the framework.
- Prefer deterministic tests; no sleeps or network calls.
- If I/O is present, mock or stub.
- Cover: happy path, edge cases, error handling.

SOURCE_CODE:
```{language}
{code}
"""