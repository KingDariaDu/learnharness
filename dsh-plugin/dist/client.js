/** LearnHarness for DSH — browser bundle (AGPL-3.0-only). */
window.__ModuleLoader__.load({ id: 'learnharness-dsh', factory(require) {
var module = { exports: {} }; var exports = module.exports;
"use strict";

// src/client/runtime.ts
var React = require("react");
var h = React.createElement;

// src/client/ui.ts
var T = {
  text: "var(--dsw-alias-label-primary, var(--dsw-alias-color-text-primary, #1f2328))",
  text2: "var(--dsw-alias-label-secondary, var(--dsw-alias-color-text-secondary, #57606a))",
  text3: "var(--dsw-alias-label-tertiary, var(--dsw-alias-color-text-tertiary, #6e7781))",
  base: "var(--dsw-alias-bg-base, #ffffff)",
  bg: "var(--dsw-alias-bg-layer-1, var(--dsw-alias-color-bg-primary, #ffffff))",
  card: "var(--dsw-alias-card-fill, var(--dsw-alias-color-bg-secondary, #f6f8fa))",
  codeBg: "var(--dsw-alias-markdown-code-block, var(--dsw-alias-color-bg-secondary, #f6f8fa))",
  border: "var(--dsw-alias-border-l2, var(--dsw-alias-color-border-secondary, #d0d7de))",
  borderSoft: "var(--dsw-alias-border-l1, var(--dsw-alias-color-border-subtle, #e5e7eb))",
  accent: "var(--dsw-alias-link, var(--dsw-alias-color-accent-primary, #2563eb))",
  accentFill: "var(--dsw-alias-button-info-fill, var(--dsw-alias-color-accent-primary, #2563eb))",
  onAccent: "var(--dsw-alias-label-on-color, #ffffff)",
  ghostActive: "var(--dsw-alias-button-ghost-active-fill, rgba(38, 49, 72, 0.06))",
  hover: "var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06))",
  success: "var(--dsw-alias-state-success-primary, #1a7f37)",
  successBg: "var(--dsw-alias-state-success-tertiary, #dafbe1)",
  error: "var(--dsw-alias-state-error-primary, #cf222e)",
  errorBg: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #cf222e) 10%, transparent)",
  warn: "var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary, #9a6700))",
  warnBg: "var(--dsw-alias-state-warn-tertiary, #fff8c5)"
};
var MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", "Courier New", monospace';
var cardStyle = {
  boxSizing: "border-box",
  border: "1px solid " + T.border,
  borderRadius: 12,
  background: T.card,
  padding: "12px 14px",
  minWidth: 0
};
var inputStyle = {
  boxSizing: "border-box",
  width: "100%",
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid " + T.border,
  background: T.base,
  color: T.text,
  fontFamily: "inherit",
  fontSize: 13,
  lineHeight: 1.5,
  outlineColor: T.accent
};
var textareaStyle = {
  ...inputStyle,
  display: "block",
  resize: "vertical",
  minHeight: 76
};
var labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: T.text2,
  marginBottom: 4
};
function buttonStyle(variant = "secondary", disabled = false) {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: "6px 12px",
    borderRadius: 8,
    border: "1px solid transparent",
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.45,
    cursor: disabled ? "not-allowed" : "pointer",
    whiteSpace: "nowrap",
    opacity: disabled ? 0.55 : 1,
    flex: "0 0 auto"
  };
  if (variant === "primary") return { ...base, background: T.accentFill, color: T.onAccent, borderColor: "transparent" };
  if (variant === "ghost") return { ...base, background: "transparent", color: T.text2, borderColor: "transparent" };
  if (variant === "danger") return { ...base, background: "transparent", color: T.error, borderColor: T.border };
  return { ...base, background: T.bg, color: T.text, borderColor: T.border };
}
function Button(props) {
  const { variant = "secondary", disabled = false, onClick, children, style, title, ariaLabel, id } = props;
  return h("button", {
    type: "button",
    id,
    disabled,
    onClick,
    title,
    "aria-label": ariaLabel,
    style: { ...buttonStyle(variant, disabled), ...style ?? {} }
  }, children);
}
var TONES = {
  neutral: { bg: "transparent", color: T.text2, border: T.border },
  info: { bg: T.ghostActive, color: T.accent, border: "transparent" },
  accent: { bg: T.accentFill, color: T.onAccent, border: "transparent" },
  success: { bg: T.successBg, color: T.success, border: "transparent" },
  error: { bg: T.errorBg, color: T.error, border: "transparent" },
  warn: { bg: T.warnBg, color: T.warn, border: "transparent" }
};
function Badge(props) {
  const { tone = "neutral", children, title } = props;
  const colors = TONES[tone];
  return h("span", {
    title,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: "1px 8px",
      borderRadius: 999,
      fontSize: 11.5,
      lineHeight: "18px",
      fontWeight: 500,
      whiteSpace: "nowrap",
      border: "1px solid " + colors.border,
      background: colors.bg,
      color: colors.color
    }
  }, children);
}
function Note(props) {
  const { tone = "info", children } = props;
  const colors = TONES[tone];
  return h("div", {
    role: tone === "error" ? "alert" : void 0,
    style: {
      padding: "7px 10px",
      borderRadius: 8,
      background: colors.bg,
      color: colors.color,
      border: "1px solid " + colors.border,
      fontSize: 12.5,
      lineHeight: 1.55,
      wordBreak: "break-word"
    }
  }, children);
}
function ErrorNote(props) {
  const { message, onRetry } = props;
  return h(
    "div",
    {
      role: "alert",
      style: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        padding: "7px 10px",
        borderRadius: 8,
        background: T.errorBg,
        color: T.error,
        fontSize: 12.5,
        lineHeight: 1.55
      }
    },
    h("span", { style: { flex: "1 1 200px", wordBreak: "break-word" } }, message),
    onRetry ? h(Button, { variant: "secondary", onClick: onRetry, style: { padding: "2px 10px", fontSize: 12 } }, "\u91CD\u8BD5") : null
  );
}
function Hint(props) {
  return h("div", {
    style: {
      padding: "12px 14px",
      borderRadius: 10,
      border: "1px dashed " + T.border,
      color: T.text2,
      fontSize: 13,
      lineHeight: 1.6,
      background: "transparent",
      ...props.style ?? {}
    }
  }, props.children);
}
function timeValue(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
}
function pad2(n) {
  return n < 10 ? "0" + n : String(n);
}
function formatClock(value) {
  const t = timeValue(value);
  if (!Number.isFinite(t)) return typeof value === "string" ? value : "";
  const d = new Date(t);
  const now = /* @__PURE__ */ new Date();
  const clock = pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return clock;
  return d.getMonth() + 1 + "/" + d.getDate() + " " + clock;
}
function formatDateTime(value) {
  const t = timeValue(value);
  if (!Number.isFinite(t)) return typeof value === "string" ? value : "";
  const d = new Date(t);
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
}
function formatUnknown(value) {
  if (value === null || value === void 0) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    const text = JSON.stringify(value, null, 2);
    return typeof text === "string" ? text : String(value);
  } catch {
    return String(value);
  }
}
function phaseLabel(phase) {
  switch (phase) {
    case "probe":
      return "\u63A2\u5E95";
    case "plan":
      return "\u8BA1\u5212";
    case "teach":
      return "\u6559\u5B66";
    case "practice":
      return "\u7EC3\u4E60";
    default:
      return typeof phase === "string" && phase ? phase : "\u672A\u77E5\u9636\u6BB5";
  }
}
function modeLabel(mode) {
  return mode === "practice" ? "\u7EC3\u4E60" : "\u5B66\u4E60";
}
function kindLabel(tool, kind) {
  switch (tool) {
    case "quiz":
      return "\u6D4B\u9A8C";
    case "explain":
      return "\u89E3\u91CA";
    case "probe":
      return "\u63A2\u5E95";
    case "recall":
      return "\u56DE\u987E";
    case "ask_user_question":
      return "\u95EE\u7B54";
    case "problem":
      return "\u7EC3\u4E60";
    case "conclude":
      return "\u603B\u7ED3";
  }
  switch (kind) {
    case "quiz":
      return "\u9009\u62E9\u9898";
    case "explain":
      return "\u89E3\u91CA\u9898";
    case "ask":
      return "\u95EE\u7B54";
    default:
      return "\u9898\u5361";
  }
}
function optionLetter(index) {
  return index >= 1 && index <= 26 ? String.fromCharCode(64 + index) : String(index);
}
var sectionTitle = { margin: 0, fontSize: 14, fontWeight: 650, color: T.text, lineHeight: 1.4 };
var PanelBoundary = class extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    try {
      console.error("[learnharness-dsh] client panel error:", error);
    } catch {
    }
  }
  render() {
    if (this.state.failed) {
      return h(
        "div",
        { role: "alert", style: { padding: "10px 12px", color: T.error, fontSize: 12.5 } },
        (this.props.fallbackLabel || "LearnHarness \u754C\u9762") + "\u6E32\u67D3\u51FA\u9519\u3002\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5\u3002"
      );
    }
    return this.props.children;
  }
};
function ErrorBoundary(props) {
  return h(PanelBoundary, { fallbackLabel: props.fallbackLabel }, props.children);
}

// src/client/api.ts
var ApiError = class extends Error {
  status;
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
};
function errorMessage(error) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message || String(error);
  return String(error);
}
function apiUrl(path) {
  const relative = path.replace(/^\/+/, "");
  if (typeof document === "undefined") return path;
  try {
    const base = new URL(document.baseURI);
    if ((base.protocol === "http:" || base.protocol === "https:") && (base.pathname === "/" || base.pathname === "")) {
      return base.origin + "/" + relative;
    }
    return new URL(relative, base.href).href;
  } catch {
    return path;
  }
}
async function request(method, path, body, init) {
  const headers = { accept: "application/json" };
  if (body !== void 0) headers["content-type"] = "application/json";
  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      cache: "no-store",
      credentials: "same-origin",
      body: body === void 0 ? void 0 : JSON.stringify(body),
      signal: init?.signal
    });
  } catch (error) {
    if (error && error.name === "AbortError") throw error;
    throw new ApiError("\u65E0\u6CD5\u8FDE\u63A5 LearnHarness \u670D\u52A1\uFF1A" + (error instanceof Error ? error.message : String(error)));
  }
  const raw = await response.text().catch(() => "");
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }
  }
  if (!response.ok || data && typeof data === "object" && data.ok === false) {
    const message = data && typeof data.error === "string" && data.error ? data.error : "\u8BF7\u6C42\u5931\u8D25\uFF08HTTP " + response.status + "\uFF09";
    throw new ApiError(message, response.status);
  }
  if (data === null || typeof data !== "object") {
    throw new ApiError("LearnHarness \u670D\u52A1\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BC6\u522B\u7684\u54CD\u5E94", response.status);
  }
  return data;
}
function query(params) {
  return Object.keys(params).map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(params[key] ?? "")).join("&");
}
async function fetchState(sessionId, init) {
  try {
    const data = await request("GET", "/api/learnharness/state?" + query({ sessionId }), void 0, init);
    return data.state ?? null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
function submitAnswer(sessionId, input) {
  return request("POST", "/api/learnharness/answer", { sessionId, ...input });
}
function saveSettings(sessionId, patch) {
  return request("POST", "/api/learnharness/settings", { sessionId, ...patch });
}
function practiceSubmit(sessionId, text, kind) {
  return request("POST", "/api/learnharness/practice/submit", { sessionId, text, ...kind ? { kind } : {} });
}
function practiceDismiss(sessionId) {
  return request("POST", "/api/learnharness/practice/dismiss", { sessionId, confirm: true });
}
async function fetchGraph() {
  const data = await request("GET", "/api/learnharness/graph");
  return data.graph && typeof data.graph === "object" ? data.graph : {};
}
function extractGraph(sessionId) {
  return request("POST", "/api/learnharness/graph/extract", { sessionId });
}
async function fetchPrompts(sessionId) {
  const data = await request("GET", "/api/learnharness/prompts?" + query({ sessionId }));
  return Array.isArray(data.segments) ? data.segments : [];
}
function savePrompt(sessionId, body) {
  return request("POST", "/api/learnharness/prompts", { sessionId, ...body });
}
function artifactUrl(sessionId, artifactId) {
  return apiUrl("/api/learnharness/artifact?" + query({ sessionId, artifactId }));
}
function graphExtractSummary(data) {
  if (typeof data.summary === "string" && data.summary.trim()) return data.summary.trim();
  const numbers = (keys) => keys.filter((k) => typeof data[k] === "number").map((k) => k + ": " + String(data[k]));
  const parts = numbers(["nodesAdded", "nodesLinked", "chainsAdded", "chainsLinked", "nodes", "chains"]);
  return parts.length ? parts.join("\uFF0C") : "";
}

// src/client/state-store.ts
var INITIAL = { status: "loading", state: null, error: null, lastUpdatedAt: null, refreshing: false };
var POLL_MS = 2500;
var IDLE_POLL_MS = 5e3;
function documentVisible() {
  return typeof document === "undefined" || document.visibilityState !== "hidden";
}
var SessionStateStore = class {
  sessionId;
  snapshot = INITIAL;
  listeners = /* @__PURE__ */ new Set();
  timer = null;
  inFlight = null;
  onVisibility = () => {
    if (documentVisible()) void this.refresh(true);
  };
  constructor(sessionId) {
    this.sessionId = sessionId;
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener) => {
    this.listeners.add(listener);
    if (this.listeners.size === 1) this.start();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) this.stop();
    };
  };
  start() {
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", this.onVisibility);
    void this.refresh(true);
  }
  stop() {
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", this.onVisibility);
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
  schedule() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.listeners.size === 0) return;
    const delay = this.snapshot.status === "ready" ? POLL_MS : IDLE_POLL_MS;
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.listeners.size === 0) return;
      if (!documentVisible()) {
        this.schedule();
        return;
      }
      void this.refresh(true);
    }, delay);
  }
  publish(patch) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of Array.from(this.listeners)) {
      try {
        listener();
      } catch (error) {
        try {
          console.error("[learnharness-dsh] state listener failed:", error);
        } catch {
        }
      }
    }
  }
  /** Apply an authoritative state object returned by a POST response. */
  applyState(state) {
    if (!state) return;
    this.publish({ status: "ready", state, error: null, lastUpdatedAt: Date.now() });
  }
  /** Fetch now. Concurrent calls share the in-flight request. */
  refresh(silent = false) {
    if (this.inFlight) return this.inFlight;
    if (silent && !documentVisible()) {
      this.schedule();
      return Promise.resolve();
    }
    this.inFlight = this.run();
    return this.inFlight;
  }
  async run() {
    this.publish({ refreshing: true });
    try {
      const state = await fetchState(this.sessionId);
      if (state === null) {
        this.publish({ status: "empty", state: null, error: null, refreshing: false });
      } else {
        this.publish({ status: "ready", state, error: null, refreshing: false, lastUpdatedAt: Date.now() });
      }
    } catch (error) {
      const message = errorMessage(error);
      if (this.snapshot.state) this.publish({ refreshing: false, error: message });
      else this.publish({ status: "error", error: message, refreshing: false });
    } finally {
      this.inFlight = null;
      this.schedule();
    }
  }
};
var stores = /* @__PURE__ */ new Map();
function getStateStore(sessionId) {
  let store = stores.get(sessionId);
  if (!store) {
    store = new SessionStateStore(sessionId);
    stores.set(sessionId, store);
  }
  return store;
}
var NOOP_SUBSCRIBE = () => () => {
};
var getInitialSnapshot = () => INITIAL;
function useSessionState(sessionId) {
  const id = typeof sessionId === "string" ? sessionId : "";
  const store = React.useMemo(() => id ? getStateStore(id) : null, [id]);
  const snapshot = React.useSyncExternalStore(
    store ? store.subscribe : NOOP_SUBSCRIBE,
    store ? store.getSnapshot : getInitialSnapshot,
    store ? store.getSnapshot : getInitialSnapshot
  );
  return { snapshot, store };
}

// src/client/AnswerForm.tsx
var CONFIDENCE_STOPS = [0, 30, 50, 70, 90, 100];
var DEFAULT_CONFIDENCE_INDEX = 2;
var fieldsetStyle = { border: "none", padding: 0, margin: 0, minWidth: 0 };
var legendStyle = { padding: 0, fontSize: 12, fontWeight: 600, color: T.text2, marginBottom: 6 };
var helpTextStyle = { fontSize: 11.5, color: T.text3, lineHeight: 1.5 };
function QuestionPrompt(props) {
  const q = props.question;
  const context = typeof q.context === "string" ? q.context : "";
  const questionText = typeof q.question === "string" && q.question.length > 0 ? q.question : "\uFF08\u9898\u76EE\u6587\u672C\u7F3A\u5931\uFF09";
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 } },
    context ? h("div", {
      style: {
        padding: "8px 10px",
        borderRadius: 8,
        borderLeft: "3px solid " + T.border,
        background: T.codeBg,
        color: T.text2,
        fontSize: 12.5,
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        maxHeight: 200,
        overflow: "auto"
      }
    }, context) : null,
    h("div", {
      style: {
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        color: T.text,
        fontSize: props.compact ? 13 : 15,
        fontWeight: props.compact ? 500 : 600,
        lineHeight: 1.55
      }
    }, questionText)
  );
}
function OptionInput(props) {
  return h(
    "label",
    {
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "8px 10px",
        borderRadius: 8,
        border: "1px solid " + (props.checked ? T.accent : T.border),
        background: props.checked ? T.ghostActive : T.bg,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.75 : 1,
        minWidth: 0,
        boxSizing: "border-box"
      }
    },
    h("input", {
      type: props.type,
      name: props.name,
      value: props.value,
      checked: props.checked,
      disabled: props.disabled,
      onChange: (event) => props.onChange(event.target.checked),
      style: { margin: "2px 0 0", accentColor: T.accent, flex: "0 0 auto", cursor: props.disabled ? "not-allowed" : "pointer" }
    }),
    h(
      "span",
      { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
      h("span", { style: { fontSize: 13.5, lineHeight: 1.5, color: T.text, whiteSpace: "pre-wrap", wordBreak: "break-word" } }, props.label),
      props.description ? h("span", { style: { fontSize: 12, lineHeight: 1.5, color: T.text3, whiteSpace: "pre-wrap", wordBreak: "break-word" } }, props.description) : null
    )
  );
}
function QuestionForm(props) {
  const { pending, submitting, error, onSubmit, onSkip } = props;
  const q = pending && pending.question && typeof pending.question === "object" ? pending.question : { id: "", kind: "ask", question: "", mode: "text", options: [] };
  const kind = q.kind === "quiz" || q.kind === "explain" ? q.kind : "ask";
  const rawOptions = Array.isArray(q.options) ? q.options : [];
  const options = rawOptions.filter((o) => o && (typeof o.label === "string" || typeof o.value === "string")).map((o, i) => {
    const label = typeof o.label === "string" && o.label.length > 0 ? o.label : String(o.value ?? "\u9009\u9879 " + (i + 1));
    const value = typeof o.value === "string" && o.value.length > 0 ? o.value : label;
    return { label, value, description: typeof o.description === "string" ? o.description : "" };
  });
  const isMulti = q.mode === "multi-select";
  const isTextAsk = kind === "ask" && (q.mode === "text" || options.length === 0);
  const hasThinking = kind === "quiz" || kind === "explain";
  const uid = React.useId();
  const [selected, setSelected] = React.useState([]);
  const [text, setText] = React.useState("");
  const [other, setOther] = React.useState("");
  const [thinking, setThinking] = React.useState("");
  const [confidenceIndex, setConfidenceIndex] = React.useState(DEFAULT_CONFIDENCE_INDEX);
  const [localError, setLocalError] = React.useState(null);
  function toggle(value, checked) {
    setLocalError(null);
    setSelected((previous) => {
      if (isMulti) {
        if (checked) return previous.includes(value) ? previous : previous.concat([value]);
        return previous.filter((entry) => entry !== value);
      }
      return checked ? [value] : previous;
    });
  }
  function selectedValues() {
    return options.filter((option) => selected.includes(option.value)).map((option) => option.value);
  }
  function withThinking(payload) {
    const value = thinking.trim();
    if (value) payload.thinking = value;
    return payload;
  }
  function handleQuiz() {
    const values = selectedValues();
    if (isMulti ? values.length === 0 : values.length !== 1) {
      setLocalError(isMulti ? "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u9009\u9879\uFF08\u6216\u70B9\u51FB\u201C\u6211\u4E0D\u77E5\u9053\u201D\uFF09\u3002" : "\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A\u9009\u9879\uFF08\u6216\u70B9\u51FB\u201C\u6211\u4E0D\u77E5\u9053\u201D\uFF09\u3002");
      return;
    }
    const payload = { values, confidence: CONFIDENCE_STOPS[confidenceIndex] ?? 50 };
    onSubmit(withThinking(payload));
  }
  function handleExplain() {
    const value = text.trim();
    if (!value) {
      setLocalError("\u8BF7\u5148\u5199\u4E0B\u4F60\u7684\u89E3\u91CA\uFF08\u6216\u70B9\u51FB\u201C\u6211\u4E0D\u77E5\u9053\u201D\uFF09\u3002");
      return;
    }
    const payload = { text: value };
    onSubmit(withThinking(payload));
  }
  function handleAsk() {
    const payload = {};
    if (isTextAsk) {
      const value = text.trim();
      if (!value) {
        setLocalError(other.trim() ? "\u8BF7\u5148\u586B\u5199\u4E0A\u9762\u7684\u56DE\u7B54\uFF1BOther \u662F\u8865\u5145\u8BF4\u660E\u3002" : "\u8BF7\u5148\u5199\u4E0B\u4F60\u7684\u56DE\u7B54\uFF08\u6216\u70B9\u51FB\u201C\u8DF3\u8FC7\u201D\uFF09\u3002");
        return;
      }
      payload.text = value;
      if (other.trim()) payload.other = other.trim();
    } else {
      const values = selectedValues();
      if (values.length === 0 && !other.trim()) {
        setLocalError("\u8BF7\u9009\u62E9\u4E00\u4E2A\u9009\u9879\uFF0C\u6216\u5728 Other \u4E2D\u586B\u5199\u4F60\u7684\u56DE\u7B54\uFF08\u4E5F\u53EF\u4EE5\u70B9\u51FB\u201C\u8DF3\u8FC7\u201D\uFF09\u3002");
        return;
      }
      if (values.length > 0) payload.values = values;
      if (other.trim()) payload.other = other.trim();
    }
    onSubmit(payload);
  }
  function handleDontKnow() {
    setLocalError(null);
    onSubmit(withThinking({ dontKnow: true }));
  }
  const optionsFieldset = options.length > 0 ? h(
    "fieldset",
    { style: fieldsetStyle },
    h("legend", { style: legendStyle }, kind === "ask" ? isMulti ? "\u9009\u62E9\u56DE\u7B54\uFF08\u53EF\u591A\u9009\uFF09" : "\u9009\u62E9\u56DE\u7B54" : isMulti ? "\u9009\u62E9\u7B54\u6848\uFF08\u53EF\u591A\u9009\uFF09" : "\u9009\u62E9\u7B54\u6848"),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 6 } },
      options.map((option, index) => h(OptionInput, {
        key: option.value + ":" + index,
        type: isMulti ? "checkbox" : "radio",
        name: uid + "-option",
        value: option.value,
        checked: selected.includes(option.value),
        disabled: submitting,
        label: option.label,
        description: option.description || void 0,
        onChange: (checked) => toggle(option.value, checked)
      }))
    )
  ) : null;
  const thinkingField = hasThinking ? h(
    "div",
    null,
    h("label", { htmlFor: uid + "-thinking", style: labelStyle }, "\u601D\u8DEF\uFF08\u9009\u586B\uFF09"),
    h("textarea", {
      id: uid + "-thinking",
      value: thinking,
      disabled: submitting,
      onChange: (event) => setThinking(event.target.value),
      rows: 2,
      placeholder: "\u5199\u4E0B\u4F60\u7684\u601D\u8003\u8FC7\u7A0B\uFF08\u9009\u586B\uFF09",
      style: { ...textareaStyle, minHeight: 54 }
    })
  ) : null;
  const confidence = CONFIDENCE_STOPS[confidenceIndex] ?? 50;
  const confidenceField = kind === "quiz" ? h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 4,
        padding: "8px 10px",
        borderRadius: 8,
        background: T.base,
        border: "1px solid " + T.borderSoft
      }
    },
    h(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 } },
      h("label", { htmlFor: uid + "-confidence", style: { ...labelStyle, marginBottom: 0 } }, "\u4FE1\u5FC3\uFF1A\u4F60\u8BA4\u4E3A\u81EA\u5DF1\u7B54\u5BF9\u7684\u6982\u7387"),
      h("span", { style: { fontWeight: 650, fontSize: 13, color: T.accent } }, confidence + "%")
    ),
    h("input", {
      id: uid + "-confidence",
      type: "range",
      min: 0,
      max: CONFIDENCE_STOPS.length - 1,
      step: 1,
      value: confidenceIndex,
      disabled: submitting,
      onChange: (event) => setConfidenceIndex(Number(event.target.value)),
      style: { width: "100%", accentColor: T.accent, cursor: submitting ? "not-allowed" : "pointer", margin: "2px 0" }
    }),
    h(
      "div",
      { style: { display: "flex", justifyContent: "space-between", fontSize: 11, color: T.text3 } },
      CONFIDENCE_STOPS.map((stop, index) => h("span", { key: index }, stop + "%"))
    ),
    kind === "quiz" ? h("div", { style: helpTextStyle }, "\u9009\u62E9\u201C\u6211\u4E0D\u77E5\u9053\u201D\u65F6\u4E0D\u4F1A\u63D0\u4EA4\u4FE1\u5FC3\u503C\u3002") : null
  ) : null;
  const textField = kind === "explain" ? h(
    "div",
    null,
    h("label", { htmlFor: uid + "-text", style: labelStyle }, "\u4F60\u7684\u89E3\u91CA"),
    h("textarea", {
      id: uid + "-text",
      value: text,
      disabled: submitting,
      onChange: (event) => setText(event.target.value),
      rows: 4,
      placeholder: "\u7528\u81EA\u5DF1\u7684\u8BDD\u5199\u4E0B\u4F60\u7684\u89E3\u91CA\u2026",
      style: textareaStyle
    })
  ) : kind === "ask" && isTextAsk ? h(
    "div",
    null,
    h("label", { htmlFor: uid + "-text", style: labelStyle }, "\u4F60\u7684\u56DE\u7B54"),
    h("textarea", {
      id: uid + "-text",
      value: text,
      disabled: submitting,
      onChange: (event) => setText(event.target.value),
      rows: 3,
      placeholder: "\u5199\u4E0B\u4F60\u7684\u56DE\u7B54\u2026",
      style: textareaStyle
    })
  ) : null;
  const otherField = kind === "ask" ? h(
    "div",
    null,
    h("label", { htmlFor: uid + "-other", style: labelStyle }, "Other\uFF08\u5176\u4ED6\uFF0C\u8BF7\u586B\u5199\uFF09"),
    h("textarea", {
      id: uid + "-other",
      value: other,
      disabled: submitting,
      onChange: (event) => setOther(event.target.value),
      rows: 2,
      placeholder: isTextAsk ? "\u5176\u4ED6\u8865\u5145\uFF08\u9009\u586B\uFF09" : "\u6CA1\u6709\u5408\u9002\u7684\u9009\u9879\uFF1F\u5728\u8FD9\u91CC\u5199\u4E0B\u4F60\u7684\u56DE\u7B54",
      style: { ...textareaStyle, minHeight: 52 }
    })
  ) : null;
  const primaryLabel = submitting ? "\u63D0\u4EA4\u4E2D\u2026" : kind === "quiz" ? "\u63D0\u4EA4\u7B54\u6848" : kind === "explain" ? "\u63D0\u4EA4\u89E3\u91CA" : "\u63D0\u4EA4\u56DE\u7B54";
  const primaryAction = kind === "quiz" ? handleQuiz : kind === "explain" ? handleExplain : handleAsk;
  const secondaryLabel = kind === "ask" ? "\u8DF3\u8FC7" : "\u6211\u4E0D\u77E5\u9053";
  const secondaryAction = kind === "ask" ? onSkip ?? (() => {
  }) : handleDontKnow;
  const shownError = localError ?? error;
  const actionFooterStyle = {
    ...props.stickyActions === false ? {} : { position: "sticky", bottom: 0, zIndex: 1, background: T.card },
    display: "flex",
    flexDirection: "column",
    gap: 8,
    paddingTop: 8,
    borderTop: "1px solid " + T.borderSoft
  };
  return h(
    "div",
    { "aria-busy": submitting, style: { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } },
    h(QuestionPrompt, { question: q }),
    kind === "quiz" ? optionsFieldset ?? h("div", { style: { fontSize: 12.5, color: T.text3 } }, "\u8FD9\u9053\u9898\u6CA1\u6709\u63D0\u4F9B\u53EF\u9009\u9879\u3002") : kind === "ask" && !isTextAsk ? optionsFieldset : null,
    textField,
    otherField,
    thinkingField,
    confidenceField,
    h(
      "div",
      { style: actionFooterStyle },
      shownError ? h("div", { role: "alert", style: { color: T.error, fontSize: 12.5, lineHeight: 1.55, wordBreak: "break-word" } }, shownError) : null,
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
        h(Button, { variant: "primary", disabled: submitting, onClick: primaryAction }, primaryLabel),
        h(Button, { variant: "secondary", disabled: submitting, onClick: secondaryAction }, secondaryLabel),
        submitting ? h("span", { role: "status", style: { fontSize: 12, color: T.text3 } }, "\u6B63\u5728\u63D0\u4EA4\u2026") : null
      )
    )
  );
}

// src/client/answer-status.ts
var ANSWER_STATUS_ORDER = ["pending", "correct", "wrong", "dont-know", "skipped", "ungraded", "unanswered"];
var STATUS = {
  pending: { key: "pending", label: "\u5F85\u4F5C\u7B54", tone: "info" },
  unanswered: { key: "unanswered", label: "\u672A\u4F5C\u7B54", tone: "neutral" },
  correct: { key: "correct", label: "\u6B63\u786E", tone: "success" },
  wrong: { key: "wrong", label: "\u9519\u8BEF", tone: "error" },
  "dont-know": { key: "dont-know", label: "\u6211\u4E0D\u77E5\u9053", tone: "warn" },
  skipped: { key: "skipped", label: "\u5DF2\u8DF3\u8FC7", tone: "neutral" },
  ungraded: { key: "ungraded", label: "\u672A\u8BC4\u5206", tone: "neutral" }
};
var ANSWER_STATUS_META = STATUS;
function answerStatus(record, pendingCallId) {
  const answer = record && record.answer;
  if (!answer) {
    return pendingCallId && record && record.callId === pendingCallId ? STATUS.pending : STATUS.unanswered;
  }
  if (answer.dismissed) return STATUS.skipped;
  if (answer.dontKnow) return STATUS["dont-know"];
  if (answer.correct === true) return STATUS.correct;
  if (answer.correct === false) return STATUS.wrong;
  return STATUS.ungraded;
}
function summarizeAnswers(records, pendingCallId) {
  const counts = { all: 0, pending: 0, unanswered: 0, correct: 0, wrong: 0, "dont-know": 0, skipped: 0, ungraded: 0 };
  for (const record of Array.isArray(records) ? records : []) {
    counts.all++;
    counts[answerStatus(record, pendingCallId).key]++;
  }
  return counts;
}
function filterAnswerRecords(records, filter, pendingCallId) {
  const list = Array.isArray(records) ? records : [];
  return filter === "all" ? list.slice() : list.filter((record) => answerStatus(record, pendingCallId).key === filter);
}

// src/client/AnswerReveal.tsx
function verdictOf(answer) {
  if (!answer) return { label: "\u672A\u4F5C\u7B54", tone: "neutral" };
  if (answer.dismissed) return { label: "\u5DF2\u8DF3\u8FC7", tone: "neutral" };
  if (answer.dontKnow) return { label: "\u6211\u4E0D\u77E5\u9053", tone: "warn" };
  if (answer.correct === true) return { label: "\u6B63\u786E", tone: "success" };
  if (answer.correct === false) return { label: "\u9519\u8BEF", tone: "error" };
  return { label: "\u672A\u8BC4\u5206", tone: "neutral" };
}
function LabeledText(props) {
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
    h("div", { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label),
    h("div", {
      style: {
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        fontSize: 13,
        lineHeight: 1.6,
        color: T.text,
        padding: "8px 10px",
        borderRadius: 8,
        background: props.accent ? T.codeBg : T.base,
        border: "1px solid " + T.borderSoft,
        maxHeight: 320,
        overflow: "auto"
      }
    }, props.text)
  );
}
function AnswerReveal(props) {
  const { question, answer } = props;
  const verdict = verdictOf(answer);
  const kind = typeof answer.kind === "string" && answer.kind ? answer.kind : question.kind || "ask";
  const answers = Array.isArray(answer.answers) ? answer.answers : [];
  const optionList = Array.isArray(answer.options) && answer.options.length > 0 ? answer.options.map((option, i) => ({
    index: typeof option.index === "number" && option.index > 0 ? option.index : i + 1,
    label: typeof option.label === "string" ? option.label : String(option.label ?? "")
  })) : Array.isArray(question.options) ? question.options.map((option, i) => ({ index: i + 1, label: String(option.label ?? option.value ?? "") })) : [];
  const correctIndices = Array.isArray(answer.correctIndices) ? answer.correctIndices : null;
  const selectedIndices = new Set(answers.map((item) => item.index).filter((index) => typeof index === "number"));
  const selectedLines = answers.map((item, i) => {
    const index = typeof item.index === "number" && item.index > 0 ? item.index : i + 1;
    const label = typeof item.label === "string" && item.label ? item.label : typeof item.value === "string" ? item.value : "\uFF08\u9009\u9879\uFF09";
    return { index, label };
  });
  const confidence = typeof answer.confidence === "number" && Number.isFinite(answer.confidence) ? Math.round(answer.confidence) : null;
  const blocks = [];
  blocks.push(h(
    "div",
    { key: "head", style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
    h(Badge, { tone: verdict.tone }, verdict.label),
    confidence !== null ? h(Badge, { tone: "neutral" }, "\u4FE1\u5FC3 " + confidence + "%") : null,
    answer.questionType === "predict" ? h(Badge, { tone: "neutral" }, "\u9884\u6D4B") : null,
    answer.questionType === "check" ? h(Badge, { tone: "neutral" }, "\u68C0\u9A8C") : null,
    answer.answeredAt ? h("span", { style: { marginLeft: "auto", fontSize: 11.5, color: T.text3 } }, formatClock(answer.answeredAt)) : null
  ));
  if (kind === "quiz" && optionList.length > 0 && correctIndices !== null) {
    const correctSet = new Set(correctIndices);
    blocks.push(h(
      "div",
      { key: "options", style: { display: "flex", flexDirection: "column", gap: 5 } },
      optionList.map((option) => {
        const isCorrect = correctSet.has(option.index);
        const isSelected = selectedIndices.has(option.index);
        const rowStyle = {
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          padding: "6px 9px",
          borderRadius: 8,
          minWidth: 0,
          border: "1px solid " + (isCorrect ? T.success : isSelected ? T.error : T.borderSoft),
          background: isCorrect ? T.successBg : isSelected ? T.errorBg : T.bg
        };
        return h(
          "div",
          { key: option.index, style: rowStyle },
          h("span", { style: { flex: "0 0 auto", fontWeight: 650, fontSize: 12.5, color: T.text2, minWidth: 14 } }, optionLetter(option.index)),
          h("span", { style: { flex: "1 1 auto", minWidth: 0, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 13, lineHeight: 1.5, color: T.text } }, option.label),
          isSelected ? h(Badge, { key: "s", tone: isCorrect ? "success" : "error" }, isCorrect ? "\u4F60\u7684\u9009\u62E9 \u2713" : "\u4F60\u7684\u9009\u62E9") : null,
          isCorrect && !isSelected ? h(Badge, { key: "c", tone: "success" }, "\u6B63\u786E\u7B54\u6848") : null
        );
      })
    ));
  } else if (selectedLines.length > 0) {
    blocks.push(h(
      "div",
      { key: "selection", style: { display: "flex", flexWrap: "wrap", gap: 6 } },
      selectedLines.map((line, i) => h("span", {
        key: i,
        style: {
          display: "inline-flex",
          alignItems: "flex-start",
          gap: 4,
          padding: "4px 8px",
          borderRadius: 8,
          background: T.base,
          border: "1px solid " + T.borderSoft,
          fontSize: 12.5,
          lineHeight: 1.5,
          color: T.text,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          maxWidth: "100%"
        }
      }, optionLetter(line.index) + ". " + line.label))
    ));
  }
  if (typeof answer.other === "string" && answer.other) {
    blocks.push(h(LabeledText, { key: "other", label: "Other \u56DE\u7B54", text: answer.other }));
  }
  if (typeof answer.text === "string" && answer.text) {
    blocks.push(h(LabeledText, { key: "text", label: kind === "explain" ? "\u6211\u7684\u89E3\u91CA" : "\u6211\u7684\u56DE\u7B54", text: answer.text }));
  }
  if (answer.dismissed) {
    blocks.push(h("div", { key: "dismissed", style: { fontSize: 12.5, color: T.text2 } }, "\u5DF2\u8DF3\u8FC7\u672C\u9898\uFF0C\u6CA1\u6709\u63D0\u4EA4\u4F5C\u7B54\u3002"));
  } else if (answer.dontKnow) {
    blocks.push(h("div", { key: "dontknow", style: { fontSize: 12.5, color: T.text2 } }, "\u6211\u9009\u62E9\u4E86\u201C\u6211\u4E0D\u77E5\u9053\u201D\uFF0C\u6CA1\u6709\u7ED9\u51FA\u7B54\u6848\u3002"));
  }
  if (typeof answer.committed === "string" && answer.committed.trim()) {
    blocks.push(h(LabeledText, { key: "committed", label: "\u53C2\u8003\u7B54\u6848", text: answer.committed, accent: true }));
  }
  if (typeof answer.explanation === "string" && answer.explanation.trim()) {
    blocks.push(h(LabeledText, { key: "explanation", label: "\u89E3\u6790", text: answer.explanation, accent: true }));
  }
  const thinking = typeof answer.thinking === "string" && answer.thinking ? answer.thinking : typeof answer.note === "string" && answer.note ? answer.note : "";
  if (thinking) blocks.push(h(LabeledText, { key: "thinking", label: "\u6211\u7684\u601D\u8DEF", text: thinking }));
  if (typeof answer.readingThinking === "string" && answer.readingThinking.trim()) {
    blocks.push(h(LabeledText, { key: "reading", label: "\u9605\u8BFB\u65F6\u7684\u601D\u8003", text: answer.readingThinking }));
  }
  return h("div", { style: { display: "flex", flexDirection: "column", gap: 10, minWidth: 0 } }, blocks);
}
function HistoryItem(props) {
  const { record, waiting } = props;
  const [open, setOpen] = React.useState(props.defaultOpen);
  const answer = record.answer;
  const q = record.question && typeof record.question === "object" ? record.question : { id: record.questionId || "", kind: "ask", question: "", mode: "text", options: [] };
  const status = answerStatus(record, waiting ? record.callId : null);
  const verdictTone = status.tone;
  const verdictLabel = status.label;
  const questionText = typeof q.question === "string" && q.question ? q.question : "\uFF08\u9898\u76EE\u6587\u672C\u7F3A\u5931\uFF09";
  const summaryStyle = {
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    fontSize: 13,
    lineHeight: 1.5,
    color: T.text,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word"
  };
  return h(
    "div",
    {
      style: { boxSizing: "border-box", border: "1px solid " + T.border, borderRadius: 10, background: T.card, overflow: "hidden", minWidth: 0 }
    },
    h(
      "button",
      {
        type: "button",
        "aria-expanded": open,
        onClick: () => setOpen((value) => !value),
        style: {
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          width: "100%",
          boxSizing: "border-box",
          textAlign: "left",
          background: "transparent",
          border: "none",
          padding: "10px 12px",
          cursor: "pointer",
          color: "inherit",
          font: "inherit",
          minWidth: 0
        }
      },
      h("span", { "aria-hidden": true, style: { flex: "0 0 auto", color: T.text3, fontSize: 12, lineHeight: "20px", width: 10 } }, open ? "\u25BE" : "\u25B8"),
      h(
        "span",
        { style: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 } },
        h(
          "span",
          { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
          h(Badge, { tone: verdictTone }, verdictLabel),
          h(Badge, { tone: "neutral" }, kindLabel(record.tool, q.kind)),
          h("span", { style: { fontSize: 11.5, color: T.text3, marginLeft: "auto", whiteSpace: "nowrap" } }, formatClock(record.answeredAt ?? record.askedAt))
        ),
        h("span", { style: summaryStyle }, questionText)
      )
    ),
    open ? h(
      "div",
      { style: { padding: "0 12px 12px 30px", display: "flex", flexDirection: "column", gap: 10, minWidth: 0 } },
      h(QuestionPrompt, { question: q, compact: true }),
      answer ? h(AnswerReveal, { question: q, answer }) : h(
        "div",
        { style: { fontSize: 12.5, lineHeight: 1.6, color: T.text2 } },
        waiting ? "\u8FD9\u9053\u9898\u6B63\u5728\u7B49\u5F85\u4F5C\u7B54\uFF1A\u8BF7\u5728\u8F93\u5165\u533A\u7684\u300C\u5F85\u4F5C\u7B54\u300D\u5361\u7247\u4E2D\u5B8C\u6210\u3002" : "\u8FD9\u9053\u9898\u6CA1\u6709\u8BB0\u5F55\u5230\u4F5C\u7B54\u3002"
      )
    ) : null
  );
}
function HistoryPanel(props) {
  const records = Array.isArray(props.questions) ? props.questions : [];
  const sorted = React.useMemo(() => records.map((record, index) => ({ record, index })).sort((a, b) => {
    const ta = timeValue(a.record.answeredAt ?? a.record.askedAt);
    const tb = timeValue(b.record.answeredAt ?? b.record.askedAt);
    const va = Number.isFinite(ta) ? ta : 0;
    const vb = Number.isFinite(tb) ? tb : 0;
    if (vb !== va) return vb - va;
    return b.index - a.index;
  }).map((entry) => entry.record), [records]);
  if (sorted.length === 0) {
    return h(
      "div",
      { style: { fontSize: 12.5, color: T.text3, lineHeight: 1.6, padding: "2px 0" } },
      "\u8FD8\u6CA1\u6709\u7B54\u9898\u8BB0\u5F55\u3002\u8001\u5E08\u53D1\u9001\u9898\u5361\u540E\uFF0C\u4F60\u7684\u4F5C\u7B54\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002"
    );
  }
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 8 } },
    sorted.map((record, index) => h(HistoryItem, {
      key: record.callId || record.questionId || String(index),
      record,
      defaultOpen: index === 0,
      waiting: !record.answer && !!props.pendingCallId && record.callId === props.pendingCallId
    }))
  );
}

// src/client/PlanGraph.tsx
var NODE_W = 208;
var COL_GAP = 64;
var ROW_GAP = 14;
var LINE_H = 18;
var ID_LINE_H = 16;
var PAD_Y = 9;
var MAX_TITLE_LINES = 4;
var MAX_UNITS = 25;
var smallStyle = { fontSize: 12, lineHeight: 1.55, color: T.text2, wordBreak: "break-word" };
var compactButton = { padding: "3px 10px", fontSize: 12 };
function textUnits(text) {
  let units = 0;
  for (const ch of text) units += /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch) ? 2 : 1;
  return units;
}
function estimateLines(text) {
  let lines = 0;
  for (const line of String(text ?? "").split(/\r?\n/)) {
    lines += Math.max(1, Math.ceil(textUnits(line) / MAX_UNITS));
  }
  return Math.max(1, Math.min(MAX_TITLE_LINES, lines));
}
function computeLayout(plan) {
  const rawNodes = Array.isArray(plan && plan.nodes) ? plan.nodes : [];
  const rawEdges = Array.isArray(plan && plan.edges) ? plan.edges : [];
  const seen = /* @__PURE__ */ new Set();
  const titles = /* @__PURE__ */ new Map();
  const order = [];
  for (const node of rawNodes) {
    if (!node || typeof node.id !== "string" || !node.id) continue;
    if (seen.has(node.id)) continue;
    seen.add(node.id);
    order.push(node.id);
    titles.set(node.id, typeof node.title === "string" && node.title.trim() ? node.title : node.id);
  }
  const edges = [];
  const seenEdges = /* @__PURE__ */ new Set();
  for (const edge of rawEdges) {
    if (!edge || typeof edge.from !== "string" || typeof edge.to !== "string") continue;
    if (!seen.has(edge.from) || !seen.has(edge.to) || edge.from === edge.to) continue;
    const key = edge.from + " -> " + edge.to;
    if (seenEdges.has(key)) continue;
    seenEdges.add(key);
    edges.push({ from: edge.from, to: edge.to });
  }
  const indegree = /* @__PURE__ */ new Map();
  const outgoing = /* @__PURE__ */ new Map();
  for (const id of order) indegree.set(id, 0);
  for (const edge of edges) {
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
    const list = outgoing.get(edge.from);
    if (list) list.push(edge.to);
    else outgoing.set(edge.from, [edge.to]);
  }
  const layerOf = /* @__PURE__ */ new Map();
  const queue = [];
  for (const id of order) {
    if ((indegree.get(id) ?? 0) === 0) {
      layerOf.set(id, 0);
      queue.push(id);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const id = queue[head++];
    const base = layerOf.get(id) ?? 0;
    for (const target of outgoing.get(id) ?? []) {
      const current = layerOf.get(target);
      if (current === void 0 || current < base + 1) layerOf.set(target, base + 1);
      const remaining = (indegree.get(target) ?? 0) - 1;
      indegree.set(target, remaining);
      if (remaining === 0) queue.push(target);
    }
  }
  let maxLayer = 0;
  for (const layer of layerOf.values()) if (layer > maxLayer) maxLayer = layer;
  let hasCycle = false;
  const cycleLayer = maxLayer + 1;
  for (const id of order) {
    if (!layerOf.has(id)) {
      layerOf.set(id, cycleLayer);
      hasCycle = true;
    }
  }
  const usedLayers = Array.from(new Set(Array.from(layerOf.values()))).sort((a, b) => a - b);
  const columnOf = /* @__PURE__ */ new Map();
  usedLayers.forEach((layer, index) => columnOf.set(layer, index));
  const columns = usedLayers.map(() => []);
  for (const id of order) {
    const columnIndex = columnOf.get(layerOf.get(id) ?? 0) ?? 0;
    columns[columnIndex].push(id);
  }
  const lineCount = /* @__PURE__ */ new Map();
  for (const id of order) lineCount.set(id, estimateLines(titles.get(id) ?? id));
  const heightOf = (id) => PAD_Y * 2 + ID_LINE_H + (lineCount.get(id) ?? 1) * LINE_H;
  const columnHeights = columns.map((column) => column.reduce((sum, id) => sum + heightOf(id), 0) + ROW_GAP * Math.max(0, column.length - 1));
  const height = Math.max(40, ...columnHeights);
  const nodes = [];
  columns.forEach((column, columnIndex) => {
    let y = Math.max(0, (height - (columnHeights[columnIndex] ?? 0)) / 2);
    for (const id of column) {
      const nodeHeight = heightOf(id);
      nodes.push({
        id,
        title: titles.get(id) ?? id,
        x: columnIndex * (NODE_W + COL_GAP),
        y,
        w: NODE_W,
        h: nodeHeight,
        lines: lineCount.get(id) ?? 1
      });
      y += nodeHeight + ROW_GAP;
    }
  });
  const width = columns.length * NODE_W + Math.max(0, columns.length - 1) * COL_GAP;
  return { nodes, edges, width, height, hasCycle };
}
function PlanList(props) {
  const names = new Map(props.layout.nodes.map((node) => [node.id, node.title]));
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 8 } },
    props.layout.nodes.map((node) => {
      const incoming = props.layout.edges.filter((edge) => edge.to === node.id).map((edge) => edge.from);
      const outgoing = props.layout.edges.filter((edge) => edge.from === node.id).map((edge) => edge.to);
      return h(
        "div",
        {
          key: node.id,
          style: { padding: "8px 10px", borderRadius: 8, border: "1px solid " + T.borderSoft, background: T.bg, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }
        },
        h("div", { style: { fontSize: 13.5, fontWeight: 600, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word", color: T.text } }, node.title),
        h("div", { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: "break-all" } }, node.id),
        incoming.length > 0 ? h("div", { style: smallStyle }, "\u524D\u7F6E\uFF1A" + incoming.map((id) => names.get(id) ?? id).join("\u3001")) : null,
        outgoing.length > 0 ? h("div", { style: smallStyle }, "\u540E\u7EED\uFF1A" + outgoing.map((id) => names.get(id) ?? id).join("\u3001")) : null
      );
    })
  );
}
function PlanGraph(props) {
  const layout = React.useMemo(() => computeLayout(props.plan), [props.plan]);
  const [view, setView] = React.useState("graph");
  const rawId = React.useId();
  const markerId = "lh-arrow-" + rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (layout.nodes.length === 0) return null;
  const positions = new Map(layout.nodes.map((node) => [node.id, node]));
  const graphView = h(
    "div",
    { style: { overflowX: "auto", overflowY: "hidden", maxWidth: "100%", paddingBottom: 4 } },
    h(
      "div",
      { style: { position: "relative", width: layout.width, height: layout.height, minWidth: layout.width } },
      h(
        "svg",
        {
          width: layout.width,
          height: layout.height,
          viewBox: "0 0 " + layout.width + " " + layout.height,
          style: { position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" },
          "aria-hidden": true
        },
        h(
          "defs",
          null,
          h(
            "marker",
            { id: markerId, viewBox: "0 0 10 10", refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" },
            h("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: T.text3 })
          )
        ),
        layout.edges.map((edge, index) => {
          const source = positions.get(edge.from);
          const target = positions.get(edge.to);
          if (!source || !target) return null;
          const x1 = source.x + source.w;
          const y1 = source.y + source.h / 2;
          const x2 = target.x;
          const y2 = target.y + target.h / 2;
          const reach = Math.max(24, Math.abs(x2 - x1) / 2);
          const d = "M " + x1 + " " + y1 + " C " + (x1 + reach) + " " + y1 + ", " + (x2 - reach) + " " + y2 + ", " + x2 + " " + y2;
          return h("path", {
            key: index,
            d,
            fill: "none",
            stroke: T.text3,
            strokeWidth: 1.5,
            strokeLinecap: "round",
            markerEnd: "url(#" + markerId + ")",
            opacity: 0.85
          });
        })
      ),
      layout.nodes.map((node) => h(
        "div",
        {
          key: node.id,
          title: node.title,
          style: {
            position: "absolute",
            left: node.x,
            top: node.y,
            width: node.w,
            height: node.h,
            boxSizing: "border-box",
            padding: PAD_Y + "px 12px",
            borderRadius: 10,
            border: "1px solid " + T.border,
            background: T.bg,
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column"
          }
        },
        h("div", {
          style: {
            height: ID_LINE_H,
            lineHeight: ID_LINE_H + "px",
            fontFamily: MONO,
            fontSize: 10.5,
            color: T.text3,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }
        }, node.id),
        h("div", {
          style: {
            fontSize: 13,
            lineHeight: LINE_H + "px",
            fontWeight: 500,
            color: T.text,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            display: "-webkit-box",
            WebkitLineClamp: MAX_TITLE_LINES,
            WebkitBoxOrient: "vertical",
            overflow: "hidden"
          }
        }, node.title)
      ))
    )
  );
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 } },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h("span", { style: { fontSize: 12, color: T.text3 } }, layout.nodes.length + " \u4E2A\u8282\u70B9 \xB7 " + layout.edges.length + " \u6761\u4F9D\u8D56"),
      h(
        "div",
        { style: { marginLeft: "auto", display: "flex", gap: 6 } },
        h(Button, { variant: view === "graph" ? "primary" : "secondary", onClick: () => setView("graph"), style: compactButton }, "\u4F9D\u8D56\u56FE"),
        h(Button, { variant: view === "list" ? "primary" : "secondary", onClick: () => setView("list"), style: compactButton }, "\u5217\u8868")
      )
    ),
    view === "graph" ? graphView : h(PlanList, { layout }),
    layout.hasCycle ? h("div", { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, "\u68C0\u6D4B\u5230\u5FAA\u73AF\u4F9D\u8D56\uFF1A\u5FAA\u73AF\u4E2D\u7684\u8282\u70B9\u5DF2\u5F52\u5230\u540C\u4E00\u5217\u5C55\u793A\uFF0C\u8BF7\u7ED3\u5408\u5217\u8868\u89C6\u56FE\u9605\u8BFB\u3002") : null,
    view === "graph" ? h("div", { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, "\u7BAD\u5934\u4ECE\u5148\u4FEE\u8282\u70B9\u6307\u5411\u540E\u7EED\u8282\u70B9\uFF1B\u7A84\u7A97\u53E3\u53EF\u6A2A\u5411\u6EDA\u52A8\u67E5\u770B\u3002") : null
  );
}

// src/client/PracticePanel.tsx
var OUTCOME_LABELS = {
  solved: "\u5DF2\u72EC\u7ACB\u89E3\u51FA",
  solvedWithHints: "\u5728\u63D0\u793A\u4E0B\u89E3\u51FA",
  solved_with_hints: "\u5728\u63D0\u793A\u4E0B\u89E3\u51FA",
  dismissed: "\u5DF2\u653E\u5F03",
  notSolved: "\u672A\u89E3\u51FA",
  unsolved: "\u672A\u89E3\u51FA",
  revealed: "\u5DF2\u67E5\u770B\u53C2\u8003\u89E3\u7B54",
  partial: "\u90E8\u5206\u89E3\u51FA",
  failed: "\u672A\u89E3\u51FA"
};
function outcomeLabel(outcome) {
  if (typeof outcome !== "string" || !outcome) return "\u672A\u8BB0\u5F55";
  return OUTCOME_LABELS[outcome] ?? outcome;
}
function outcomeTone(outcome, dismissed) {
  const value = typeof outcome === "string" ? outcome : "";
  if (dismissed || value === "dismissed") return "neutral";
  if (value === "solved" || value === "solvedWithHints" || value === "solved_with_hints") return "success";
  return "warn";
}
var smallText = { fontSize: 12, lineHeight: 1.55, color: T.text3 };
var statementStyle = {
  whiteSpace: "pre-wrap",
  tabSize: 4,
  wordBreak: "break-word",
  fontSize: 14.5,
  lineHeight: 1.65,
  color: T.text,
  background: T.base,
  border: "1px solid " + T.borderSoft,
  borderRadius: 10,
  padding: "12px 14px",
  overflowX: "auto",
  maxWidth: "100%",
  boxSizing: "border-box"
};
var blockButtonStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: 8,
  width: "100%",
  boxSizing: "border-box",
  textAlign: "left",
  background: "transparent",
  border: "none",
  padding: "10px 12px",
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
  minWidth: 0
};
var summaryLineStyle = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  fontSize: 13,
  lineHeight: 1.5,
  color: T.text,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word"
};
function MetaCell(props) {
  return h(
    "div",
    {
      style: {
        padding: "6px 8px",
        borderRadius: 8,
        border: "1px solid " + T.borderSoft,
        background: T.base,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 2
      }
    },
    h("div", { style: { fontSize: 11, color: T.text3 } }, props.label),
    h("div", { style: { fontSize: 12.5, color: T.text, wordBreak: "break-word", whiteSpace: "pre-wrap" } }, props.value)
  );
}
function FieldBlock(props) {
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
    h("div", { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label),
    h("div", {
      style: {
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        fontSize: 13,
        lineHeight: 1.6,
        color: T.text,
        padding: "8px 10px",
        borderRadius: 8,
        background: T.codeBg,
        border: "1px solid " + T.borderSoft,
        maxHeight: 320,
        overflow: "auto"
      }
    }, props.children)
  );
}
function AttemptList(props) {
  const attempts = Array.isArray(props.attempts) ? props.attempts : [];
  if (attempts.length === 0) return h("div", { style: { fontSize: 12.5, color: T.text3, lineHeight: 1.6 } }, "\u8FD8\u6CA1\u6709\u63D0\u4EA4\u8FC7\u601D\u8DEF\u3002");
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
    h("div", { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, props.label + "\uFF08" + attempts.length + "\uFF09"),
    h(
      "ol",
      {
        style: {
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          maxHeight: 220,
          overflow: "auto"
        }
      },
      attempts.map((attempt, index) => h(
        "li",
        {
          key: index,
          style: { padding: "6px 9px", borderRadius: 8, background: T.base, border: "1px solid " + T.borderSoft, minWidth: 0 }
        },
        h(
          "div",
          { style: { fontSize: 11, color: T.text3, marginBottom: 2 } },
          "\u7B2C " + (index + 1) + " \u6B21" + (attempt.at ? " \xB7 " + formatClock(attempt.at) : "")
        ),
        h("div", {
          style: {
            fontSize: 12.5,
            lineHeight: 1.55,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            color: T.text,
            maxHeight: 120,
            overflow: "auto"
          }
        }, typeof attempt.text === "string" ? attempt.text : "")
      ))
    )
  );
}
function ConcludedCard(props) {
  const item = props.item || {};
  const [open, setOpen] = React.useState(!!props.defaultOpen);
  const outcome = typeof item.outcome === "string" ? item.outcome : "";
  const dismissed = item.dismissed === true || outcome === "dismissed";
  const verdict = typeof item.verdict === "string" ? item.verdict : "";
  const statement = typeof item.statement === "string" ? item.statement : "";
  const attempts = Array.isArray(item.attempts) ? item.attempts.filter((attempt) => attempt && typeof attempt.text === "string") : [];
  const solution = typeof item.modelSolution === "string" ? item.modelSolution : "";
  const label = outcomeLabel(outcome);
  const tone = outcomeTone(outcome, dismissed);
  const rung = item.rung === null || item.rung === void 0 || item.rung === "" ? "\u2014" : String(item.rung);
  const missClass = item.missClass === null || item.missClass === void 0 || item.missClass === "" ? "\u2014" : String(item.missClass);
  const retest = item.retest === true ? "\u662F" : item.retest === false ? "\u5426" : "\u2014";
  return h(
    "div",
    {
      style: { boxSizing: "border-box", border: "1px solid " + T.border, borderRadius: 10, background: T.card, overflow: "hidden", minWidth: 0 }
    },
    h(
      "button",
      { type: "button", "aria-expanded": open, onClick: () => setOpen((value) => !value), style: blockButtonStyle },
      h("span", { "aria-hidden": true, style: { flex: "0 0 auto", color: T.text3, fontSize: 12, lineHeight: "20px", width: 10 } }, open ? "\u25BE" : "\u25B8"),
      h(
        "span",
        { style: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 } },
        h(
          "span",
          { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
          h(Badge, { tone }, label),
          h("span", { style: { fontSize: 11.5, color: T.text3, marginLeft: "auto", whiteSpace: "nowrap" } }, formatClock(item.at))
        ),
        h("span", { style: summaryLineStyle }, statement || "\uFF08\u9898\u76EE\u6587\u672C\u7F3A\u5931\uFF09")
      )
    ),
    open ? h(
      "div",
      { style: { padding: "0 12px 12px 30px", display: "flex", flexDirection: "column", gap: 10, minWidth: 0 } },
      h(
        "div",
        { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 6 } },
        h(MetaCell, { label: "\u7ED3\u679C\uFF08outcome\uFF09", value: label + (outcome && label !== outcome ? " \xB7 " + outcome : "") }),
        h(MetaCell, { label: "\u63D0\u793A\u5C42\u7EA7\uFF08rung\uFF09", value: rung }),
        h(MetaCell, { label: "\u9519\u8BEF\u7C7B\u578B\uFF08missClass\uFF09", value: missClass }),
        h(MetaCell, { label: "\u662F\u5426\u91CD\u6D4B\uFF08retest\uFF09", value: retest })
      ),
      h(FieldBlock, { label: "\u5224\u5B9A\uFF08verdict\uFF09" }, verdict || "\u2014"),
      h(FieldBlock, { label: "\u9898\u76EE" }, statement || "\uFF08\u9898\u76EE\u6587\u672C\u7F3A\u5931\uFF09"),
      h(AttemptList, { attempts, label: "\u4F60\u5F53\u65F6\u63D0\u4EA4\u7684\u4F5C\u7B54" }),
      solution ? h(FieldBlock, { label: "\u53C2\u8003\u89E3\u7B54\uFF08modelSolution\uFF09" }, solution) : dismissed ? h("div", { style: smallText }, "\u672C\u9898\u5DF2\u653E\u5F03\uFF0C\u672A\u63D0\u4F9B\u53C2\u8003\u89E3\u7B54\u3002") : null
    ) : null
  );
}
function PracticePanel(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot, store } = useSessionState(sessionId);
  const state = snapshot.state;
  const practice = state && state.practice && typeof state.practice === "object" ? state.practice : null;
  const activeProblem = practice && practice.active && typeof practice.active === "object" ? practice.active : null;
  const problem = activeProblem && activeProblem.problem && typeof activeProblem.problem === "object" ? activeProblem.problem : null;
  const activeId = problem && typeof problem.id === "string" ? problem.id : "";
  const attempts = activeProblem && Array.isArray(activeProblem.attempts) ? activeProblem.attempts.filter((attempt) => attempt && typeof attempt.text === "string") : [];
  const rawConcluded = practice && Array.isArray(practice.concluded) ? practice.concluded : [];
  const sortedConcluded = React.useMemo(() => rawConcluded.filter((item) => !!item && typeof item === "object").map((item, index) => ({ item, index })).sort((a, b) => {
    const ta = timeValue(a.item.at);
    const tb = timeValue(b.item.at);
    const va = Number.isFinite(ta) ? ta : 0;
    const vb = Number.isFinite(tb) ? tb : 0;
    if (vb !== va) return vb - va;
    return b.index - a.index;
  }).map((entry) => entry.item), [rawConcluded]);
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const previousActiveId = React.useRef(activeId);
  const uid = React.useId();
  React.useEffect(() => {
    if (previousActiveId.current === activeId) return;
    previousActiveId.current = activeId;
    setText("");
    setBusy(null);
    setError(null);
    setNotice(null);
  }, [activeId]);
  async function after(response, message) {
    if (response && response.state && store) store.applyState(response.state);
    if (store) await store.refresh();
    if (response && typeof response.error === "string" && response.error) {
      setNotice({ tone: "warn", text: "\u5DF2\u8BB0\u5F55\uFF0C\u4F46\u672A\u80FD\u5524\u9192\u4F1A\u8BDD\uFF1A" + response.error });
    } else {
      setNotice({ tone: "success", text: message });
    }
  }
  async function submit() {
    if (!sessionId || busy || !problem) return;
    const value = text.trim();
    if (!value) {
      setError("\u8BF7\u5148\u5199\u4E0B\u4F60\u7684\u601D\u8DEF\u6216\u7B54\u6848\u3002");
      return;
    }
    setBusy("submit");
    setError(null);
    setNotice(null);
    try {
      const response = await practiceSubmit(sessionId, value);
      await after(response, "\u5DF2\u63D0\u4EA4\uFF0C\u8001\u5E08\u4F1A\u63A5\u7740\u4F60\u7684\u601D\u8DEF\u7ED9\u51FA\u53CD\u9988\u3002");
      setText("");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }
  async function hint() {
    if (!sessionId || busy || !problem) return;
    setBusy("hint");
    setError(null);
    setNotice(null);
    try {
      const response = await practiceSubmit(sessionId, text.trim(), "hint");
      await after(response, "\u5DF2\u8BF7\u6C42\u63D0\u793A\uFF0C\u8001\u5E08\u4F1A\u7ED9\u51FA\u4E0B\u4E00\u6B65\u63D0\u793A\u3002");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }
  async function dismiss() {
    if (!sessionId || busy || !problem) return;
    const confirmed = typeof window !== "undefined" && typeof window.confirm === "function" ? window.confirm("\u786E\u5B9A\u8981\u653E\u5F03\u5F53\u524D\u7EC3\u4E60\u9898\u5417\uFF1F\u653E\u5F03\u540E\u5C06\u7ED3\u675F\u672C\u9898\uFF0C\u5E76\u4E14\u4E0D\u4F1A\u5C55\u793A\u53C2\u8003\u89E3\u7B54\u3002") : true;
    if (!confirmed) return;
    setBusy("dismiss");
    setError(null);
    setNotice(null);
    try {
      const response = await practiceDismiss(sessionId);
      await after(response, "\u5DF2\u653E\u5F03\u672C\u9898\u3002");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }
  if (!state) {
    return h("div", { style: { fontSize: 12.5, color: T.text3, padding: "6px 2px" } }, "\u6B63\u5728\u52A0\u8F7D\u7EC3\u4E60\u72B6\u6001\u2026");
  }
  if (!problem) {
    return h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 14 } },
      h(
        "div",
        { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 8 } },
        h("h3", { style: sectionTitle }, "\u7EC3\u4E60"),
        h(
          Hint,
          null,
          h("div", { style: { fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 4 } }, "\u53D1\u9001\u4F60\u60F3\u7EC3\u4E60\u7684\u4E3B\u9898\uFF0C\u8001\u5E08\u4F1A\u5148\u51FA\u4E00\u9898"),
          h("div", null, "\u5728\u5BF9\u8BDD\u8F93\u5165\u533A\u53D1\u9001\u4F60\u60F3\u7EC3\u4E60\u7684\u4E3B\u9898\uFF08\u4F8B\u5982\u201C\u4E8C\u6B21\u51FD\u6570\u914D\u65B9\u6CD5\u201D\uFF09\uFF0C\u8001\u5E08\u4F1A\u5148\u5E03\u7F6E\u4E00\u9053\u9898\uFF0C\u4F60\u53EF\u4EE5\u5728\u8FD9\u91CC\u63D0\u4EA4\u601D\u8DEF\u3001\u8981\u63D0\u793A\u6216\u653E\u5F03\u3002")
        )
      ),
      sortedConcluded.length > 0 ? h(
        "div",
        null,
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 } },
          h("h3", { style: sectionTitle }, "\u7EC3\u4E60\u8BB0\u5F55"),
          h(Badge, { tone: "neutral" }, String(sortedConcluded.length))
        ),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 8 } },
          sortedConcluded.map((item, index) => h(ConcludedCard, {
            key: (item.problemId || String(item.at) || "") + ":" + index,
            item,
            defaultOpen: index === 0
          }))
        )
      ) : null
    );
  }
  const statement = typeof problem.statement === "string" && problem.statement.length > 0 ? problem.statement : "\uFF08\u9898\u76EE\u6587\u672C\u7F3A\u5931\uFF09";
  const target = Array.isArray(problem.target) ? problem.target.filter((entry) => typeof entry === "string") : [];
  const disabled = busy !== null;
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 } },
    h(
      "section",
      { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 12 } },
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
        h("h3", { style: sectionTitle }, "\u5F53\u524D\u7EC3\u4E60"),
        problem.mode ? h(Badge, { tone: "neutral" }, String(problem.mode)) : null,
        target.map((entry, index) => h(Badge, { key: index, tone: "neutral" }, entry)),
        problem.createdAt ? h("span", { style: { marginLeft: "auto", fontSize: 11.5, color: T.text3, whiteSpace: "nowrap" } }, "\u59CB\u4E8E " + formatDateTime(problem.createdAt)) : null
      ),
      h("div", { style: statementStyle }, statement),
      h(AttemptList, { attempts, label: "\u4F5C\u7B54\u8BB0\u5F55" }),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4 } },
        h("label", { htmlFor: uid + "-practice", style: labelStyle }, "\u4F60\u7684\u601D\u8DEF / \u7B54\u6848"),
        h("textarea", {
          id: uid + "-practice",
          value: text,
          disabled,
          onChange: (event) => {
            setText(event.target.value);
            setError(null);
          },
          rows: 4,
          placeholder: "\u5199\u4E0B\u4F60\u7684\u601D\u8DEF\u6216\u7B54\u6848\u2026",
          style: { ...textareaStyle, minHeight: 96 }
        })
      ),
      error ? h(ErrorNote, { message: error }) : null,
      notice ? h(Note, { tone: notice.tone === "warn" ? "warn" : notice.tone }, notice.text) : null,
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
        h(Button, { variant: "primary", disabled, onClick: () => {
          void submit();
        } }, busy === "submit" ? "\u63D0\u4EA4\u4E2D\u2026" : "\u63D0\u4EA4\u601D\u8DEF / \u7B54\u6848"),
        h(Button, { variant: "secondary", disabled, onClick: () => {
          void hint();
        } }, busy === "hint" ? "\u8BF7\u6C42\u63D0\u793A\u4E2D\u2026" : "\u7ED9\u6211\u4E00\u4E2A\u63D0\u793A"),
        h(Button, { variant: "danger", disabled, onClick: () => {
          void dismiss();
        } }, busy === "dismiss" ? "\u6B63\u5728\u653E\u5F03\u2026" : "\u653E\u5F03\u672C\u9898")
      ),
      h("div", { style: smallText }, "\u300C\u7ED9\u6211\u4E00\u4E2A\u63D0\u793A\u300D\u53EA\u8BF7\u6C42\u6700\u5C0F\u7684\u4E00\u6B65\u63D0\u793A\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u7ED9\u51FA\u5B8C\u6574\u89E3\u7B54\uFF1B\u300C\u653E\u5F03\u672C\u9898\u300D\u4F1A\u7ED3\u675F\u5F53\u524D\u7EC3\u4E60\u3002")
    ),
    sortedConcluded.length > 0 ? h(
      "div",
      { style: { minWidth: 0 } },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 } },
        h("h3", { style: sectionTitle }, "\u7EC3\u4E60\u8BB0\u5F55"),
        h(Badge, { tone: "neutral" }, String(sortedConcluded.length))
      ),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 8 } },
        sortedConcluded.map((item, index) => h(ConcludedCard, {
          key: (item.problemId || String(item.at) || "") + ":" + index,
          item,
          defaultOpen: index === 0
        }))
      )
    ) : null
  );
}

// src/client/GraphPanel.tsx
var subTitle = { margin: 0, fontSize: 13, fontWeight: 650, color: T.text, lineHeight: 1.4 };
var smallText2 = { fontSize: 12, lineHeight: 1.55, color: T.text3 };
var chipStyle = {
  display: "inline-block",
  maxWidth: "100%",
  padding: "3px 8px",
  borderRadius: 8,
  background: T.codeBg,
  border: "1px solid " + T.borderSoft,
  fontSize: 12.5,
  lineHeight: 1.5,
  color: T.text2,
  whiteSpace: "pre-wrap",
  wordBreak: "break-word"
};
function GraphNodeCard(props) {
  const node = props.node || {};
  const id = typeof node.id === "string" ? node.id : "";
  const name = typeof node.name === "string" && node.name ? node.name : id;
  const statement = typeof node.statement === "string" ? node.statement : "";
  const aliases = Array.isArray(node.aliases) ? node.aliases.filter((alias) => typeof alias === "string" && alias.length > 0) : [];
  const sourceIds = Array.isArray(node.sources) ? node.sources.filter((source) => typeof source === "string" && source.length > 0) : [];
  return h(
    "article",
    {
      style: {
        boxSizing: "border-box",
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid " + T.borderSoft,
        background: T.base,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 0
      }
    },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 6 } },
      h("h5", { style: { margin: 0, fontSize: 14, fontWeight: 650, color: T.text, wordBreak: "break-word", lineHeight: 1.4 } }, name),
      id ? h("span", { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: "break-all" } }, id) : null
    ),
    statement ? h("p", { style: { margin: 0, fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word", color: T.text2 } }, statement) : null,
    aliases.length > 0 ? h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, fontSize: 11.5, color: T.text3 } },
      h("span", null, "\u522B\u540D\uFF1A"),
      aliases.map((alias, index) => h("span", {
        key: index,
        style: { padding: "1px 6px", borderRadius: 6, background: T.codeBg, color: T.text2, whiteSpace: "pre-wrap", wordBreak: "break-word" }
      }, alias))
    ) : null,
    sourceIds.length > 0 ? h(
      "div",
      { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5, wordBreak: "break-word" } },
      "\u6765\u6E90\uFF1A" + sourceIds.map((sourceId) => props.sourceLabels.get(sourceId) ?? sourceId).join("\u3001")
    ) : null
  );
}
function ChainCard(props) {
  const chain = props.chain || {};
  const premises = Array.isArray(chain.premiseNames) ? chain.premiseNames.filter((name) => typeof name === "string" && name.length > 0) : [];
  const conclusion = typeof chain.conclusionName === "string" && chain.conclusionName ? chain.conclusionName : typeof chain.conclusion === "string" && chain.conclusion ? chain.conclusion : "\uFF08\u7ED3\u8BBA\uFF09";
  const parts = [];
  premises.forEach((name, index) => {
    parts.push(h("span", { key: "p" + index, style: chipStyle }, name));
    if (index < premises.length - 1) parts.push(h("span", { key: "and" + index, "aria-hidden": true, style: { color: T.text3, fontWeight: 600 } }, "\u4E14"));
  });
  if (parts.length > 0) parts.push(h("span", { key: "implies", "aria-hidden": true, style: { color: T.text3, fontWeight: 700, fontSize: 14 } }, "\u21D2"));
  parts.push(h("span", { key: "conclusion", style: { ...chipStyle, background: T.ghostActive, color: T.text, fontWeight: 600 } }, conclusion));
  return h("div", {
    style: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 6,
      padding: "8px 10px",
      borderRadius: 10,
      border: "1px solid " + T.borderSoft,
      background: T.base,
      minWidth: 0
    }
  }, parts);
}
function SourceRow(props) {
  const source = props.source || {};
  const kind = typeof source.kind === "string" ? source.kind : "";
  const kindLabel2 = kind === "session" ? "\u4F1A\u8BDD" : kind === "notes" ? "\u7B14\u8BB0" : kind;
  const stamp = source.updatedAt ?? source.addedAt;
  return h(
    "div",
    {
      style: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        gap: 6,
        padding: "5px 8px",
        borderRadius: 8,
        background: T.base,
        border: "1px solid " + T.borderSoft,
        fontSize: 12,
        minWidth: 0
      }
    },
    h("span", { style: { fontWeight: 500, color: T.text, wordBreak: "break-word" } }, source.label || source.id || "\uFF08\u672A\u547D\u540D\u6765\u6E90\uFF09"),
    kindLabel2 ? h(Badge, { tone: "neutral" }, kindLabel2) : null,
    source.filePath ? h("span", { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: "break-all" } }, source.filePath) : null,
    stamp ? h("span", { style: { marginLeft: "auto", fontSize: 11, color: T.text3, whiteSpace: "nowrap" } }, formatDateTime(stamp)) : null
  );
}
function GraphPanel(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const active = props.active !== false;
  const [graph, setGraph] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [manualBusy, setManualBusy] = React.useState(false);
  const [query2, setQuery] = React.useState("");
  const [extracting, setExtracting] = React.useState(false);
  const [extractNote, setExtractNote] = React.useState(null);
  const requestSeq = React.useRef(0);
  const mounted = React.useRef(true);
  const uid = React.useId();
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const load = React.useCallback(async (manual) => {
    const seq = ++requestSeq.current;
    if (manual) setManualBusy(true);
    try {
      const next = await fetchGraph();
      if (seq !== requestSeq.current || !mounted.current) return;
      setGraph(next && typeof next === "object" ? next : {});
      setError(null);
    } catch (caught) {
      if (seq !== requestSeq.current || !mounted.current) return;
      setError(errorMessage(caught));
    } finally {
      if (seq === requestSeq.current && mounted.current && manual) setManualBusy(false);
    }
  }, []);
  React.useEffect(() => {
    if (!active) return;
    void load(true);
    const timer = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState !== "hidden") void load(false);
    }, 5e3);
    const onVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") void load(false);
    };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, load]);
  async function extract() {
    if (!sessionId || extracting) return;
    setExtracting(true);
    setExtractNote(null);
    try {
      const response = await extractGraph(sessionId);
      if (!mounted.current) return;
      if (response && response.graph && typeof response.graph === "object") {
        setGraph(response.graph);
        setError(null);
      } else {
        void load(false);
      }
      if (response && typeof response.error === "string" && response.error) {
        setExtractNote({ tone: "error", text: "\u63D0\u53D6\u5931\u8D25\uFF1A" + response.error });
      } else {
        const summary = graphExtractSummary(response);
        setExtractNote({ tone: "success", text: summary ? "\u5DF2\u4ECE\u672C\u4F1A\u8BDD\u63D0\u53D6\uFF1A" + summary : "\u5DF2\u4ECE\u672C\u4F1A\u8BDD\u63D0\u53D6\u77E5\u8BC6\u3002" });
      }
    } catch (caught) {
      if (mounted.current) setExtractNote({ tone: "error", text: "\u63D0\u53D6\u5931\u8D25\uFF1A" + errorMessage(caught) });
    } finally {
      if (mounted.current) setExtracting(false);
    }
  }
  const allNodes = graph && Array.isArray(graph.nodes) ? graph.nodes.filter((node) => !!node && typeof node === "object") : [];
  const allChains = graph && Array.isArray(graph.chains) ? graph.chains.filter((chain) => !!chain && typeof chain === "object") : [];
  const allSources = graph && Array.isArray(graph.sources) ? graph.sources.filter((source) => !!source && typeof source === "object") : [];
  const stats = graph && graph.stats && typeof graph.stats === "object" ? graph.stats : {};
  const propositions = typeof stats.propositions === "number" ? stats.propositions : allNodes.length;
  const chainCount = typeof stats.chains === "number" ? stats.chains : allChains.length;
  const sourceCount = typeof stats.sources === "number" ? stats.sources : allSources.length;
  const updatedAt = typeof stats.updatedAt === "string" ? stats.updatedAt : "";
  const sourceLabels = /* @__PURE__ */ new Map();
  allSources.forEach((source, index) => {
    const id = typeof source.id === "string" ? source.id : String(index);
    sourceLabels.set(id, typeof source.label === "string" && source.label ? source.label : id);
  });
  const needle = query2.trim().toLowerCase();
  const matches = (value) => {
    if (!needle) return true;
    return typeof value === "string" && value.toLowerCase().includes(needle);
  };
  const shownNodes = allNodes.filter((node) => matches(node.name) || matches(node.statement) || matches(node.id) || Array.isArray(node.aliases) && node.aliases.some((alias) => matches(alias)));
  const shownChains = allChains.filter((chain) => matches(chain.conclusionName) || matches(chain.conclusion) || Array.isArray(chain.premiseNames) && chain.premiseNames.some((name) => matches(name)));
  const isEmpty = graph !== null && allNodes.length === 0 && allChains.length === 0 && allSources.length === 0;
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } },
    h(
      "section",
      { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 10 } },
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 2, flex: "1 1 240px", minWidth: 0 } },
          h("h3", { style: sectionTitle }, "\u77E5\u8BC6\u56FE\u8C31"),
          h(
            "div",
            { style: { fontSize: 12, color: T.text3, lineHeight: 1.5 } },
            "\u547D\u9898 " + propositions + " \xB7 \u63A8\u7406\u94FE " + chainCount + " \xB7 \u6765\u6E90 " + sourceCount + (updatedAt ? " \xB7 \u66F4\u65B0\u4E8E " + formatDateTime(updatedAt) : "")
          )
        ),
        h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" } },
          h(Button, { variant: "secondary", disabled: manualBusy, onClick: () => {
            void load(true);
          } }, manualBusy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0"),
          h(Button, {
            variant: "secondary",
            disabled: extracting || !sessionId,
            onClick: () => {
              void extract();
            },
            title: "\u8BA9\u8001\u5E08\u73B0\u5728\u4ECE\u672C\u4F1A\u8BDD\u518D\u63D0\u53D6\u4E00\u6B21\u547D\u9898\u4E0E\u63A8\u7406\u94FE"
          }, extracting ? "\u6B63\u5728\u63D0\u53D6\u2026" : "\u7ACB\u5373\u4ECE\u672C\u4F1A\u8BDD\u63D0\u53D6")
        )
      ),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
        h("label", { htmlFor: uid + "-graph-search", style: labelStyle }, "\u641C\u7D22\u77E5\u8BC6\u56FE\u8C31"),
        h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" } },
          h("input", {
            id: uid + "-graph-search",
            type: "search",
            value: query2,
            placeholder: "\u6309\u540D\u79F0\u3001\u547D\u9898\u6216\u522B\u540D\u8FC7\u6EE4\u2026",
            onChange: (event) => setQuery(event.target.value),
            style: { ...inputStyle, flex: "1 1 220px", width: "auto", minWidth: 0 }
          }),
          query2 ? h(Button, { variant: "ghost", onClick: () => setQuery(""), style: { padding: "4px 8px", fontSize: 12 } }, "\u6E05\u9664") : null
        )
      ),
      extractNote ? h(Note, { tone: extractNote.tone }, extractNote.text) : null
    ),
    error ? h(ErrorNote, { message: "\u77E5\u8BC6\u56FE\u8C31\u52A0\u8F7D\u5931\u8D25\uFF1A" + error, onRetry: () => {
      void load(true);
    } }) : null,
    graph === null && error === null ? h(Hint, null, "\u6B63\u5728\u8BFB\u53D6\u77E5\u8BC6\u56FE\u8C31\u2026") : isEmpty ? h(
      Hint,
      null,
      h("div", { style: { fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 4 } }, "\u77E5\u8BC6\u56FE\u8C31\u8FD8\u662F\u7A7A\u7684"),
      "\u8001\u5E08\u5728\u6559\u5B66\u4E2D\u8BB0\u5F55\u4E0B\u6765\u7684\u547D\u9898\u4E0E\u63A8\u7406\u94FE\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002\u4E5F\u53EF\u4EE5\u70B9\u51FB\u4E0A\u65B9\u7684\u300C\u7ACB\u5373\u4ECE\u672C\u4F1A\u8BDD\u63D0\u53D6\u300D\uFF0C\u8BA9\u8001\u5E08\u73B0\u5728\u5C31\u4ECE\u672C\u4F1A\u8BDD\u4E2D\u6574\u7406\u77E5\u8BC6\u3002"
    ) : graph !== null ? h(
      React.Fragment,
      null,
      h(
        "section",
        null,
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 } },
          h("h4", { style: subTitle }, "\u547D\u9898"),
          h(Badge, { tone: "neutral" }, needle ? shownNodes.length + " / " + allNodes.length : String(allNodes.length))
        ),
        shownNodes.length === 0 ? h("div", { style: smallText2 }, needle ? "\u6CA1\u6709\u5339\u914D\u641C\u7D22\u7684\u547D\u9898\u3002" : "\u8FD8\u6CA1\u6709\u547D\u9898\u3002") : h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 10 } },
          shownNodes.map((node, index) => h(GraphNodeCard, { key: (node.id || "node") + ":" + index, node, sourceLabels }))
        )
      ),
      allChains.length > 0 ? h(
        "section",
        null,
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 } },
          h("h4", { style: subTitle }, "\u63A8\u7406\u94FE"),
          h(Badge, { tone: "neutral" }, needle ? shownChains.length + " / " + allChains.length : String(allChains.length))
        ),
        shownChains.length === 0 ? h("div", { style: smallText2 }, needle ? "\u6CA1\u6709\u5339\u914D\u641C\u7D22\u7684\u63A8\u7406\u94FE\u3002" : "\u8FD8\u6CA1\u6709\u63A8\u7406\u94FE\u3002") : h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 6 } },
          shownChains.map((chain, index) => h(ChainCard, { key: (chain.id || "chain") + ":" + index, chain }))
        )
      ) : null,
      allSources.length > 0 ? h(
        "section",
        null,
        h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 } },
          h("h4", { style: subTitle }, "\u6765\u6E90"),
          h(Badge, { tone: "neutral" }, String(allSources.length))
        ),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 4, maxHeight: 200, overflow: "auto" } },
          allSources.map((source, index) => h(SourceRow, { key: (source.id || "source") + ":" + index, source }))
        )
      ) : null,
      needle && shownNodes.length === 0 && shownChains.length === 0 ? h(Hint, null, "\u6CA1\u6709\u5339\u914D\u300C" + query2.trim() + "\u300D\u7684\u547D\u9898\u6216\u63A8\u7406\u94FE\u3002") : null
    ) : null
  );
}

// src/client/PromptsPanel.tsx
var PHASE_ORDER = ["prober", "teacher", "practice"];
var PHASE_LABELS = {
  prober: "\u63A2\u5E95\u9636\u6BB5\u63D0\u793A\u8BCD",
  teacher: "\u6559\u5B66\u9636\u6BB5\u63D0\u793A\u8BCD",
  practice: "\u7EC3\u4E60\u9636\u6BB5\u63D0\u793A\u8BCD"
};
function phaseGroupLabel(phase) {
  return PHASE_LABELS[phase] ?? (phase || "\u5176\u4ED6\u63D0\u793A\u8BCD");
}
function hasOverrideText(segment) {
  if (!segment) return false;
  return segment.overrideExists === true || typeof segment.override === "string" && segment.override.length > 0;
}
function textFor(segments, key) {
  if (!key) return "";
  const segment = segments.find((item) => item.key === key);
  if (!segment) return "";
  return typeof segment.override === "string" ? segment.override : typeof segment.default === "string" ? segment.default : "";
}
function normalizeSegments(input) {
  if (!Array.isArray(input)) return [];
  return input.filter((item) => !!item && typeof item === "object" && typeof item.key === "string");
}
function PromptsPanel(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const active = props.active !== false;
  const { store } = useSessionState(sessionId);
  const [segments, setSegments] = React.useState(null);
  const [loadError, setLoadError] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [selectedKey, setSelectedKey] = React.useState(null);
  const [editorFor, setEditorFor] = React.useState(null);
  const [editorText, setEditorText] = React.useState("");
  const [busy, setBusy] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const mounted = React.useRef(true);
  const loadedOnce = React.useRef(false);
  const selectedRef = React.useRef(null);
  const uid = React.useId();
  selectedRef.current = selectedKey;
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const applySegments = React.useCallback((input, preferredKey) => {
    const list2 = normalizeSegments(input);
    setSegments(list2);
    setLoadError(null);
    const wanted = preferredKey !== void 0 ? preferredKey : selectedRef.current;
    const chosen = wanted && list2.some((item) => item.key === wanted) ? wanted : list2[0]?.key ?? null;
    setSelectedKey(chosen);
    setEditorFor(chosen);
    setEditorText(textFor(list2, chosen));
  }, []);
  async function load(manual) {
    if (!sessionId) return;
    setLoading(true);
    try {
      const list2 = normalizeSegments(await fetchPrompts(sessionId));
      if (!mounted.current) return;
      applySegments(list2);
      if (manual) setNotice(null);
    } catch (caught) {
      if (mounted.current) setLoadError(errorMessage(caught));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }
  React.useEffect(() => {
    if (!active || loadedOnce.current) return;
    loadedOnce.current = true;
    void load(true);
  }, [active]);
  const selected = segments && selectedKey ? segments.find((item) => item.key === selectedKey) ?? null : null;
  const defaultText = selected && typeof selected.default === "string" ? selected.default : "";
  const baseEditorText = selected ? typeof selected.override === "string" ? selected.override : defaultText : "";
  const dirty = !!selected && editorFor === selected.key && editorText !== baseEditorText;
  const selectedOverride = hasOverrideText(selected);
  function selectSegment(segment) {
    if (busy || segment.key === selectedKey) return;
    setSelectedKey(segment.key);
    setEditorFor(segment.key);
    setEditorText(textFor(segments ?? [], segment.key));
    setNotice(null);
  }
  async function save() {
    if (!sessionId || !selected || busy) return;
    if (!editorText.trim()) {
      setNotice({ tone: "error", text: "\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD\u4E0D\u80FD\u4E3A\u7A7A\u3002" });
      return;
    }
    const key = selected.key;
    setBusy("save");
    setNotice(null);
    try {
      const response = await savePrompt(sessionId, { key, text: editorText, enabled: true });
      if (!mounted.current) return;
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, key);
      else void load(false);
      setNotice({ tone: "success", text: "\u5DF2\u4FDD\u5B58\u5E76\u542F\u7528\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD\uFF1A" + key });
      if (store) void store.refresh();
    } catch (caught) {
      if (mounted.current) setNotice({ tone: "error", text: "\u4FDD\u5B58\u5931\u8D25\uFF1A" + errorMessage(caught) });
    } finally {
      if (mounted.current) setBusy(null);
    }
  }
  async function reset() {
    if (!sessionId || !selected || busy) return;
    const key = selected.key;
    setBusy("reset");
    setNotice(null);
    try {
      const response = await savePrompt(sessionId, { key, reset: true });
      if (!mounted.current) return;
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, key);
      else void load(false);
      setNotice({ tone: "success", text: "\u5DF2\u6062\u590D\u9ED8\u8BA4\u63D0\u793A\u8BCD\uFF1A" + key });
      if (store) void store.refresh();
    } catch (caught) {
      if (mounted.current) setNotice({ tone: "error", text: "\u6062\u590D\u9ED8\u8BA4\u5931\u8D25\uFF1A" + errorMessage(caught) });
    } finally {
      if (mounted.current) setBusy(null);
    }
  }
  async function toggleEnabled(segment, next) {
    if (!sessionId || busy) return;
    if (next && !hasOverrideText(segment)) {
      setNotice({ tone: "info", text: "\u8FD9\u4E2A\u63D0\u793A\u8BCD\u8FD8\u6CA1\u6709\u81EA\u5B9A\u4E49\u6587\u672C\uFF1A\u8BF7\u5148\u7F16\u8F91\u5E76\u4FDD\u5B58\uFF0C\u4FDD\u5B58\u540E\u4F1A\u81EA\u52A8\u542F\u7528\u3002" });
      return;
    }
    const key = segment.key;
    setBusy("toggle");
    setNotice(null);
    try {
      const response = await savePrompt(sessionId, { key, enabled: next });
      if (!mounted.current) return;
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, selectedRef.current);
      else void load(false);
      setNotice({ tone: "success", text: (next ? "\u5DF2\u542F\u7528\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD\uFF1A" : "\u5DF2\u6539\u7528\u9ED8\u8BA4\u63D0\u793A\u8BCD\uFF1A") + key });
      if (store) void store.refresh();
    } catch (caught) {
      if (mounted.current) setNotice({ tone: "error", text: "\u5207\u6362\u5931\u8D25\uFF1A" + errorMessage(caught) });
    } finally {
      if (mounted.current) setBusy(null);
    }
  }
  const list = segments ?? [];
  const byPhase = /* @__PURE__ */ new Map();
  for (const segment of list) {
    const phase = typeof segment.phase === "string" && segment.phase ? segment.phase : "other";
    const existing = byPhase.get(phase);
    if (existing) existing.push(segment);
    else byPhase.set(phase, [segment]);
  }
  const phases = Array.from(byPhase.keys()).sort((a, b) => {
    const ia = PHASE_ORDER.indexOf(a);
    const ib = PHASE_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  const listColumn = h(
    "div",
    { style: { flex: "1 1 280px", minWidth: 0, maxWidth: 400, display: "flex", flexDirection: "column", gap: 10 } },
    phases.map((phase) => h(
      "div",
      { key: phase },
      h("div", { style: { fontSize: 11.5, fontWeight: 600, color: T.text3, marginBottom: 4, paddingLeft: 2 } }, phaseGroupLabel(phase)),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4 } },
        (byPhase.get(phase) ?? []).map((segment) => {
          const isSelected = selectedKey === segment.key;
          const override = hasOverrideText(segment);
          const enabled = segment.enabled === true;
          const toggleDisabled = busy !== null || !override && !enabled;
          const switchHint = !override && !enabled ? "\u5148\u4FDD\u5B58\u81EA\u5B9A\u4E49\u6587\u672C\u540E\u624D\u80FD\u542F\u7528" : enabled ? "\u5173\u95ED\u540E\u4F7F\u7528\u9ED8\u8BA4\u63D0\u793A\u8BCD\uFF08\u81EA\u5B9A\u4E49\u6587\u672C\u4F1A\u4FDD\u7559\uFF09" : "\u542F\u7528\u5DF2\u4FDD\u5B58\u7684\u81EA\u5B9A\u4E49\u6587\u672C";
          return h(
            "div",
            {
              key: segment.key,
              style: {
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 6px 4px 0",
                borderRadius: 8,
                border: "1px solid " + (isSelected ? T.accent : T.borderSoft),
                background: isSelected ? T.ghostActive : T.card,
                minWidth: 0
              }
            },
            h(
              "button",
              {
                type: "button",
                onClick: () => selectSegment(segment),
                "aria-pressed": isSelected,
                title: segment.key,
                style: {
                  flex: "1 1 auto",
                  minWidth: 0,
                  textAlign: "left",
                  padding: "4px 6px",
                  border: "none",
                  background: "transparent",
                  color: "inherit",
                  cursor: busy ? "default" : "pointer",
                  font: "inherit",
                  borderRadius: 6
                }
              },
              h("span", { style: { display: "block", fontFamily: MONO, fontSize: 11.5, lineHeight: 1.5, color: T.text, wordBreak: "break-all" } }, segment.key),
              h(
                "span",
                { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 } },
                h(Badge, { tone: enabled ? "success" : "neutral" }, enabled ? "\u5DF2\u542F\u7528" : "\u4F7F\u7528\u9ED8\u8BA4"),
                override ? h(Badge, { tone: "info" }, "\u81EA\u5B9A\u4E49") : null
              )
            ),
            h(
              "button",
              {
                type: "button",
                role: "switch",
                "aria-checked": enabled,
                "aria-label": "\u542F\u7528\u81EA\u5B9A\u4E49\uFF1A" + segment.key,
                disabled: toggleDisabled,
                title: switchHint,
                onClick: () => {
                  void toggleEnabled(segment, !enabled);
                },
                style: {
                  flex: "0 0 auto",
                  width: 34,
                  height: 18,
                  borderRadius: 999,
                  border: "1px solid " + (enabled ? T.accentFill : T.border),
                  background: enabled ? T.accentFill : "transparent",
                  position: "relative",
                  padding: 0,
                  cursor: toggleDisabled ? "not-allowed" : "pointer",
                  opacity: toggleDisabled ? 0.5 : 1
                }
              },
              h("span", {
                "aria-hidden": true,
                style: {
                  position: "absolute",
                  top: 1,
                  left: enabled ? 17 : 1,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: enabled ? T.onAccent : T.text3,
                  transition: "left 120ms ease"
                }
              })
            )
          );
        })
      )
    ))
  );
  const editorColumn = h(
    "div",
    { style: { flex: "2 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 } },
    selected ? h(
      React.Fragment,
      null,
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
        h("span", { style: { fontFamily: MONO, fontSize: 12, fontWeight: 600, color: T.text, wordBreak: "break-all" } }, selected.key),
        h(Badge, { tone: selected.enabled ? "success" : "neutral" }, selected.enabled ? "\u5DF2\u542F\u7528\u81EA\u5B9A\u4E49" : "\u5F53\u524D\u4F7F\u7528\u9ED8\u8BA4"),
        selectedOverride ? h(Badge, { tone: "info" }, "\u5DF2\u6709\u81EA\u5B9A\u4E49\u6587\u672C") : null,
        dirty ? h(Badge, { tone: "warn" }, "\u6709\u672A\u4FDD\u5B58\u4FEE\u6539") : null
      ),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
        h("div", { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, "\u9ED8\u8BA4\u6587\u672C"),
        h("pre", {
          style: {
            margin: 0,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontFamily: MONO,
            fontSize: 11.5,
            lineHeight: 1.6,
            color: T.text2,
            background: T.codeBg,
            border: "1px solid " + T.borderSoft,
            borderRadius: 8,
            padding: "8px 10px",
            maxHeight: 200,
            overflow: "auto"
          }
        }, defaultText || "\uFF08\u9ED8\u8BA4\u6587\u672C\u4E3A\u7A7A\uFF09")
      ),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 } },
        h("label", { htmlFor: uid + "-prompt-editor", style: labelStyle }, "\u81EA\u5B9A\u4E49\u6587\u672C"),
        h("textarea", {
          id: uid + "-prompt-editor",
          value: editorText,
          disabled: busy !== null,
          rows: 12,
          spellCheck: false,
          onChange: (event) => {
            setEditorText(event.target.value);
            if (notice && notice.tone === "error") setNotice(null);
          },
          style: { ...textareaStyle, minHeight: 240, maxHeight: "55vh", fontFamily: MONO, fontSize: 12, lineHeight: 1.6 }
        }),
        h("div", { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, "\u521D\u503C\u4E3A\u5DF2\u6709\u81EA\u5B9A\u4E49\u6587\u672C\uFF1B\u6CA1\u6709\u81EA\u5B9A\u4E49\u65F6\u521D\u503C\u4E3A\u9ED8\u8BA4\u6587\u672C\u3002")
      ),
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
        h(Button, {
          variant: "primary",
          disabled: busy !== null || !dirty && selected.enabled === true,
          onClick: () => {
            void save();
          }
        }, busy === "save" ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58\u5E76\u542F\u7528"),
        h(Button, {
          variant: "secondary",
          disabled: busy !== null || !selectedOverride,
          onClick: () => {
            void reset();
          }
        }, busy === "reset" ? "\u6B63\u5728\u6062\u590D\u2026" : "\u6062\u590D\u9ED8\u8BA4")
      ),
      h(
        "div",
        { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55 } },
        selected.enabled ? "\u5F53\u524D\u751F\u6548\uFF1A" + (selectedOverride ? "\u81EA\u5B9A\u4E49\u6587\u672C" : "\u9ED8\u8BA4\u6587\u672C\uFF08\u5C1A\u65E0\u81EA\u5B9A\u4E49\u6587\u672C\uFF0C\u8BF7\u4FDD\u5B58\uFF09") : "\u5F53\u524D\u751F\u6548\uFF1A\u9ED8\u8BA4\u6587\u672C\u3002" + (selectedOverride ? "\u81EA\u5B9A\u4E49\u6587\u672C\u5DF2\u4FDD\u5B58\u4F46\u672A\u542F\u7528\uFF0C\u53EF\u5728\u6E05\u5355\u4E2D\u7528\u5F00\u5173\u91CD\u65B0\u542F\u7528\u3002" : "")
      )
    ) : h(Hint, null, "\u4ECE\u5DE6\u4FA7\u9009\u62E9\u4E00\u4E2A\u63D0\u793A\u8BCD\u7247\u6BB5\u4EE5\u67E5\u770B\u548C\u7F16\u8F91\u3002")
  );
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h(
        "div",
        { style: { flex: "1 1 260px", minWidth: 0 } },
        h("h3", { style: sectionTitle }, "\u63D0\u793A\u8BCD\u81EA\u5B9A\u4E49"),
        h(
          "div",
          { style: { fontSize: 12, color: T.text3, lineHeight: 1.55, marginTop: 2 } },
          "\u8FD9\u91CC\u7684\u4FEE\u6539\u53EA\u5F71\u54CD\u5F53\u524D LearnHarness \u4F1A\u8BDD\u7684\u8001\u5E08\u63D0\u793A\u8BCD\u3002\u9ED8\u8BA4\u6587\u672C\u4FDD\u6301\u4E0D\u53D8\uFF1B\u4FDD\u5B58\u4F1A\u5199\u5165\u81EA\u5B9A\u4E49\u526F\u672C\u5E76\u81EA\u52A8\u542F\u7528\u3002"
        )
      ),
      h(Button, { variant: "secondary", disabled: loading, onClick: () => {
        void load(true);
      } }, loading ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0")
    ),
    notice ? h(Note, { tone: notice.tone }, notice.text) : null,
    loadError ? h(ErrorNote, { message: "\u63D0\u793A\u8BCD\u52A0\u8F7D\u5931\u8D25\uFF1A" + loadError, onRetry: () => {
      void load(true);
    } }) : null,
    segments === null ? h(Hint, null, "\u6B63\u5728\u8BFB\u53D6\u63D0\u793A\u8BCD\u2026") : list.length === 0 ? h(Hint, null, "\u8FD9\u4E2A\u4F1A\u8BDD\u6CA1\u6709\u53EF\u81EA\u5B9A\u4E49\u7684\u63D0\u793A\u8BCD\u7247\u6BB5\u3002") : h("div", { style: { display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-start", minWidth: 0 } }, listColumn, editorColumn)
  );
}

// src/client/SettingsPanel.tsx
var MECHANICS = [
  { value: "choice", title: "\u9009\u62E9\u9898", description: "\u8001\u5E08\u7528\u9009\u62E9\u9898\u68C0\u67E5\u7406\u89E3\uFF0C\u4F5C\u7B54\u65F6\u9009\u62E9\u9009\u9879\u5E76\u7ED9\u51FA\u4FE1\u5FC3\u3002" },
  { value: "free", title: "\u81EA\u7531\u56DE\u5FC6", description: "\u8001\u5E08\u8BA9\u4F60\u7528\u81EA\u5DF1\u7684\u8BDD\u89E3\u91CA\uFF0C\u8BAD\u7EC3\u4E3B\u52A8\u56DE\u5FC6\u3002" }
];
var PLACEMENTS = [
  { value: "sidebar", title: "\u4FA7\u8FB9\u4F5C\u7B54", description: "\u9898\u76EE\u663E\u793A\u5728\u53F3\u4FA7\u8FB9\u680F\u300C\u7B54\u9898\u8BB0\u5F55\u300D\u9875\u7B7E\u9876\u90E8\uFF0C\u9605\u8BFB\u5BF9\u8BDD\u7684\u540C\u65F6\u5373\u53EF\u4F5C\u7B54\uFF1B\u6709\u65B0\u9898\u65F6\u4F1A\u81EA\u52A8\u5C55\u5F00\u4FA7\u680F\u3002" },
  { value: "inline", title: "\u4F1A\u8BDD\u5185\u4F5C\u7B54", description: "\u9898\u76EE\u663E\u793A\u5728\u8F93\u5165\u6846\u4E0A\u65B9\u7684\u4F5C\u7B54\u5361\u7247\u4E2D\uFF0C\u63D0\u4EA4\u540E\u7ED3\u679C\u4ECD\u5728\u5BF9\u8BDD\u539F\u4F4D\u5C55\u793A\u3002" }
];
var dividerStyle = { height: 1, background: T.borderSoft };
var optionTitleStyle = { fontSize: 13.5, fontWeight: 600, color: T.text, lineHeight: 1.5 };
var optionDescStyle = { fontSize: 12, color: T.text2, lineHeight: 1.55 };
function CheckRow(props) {
  return h(
    "label",
    {
      htmlFor: props.id,
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "8px 10px",
        borderRadius: 8,
        border: "1px solid " + T.borderSoft,
        background: T.base,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.75 : 1
      }
    },
    h("input", {
      id: props.id,
      type: "checkbox",
      checked: props.checked,
      disabled: props.disabled,
      onChange: (event) => props.onChange(event.target.checked),
      style: { margin: "2px 0 0", accentColor: T.accent, flex: "0 0 auto" }
    }),
    h(
      "span",
      { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
      h(
        "span",
        { style: optionTitleStyle },
        props.title,
        h("span", { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, props.code)
      ),
      h("span", { style: optionDescStyle }, props.description)
    )
  );
}
function SettingsPanel(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot, store } = useSessionState(sessionId);
  const state = snapshot.state;
  const settings = state && state.settings && typeof state.settings === "object" ? state.settings : {};
  const placement = settings.answerPlacement === "inline" ? "inline" : "sidebar";
  const mechanics = settings.quizMechanics === "free" ? "free" : "choice";
  const graphTools = settings.graphTools !== false;
  const autoExtract = settings.autoExtract !== false;
  const overrides = settings.promptOverrides && typeof settings.promptOverrides === "object" ? settings.promptOverrides : {};
  const overrideKeys = Object.keys(overrides);
  const [saving, setSaving] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const mounted = React.useRef(true);
  const uid = React.useId();
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function patch(update, label) {
    if (!sessionId || saving) return;
    setSaving(label);
    setNotice(null);
    try {
      const response = await saveSettings(sessionId, update);
      if (!mounted.current) return;
      if (response.state && store) store.applyState(response.state);
      if (store) await store.refresh();
      if (mounted.current) setNotice({ tone: "success", text: "\u5DF2\u4FDD\u5B58\uFF1A" + label });
    } catch (caught) {
      if (mounted.current) setNotice({ tone: "error", text: "\u4FDD\u5B58\u5931\u8D25\uFF1A" + errorMessage(caught) });
    } finally {
      if (mounted.current) setSaving(null);
    }
  }
  if (!state) {
    return h(Hint, null, "\u6B63\u5728\u52A0\u8F7D\u8BBE\u7F6E\u2026");
  }
  const locked = saving !== null;
  return h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h("h3", { style: sectionTitle }, "\u8BBE\u7F6E"),
      saving ? h("span", { role: "status", style: { fontSize: 12, color: T.text3 } }, "\u4FDD\u5B58\u4E2D\u2026") : null
    ),
    notice ? h(Note, { tone: notice.tone }, notice.text) : null,
    h(
      "div",
      { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 12 } },
      h(
        "fieldset",
        { style: { border: "none", padding: 0, margin: 0, minWidth: 0 } },
        h("legend", { style: { padding: 0, fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 6 } }, "\u4F5C\u7B54\u533A\u4F4D\u7F6E\uFF08answerPlacement\uFF09"),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 6 } },
          PLACEMENTS.map((option) => {
            const checked = placement === option.value;
            return h(
              "label",
              {
                key: option.value,
                style: {
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid " + (checked ? T.accent : T.borderSoft),
                  background: checked ? T.ghostActive : T.base,
                  cursor: locked ? "not-allowed" : "pointer",
                  opacity: locked ? 0.75 : 1
                }
              },
              h("input", {
                type: "radio",
                name: uid + "-placement",
                value: option.value,
                checked,
                disabled: locked,
                onChange: () => {
                  if (!checked && !saving) void patch({ answerPlacement: option.value }, "\u4F5C\u7B54\u533A\u4F4D\u7F6E\uFF1A" + option.title);
                },
                style: { margin: "2px 0 0", accentColor: T.accent, flex: "0 0 auto" }
              }),
              h(
                "span",
                { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
                h("span", { style: optionTitleStyle }, option.title, h("span", { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, option.value)),
                h("span", { style: optionDescStyle }, option.description)
              )
            );
          })
        )
      ),
      h("div", { style: dividerStyle }),
      h(
        "fieldset",
        { style: { border: "none", padding: 0, margin: 0, minWidth: 0 } },
        h("legend", { style: { padding: 0, fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 6 } }, "\u6D4B\u9A8C\u65B9\u5F0F\uFF08quizMechanics\uFF09"),
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 6 } },
          MECHANICS.map((option) => {
            const checked = mechanics === option.value;
            return h(
              "label",
              {
                key: option.value,
                style: {
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid " + (checked ? T.accent : T.borderSoft),
                  background: checked ? T.ghostActive : T.base,
                  cursor: locked ? "not-allowed" : "pointer",
                  opacity: locked ? 0.75 : 1
                }
              },
              h("input", {
                type: "radio",
                name: uid + "-mechanics",
                value: option.value,
                checked,
                disabled: locked,
                onChange: () => {
                  if (!checked && !saving) void patch({ quizMechanics: option.value }, "\u6D4B\u9A8C\u65B9\u5F0F\uFF1A" + option.title);
                },
                style: { margin: "2px 0 0", accentColor: T.accent, flex: "0 0 auto" }
              }),
              h(
                "span",
                { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
                h("span", { style: optionTitleStyle }, option.title, h("span", { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, option.value)),
                h("span", { style: optionDescStyle }, option.description)
              )
            );
          })
        )
      ),
      h("div", { style: dividerStyle }),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 6 } },
        h("div", { style: { fontSize: 13, fontWeight: 650, color: T.text } }, "\u6559\u5B66\u5DE5\u5177\u4E0E\u63D0\u53D6"),
        h(CheckRow, {
          id: uid + "-autox",
          checked: autoExtract,
          disabled: locked,
          title: "\u81EA\u52A8\u63D0\u53D6\u77E5\u8BC6",
          code: "autoExtract",
          description: "\u6BCF\u8F6E\u6559\u5B66\u540E\u81EA\u52A8\u4ECE\u5BF9\u8BDD\u4E2D\u63D0\u53D6\u547D\u9898\u4E0E\u63A8\u7406\u94FE\uFF0C\u5199\u5165\u77E5\u8BC6\u56FE\u8C31\u3002",
          onChange: (checked) => {
            if (!saving) void patch({ autoExtract: checked }, "\u81EA\u52A8\u63D0\u53D6\u77E5\u8BC6\uFF1A" + (checked ? "\u5F00" : "\u5173"));
          }
        }),
        h(CheckRow, {
          id: uid + "-graph",
          checked: graphTools,
          disabled: locked,
          title: "\u77E5\u8BC6\u56FE\u8C31\u5DE5\u5177",
          code: "graphTools",
          description: "\u5141\u8BB8\u8001\u5E08\u5728\u6559\u5B66\u4E2D\u4F7F\u7528\u77E5\u8BC6\u56FE\u8C31\u5DE5\u5177\uFF08\u67E5\u8BE2\u4E0E\u8BB0\u5F55\u547D\u9898\uFF09\u3002\u5173\u95ED\u540E\u4ECD\u4F1A\u663E\u793A\u5DF2\u6709\u56FE\u8C31\u3002",
          onChange: (checked) => {
            if (!saving) void patch({ graphTools: checked }, "\u77E5\u8BC6\u56FE\u8C31\u5DE5\u5177\uFF1A" + (checked ? "\u5F00" : "\u5173"));
          }
        })
      ),
      h("div", { style: dividerStyle }),
      h(
        "div",
        null,
        h("div", { style: { fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 4 } }, "\u63D0\u793A\u8BCD\u8986\u76D6\u72B6\u6001\uFF08promptOverrides\uFF09"),
        overrideKeys.length === 0 ? h("div", { style: { fontSize: 12, color: T.text3, lineHeight: 1.55 } }, "\u6682\u65E0\u5DF2\u8BB0\u5F55\u7684\u81EA\u5B9A\u4E49\u63D0\u793A\u8BCD\u5F00\u5173\u3002\u53EF\u5728\u300C\u63D0\u793A\u8BCD\u300D\u6807\u7B7E\u9875\u4E2D\u9010\u9879\u7F16\u8F91\u6216\u542F\u505C\u3002") : h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 4 } },
          overrideKeys.map((key) => h(
            "div",
            {
              key,
              style: {
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 8px",
                borderRadius: 6,
                background: T.base,
                border: "1px solid " + T.borderSoft,
                minWidth: 0
              }
            },
            h("span", { style: { fontFamily: MONO, fontSize: 11.5, color: T.text, wordBreak: "break-all", flex: "1 1 auto" } }, key),
            h(Badge, { tone: overrides[key] ? "success" : "neutral" }, overrides[key] ? "\u81EA\u5B9A\u4E49\u542F\u7528" : "\u81EA\u5B9A\u4E49\u5173\u95ED")
          ))
        ),
        h("div", { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5, marginTop: 4 } }, "\u5728\u300C\u63D0\u793A\u8BCD\u300D\u6807\u7B7E\u9875\u4E2D\u9010\u9879\u5F00\u5173\uFF1B\u8FD9\u91CC\u53EA\u663E\u793A\u8BBE\u7F6E\u4E2D\u7684\u72B6\u6001\u3002")
      )
    ),
    h("div", { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55 } }, "\u8BBE\u7F6E\u4FEE\u6539\u540E\u7ACB\u5373\u751F\u6548\uFF0C\u5E76\u53EA\u4F5C\u7528\u4E8E\u5F53\u524D LearnHarness \u4F1A\u8BDD\u3002")
  );
}

// src/client/answer-sidebar.ts
var opener = null;
function setAnswerSidebarOpener(next) {
  opener = next;
  return () => {
    if (opener === next) opener = null;
  };
}
function openAnswerSidebar(sessionId) {
  if (!sessionId || !opener) return false;
  try {
    opener(sessionId);
    return true;
  } catch (error) {
    try {
      console.error("[learnharness-dsh] could not open the answer sidebar:", error);
    } catch {
    }
    return false;
  }
}

// src/client/Workbench.tsx
var ROOT = {
  boxSizing: "border-box",
  width: "100%",
  maxWidth: 1120,
  margin: "0 auto",
  padding: "18px clamp(12px, 3vw, 24px) 28px",
  display: "flex",
  flexDirection: "column",
  gap: 14,
  color: T.text,
  fontFamily: "inherit",
  fontSize: 13.5,
  lineHeight: 1.55,
  minWidth: 0
};
var logoStyle = {
  width: 28,
  height: 28,
  borderRadius: 8,
  background: T.accentFill,
  color: T.onAccent,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "0.02em",
  flex: "0 0 auto"
};
var TABS = [
  { id: "learn", label: "\u5B66\u4E60" },
  { id: "practice", label: "\u7EC3\u4E60" },
  { id: "graph", label: "\u77E5\u8BC6\u56FE\u8C31" },
  { id: "prompts", label: "\u63D0\u793A\u8BCD" },
  { id: "settings", label: "\u8BBE\u7F6E" }
];
function BrandRow(props) {
  return h(
    "div",
    { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
    h("span", { "aria-hidden": true, style: logoStyle }, "LH"),
    h("h2", { style: { margin: 0, fontSize: 18, lineHeight: 1.3, fontWeight: 650, color: T.text, letterSpacing: "-0.01em" } }, "LearnHarness"),
    props.children
  );
}
function TopBar(props) {
  const { state, lastUpdatedAt, busy, onRefresh } = props;
  const title = typeof state.title === "string" && state.title.trim() ? state.title.trim() : state.mode === "practice" ? "\u672A\u547D\u540D\u7EC3\u4E60" : "\u672A\u547D\u540D\u5B66\u4E60";
  return h(
    "header",
    { style: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 12 } },
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 6, flex: "1 1 320px", minWidth: 0 } },
      h(
        BrandRow,
        null,
        h(Badge, { tone: "info" }, modeLabel(state.mode)),
        h(Badge, { tone: "neutral" }, "\u9636\u6BB5\uFF1A" + phaseLabel(state.phase))
      ),
      h("div", { style: { fontSize: 15, fontWeight: 600, lineHeight: 1.45, color: T.text, wordBreak: "break-word" } }, title)
    ),
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginLeft: "auto" } },
      h("span", {
        title: "\u9875\u9762\u53EF\u89C1\u65F6\u6BCF 2.5 \u79D2\u81EA\u52A8\u5237\u65B0\uFF1B\u5207\u5230\u540E\u53F0\u4F1A\u6682\u505C\u3002",
        style: { fontSize: 11.5, color: T.text3, whiteSpace: "nowrap" }
      }, lastUpdatedAt ? "\u6700\u8FD1\u66F4\u65B0 " + formatClock(lastUpdatedAt) : "\u5C1A\u672A\u66F4\u65B0"),
      h(Button, { variant: "secondary", disabled: busy, onClick: onRefresh }, busy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0")
    )
  );
}
function EmptyStart() {
  return h(
    "div",
    {
      style: {
        ...cardStyle,
        padding: "30px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        textAlign: "center"
      }
    },
    h("div", { style: { fontSize: 16, fontWeight: 650, color: T.text } }, "\u5148\u53D1\u9001\u4E00\u6761\u6D88\u606F\u5F00\u59CB\u5B66\u4E60"),
    h(
      "div",
      { style: { fontSize: 13, color: T.text2, lineHeight: 1.6, maxWidth: 520 } },
      "\u5728\u5BF9\u8BDD\u8F93\u5165\u533A\u53D1\u9001\u4E00\u6761\u6D88\u606F\uFF0C\u8001\u5E08\u4F1A\u5148\u4E86\u89E3\u4F60\u7684\u57FA\u7840\uFF0C\u518D\u5236\u5B9A\u5B66\u4E60\u8BA1\u5212\u3002\u8FD9\u4E2A\u9875\u9762\u4F1A\u81EA\u52A8\u5237\u65B0\uFF0C\u65E0\u9700\u624B\u52A8\u64CD\u4F5C\u3002"
    )
  );
}
var STEPS = [
  { id: "probe", label: "\u63A2\u5E95" },
  { id: "plan", label: "\u8BA1\u5212" },
  { id: "teach", label: "\u6559\u5B66" }
];
function PhaseStepper(props) {
  const phase = typeof props.phase === "string" ? props.phase : "";
  const current = STEPS.findIndex((step) => step.id === phase);
  const inPractice = phase === "practice" || props.mode === "practice";
  const items = [];
  STEPS.forEach((step, index) => {
    const done = current >= 0 && index < current;
    const active = current >= 0 && index === current;
    items.push(h(
      "li",
      {
        key: step.id,
        "aria-current": active ? "step" : void 0,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 10px",
          borderRadius: 10,
          border: "1px solid " + (active ? T.accent : T.borderSoft),
          background: active ? T.ghostActive : "transparent",
          listStyle: "none"
        }
      },
      h("span", {
        "aria-hidden": true,
        style: {
          width: 22,
          height: 22,
          borderRadius: "50%",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11.5,
          fontWeight: 650,
          flex: "0 0 auto",
          background: done ? T.successBg : active ? T.accentFill : "transparent",
          color: done ? T.success : active ? T.onAccent : T.text3,
          border: done || active ? "1px solid transparent" : "1px solid " + T.border
        }
      }, done ? "\u2713" : String(index + 1)),
      h(
        "span",
        { style: { display: "flex", flexDirection: "column", lineHeight: 1.35 } },
        h("span", { style: { fontSize: 13.5, fontWeight: active ? 650 : 500, color: active ? T.text : done ? T.text2 : T.text3 } }, step.label),
        h("span", { style: { fontSize: 11, color: active ? T.text2 : T.text3, whiteSpace: "nowrap" } }, done ? "\u5DF2\u5B8C\u6210" : active ? "\u5F53\u524D\u9636\u6BB5" : "\u672A\u5F00\u59CB")
      )
    ));
    if (index < STEPS.length - 1) {
      items.push(h("li", {
        key: "sep-" + index,
        "aria-hidden": true,
        style: { listStyle: "none", color: T.text3, fontSize: 14, userSelect: "none" }
      }, "\u2192"));
    }
  });
  return h(
    "section",
    { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 10 } },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h("h3", { style: sectionTitle }, "\u5B66\u4E60\u9636\u6BB5"),
      h("span", { style: { fontSize: 11.5, color: T.text3 } }, "\u63A2\u5E95 \u2192 \u8BA1\u5212 \u2192 \u6559\u5B66"),
      inPractice ? h(Badge, { tone: "info" }, "\u5F53\u524D\uFF1A\u7EC3\u4E60") : null
    ),
    h("ol", { style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } }, items),
    inPractice ? h("div", { style: { fontSize: 12, color: T.text2, lineHeight: 1.55 } }, "\u5F53\u524D\u4E3A\u7EC3\u4E60\u6A21\u5F0F\uFF0C\u4E0D\u7ECF\u8FC7\u63A2\u5E95 \u2192 \u8BA1\u5212 \u2192 \u6559\u5B66\u9636\u6BB5\u3002") : null
  );
}
function AssessmentSection(props) {
  const text = formatUnknown(props.value);
  const [open, setOpen] = React.useState(false);
  if (!text.trim()) return null;
  return h(
    "section",
    { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 8 } },
    h(
      "button",
      {
        type: "button",
        "aria-expanded": open,
        onClick: () => setOpen((value) => !value),
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8,
          width: "100%",
          padding: 0,
          border: "none",
          background: "transparent",
          color: "inherit",
          cursor: "pointer",
          font: "inherit",
          textAlign: "left"
        }
      },
      h("span", { "aria-hidden": true, style: { color: T.text3, fontSize: 12, width: 10, flex: "0 0 auto" } }, open ? "\u25BE" : "\u25B8"),
      h("span", { style: sectionTitle }, "\u63A2\u5E95\u8BC4\u4F30"),
      h("span", { style: { marginLeft: "auto", fontSize: 11.5, color: T.text3 } }, open ? "\u6536\u8D77" : "\u5C55\u5F00\u67E5\u770B")
    ),
    open ? h("pre", {
      style: {
        margin: 0,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        fontSize: 12,
        lineHeight: 1.6,
        color: T.text,
        background: T.codeBg,
        border: "1px solid " + T.borderSoft,
        borderRadius: 8,
        padding: "10px 12px",
        maxHeight: 300,
        overflow: "auto"
      }
    }, text) : null
  );
}
function PlanSection(props) {
  const plan = props.plan;
  const nodes = plan && Array.isArray(plan.nodes) ? plan.nodes.filter((node) => !!node && typeof node === "object" && typeof node.id === "string") : [];
  const hasPlan = nodes.length > 0 && plan;
  return h(
    "section",
    { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 10 } },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h("h3", { style: sectionTitle }, "\u5B66\u4E60\u8BA1\u5212"),
      hasPlan && typeof plan.version === "number" ? h(Badge, { tone: "neutral" }, "v" + plan.version) : null
    ),
    hasPlan ? h(PlanGraph, { plan }) : h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 4 } },
      h("div", { style: { fontSize: 13.5, fontWeight: 600, color: T.text } }, "\u7B49\u5F85\u8001\u5E08\u5236\u5B9A\u8BA1\u5212"),
      h("div", { style: { fontSize: 12, color: T.text2, lineHeight: 1.6 } }, "\u5B8C\u6210\u63A2\u5E95\u540E\uFF0C\u8001\u5E08\u4F1A\u5236\u5B9A\u5B66\u4E60\u8BA1\u5212\uFF0C\u5E76\u5728\u8FD9\u91CC\u753B\u51FA\u77E5\u8BC6\u70B9\u4F9D\u8D56\u56FE\u3002")
    )
  );
}
function ArtifactCard(props) {
  const artifact = props.artifact;
  const [open, setOpen] = React.useState(false);
  const isVisual = artifact.kind === "visual";
  const title = typeof artifact.title === "string" && artifact.title ? artifact.title : "\u6F14\u793A " + artifact.id;
  const url = artifactUrl(props.sessionId, artifact.id);
  return h(
    "div",
    {
      style: {
        border: "1px solid " + T.borderSoft,
        borderRadius: 10,
        background: T.base,
        padding: "8px 10px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 0
      }
    },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
      h(
        "div",
        { style: { flex: "1 1 200px", minWidth: 0 } },
        h("div", { style: { fontSize: 13, fontWeight: 600, color: T.text, wordBreak: "break-word" } }, title),
        artifact.brief ? h("div", { style: { fontSize: 12, color: T.text2, lineHeight: 1.55, marginTop: 2, whiteSpace: "pre-wrap", wordBreak: "break-word" } }, artifact.brief) : null
      ),
      h(Badge, { tone: "neutral" }, isVisual ? "\u56FE\u793A" : "\u6F14\u793A"),
      h(Button, { variant: "secondary", onClick: () => setOpen((value) => !value), style: { padding: "3px 10px", fontSize: 12 } }, open ? "\u6536\u8D77\u9884\u89C8" : "\u67E5\u770B\u9884\u89C8")
    ),
    open ? isVisual ? h("img", {
      src: url,
      alt: title,
      loading: "lazy",
      style: { display: "block", maxWidth: "100%", height: "auto", borderRadius: 8, border: "1px solid " + T.borderSoft, background: "#fff" }
    }) : h("iframe", {
      src: url,
      title: title + "\uFF08\u6F14\u793A\uFF09",
      sandbox: "allow-scripts",
      loading: "lazy",
      style: { display: "block", width: "100%", height: 360, border: "1px solid " + T.borderSoft, borderRadius: 8, background: "#fff" }
    }) : null
  );
}
function ArtifactsSection(props) {
  const artifacts = Array.isArray(props.artifacts) ? props.artifacts.filter((artifact) => !!artifact && typeof artifact === "object" && typeof artifact.id === "string") : [];
  if (artifacts.length === 0) return null;
  return h(
    "section",
    { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 8 } },
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 8 } },
      h("h3", { style: sectionTitle }, "\u6F14\u793A\u4E0E\u56FE\u793A"),
      h(Badge, { tone: "neutral" }, String(artifacts.length))
    ),
    artifacts.map((artifact, index) => h(ArtifactCard, {
      key: artifact.id + ":" + index,
      sessionId: props.sessionId,
      artifact
    }))
  );
}
function panelStyle(visible) {
  return { display: visible ? "flex" : "none", flexDirection: "column", gap: 14, minWidth: 0 };
}
function LearnHarnessView(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot, store } = useSessionState(sessionId);
  const [tab, setTab] = React.useState("learn");
  const [manualBusy, setManualBusy] = React.useState(false);
  const state = snapshot.state;
  const pending = state && state.pending && typeof state.pending === "object" ? state.pending : null;
  const pendingCallId = pending && typeof pending.callId === "string" ? pending.callId : "";
  const scrollToDock = React.useCallback(() => {
    try {
      const target = document.querySelector('[data-lh-answer-dock="pending"]');
      if (target && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } catch {
    }
  }, []);
  React.useEffect(() => {
    if (!pendingCallId) return;
    const timer = setTimeout(scrollToDock, 220);
    return () => clearTimeout(timer);
  }, [pendingCallId, scrollToDock]);
  React.useEffect(() => {
    if (state && state.mode === "practice") setTab((current) => current === "learn" ? "practice" : current);
  }, [state?.mode, sessionId]);
  async function manualRefresh() {
    if (manualBusy) return;
    setManualBusy(true);
    try {
      if (store) await store.refresh();
    } finally {
      setManualBusy(false);
    }
  }
  if (!sessionId) {
    return h(
      "div",
      { style: ROOT },
      h("div", { style: { ...cardStyle, padding: "24px 18px", color: T.text2 } }, "\u65E0\u6CD5\u786E\u5B9A\u5F53\u524D\u4F1A\u8BDD\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u8FD9\u4E2A\u4F1A\u8BDD\u3002")
    );
  }
  if (!state) {
    return h(
      "div",
      { style: ROOT },
      h(BrandRow, null),
      snapshot.status === "error" ? h(ErrorNote, {
        message: "\u5B66\u4E60\u72B6\u6001\u52A0\u8F7D\u5931\u8D25\uFF1A" + (snapshot.error ?? "\u672A\u77E5\u9519\u8BEF"),
        onRetry: () => {
          void store?.refresh();
        }
      }) : snapshot.status === "empty" ? h(EmptyStart, null) : h(Hint, null, "\u6B63\u5728\u52A0\u8F7D\u5B66\u4E60\u72B6\u6001\u2026")
    );
  }
  const questionsCount = Array.isArray(state.questions) ? state.questions.length : 0;
  const learnContent = h(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 } },
    pending ? h(
      "div",
      {
        role: "status",
        style: {
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          borderRadius: 10,
          border: "1px solid " + T.accent,
          background: T.ghostActive
        }
      },
      h(Badge, { tone: "info" }, "\u7B49\u5F85\u4F5C\u7B54"),
      h(
        "span",
        { style: { flex: "1 1 180px", minWidth: 0, fontSize: 12.5, color: T.text2, lineHeight: 1.55 } },
        "\u9898\u5361\u5DF2\u53D1\u9001\uFF0C\u8BF7\u5728\u8F93\u5165\u533A\u7684\u300C\u5F85\u4F5C\u7B54\u300D\u5361\u7247\u4E2D\u5B8C\u6210\u3002",
        pending.question && typeof pending.question.question === "string" ? h("span", {
          style: {
            display: "block",
            color: T.text,
            fontWeight: 500,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }
        }, pending.question.question) : null
      ),
      h(Button, { variant: "secondary", onClick: scrollToDock, style: { padding: "4px 10px", fontSize: 12 } }, "\u5B9A\u4F4D\u5230\u9898\u5361")
    ) : null,
    h(PhaseStepper, { phase: state.phase, mode: state.mode }),
    state.goal && typeof state.goal === "string" && state.goal.trim() ? h(
      "section",
      { style: { ...cardStyle, display: "flex", flexDirection: "column", gap: 6 } },
      h("h3", { style: sectionTitle }, "\u5B66\u4E60\u76EE\u6807"),
      h("div", { style: { fontSize: 13, lineHeight: 1.6, color: T.text, whiteSpace: "pre-wrap", wordBreak: "break-word" } }, state.goal)
    ) : null,
    h(AssessmentSection, { value: state.probeAssessment }),
    h(PlanSection, { plan: state.plan }),
    h(ArtifactsSection, { sessionId, artifacts: state.artifacts }),
    h(
      "section",
      null,
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 } },
        h("h3", { style: sectionTitle }, "\u7B54\u9898\u5386\u53F2"),
        h(Badge, { tone: "neutral" }, String(questionsCount)),
        h(Button, {
          variant: "secondary",
          title: "\u5728 DSH \u53F3\u4FA7\u8FB9\u680F\u6253\u5F00\u672C\u4F1A\u8BDD\u7B54\u9898\u8BB0\u5F55\uFF0C\u804A\u5929\u65F6\u4E5F\u80FD\u968F\u65F6\u67E5\u770B",
          onClick: () => {
            openAnswerSidebar(sessionId);
          },
          style: { marginLeft: "auto", padding: "3px 10px", fontSize: 12 }
        }, "\u5728\u4FA7\u680F\u67E5\u770B")
      ),
      h(HistoryPanel, { questions: state.questions, pendingCallId: pendingCallId || null })
    )
  );
  return h(
    "div",
    { style: ROOT },
    h(TopBar, {
      state,
      lastUpdatedAt: snapshot.lastUpdatedAt,
      busy: manualBusy,
      onRefresh: () => {
        void manualRefresh();
      }
    }),
    snapshot.error ? h(ErrorNote, {
      message: "\u72B6\u6001\u5237\u65B0\u5931\u8D25\uFF1A" + snapshot.error + "\uFF08\u5F53\u524D\u663E\u793A\u4E0A\u6B21\u6210\u529F\u83B7\u53D6\u7684\u6570\u636E\uFF09",
      onRetry: () => {
        void store?.refresh();
      }
    }) : null,
    h(
      "div",
      {
        role: "tablist",
        "aria-label": "LearnHarness \u9762\u677F",
        style: { display: "flex", flexWrap: "wrap", gap: 4, borderBottom: "1px solid " + T.borderSoft, paddingBottom: 6 }
      },
      TABS.map((item) => {
        const selected = tab === item.id;
        return h("button", {
          key: item.id,
          type: "button",
          role: "tab",
          id: "lh-tab-" + item.id,
          "aria-selected": selected,
          "aria-controls": "lh-panel-" + item.id,
          onClick: () => setTab(item.id),
          style: {
            padding: "6px 12px",
            borderRadius: 8,
            border: "1px solid " + (selected ? T.border : "transparent"),
            background: selected ? T.ghostActive : "transparent",
            color: selected ? T.text : T.text2,
            fontFamily: "inherit",
            fontSize: 13,
            fontWeight: selected ? 650 : 500,
            cursor: "pointer"
          }
        }, item.label);
      })
    ),
    h(
      "div",
      {
        role: "tabpanel",
        id: "lh-panel-" + tab,
        "aria-labelledby": "lh-tab-" + tab,
        style: { outline: "none", minWidth: 0 }
      },
      h("div", { style: panelStyle(tab === "learn") }, learnContent),
      h(
        "div",
        { style: panelStyle(tab === "practice") },
        h(PracticePanel, { key: sessionId + ":practice", sessionId, active: tab === "practice" })
      ),
      h(
        "div",
        { style: panelStyle(tab === "graph") },
        h(GraphPanel, { key: sessionId + ":graph", sessionId, active: tab === "graph" })
      ),
      h(
        "div",
        { style: panelStyle(tab === "prompts") },
        h(PromptsPanel, { key: sessionId + ":prompts", sessionId, active: tab === "prompts" })
      ),
      h(
        "div",
        { style: panelStyle(tab === "settings") },
        h(SettingsPanel, { key: sessionId + ":settings", sessionId })
      )
    )
  );
}

// src/client/Dock.tsx
var inlineDockCard = {
  boxSizing: "border-box",
  // DSH's conversation.input.dock is a full-width, in-flow column above the
  // composer. Match the composer card's horizontal geometry so the question
  // reads as part of the input area instead of a floating panel.
  width: "calc(100% - var(--dsh-composer-side-clearance, 16px) - var(--dsh-composer-side-clearance, 16px))",
  maxWidth: "var(--dsh-composer-card-max-width, 912px)",
  margin: "0 auto",
  alignSelf: "center",
  flex: "none",
  // Keep the card inside short DSH windows: it scrolls internally instead of
  // growing upward behind the conversation header. Leave the header, some
  // transcript, and the composer seat (about 280px) room in the viewport.
  maxHeight: "clamp(180px, calc(100vh - 280px), 700px)",
  overflowY: "auto",
  overscrollBehavior: "contain",
  border: "1px solid " + T.border,
  borderRadius: 12,
  background: T.card,
  padding: "12px 14px",
  display: "flex",
  flexDirection: "column",
  gap: 10,
  minWidth: 0
};
var sidebarDockCard = {
  boxSizing: "border-box",
  width: "100%",
  flex: "none",
  border: "1px solid " + T.border,
  borderRadius: 12,
  background: T.card,
  padding: "12px 14px",
  display: "flex",
  flexDirection: "column",
  gap: 10,
  minWidth: 0
};
function dockAttrs(mode) {
  return { "data-lh-answer-dock": mode };
}
function synthesizeAnswer(question, payload) {
  const options = Array.isArray(question.options) ? question.options : [];
  const answers = (Array.isArray(payload.values) ? payload.values : []).map((value) => {
    const index = options.findIndex((option) => (typeof option.value === "string" && option.value ? option.value : option.label) === value);
    return index >= 0 ? { label: options[index].label, value, index: index + 1 } : null;
  }).filter((item) => item !== null);
  return {
    kind: question.kind || "ask",
    questionText: typeof question.question === "string" ? question.question : "",
    options: options.map((option, i) => ({ index: i + 1, label: typeof option.label === "string" ? option.label : String(option.value ?? "") })),
    dontKnow: payload.dontKnow === true,
    answers,
    ...payload.other ? { other: payload.other } : {},
    ...payload.text ? { text: payload.text } : {},
    ...payload.thinking ? { thinking: payload.thinking } : {},
    ...payload.confidence !== void 0 ? { confidence: payload.confidence } : {},
    ...payload.dismissed ? { dismissed: true } : {},
    answeredAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function LearnHarnessDock(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot, store } = useSessionState(sessionId);
  const state = snapshot.state;
  const pending = state && state.pending && typeof state.pending === "object" ? state.pending : null;
  const pendingCallId = pending && typeof pending.callId === "string" ? pending.callId : "";
  const [result, setResult] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);
  const alive = React.useRef(true);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  React.useEffect(() => {
    setError(null);
    if (!pendingCallId) return;
    setResult((previous) => previous && previous.callId !== pendingCallId ? null : previous);
  }, [pendingCallId]);
  async function send(payload) {
    if (!sessionId || !pending || submitting || !pendingCallId) return;
    const callId = pendingCallId;
    const question = pending.question;
    const tool = typeof pending.tool === "string" ? pending.tool : "";
    setSubmitting(true);
    setError(null);
    try {
      const response = await submitAnswer(sessionId, { callId, ...payload });
      let answer = response.answer ?? synthesizeAnswer(question, payload);
      if (!alive.current) return;
      setResult({ callId, tool, question, answer });
      if (store) {
        await store.refresh();
        const record = store.getSnapshot().state?.questions?.find((item) => item.callId === callId);
        if (record && record.answer && alive.current) {
          const fresh = record.answer;
          setResult((previous) => previous && previous.callId === callId ? { ...previous, answer: fresh } : previous);
        }
      }
    } catch (caught) {
      if (alive.current) setError(errorMessage(caught));
    } finally {
      if (alive.current) setSubmitting(false);
    }
  }
  if (!sessionId) return null;
  const placement = state?.settings?.answerPlacement === "inline" ? "inline" : "sidebar";
  const surface = props.surface === "sidebar" ? "sidebar" : "inline";
  if (state && placement !== surface) return null;
  const cardStyle2 = surface === "sidebar" ? sidebarDockCard : inlineDockCard;
  if (result && (!pending || pendingCallId === result.callId)) {
    const resultQuestion = result.question && typeof result.question === "object" ? result.question : { id: "", kind: "ask", question: "", mode: "text", options: [] };
    const skipped = result.answer && result.answer.dismissed === true;
    return h(
      "div",
      Object.assign({ style: cardStyle2, "aria-busy": submitting }, dockAttrs("result")),
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
        h(Badge, { tone: skipped ? "neutral" : "success" }, skipped ? "\u5DF2\u8DF3\u8FC7" : "\u5DF2\u63D0\u4EA4"),
        h(Badge, { tone: "neutral" }, kindLabel(result.tool, resultQuestion.kind)),
        h(
          "span",
          { style: { marginLeft: "auto" } },
          h(Button, { variant: "ghost", onClick: () => setResult(null), style: { padding: "2px 8px", fontSize: 12 } }, "\u6536\u8D77")
        )
      ),
      h(QuestionPrompt, { question: resultQuestion, compact: true }),
      h(AnswerReveal, { question: resultQuestion, answer: result.answer })
    );
  }
  if (pending && pending.question) {
    return h(
      "div",
      Object.assign({ style: cardStyle2, "aria-busy": submitting }, dockAttrs("pending")),
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 } },
        h(Badge, { tone: "info" }, "\u5F85\u4F5C\u7B54"),
        h(Badge, { tone: "neutral" }, kindLabel(pending.tool, pending.question.kind)),
        pending.question.questionType === "predict" ? h(Badge, { tone: "neutral" }, "\u9884\u6D4B") : null,
        pending.question.questionType === "check" ? h(Badge, { tone: "neutral" }, "\u68C0\u9A8C") : null,
        submitting ? h("span", { role: "status", style: { marginLeft: "auto", fontSize: 12, color: T.text3 } }, "\u63D0\u4EA4\u4E2D\u2026") : null
      ),
      h(QuestionForm, {
        key: pendingCallId,
        pending,
        submitting,
        error,
        onSubmit: (payload) => {
          void send(payload);
        },
        onSkip: () => {
          void send({ dismissed: true });
        },
        stickyActions: surface === "inline"
      })
    );
  }
  return null;
}

// src/client/ToolView.tsx
var TOOL_COPY = {
  quiz: {
    label: "\u5B66\u4E60\u9898\u5361",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u9898\u5361\u2026" : phase === "result" ? "\u9898\u5361\u5DF2\u7ED3\u675F\uFF0C\u53EF\u5728\u300C\u5B66\u4E60\u300D\u4E2D\u67E5\u770B\u8BB0\u5F55" : "\u5B66\u4E60\u9898\u5361\u5DF2\u53D1\u9001\uFF0C\u8BF7\u5728\u8F93\u5165\u533A\u4F5C\u7B54"
  },
  explain: {
    label: "\u89E3\u91CA\u9898\u5361",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u89E3\u91CA\u9898\u2026" : phase === "result" ? "\u89E3\u91CA\u9898\u5361\u5DF2\u7ED3\u675F\uFF0C\u53EF\u5728\u300C\u5B66\u4E60\u300D\u4E2D\u67E5\u770B\u8BB0\u5F55" : "\u89E3\u91CA\u9898\u5361\u5DF2\u53D1\u9001\uFF0C\u8BF7\u5728\u8F93\u5165\u533A\u4F5C\u7B54"
  },
  probe: {
    label: "\u63A2\u5E95\u9898\u5361",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u63A2\u5E95\u95EE\u9898\u2026" : phase === "result" ? "\u63A2\u5E95\u95EE\u9898\u5DF2\u7ED3\u675F" : "\u63A2\u5E95\u9898\u5361\u5DF2\u53D1\u9001\uFF0C\u8BF7\u5728\u8F93\u5165\u533A\u4F5C\u7B54"
  },
  recall: {
    label: "\u56DE\u987E\u9898\u5361",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u56DE\u987E\u9898\u2026" : phase === "result" ? "\u56DE\u987E\u9898\u5DF2\u7ED3\u675F" : "\u56DE\u987E\u9898\u5361\u5DF2\u53D1\u9001\uFF0C\u8BF7\u5728\u8F93\u5165\u533A\u4F5C\u7B54"
  },
  problem: {
    label: "\u7EC3\u4E60\u9898",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u7EC3\u4E60\u9898\u2026" : phase === "result" ? "\u7EC3\u4E60\u9898\u5DF2\u7ED3\u675F\uFF0C\u53EF\u5728\u300C\u5B66\u4E60\u300D\u2192\u300C\u7EC3\u4E60\u300D\u4E2D\u67E5\u770B\u8BB0\u5F55" : "\u7EC3\u4E60\u9898\u5DF2\u5E03\u7F6E\uFF0C\u8BF7\u5728\u300C\u5B66\u4E60\u300D\u2192\u300C\u7EC3\u4E60\u300D\u4E2D\u4F5C\u7B54"
  },
  conclude: {
    label: "\u9636\u6BB5\u603B\u7ED3",
    text: (phase) => phase === "preparing" ? "\u6B63\u5728\u6574\u7406\u603B\u7ED3\u2026" : phase === "result" ? "\u9636\u6BB5\u603B\u7ED3\u5DF2\u7ED3\u675F" : "\u9636\u6BB5\u603B\u7ED3\u8FDB\u884C\u4E2D\u2026"
  }
};
var dotBase = {
  width: 7,
  height: 7,
  borderRadius: "50%",
  flex: "0 0 auto",
  display: "inline-block",
  marginTop: 6
};
function SafeLearningTool(props) {
  const name = typeof props.toolName === "string" ? props.toolName : "";
  const copy = Object.prototype.hasOwnProperty.call(TOOL_COPY, name) ? TOOL_COPY[name] : null;
  const phase = props.phase === "preparing" || props.phase === "start" || props.phase === "result" ? props.phase : "start";
  const label = copy ? copy.label : "LearnHarness";
  const text = copy ? copy.text(phase) : phase === "preparing" ? "\u6B63\u5728\u51C6\u5907\u2026" : phase === "result" ? "\u5B66\u4E60\u5DE5\u5177\u8C03\u7528\u5DF2\u7ED3\u675F" : "\u5B66\u4E60\u5DE5\u5177\u8C03\u7528\u8FDB\u884C\u4E2D";
  return h(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "7px 10px",
        borderRadius: 8,
        border: "1px solid " + T.borderSoft,
        background: T.card,
        color: T.text2,
        fontSize: 12.5,
        lineHeight: 1.5,
        minWidth: 0
      }
    },
    h("span", {
      "aria-hidden": true,
      style: {
        ...dotBase,
        background: phase === "result" ? "var(--dsw-alias-state-success-primary, #2da44e)" : phase === "preparing" ? T.text3 : T.accent
      }
    }),
    h("span", { style: { fontWeight: 600, color: T.text, flex: "0 0 auto" } }, label),
    h("span", { "aria-hidden": true, style: { color: T.text3, flex: "0 0 auto" } }, "\xB7"),
    h("span", { style: { minWidth: 0, wordBreak: "break-word" } }, text)
  );
}

// src/client/AnswerSidebar.tsx
var ANSWER_TAB_ID = "learnharness-dsh-answers";
var ANSWER_TAB_KIND = "learnharness-answers";
var ANSWER_TAB_TITLE = "\u7B54\u9898\u8BB0\u5F55";
var ROOT2 = {
  boxSizing: "border-box",
  height: "100%",
  overflowY: "auto",
  padding: 14,
  display: "flex",
  flexDirection: "column",
  gap: 12,
  minWidth: 0,
  color: T.text,
  background: T.bg,
  fontFamily: "inherit",
  fontSize: 13.5,
  lineHeight: 1.55
};
var markStyle = {
  width: 28,
  height: 28,
  borderRadius: 8,
  background: T.accentFill,
  color: T.onAccent,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "0.02em",
  flex: "0 0 auto"
};
var tileBase = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 1,
  minWidth: 0,
  padding: "7px 9px",
  borderRadius: 9,
  border: "1px solid",
  fontFamily: "inherit",
  cursor: "pointer",
  textAlign: "left"
};
var headerShortcutStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  height: 28,
  maxWidth: 180,
  padding: "0 9px",
  borderRadius: 8,
  border: "1px solid " + T.borderSoft,
  background: "transparent",
  color: T.text2,
  fontFamily: "inherit",
  fontSize: 12,
  fontWeight: 500,
  lineHeight: 1,
  cursor: "pointer",
  whiteSpace: "nowrap",
  flex: "0 0 auto"
};
function recordsOf(state) {
  return state && Array.isArray(state.questions) ? state.questions.filter((record) => !!record && typeof record === "object" && typeof record.callId === "string") : [];
}
function pendingOf(state) {
  return state && state.pending && typeof state.pending === "object" && typeof state.pending.callId === "string" ? state.pending : null;
}
function AnswerHistoryPanel(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot, store } = useSessionState(sessionId);
  const [filter, setFilter] = React.useState("all");
  const state = snapshot.state;
  const records = recordsOf(state);
  const pending = pendingOf(state);
  const pendingCallId = pending?.callId ?? "";
  const placement = state?.settings?.answerPlacement === "inline" ? "inline" : "sidebar";
  const counts = React.useMemo(() => summarizeAnswers(records, pendingCallId), [records, pendingCallId]);
  const filtered = React.useMemo(() => filterAnswerRecords(records, filter, pendingCallId), [records, filter, pendingCallId]);
  const answered = counts.all - counts.pending - counts.unanswered;
  React.useEffect(() => {
    if (filter !== "all" && counts[filter] === 0) setFilter("all");
  }, [filter, counts]);
  const tiles = [
    { id: "all", label: "\u5168\u90E8", count: counts.all, tone: T.text2 },
    ...ANSWER_STATUS_ORDER.filter((key) => counts[key] > 0).map((key) => ({
      id: key,
      label: ANSWER_STATUS_META[key].label,
      count: counts[key],
      tone: ANSWER_STATUS_META[key].tone
    }))
  ];
  return h(
    "div",
    { style: ROOT2, "data-lh-answer-sidebar": "", "aria-label": "LearnHarness \u7B54\u9898\u8BB0\u5F55" },
    h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 9 } },
      h("span", { "aria-hidden": true, style: markStyle }, "LH"),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 150px" } },
        h("h2", { style: { margin: 0, fontSize: 17, lineHeight: 1.3, fontWeight: 650, color: T.text } }, "\u7B54\u9898\u8BB0\u5F55"),
        h(
          "span",
          { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.45 } },
          state ? "\u672C\u4F1A\u8BDD\u5168\u90E8\u9898\u5361 \xB7 \u5171 " + counts.all + " \u9898 \xB7 \u5DF2\u4F5C\u7B54 " + Math.max(0, answered) : "\u672C\u4F1A\u8BDD\u5168\u90E8\u7B54\u9898\u60C5\u51B5"
        )
      ),
      state ? h(Button, {
        variant: "secondary",
        disabled: snapshot.refreshing,
        onClick: () => {
          void store?.refresh();
        },
        style: { padding: "3px 9px", fontSize: 12, borderRadius: 7 },
        title: "\u7ACB\u5373\u5237\u65B0\u7B54\u9898\u8BB0\u5F55"
      }, snapshot.refreshing ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0") : null
    ),
    !sessionId ? h(Hint, null, "\u65E0\u6CD5\u786E\u5B9A\u5F53\u524D\u4F1A\u8BDD\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u8FD9\u4E2A\u4F1A\u8BDD\u3002") : snapshot.status === "error" && !state ? h(ErrorNote, { message: "\u7B54\u9898\u8BB0\u5F55\u52A0\u8F7D\u5931\u8D25\uFF1A" + (snapshot.error ?? "\u672A\u77E5\u9519\u8BEF"), onRetry: () => {
      void store?.refresh();
    } }) : snapshot.status === "empty" ? h(Hint, null, "\u8FD9\u4E2A\u4F1A\u8BDD\u8FD8\u6CA1\u6709 LearnHarness \u7B54\u9898\u8BB0\u5F55\u3002\u5F00\u59CB\u4E00\u4E2A LearnHarness \u5B66\u4E60\u6216\u7EC3\u4E60\u4F1A\u8BDD\u540E\uFF0C\u5168\u90E8\u9898\u5361\u548C\u4F5C\u7B54\u4F1A\u5B9E\u65F6\u51FA\u73B0\u5728\u8FD9\u91CC\u3002") : !state ? h(Hint, null, "\u6B63\u5728\u8BFB\u53D6\u672C\u4F1A\u8BDD\u7684\u7B54\u9898\u8BB0\u5F55\u2026") : h(
      React.Fragment,
      null,
      snapshot.error ? h(ErrorNote, { message: "\u5237\u65B0\u5931\u8D25\uFF1A" + snapshot.error + "\uFF08\u663E\u793A\u4E0A\u6B21\u6210\u529F\u6570\u636E\uFF09", onRetry: () => {
        void store?.refresh();
      } }) : null,
      placement === "sidebar" ? h(LearnHarnessDock, { sessionId, surface: "sidebar" }) : null,
      pending && placement === "inline" ? h(
        "div",
        {
          role: "status",
          style: {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            padding: "9px 11px",
            borderRadius: 10,
            border: "1px solid " + T.accent,
            background: T.ghostActive,
            color: T.text2,
            fontSize: 12.5,
            lineHeight: 1.55
          }
        },
        h("span", { style: { color: T.accent, fontWeight: 600 } }, "\u5F85\u4F5C\u7B54"),
        h("span", { style: { flex: "1 1 150px", minWidth: 0 } }, "\u8BF7\u5728\u8F93\u5165\u6846\u4E0A\u65B9\u7684\u4F5C\u7B54\u5361\u7247\u5B8C\u6210\uFF0C\u63D0\u4EA4\u540E\u8FD9\u91CC\u4F1A\u81EA\u52A8\u66F4\u65B0\u3002")
      ) : null,
      records.length === 0 ? h(Hint, null, "\u8FD8\u6CA1\u6709\u7B54\u9898\u8BB0\u5F55\u3002\u8001\u5E08\u53D1\u9001\u9898\u5361\u540E\uFF0C\u4F60\u7684\u4F5C\u7B54\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002") : h(
        React.Fragment,
        null,
        h("div", {
          role: "group",
          "aria-label": "\u6309\u7B54\u9898\u72B6\u6001\u7B5B\u9009",
          style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(74px, 1fr))", gap: 6 }
        }, tiles.map((tile) => {
          const active = filter === tile.id;
          return h(
            "button",
            {
              key: tile.id,
              type: "button",
              "aria-pressed": active,
              "data-lh-answer-filter": tile.id,
              onClick: () => setFilter(tile.id),
              title: "\u53EA\u770B\uFF1A" + tile.label,
              style: Object.assign({}, tileBase, {
                borderColor: active ? T.accent : T.borderSoft,
                background: active ? T.ghostActive : "transparent",
                color: T.text
              })
            },
            h("span", { style: { fontSize: 17, lineHeight: 1.25, fontWeight: 650, color: active ? T.accent : T.text } }, String(tile.count)),
            h("span", { style: { fontSize: 11.5, lineHeight: 1.35, color: T.text2, whiteSpace: "nowrap" } }, tile.label)
          );
        })),
        filtered.length === 0 ? h(Hint, null, "\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u9898\u76EE\u3002") : h("div", { "data-lh-answer-list": "" }, h(HistoryPanel, { questions: filtered, pendingCallId: pendingCallId || null })),
        h(
          "div",
          { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55, paddingTop: 2 } },
          "\u70B9\u51FB\u9898\u76EE\u5C55\u5F00\u9898\u5E72\u3001\u4F60\u7684\u4F5C\u7B54\u3001\u6B63\u786E\u7B54\u6848\u4E0E\u89E3\u6790\u3002",
          snapshot.lastUpdatedAt ? " \u6700\u8FD1\u66F4\u65B0 " + formatClock(snapshot.lastUpdatedAt) + "\u3002" : ""
        )
      )
    )
  );
}
function AnswerSidebarShortcut(props) {
  const sessionId = typeof props.sessionId === "string" ? props.sessionId : "";
  const { snapshot } = useSessionState(sessionId);
  const state = snapshot.state;
  const pending = pendingOf(state);
  const placement = state?.settings?.answerPlacement === "inline" ? "inline" : "sidebar";
  const lastAutoOpened = React.useRef("");
  React.useEffect(() => {
    if (placement !== "sidebar") lastAutoOpened.current = "";
  }, [placement]);
  React.useEffect(() => {
    if (!sessionId || !state || !pending || placement !== "sidebar") return;
    const callId = pending.callId;
    if (!callId || lastAutoOpened.current === callId) return;
    const timer = setTimeout(() => {
      if (lastAutoOpened.current === callId) return;
      lastAutoOpened.current = callId;
      openAnswerSidebar(sessionId);
    }, 180);
    return () => clearTimeout(timer);
  }, [sessionId, pending?.callId, placement, !!state]);
  if (!sessionId || !state) return null;
  const records = recordsOf(state);
  const waiting = !!pending;
  return h(
    "button",
    {
      type: "button",
      "data-lh-answer-shortcut": "",
      onClick: () => {
        openAnswerSidebar(sessionId);
      },
      title: waiting ? "\u6709\u5F85\u4F5C\u7B54\u9898\u5361\uFF1B\u70B9\u51FB\u5728\u53F3\u4FA7\u8FB9\u680F\u67E5\u770B\u5168\u90E8\u7B54\u9898\u60C5\u51B5" : "\u5728\u53F3\u4FA7\u8FB9\u680F\u67E5\u770B\u672C\u4F1A\u8BDD\u5168\u90E8\u7B54\u9898\u8BB0\u5F55",
      "aria-label": "\u6253\u5F00\u53F3\u4FA7\u7B54\u9898\u8BB0\u5F55\uFF08\u5171 " + records.length + " \u9898\uFF09",
      style: headerShortcutStyle
    },
    h("span", { "aria-hidden": true, style: { width: 6, height: 6, borderRadius: "50%", background: waiting ? T.accent : T.success, flex: "0 0 auto" } }),
    h("span", null, "\u7B54\u9898\u8BB0\u5F55"),
    h("span", { style: { fontSize: 11.5, color: T.text3 } }, String(records.length))
  );
}

// src/client/session-scope.ts
function isLearnHarnessPreset(value) {
  return value === "learnharness" || value === "learnharness-practice";
}
function observeLearnHarnessPresence(ctx, onChange) {
  let active = false;
  let disposed = false;
  let face;
  let stopPreset = () => {
  };
  const sync = () => {
    if (disposed) return;
    const current = ctx.uiSession.adapter.current.getSnapshot();
    const sessionId = typeof current?.key === "string" && current.key ? current.key : "";
    const binding = sessionId ? ctx.sessions.binding(sessionId) : void 0;
    const projections = binding?.session?.projections;
    const nextFace = projections && typeof projections.faceOf === "function" ? projections.faceOf("agentPreset") : void 0;
    if (nextFace !== face) {
      stopPreset();
      face = nextFace;
      stopPreset = nextFace && typeof nextFace.subscribe === "function" ? nextFace.subscribe(sync) : () => {
      };
    }
    let preset;
    try {
      preset = face?.getSnapshot();
    } catch {
      preset = void 0;
    }
    const next = isLearnHarnessPreset(preset);
    if (next !== active) {
      active = next;
      onChange(active);
    }
  };
  const stopCurrent = ctx.uiSession.adapter.current.subscribe(sync);
  sync();
  return () => {
    if (disposed) return;
    disposed = true;
    stopCurrent();
    stopPreset();
    face = void 0;
  };
}

// src/client/index.tsx
var SAFE_TOOL_KEYS = ["quiz", "explain", "probe", "recall", "problem", "conclude"];
function isCurrentScopeLearnHarness(props) {
  return typeof props.useProjection === "function" && isLearnHarnessPreset(props.useProjection("agentPreset"));
}
function View(props) {
  if (!isCurrentScopeLearnHarness(props)) return null;
  return h(ErrorBoundary, { fallbackLabel: "\u5B66\u4E60\u5DE5\u4F5C\u53F0" }, h(LearnHarnessView, props));
}
function Dock(props) {
  if (!isCurrentScopeLearnHarness(props)) return null;
  return h(ErrorBoundary, { fallbackLabel: "\u5F85\u4F5C\u7B54\u9898\u5361" }, h(LearnHarnessDock, props));
}
function ToolView(props) {
  return h(ErrorBoundary, { fallbackLabel: "\u5B66\u4E60\u5DE5\u5177\u5361\u7247" }, h(SafeLearningTool, props));
}
function AnswerSidebarView(props) {
  if (!isCurrentScopeLearnHarness(props)) return null;
  return h(ErrorBoundary, { fallbackLabel: "\u7B54\u9898\u8BB0\u5F55\u4FA7\u680F" }, h(AnswerHistoryPanel, props));
}
function HeaderAnswersShortcut(props) {
  if (!isCurrentScopeLearnHarness(props)) return null;
  return h(ErrorBoundary, { fallbackLabel: "\u7B54\u9898\u8BB0\u5F55\u5165\u53E3" }, h(AnswerSidebarShortcut, props));
}
var inject = ["slots", "sidebarRightTabs", "sidebarRight", "sessions", "uiSession"];
function apply(ctx) {
  ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
    name: "conversation.input.dock",
    id: "learnharness-answer-dock",
    order: 80
  }, Dock));
  ctx.slots.inject("tool.call.toolview", function* () {
    for (const key of SAFE_TOOL_KEYS) {
      yield ctx.slots.register({ name: "tool.call.toolview", key }, ToolView);
    }
  });
  ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
    name: "sidebar.right.pane.tab",
    key: ANSWER_TAB_ID
  }, AnswerSidebarView));
  ctx.effect(() => setAnswerSidebarOpener((sessionId) => {
    if (!ctx.sidebarRight || typeof ctx.sidebarRight.openTabIn !== "function") {
      throw new Error("DSH right sidebar is unavailable");
    }
    ctx.sidebarRight.openTabIn(sessionId, ANSWER_TAB_KIND);
  }), "learnharness: answer sidebar opener");
  ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
    name: "conversation.session.header.utilities",
    id: "learnharness-answer-records",
    order: 40
  }, HeaderAnswersShortcut));
  ctx.effect(() => {
    let disposeSurface;
    let wantedActive = false;
    let scheduled = false;
    let disposed = false;
    const mountSurface = () => {
      const cleanups = [];
      const cleanup = () => {
        while (cleanups.length > 0) {
          try {
            cleanups.pop()?.();
          } catch (error) {
            console.error("[learnharness-dsh] preset surface cleanup failed:", error);
          }
        }
      };
      try {
        cleanups.push(ctx.slots.inject("conversation.view", () => ctx.slots.register({
          name: "conversation.view",
          id: "learnharness",
          order: 30,
          label: () => "\u5B66\u4E60"
        }, View)));
        cleanups.push(ctx.sidebarRightTabs.register({
          id: ANSWER_TAB_ID,
          kind: ANSWER_TAB_KIND,
          title: () => ANSWER_TAB_TITLE,
          guide: [{
            id: "answers",
            order: 70,
            title: () => ANSWER_TAB_TITLE,
            description: () => "\u67E5\u770B\u672C\u4F1A\u8BDD\u5168\u90E8\u9898\u5361\u3001\u4F5C\u7B54\u4E0E\u89E3\u6790"
          }]
        }));
        return cleanup;
      } catch (error) {
        cleanup();
        throw error;
      }
    };
    const applyPresetState = () => {
      if (wantedActive === (disposeSurface !== void 0)) return;
      if (!wantedActive) {
        const dispose = disposeSurface;
        disposeSurface = void 0;
        try {
          dispose?.();
        } catch (error) {
          console.error("[learnharness-dsh] preset surface cleanup failed:", error);
        }
        return;
      }
      try {
        disposeSurface = mountSurface();
      } catch (error) {
        disposeSurface = void 0;
        console.error("[learnharness-dsh] preset surface mount failed:", error);
      }
    };
    const setPresetEnabled = (enabled) => {
      wantedActive = enabled;
      if (scheduled || disposed) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        if (!disposed) applyPresetState();
      });
    };
    let stopPresence;
    try {
      stopPresence = observeLearnHarnessPresence(ctx, setPresetEnabled);
    } catch (error) {
      console.error("[learnharness-dsh] preset gate failed:", error);
    }
    return () => {
      disposed = true;
      stopPresence?.();
      const dispose = disposeSurface;
      disposeSurface = void 0;
      dispose?.();
    };
  }, "learnharness-dsh: preset-gated learner surfaces");
}
module.exports = { inject, apply };

return module.exports;
} });
