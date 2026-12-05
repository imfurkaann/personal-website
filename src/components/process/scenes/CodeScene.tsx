import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import s from "./CodeScene.module.css";

type Tok = [cls: "k" | "f" | "s" | "n" | "p" | "c", text: string];

// Sample code: generic RAG query, not a real project.
const FILE: Tok[][] = [
  [["k", "import"], ["p", " numpy "], ["k", "as"], ["p", " np"]],
  [],
  [["k", "def"], ["f", " embed"], ["p", "(text: "], ["f", "str"], ["p", "):"]],
  [["p", "    v = model."], ["f", "encode"], ["p", "(text)"]],
  [["k", "    return"], ["p", " v / np.linalg."], ["f", "norm"], ["p", "(v)"]],
  [],
  [["k", "def"], ["f", " search"], ["p", "(query: "], ["f", "str"], ["p", ", top_k: "], ["f", "int"], ["p", " = "], ["n", "5"], ["p", "):"]],
  [["p", "    scores = index @ "], ["f", "embed"], ["p", "(query)"]],
  [], // line 9: reviewed line (rendered separately)
  [["k", "    return"], ["p", " [chunks[i] "], ["k", "for"], ["p", " i "], ["k", "in"], ["p", " best]"]],
  [],
  [["k", "def"], ["f", " selove"], ["p", "(query: "], ["f", "str"], ["p", ") -> "], ["f", "dict"], ["p", ":"]],
  [["p", "    hits = "], ["f", "search"], ["p", "(query)"]],
  [["p", "    reply = "], ["f", "llm"], ["p", "(build_prompt(query, hits))"]],
  [["p", "    sources = [h["], ["s", '"id"'], ["p", "] "], ["k", "for"], ["p", " h "], ["k", "in"], ["p", " hits]"]],
  [["k", "    return"], ["p", " {"], ["s", '"text"'], ["p", ": reply, "], ["s", '"sources"'], ["p", ": sources}"]],
];
const OLD: Tok[] = [["p", "    best = np."], ["f", "argsort"], ["p", "(scores)[:top_k]"]];
const NEW: Tok[] = [["p", "    best = np."], ["f", "argsort"], ["p", "(-scores)[:top_k]"]];
const FIX_ROW = 8;

const TERM: { t: number; cls?: string; text: string }[] = [
  { t: 0.76, cls: "cmd", text: "$ pytest -q" },
  { t: 0.79, cls: "ok", text: "3 passed" },
  { t: 0.82, cls: "cmd", text: "$ git add ." },
  { t: 0.86, cls: "cmd", text: '$ git commit -m "feat: add RAG query"' },
  { t: 0.9, text: "[feature/rag-query] feat: add RAG query" },
  { t: 0.92, cls: "ok", text: "3 files changed, +48 \u22126" },
];

function Toks({ toks, c }: { toks: Tok[]; c: Record<string, string> }) {
  return toks.map(([k, t], i) => (
    <span key={i} className={c[k]}>
      {t}
    </span>
  ));
}

export async function CodeScene() {
  const t = await getTranslations("processCode");
  const at = (v: number) => ({ "--t": v }) as CSSProperties;

  return (
    <div className={s.scene} data-scene="code" aria-hidden="true">
      <div className={s.editor}>
        <div className={s.bar}>
          <span className={s.tab}>rag.py</span>
          <span className={s.badge}>
            <span className={s.check}>{"\u2713"}</span> {t("badge")}
          </span>
        </div>
        <div className={s.body}>
          <span className={s.caret} />
          {FILE.map((toks, i) => (
            <div key={i} className={s.ln}>
              <span className={s.no}>{i + 1}</span>
              {i === FIX_ROW ? (
                <span className={s.fix}>
                  <span className={`${s.code} ${s.ai} ${s.old}`} style={at(0.18 + i * 0.02)}>
                    <Toks toks={OLD} c={s} />
                  </span>
                  <span className={s.neu}>
                    <Toks toks={NEW} c={s} />
                  </span>
                </span>
              ) : (
                <span className={`${s.code} ${s.ai}`} style={at(0.18 + i * 0.02)}>
                  <Toks toks={toks} c={s} />
                </span>
              )}
            </div>
          ))}
          <div className={s.comment}>
            <span className={s.who}>{t("reviewer")}</span>
            {t("comment")}
          </div>
        </div>
        <div className={s.prompt}>
          <span className={s.plabel}>{t("promptLabel")}</span>
          <span className={s.ptext}>{t("prompt")}</span>
        </div>
      </div>

      <div className={s.term}>
        <div className={s.bar}>
          <span className={s.tab}>zsh</span>
          <span className={s.sample}>{t("example")}</span>
        </div>
        <div className={s.tbody}>
          {TERM.map((l, i) => (
            <div key={i} className={`${s.tl} ${l.cls ? s[l.cls] : ""}`} style={at(l.t)}>
              {l.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
