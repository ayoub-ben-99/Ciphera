"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Cipher } from "./ciphers";
import { CipherArtwork } from "./CipherArtwork";
import { Icon } from "@/components/Icon";
import { SegmentedControl } from "@/components/SegmentedControl";
import { PrimaryButton } from "@/components/PrimaryButton";
import { StatusMessage } from "@/components/StatusMessage";
import { copyText } from "@/lib/clipboard";
import type { CipherText, UIStrings } from "@/i18n/LocaleProvider";

export function CipherDialog({
  selected,
  info,
  t,
  onClose,
}: {
  selected: Cipher;
  info: CipherText;
  t: UIStrings;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selected) return;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(
        dialog,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" },
      );
      gsap.fromTo(
        dialog.querySelectorAll(
          ".modal-header, .detail-story > *, .detail-work > *",
        ),
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.035,
          delay: 0.12,
          ease: "power2.out",
        },
      );
      gsap.fromTo(
        dialog.querySelector(".artwork-large"),
        { rotation: -25, scale: 0.8, opacity: 0 },
        { rotation: 0, scale: 1, opacity: 1, duration: 1, ease: "power3.out" },
      );
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      gsap.killTweensOf(dialog);
      gsap.killTweensOf(dialog.querySelectorAll("*"));
    };
  }, [selected]);
  const [text, setText] = useState("");
  const [key, setKey] = useState(selected.keyDefault || "");
  const [result, setResult] = useState("");
  const [notice, setNotice] = useState<keyof UIStrings | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const limit = mode === "decrypt" ? 25000 : 5000;
  async function run() {
    if (busy) return;
    if (!text) {
      setNotice("empty");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const fn = mode === "decrypt" ? selected.decrypt : selected.encrypt;
      if (!fn) throw Error();
      setResult(await fn(text, key));
      setNotice("done");
    } catch {
      setResult("");
      setNotice("error");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    setNotice(await copyText(result));
  }
  useEffect(() => {
    if (
      !result ||
      !dialogRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cipher-result",
        { y: 8, opacity: 0.55 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, dialogRef);
    return () => ctx.revert();
  }, [result]);
  return (
    <dialog
      ref={dialogRef}
      className="cipher-modal [scrollbar-width:thin] [scrollbar-color:#262626_#f5f5f5] dark:[scrollbar-color:#a3a3a3_#171717] fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[1020px] overflow-auto rounded-[20px] border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-0 text-neutral-800 dark:text-neutral-100 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:max-h-[90dvh] sm:w-[calc(100%-40px)]"
      aria-labelledby="cipher-modal-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="modal-header sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-700 bg-white/95 dark:bg-neutral-900/95 px-5 py-4 backdrop-blur-md sm:px-7 [&_h2]:mt-0.5 [&_h2]:text-start [&_h2]:text-xl [&_h2]:font-semibold">
        <div>
          <span className="modal-kicker text-[11px] text-neutral-500 dark:text-neutral-400">
            {t.story}
          </span>
          <h2 id="cipher-modal-title" dir="ltr">
            {selected.name}
          </h2>
        </div>
        <button
          className="modal-close grid size-[42px] shrink-0 place-items-center rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 transition hover:bg-neutral-100 dark:hover:bg-neutral-800"
          onClick={() => dialogRef.current?.close()}
          aria-label={t.close}
          autoFocus
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="cipher-detail grid md:grid-cols-2">
        <div className="detail-story bg-[#f6f6f6] dark:bg-neutral-900 p-6 md:border-e md:border-neutral-200 dark:md:border-neutral-700 sm:p-7 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-neutral-600 dark:[&>p]:text-neutral-300 [&>h3]:text-sm [&>h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:mb-2 [&_li]:text-sm [&_li]:leading-relaxed [&_li]:text-neutral-600 dark:[&_li]:text-neutral-300">
          <div className="modal-art mb-6 h-[130px] overflow-hidden rounded-2xl bg-[#ebebeb] dark:bg-neutral-800 text-[#555555] dark:text-neutral-300 sm:h-[158px]">
            <CipherArtwork id={selected.id} large />
          </div>
          <span className="eyebrow text-[11px] font-semibold tracking-wider text-neutral-500 dark:text-neutral-400">
            {t.story}
          </span>
          <div className="detail-title my-3 flex items-center gap-3 [&_h2]:text-xl [&_h2]:font-semibold [&_span]:rounded-full [&_span]:bg-neutral-200 [&_span]:px-2 [&_span]:py-1 [&_span]:text-[11px]">
            <h2 dir="ltr">{selected.name}</h2>
            <span>{t[selected.kind]}</span>
          </div>
          <p>{info.story}</p>
          <div className="detail-meta my-6 grid grid-cols-2 gap-5 border-y border-neutral-200 dark:border-neutral-700 py-4 [&_small]:block [&_small]:text-[11px] [&_small]:text-neutral-500 dark:[&_small]:text-neutral-400 [&_strong]:mt-1 [&_strong]:block [&_strong]:text-[13px]">
            <div>
              <small>{t.year}</small>
              <strong>{info.year}</strong>
            </div>
            <div>
              <small>{t.inventor}</small>
              <strong>{info.inventor}</strong>
            </div>
          </div>
          <h3>{t.how}</h3>
          <ol>
            {Object.values(info.how).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {selected.kind === "historical" && (
            <p className="warning border-s-[3px] border-neutral-600 bg-neutral-100 dark:bg-neutral-800 p-3 text-xs! text-neutral-800! dark:text-neutral-100!">
              {t.warning}
            </p>
          )}
        </div>
        <div className="detail-work p-6 sm:p-7 [&>h2]:text-xl [&>h2]:font-semibold [&>p]:text-sm [&>p]:text-neutral-500 dark:[&>p]:text-neutral-400 [&>label]:mt-4 [&>label]:mb-2 [&>label]:block [&>label]:text-[13px] [&>label]:font-semibold [&_textarea]:w-full [&_textarea]:min-h-[110px] [&_textarea]:resize-y [&_textarea]:rounded-[14px] [&_textarea]:border [&_textarea]:border-neutral-300 dark:[&_textarea]:border-neutral-600 dark:[&_textarea]:bg-neutral-800 [&_textarea]:p-3 [&_textarea]:text-sm [&_input]:w-full [&_input]:rounded-[14px] [&_input]:border [&_input]:border-neutral-300 dark:[&_input]:border-neutral-600 dark:[&_input]:bg-neutral-800 [&_input]:p-3 [&_input]:text-sm">
          <h2>{t.lab}</h2>
          <p>{t.local}</p>
          <SegmentedControl
            label={t.lab}
            className="my-6 w-full"
            value={mode}
            items={[
              {
                value: "encrypt",
                label: selected.kind === "hash" ? t.digest : t.encrypt,
              },
              {
                value: "decrypt",
                label: t.decrypt,
                disabled: !selected.decrypt,
              },
            ]}
            onChange={(next) => {
              setMode(next as "encrypt" | "decrypt");
              setResult("");
              setNotice(null);
            }}
          />
          <label htmlFor="cipher-input">
            {mode === "decrypt" ? t.encrypted : t.input}
          </label>
          <textarea
            id="cipher-input"
            maxLength={limit}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.write}
          />
          <div className="character-count mt-1 text-end font-mono text-xs text-neutral-500 dark:text-neutral-400">
            {text.length} / {limit}
          </div>
          {info.keyLabel && (
            <>
              <label htmlFor="cipher-key">{info.keyLabel}</label>
              <input
                id="cipher-key"
                type={selected.id === "aes" ? "password" : "text"}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder={info.keyLabel}
              />
            </>
          )}
          <PrimaryButton onClick={run} disabled={busy}>
            <Icon name="lock" />
            {busy
              ? t.processing
              : mode === "decrypt"
                ? t.decrypt
                : selected.kind === "hash"
                  ? t.digest
                  : t.encrypt}
          </PrimaryButton>
          <label htmlFor="cipher-result">{t.result}</label>
          <div className="cipher-result relative [&_textarea]:pe-14 [&_button]:absolute [&_button]:end-2 [&_button]:top-2 [&_button]:grid [&_button]:size-10 [&_button]:place-items-center [&_button]:rounded-full [&_button]:border [&_button]:border-neutral-200 [&_button]:bg-white dark:[&_button]:bg-neutral-700 dark:[&_button]:border-neutral-600">
            <textarea
              id="cipher-result"
              readOnly
              value={result}
              placeholder={t.resultPlaceholder}
            />
            <button onClick={copy} disabled={!result} aria-label={t.copy}>
              <Icon name="copy" />
            </button>
          </div>
          <StatusMessage>{notice ? t[notice] : ""}</StatusMessage>
        </div>
      </div>
    </dialog>
  );
}
