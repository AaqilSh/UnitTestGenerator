from pydantic import BaseModel, Field
from typing import Literal, Optional

class GenerateRequest(BaseModel):
    language: Literal["python", "javascript", "java", "csharp"] = "python"
    test_framework: Optional[str] = None 
    code: str = Field(..., min_length=1, max_length=60_000)  
    filename_hint: Optional[str] = None

class TestFile(BaseModel):
    path: str
    content: str

class GenerateResponse(BaseModel):
    test_file: TestFile
    rationale: str
    coverage_notes: str
    tokens_input: int
    tokens_output: int
    model: str
