import {
    Bug,
    ChevronRight,
    GitPullRequest,
    Loader2,
    Play,
    Plus,
    Sparkles,
    Terminal,
    Trash2,
    X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&family=Inter:wght@400;500;600&display=swap');
`;

const COLORS = {
  bg: "#0D1117",
  panel: "#12181F",
  panelAlt: "#161D26",
  border: "#232B36",
  borderSoft: "#1B222C",
  text: "#E6EDF3",
  muted: "#7D8A98",
  faint: "#4B5563",
  violet: "#8B7FFF",
  violetDim: "#6E62D9",
  green: "#3FB950",
  greenDim: "#2EA043",
  red: "#F85149",
  amber: "#D9A441",
};

function cleanJSON(raw) {
  let t = raw.trim();
  t = t.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "");
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start !== -1 && end !== -1) t = t.slice(start, end + 1);
  return JSON.parse(t);
}

async function callClaude(system, user) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!response.ok) throw new Error("Request failed (" + response.status + ")");
  const data = await response.json();
  const text = data.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .filter(Boolean)
    .join("\n");
  return cleanJSON(text);
}

function Dot({ color }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: color,
        flexShrink: 0,
      }}
    />
  );
}

function CodeBlock({ code, language }) {
  const lines = (code || "").split("\n");
  return (
    <div
      style={{
        background: COLORS.bg,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "6px 12px",
          borderBottom: `1px solid ${COLORS.border}`,
          background: COLORS.panelAlt,
        }}
      >
        <span style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
          {language || "code"}
        </span>
        <button
          onClick={() => navigator.clipboard && navigator.clipboard.writeText(code || "")}
          style={{
            background: "transparent",
            border: "none",
            color: COLORS.muted,
            fontSize: 11,
            cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          copy
        </button>
      </div>
      <div style={{ overflowX: "auto", padding: "10px 0" }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td
                  style={{
                    color: COLORS.faint,
                    textAlign: "right",
                    userSelect: "none",
                    padding: "0 14px",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12.5,
                    verticalAlign: "top",
                    width: 1,
                  }}
                >
                  {i + 1}
                </td>
                <td
                  style={{
                    color: COLORS.text,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12.5,
                    whiteSpace: "pre",
                    paddingRight: 16,
                  }}
                >
                  {line || " "}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DiffBlock({ diff }) {
  return (
    <div
      style={{
        background: COLORS.bg,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 6,
        overflow: "hidden",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12.5,
      }}
    >
      {(diff || []).map((row, i) => {
        const bg =
          row.type === "add" ? "rgba(63,185,80,0.10)" : row.type === "remove" ? "rgba(248,81,73,0.10)" : "transparent";
        const color = row.type === "add" ? COLORS.green : row.type === "remove" ? COLORS.red : COLORS.muted;
        const prefix = row.type === "add" ? "+" : row.type === "remove" ? "-" : " ";
        return (
          <div
            key={i}
            style={{
              display: "flex",
              background: bg,
              padding: "1px 12px",
              whiteSpace: "pre",
            }}
          >
            <span style={{ color, width: 16, flexShrink: 0 }}>{prefix}</span>
            <span style={{ color: row.type === "context" ? COLORS.text : color }}>{row.text}</span>
          </div>
        );
      })}
    </div>
  );
}

function TabBar({ active, setActive }) {
  const tabs = [
    { id: "solve", label: "solve.ai", icon: Terminal, dot: COLORS.violet },
    { id: "debug", label: "debug.ai", icon: Bug, dot: COLORS.amber },
    { id: "requests", label: "requests.diff", icon: GitPullRequest, dot: COLORS.green },
  ];
  return (
    <div
      style={{
        display: "flex",
        borderBottom: `1px solid ${COLORS.border}`,
        background: COLORS.panel,
        overflowX: "auto",
      }}
    >
      {tabs.map((t) => {
        const isActive = active === t.id;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 18px",
              background: isActive ? COLORS.bg : "transparent",
              border: "none",
              borderRight: `1px solid ${COLORS.border}`,
              borderTop: isActive ? `2px solid ${COLORS.violet}` : "2px solid transparent",
              color: isActive ? COLORS.text : COLORS.muted,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <Icon size={13} />
            {t.label}
            <Dot color={t.dot} />
          </button>
        );
      })}
    </div>
  );
}

function SolveView() {
  const [problem, setProblem] = useState("");
  const [language, setLanguage] = useState("Python");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const run = async () => {
    if (!problem.trim()) {
      setError("Describe the problem before running.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const system =
        'You are an expert software engineer inside a coding tool called Patchwork. Given a coding problem, respond ONLY with a raw JSON object, no markdown fences, no preamble, with exactly these fields: {"language": string, "approach": string (2-3 sentences), "code": string (complete solution, use \\n for newlines), "complexity": string (short time/space note, or empty string)}.';
      const user = "Preferred language: " + language + "\n\nProblem:\n" + problem;
      const data = await callClaude(system, user);
      setResult(data);
    } catch (e) {
      setError("Couldn't get a solution. " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <label style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
            PROBLEM
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              background: COLORS.panelAlt,
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 4,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              padding: "4px 8px",
            }}
          >
            {["Python", "JavaScript", "TypeScript", "Java", "C++", "Go", "Rust", "SQL"].map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="e.g. Write a function that finds the longest palindromic substring in a string."
          rows={5}
          style={{
            width: "100%",
            resize: "vertical",
            background: COLORS.panelAlt,
            color: COLORS.text,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            padding: 12,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            boxSizing: "border-box",
          }}
        />
      </div>

      {error && <div style={{ color: COLORS.red, fontSize: 13 }}>{error}</div>}

      <button
        onClick={run}
        disabled={loading}
        style={{
          alignSelf: "flex-start",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: COLORS.violet,
          color: "#12101F",
          border: "none",
          borderRadius: 6,
          padding: "9px 18px",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 700,
          cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? <Loader2 size={15} className="spin" /> : <Play size={15} />}
        {loading ? "solving" : "run"}
      </button>

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              background: COLORS.panelAlt,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 6,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 11, color: COLORS.violet, fontFamily: "'JetBrains Mono', monospace", marginBottom: 6 }}>
              APPROACH
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: COLORS.text, fontFamily: "Inter, sans-serif" }}>
              {result.approach}
            </p>
            {result.complexity ? (
              <p style={{ margin: "8px 0 0", fontSize: 12.5, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
                {result.complexity}
              </p>
            ) : null}
          </div>
          <CodeBlock code={result.code} language={result.language || language} />
        </div>
      )}
    </div>
  );
}

function DebugView() {
  const [code, setCode] = useState("");
  const [issue, setIssue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const run = async () => {
    if (!code.trim() || !issue.trim()) {
      setError("Paste the code and describe the bug before running.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const system =
        'You are an expert debugging assistant inside a coding tool called Patchwork. Given original code and a description of a bug or error, respond ONLY with a raw JSON object, no markdown fences, no preamble, with exactly these fields: {"diagnosis": string (2-4 sentences on the root cause), "diff": array of {"type": "context"|"remove"|"add", "text": string} representing a focused unified diff of the fix (unchanged lines as context, deleted original lines as remove, corrected lines as add - keep it to the changed region plus a little context, not necessarily the whole file), "summary": string (one sentence)}.';
      const user = "Code:\n" + code + "\n\nBug / error description:\n" + issue;
      const data = await callClaude(system, user);
      setResult(data);
    } catch (e) {
      setError("Couldn't debug that. " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <label style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>CODE</label>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste the code that's misbehaving."
          rows={7}
          style={{
            width: "100%",
            marginTop: 8,
            resize: "vertical",
            background: COLORS.panelAlt,
            color: COLORS.text,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            padding: 12,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            boxSizing: "border-box",
          }}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
          WHAT'S WRONG
        </label>
        <textarea
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          placeholder="e.g. Throws IndexError on empty input instead of returning None."
          rows={3}
          style={{
            width: "100%",
            marginTop: 8,
            resize: "vertical",
            background: COLORS.panelAlt,
            color: COLORS.text,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            padding: 12,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 13,
            boxSizing: "border-box",
          }}
        />
      </div>

      {error && <div style={{ color: COLORS.red, fontSize: 13 }}>{error}</div>}

      <button
        onClick={run}
        disabled={loading}
        style={{
          alignSelf: "flex-start",
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: COLORS.amber,
          color: "#221A05",
          border: "none",
          borderRadius: 6,
          padding: "9px 18px",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 700,
          cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? <Loader2 size={15} className="spin" /> : <Bug size={15} />}
        {loading ? "diagnosing" : "debug"}
      </button>

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              background: COLORS.panelAlt,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 6,
              padding: 14,
            }}
          >
            <div style={{ fontSize: 11, color: COLORS.amber, fontFamily: "'JetBrains Mono', monospace", marginBottom: 6 }}>
              DIAGNOSIS
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: COLORS.text, fontFamily: "Inter, sans-serif" }}>
              {result.diagnosis}
            </p>
            <p style={{ margin: "8px 0 0", fontSize: 12.5, color: COLORS.green, fontFamily: "'JetBrains Mono', monospace" }}>
              {result.summary}
            </p>
          </div>
          <DiffBlock diff={result.diff} />
        </div>
      )}
    </div>
  );
}

const STATUS_META = {
  open: { symbol: "+", color: COLORS.green, label: "open" },
  in_progress: { symbol: "~", color: COLORS.amber, label: "in progress" },
  done: { symbol: "-", color: COLORS.faint, label: "done" },
};
const PRIORITY_COLOR = { low: COLORS.muted, medium: COLORS.amber, high: COLORS.red };
const NEXT_STATUS = { open: "in_progress", in_progress: "done", done: "open" };

function RequestsView() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState("medium");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("requests", false);
        setItems(res && res.value ? JSON.parse(res.value) : []);
      } catch (e) {
        setItems([]);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = async (next) => {
    setItems(next);
    try {
      await window.storage.set("requests", JSON.stringify(next), false);
    } catch (e) {}
  };

  const addRequest = async () => {
    if (!title.trim()) return;
    setSaving(true);
    const next = [
      {
        id: Date.now().toString(36),
        title: title.trim(),
        desc: desc.trim(),
        priority,
        status: "open",
        created: new Date().toISOString().slice(0, 10),
      },
      ...items,
    ];
    await persist(next);
    setTitle("");
    setDesc("");
    setPriority("medium");
    setShowForm(false);
    setSaving(false);
  };

  const cycleStatus = (id) => {
    const next = items.map((it) => (it.id === id ? { ...it, status: NEXT_STATUS[it.status] } : it));
    persist(next);
  };

  const remove = (id) => {
    persist(items.filter((it) => it.id !== id));
  };

  return (
    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 11, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
          CLIENT CHANGE REQUESTS &nbsp;·&nbsp; click a line to cycle status
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: showForm ? COLORS.panelAlt : COLORS.green,
            color: showForm ? COLORS.text : "#062B0F",
            border: `1px solid ${showForm ? COLORS.border : COLORS.green}`,
            borderRadius: 6,
            padding: "6px 12px",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {showForm ? <X size={13} /> : <Plus size={13} />}
          {showForm ? "cancel" : "add change"}
        </button>
      </div>

      {showForm && (
        <div
          style={{
            background: COLORS.panelAlt,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short title, e.g. Move checkout button above the fold"
            style={{
              background: COLORS.bg,
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 4,
              padding: "8px 10px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13,
            }}
          />
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Details of what the client wants changed"
            rows={3}
            style={{
              background: COLORS.bg,
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 4,
              padding: "8px 10px",
              fontFamily: "Inter, sans-serif",
              fontSize: 13,
              resize: "vertical",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{
                background: COLORS.bg,
                color: COLORS.text,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 4,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                padding: "6px 8px",
              }}
            >
              <option value="low">low priority</option>
              <option value="medium">medium priority</option>
              <option value="high">high priority</option>
            </select>
            <button
              onClick={addRequest}
              disabled={saving}
              style={{
                background: COLORS.violet,
                color: "#12101F",
                border: "none",
                borderRadius: 4,
                padding: "7px 14px",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              commit
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          background: COLORS.bg,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        {!ready && (
          <div style={{ padding: 20, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
            loading...
          </div>
        )}
        {ready && items.length === 0 && (
          <div style={{ padding: 24, textAlign: "center" }}>
            <p style={{ color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace", fontSize: 13, margin: 0 }}>
              No changes queued. Add the first client request above.
            </p>
          </div>
        )}
        {items.map((it) => {
          const meta = STATUS_META[it.status];
          const isDone = it.status === "done";
          return (
            <div
              key={it.id}
              style={{
                borderBottom: `1px solid ${COLORS.borderSoft}`,
                padding: "10px 14px",
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <button
                onClick={() => cycleStatus(it.id)}
                title="cycle status"
                style={{
                  background: "transparent",
                  border: "none",
                  color: meta.color,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: "pointer",
                  width: 16,
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {meta.symbol}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 13.5,
                      color: isDone ? COLORS.faint : COLORS.text,
                      textDecoration: isDone ? "line-through" : "none",
                    }}
                  >
                    {it.title}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Dot color={PRIORITY_COLOR[it.priority]} />
                    <span style={{ fontSize: 10.5, color: COLORS.muted, fontFamily: "'JetBrains Mono', monospace" }}>
                      {it.priority}
                    </span>
                  </span>
                  <span style={{ fontSize: 10.5, color: meta.color, fontFamily: "'JetBrains Mono', monospace" }}>
                    {meta.label}
                  </span>
                </div>
                {it.desc && (
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: 13,
                      color: COLORS.muted,
                      fontFamily: "Inter, sans-serif",
                      lineHeight: 1.5,
                    }}
                  >
                    {it.desc}
                  </p>
                )}
                <span style={{ fontSize: 10.5, color: COLORS.faint, fontFamily: "'JetBrains Mono', monospace" }}>
                  {it.created}
                </span>
              </div>
              <button
                onClick={() => remove(it.id)}
                style={{ background: "transparent", border: "none", color: COLORS.faint, cursor: "pointer", flexShrink: 0 }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Patchwork() {
  const [active, setActive] = useState("solve");
  const containerRef = useRef(null);

  return (
    <div
      ref={containerRef}
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        fontFamily: "Inter, sans-serif",
        color: COLORS.text,
      }}
    >
      <style>{FONTS}{`
        ::placeholder { color: ${COLORS.faint}; }
        textarea, input, select { outline: none; }
        textarea:focus, input:focus, select:focus { border-color: ${COLORS.violet} !important; }
        .spin { animation: spin 0.9s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg);} to { transform: rotate(360deg);} }
        .caret { animation: blink 1.1s steps(1) infinite; }
        @keyframes blink { 50% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .spin, .caret { animation: none; }
        }
      `}</style>

      <div
        style={{
          borderBottom: `1px solid ${COLORS.border}`,
          padding: "18px 20px 16px",
          background: COLORS.panel,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={16} color={COLORS.violet} />
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 17,
              letterSpacing: -0.3,
            }}
          >
            patchwork
          </span>
          <span className="caret" style={{ color: COLORS.violet, fontFamily: "'JetBrains Mono', monospace", fontSize: 17 }}>
            _
          </span>
        </div>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 13,
            color: COLORS.muted,
            fontFamily: "Inter, sans-serif",
            maxWidth: 560,
          }}
        >
          Solve problems, squash bugs, and track every client alteration as a single diff.
        </p>
      </div>

      <TabBar active={active} setActive={setActive} />

      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        {active === "solve" && <SolveView />}
        {active === "debug" && <DebugView />}
        {active === "requests" && <RequestsView />}
      </div>

      <div
        style={{
          borderTop: `1px solid ${COLORS.border}`,
          padding: "12px 20px",
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: COLORS.faint,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 11,
        }}
      >
        <ChevronRight size={11} />
        AI runs on Claude &middot; change requests saved to your browser
      </div>
    </div>
  );
}
