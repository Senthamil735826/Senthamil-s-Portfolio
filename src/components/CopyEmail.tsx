"use client";

import { useRef, useState } from "react";

interface CopyEmailProps {
  email: string;
  copyLabel: string;
  copiedLabel: string;
}

export default function CopyEmail({
  email,
  copyLabel,
  copiedLabel,
}: CopyEmailProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");
  const emailRef = useRef<HTMLSpanElement>(null);

  const selectEmailText = () => {
    const el = emailRef.current;
    if (!el) return false;
    const selection = window.getSelection();
    if (!selection) return false;
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2200);
    } catch {
      const selected = selectEmailText();
      let execSuccess = false;
      if (selected) {
        try {
          execSuccess = document.execCommand("copy");
        } catch {
          execSuccess = false;
        }
      }
      setStatus(execSuccess ? "copied" : "selected");
      window.setTimeout(() => setStatus("idle"), 2600);
    }
  };

  const buttonText =
    status === "copied"
      ? copiedLabel
      : status === "selected"
      ? "Selected — press Ctrl/Cmd+C"
      : copyLabel;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <span
        ref={emailRef}
        className="break-all text-xl font-medium tracking-tight text-fg sm:text-3xl"
      >
        {email}
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="border border-line px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-bg"
      >
        {buttonText}
      </button>

      <span className="sr-only" aria-live="polite">
        {status === "copied" ? `${email} copied to clipboard.` : ""}
      </span>
    </div>
  );
}
