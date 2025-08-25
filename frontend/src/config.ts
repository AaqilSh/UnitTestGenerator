import { LangId, LangProfile } from "./types";

export const LANGS: LangProfile[] = [
  {
	id: "python",
	label: "Python",
	monacoLang: "python",
	defaultFilename: "test_generated.py",
	defaultModule: "your_module",
	placeholder: "module (e.g., your_module)",
	sample: `def add(a: int, b: int) -> int:
	return a + b
`,
	frameworks: [{ id: "pytest", label: "pytest" }, { id: "unittest", label: "unittest" }],
  },
  {
	id: "javascript",
	label: "JavaScript",
	monacoLang: "javascript",
	defaultFilename: "generated.test.js",
	defaultModule: "myModule", 
	placeholder: "module (e.g., myModule)",
	sample: `export function add(a, b) {
  return a + b;
}
`,
	frameworks: [{ id: "jest", label: "Jest" }, { id: "mocha", label: "Mocha" }],
  },
  {
	id: "java",
	label: "Java",
	monacoLang: "java",
	defaultFilename: "GeneratedTests.java",
	defaultModule: "com.example.MathLib",
	placeholder: "class or package.Class (e.g., com.example.MathLib)",
	sample: `package com.example;
public class MathLib {
  public static int add(int a, int b) { return a + b; }
}
`,
	frameworks: [{ id: "junit", label: "JUnit 5" }],
  },
  {
	id: "csharp",
	label: "C#",
	monacoLang: "csharp",
	defaultFilename: "GeneratedTests.cs",
	defaultModule: "MyNamespace.MathLib", 
	placeholder: "namespace.Class (e.g., MyNamespace.MathLib)",
	sample: `namespace MyNamespace {
  public static class MathLib {
	public static int Add(int a, int b) => a + b;
  }
}
`,
	frameworks: [{ id: "xunit", label: "xUnit" }, { id: "nunit", label: "NUnit" }],
  },
];

export function toLangId(v: string): LangId {
  return (["python","javascript","java","csharp"].includes(v) ? v : "python") as LangId;
}