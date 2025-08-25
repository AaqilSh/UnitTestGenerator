export type GenerateResponse = {
  test_file: { path: string; content: string };
  rationale: string;
  coverage_notes: string;
  tokens_input: number;
  tokens_output: number;
  model: string;
};

export type LangId = "python" | "javascript" | "java" | "csharp";

export type Framework = { id: string; label: string };

export type LangProfile = {
  id: LangId;
  label: string;
  monacoLang: LangId;
  defaultFilename: string;
  defaultModule: string;
  placeholder: string; 
  sample: string;
  frameworks: Framework[];
};
