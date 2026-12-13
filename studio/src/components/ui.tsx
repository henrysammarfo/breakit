import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconCheck, IconCopy } from "./Icons";

export type BtnState = "idle" | "loading" | "done" | "error";
const springSnappy = { type: "spring" as const, visualDuration: 0.25, bounce: 0.15 };

// Morphing button: label narrates progress (idle -> loading -> done/error).
export function MorphButton(props: { state: BtnState; labels: { idle: string; loading: string; done: string; error?: string }; onClick?: () => void; disabled?: boolean; reason?: string; variant?: "primary" | "secondary" | "break"; icon?: ReactNode; size?: "md" | "lg"; full?: boolean; }) {
  const { state, labels, variant = "primary", size = "lg" } = props;
  const label = state === "loading" ? labels.loading : state === "done" ? labels.done : state === "error" ? (labels.error ?? "Try again") : labels.idle;
  return (
    <div className={"btn-wrap" + (props.full ? " full" : "")}>
      <motion.button layout transition={springSnappy} type="button"
        className={"btn btn-" + size + " btn-" + variant + (state === "done" ? " is-done" : "") + (state === "error" ? " is-error" : "")}
        onClick={props.onClick} disabled={props.disabled || state === "loading"} aria-busy={state === "loading"}
        data-loading={state === "loading" ? "" : undefined}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={label} className="btn-label" initial={{ opacity: 0, y: 8, filter: "blur(2px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(2px)" }} transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}>
            {state === "loading" ? <span className="spinner" /> : state === "done" ? <IconCheck width={18} height={18} /> : props.icon}
            {label}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      {props.disabled && props.reason && state !== "loading" ? <p className="hint">{props.reason}</p> : null}
    </div>
  );
}

export function CopyBox({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <div className="copybox">
      <div className="copybox-head"><span className="eyebrow">{label}</span>
        <button type="button" className="btn btn-sm btn-ghost" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); clearTimeout(t.current); t.current = window.setTimeout(() => setDone(false), 1800); }}>
          {done ? <><IconCheck width={16} height={16} /> Copied</> : <><IconCopy width={16} height={16} /> Copy</>}
        </button>
      </div>
      <pre className="mono-block">{text}</pre>
    </div>
  );
}

export function Skeleton({ h = 16, w = "100%", r = 10 }: { h?: number; w?: number | string; r?: number }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r }} />;
}

export function ErrorLine({ children }: { children: ReactNode }) {
  return <p className="error-line" role="alert">{children}</p>;
}

export function Field(props: { label: string; help?: string; children: ReactNode; id: string; error?: string }) {
  return (
    <div className="field">
      <label htmlFor={props.id} className="field-label">{props.label}</label>
      {props.children}
      {props.error ? <p className="field-error" id={props.id + "-err"}>{props.error}</p> : props.help ? <p className="field-help" id={props.id + "-help"}>{props.help}</p> : null}
    </div>
  );
}
