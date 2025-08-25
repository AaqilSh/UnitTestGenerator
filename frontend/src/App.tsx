import { useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { GenerateResponse,LangProfile } from "./types";
import { LANGS, toLangId } from "./config";

export default function App() {
  const [language, setLanguage] = useState<LangProfile["id"]>("python");
  const [framework, setFramework] = useState<string>(LANGS[0].frameworks[0].id);

  const active = useMemo(() => LANGS.find(l => l.id === language)!, [language]);
  const [code, setCode] = useState<string>(LANGS[0].sample);
  const [moduleName, setModuleName] = useState<string>(LANGS[0].defaultModule);
  const [fileHint, setFileHint] = useState<string>(LANGS[0].defaultFilename);

  const [loading, setLoading] = useState<boolean>(false);
  const [resp, setResp] = useState<GenerateResponse | null>(null);
  const [error, setError] = useState<string>("");

  const controllerRef = useRef<AbortController | null>(null);
  useEffect(() => () => controllerRef.current?.abort(), []);

  useEffect(() => {
    setFramework(active.frameworks[0].id);
    setCode(active.sample);
    setModuleName(active.defaultModule);
    setFileHint(active.defaultFilename);
    setResp(null);
    setError("");
  }, [active]);

  async function generate() {
    setError(""); setResp(null); setLoading(true);
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();

    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        signal: controllerRef.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,                    
          code,
          filename_hint: fileHint,
          module_name: moduleName
        })
      });
      if (!r.ok) {
        const text = await r.text().catch(() => "");
        throw new Error(text || `HTTP ${r.status}`);
      }
      const json = (await r.json()) as GenerateResponse;
      setResp(json);
    } catch (e: unknown) {
      setError(String((e as Error)?.message || e));
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!resp?.test_file?.content) return;
    const blob = new Blob([resp.test_file.content], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = resp.test_file.path || active.defaultFilename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function copyOut() {
    if (resp?.test_file?.content) navigator.clipboard.writeText(resp.test_file.content);
  }

  const inputMonaco = active.monacoLang;
  const outputMonaco = active.monacoLang;

  return (
    <>
      <div className="header">
        <h2 style={{ margin: 0 }}>Test Generator</h2>
        <span style={{ color: "var(--muted)" }}>Generate unit tests from your code</span>

        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <select className="input" value={language} onChange={e => setLanguage(toLangId(e.target.value))}>
            {LANGS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>

          <select className="input" value={framework} onChange={e => setFramework(e.target.value)}>
            {active.frameworks.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>

          <input
            className="input"
            style={{ width: 240 }}
            placeholder={active.placeholder}
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
          />
          <input
            className="input"
            style={{ width: 200 }}
            placeholder="filename hint"
            value={fileHint}
            onChange={(e) => setFileHint(e.target.value)}
          />
          <button className="btn" onClick={generate} disabled={loading || !code.trim()}>
            {loading ? "Generating…" : "Generate Tests"}
          </button>
        </div>
      </div>

      <div className="layout">
        {/* Left: source code editor */}
        <div className="card">
          <div className="toolbar">
            <div className="kv">
              <strong>Source Code</strong> <span>({active.label})</span>
            </div>
            <button className="btn" onClick={() => setCode(active.sample)} disabled={loading}>
              Sample
            </button>
          </div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <Editor
              height="100%"
              language={inputMonaco}
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v ?? "")}
              options={{ minimap: { enabled: false }, fontSize: 14, wordWrap: "on", scrollBeyondLastLine: false }}
            />
          </div>
        </div>

        {/* Right: generated tests */}
        <div className="card">
          <div className="toolbar">
            <div className="kv">
              <strong>Generated Tests</strong> <span>({framework})</span>{" "}
              {resp?.test_file?.path && <code>• {resp.test_file.path}</code>}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn" onClick={copyOut} disabled={!resp}>Copy</button>
              <button className="btn" onClick={download} disabled={!resp}>Download</button>
            </div>
          </div>

          {!resp && !error && (
            <div style={{ padding: 12, color: "var(--muted)" }}>
              Click “Generate Tests” to see output here.
            </div>
          )}

          {error && (
            <div style={{ padding: 12 }}>
              <pre className="err">{error}</pre>
            </div>
          )}

          {resp && (
            <>
              <div style={{ flex: 1, minHeight: 0 }}>
                <Editor
                  height="100%"
                  language={outputMonaco}
                  theme="vs-dark"
                  value={resp.test_file?.content ?? ""}
                  options={{ readOnly: true, minimap: { enabled: false }, fontSize: 14, wordWrap: "on", scrollBeyondLastLine: false }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
