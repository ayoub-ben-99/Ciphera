"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ciphers, type Cipher } from "./ciphers";
import { CipherArtwork } from "./CipherArtwork";
import { Icon } from "./Icon";
import { Shell, useIntro, copyText } from "./shared";
import {
  useLang,
  useCipherTranslations,
  type UIStrings,
} from "../../i18n/LocaleProvider";

export function CipherTool() {
  const { lang, t, change } = useLang();
  const cipherTranslations = useCipherTranslations();
  const root = useRef<HTMLDivElement>(null);
  useIntro(root);
  const [selected, setSelected] = useState<Cipher | null>(null);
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
  const [key, setKey] = useState("");
  const [result, setResult] = useState("");
  const [notice, setNotice] = useState<keyof UIStrings | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    if (
      !root.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const cards = root.current.querySelectorAll(".cipher-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.045, ease: "power3.out" },
    );
    return () => {
      gsap.killTweensOf(cards);
    };
  }, [filter]);
  const limit = mode === "decrypt" ? 25000 : 5000;
  function select(c: Cipher) {
    setSelected(c);
    setText("");
    setResult("");
    setKey(c.keyDefault || "");
    setMode("encrypt");
    setNotice(null);
  }
  async function run() {
    if (!selected || busy) return;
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
  const info = selected ? cipherTranslations[selected.id] : null;
  return (
    <Shell active="cipher" lang={lang} t={t} change={change}>
      <div
        className="page cipher-page mx-auto w-[calc(100%-40px)] max-w-[1120px] py-11 sm:w-[calc(100%-56px)] sm:py-16 lg:pt-[76px] lg:pb-24"
        ref={root}
      >
        <div className="page-heading reveal mb-9 max-w-[690px] [&_h1]:my-3 [&_h1]:text-[32px] [&_h1]:font-normal [&_h1]:leading-snug [&_h1]:tracking-tight sm:[&_h1]:text-5xl [&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-neutral-500">
          <span className="eyebrow text-[11px] font-semibold tracking-wider text-neutral-500">
            02 / {t.cipher}
          </span>
          <h1>{t.introCipher}</h1>
          <p>{t.cipherDesc}</p>
        </div>
        <section>
          <div className="collection-heading reveal mb-6 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end [&_h2]:text-xl [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-neutral-500">
            <div>
              <h2>{t.collection}</h2>
              <p>{t.collectionDesc}</p>
            </div>
            <div
              className="filters flex flex-wrap gap-0.5 rounded-[18px] bg-neutral-100 p-1 sm:rounded-full"
              aria-label={t.collection}
            >
              {(["all", "historical", "modern", "hash"] as const).map((id) => (
                <button
                  key={id}
                  className={`min-h-[38px] rounded-full px-3 text-xs font-semibold transition-colors ${filter === id ? "bg-neutral-800 text-white" : "text-neutral-600 hover:bg-neutral-200"}`}
                  onClick={() => setFilter(id)}
                  aria-pressed={filter === id}
                >
                  {t[id]}
                </button>
              ))}
            </div>
          </div>
          <div className="cipher-grid grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
            {ciphers
              .filter((c) => filter === "all" || c.kind === filter)
              .map((c) => (
                <button
                  key={c.id}
                  className={`cipher-card group relative flex min-h-[240px] flex-col items-start overflow-hidden rounded-[20px] border bg-white text-start text-neutral-800 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[275px] ${selected?.id === c.id ? "border-neutral-700 ring-2 ring-inset ring-neutral-800" : "border-neutral-200"}`}
                  onClick={() => select(c)}
                  onPointerEnter={(e) => {
                    if (
                      e.pointerType === "mouse" &&
                      !window.matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                    ) {
                      gsap.to(e.currentTarget.querySelector(".art-center"), {
                        scale: 1.12,
                        rotation: 8,
                        transformOrigin: "110px 70px",
                        duration: 0.6,
                        ease: "back.out(1.5)",
                      });
                    }
                  }}
                  onPointerLeave={(e) => {
                    gsap.to(e.currentTarget.querySelector(".art-center"), {
                      scale: 1,
                      rotation: 0,
                      duration: 0.5,
                      ease: "power3.out",
                    });
                  }}
                  aria-pressed={selected?.id === c.id}
                >
                  <div className="card-visual relative flex h-[110px] w-full items-center justify-center overflow-hidden bg-[#f0f0f0] text-[#555555] sm:h-[130px]">
                    <CipherArtwork id={c.id} />
                    <span className="card-type absolute start-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] text-neutral-600">
                      {t[c.kind]}
                    </span>
                  </div>
                  <span
                    className="card-name mx-4 mt-4 text-start font-sans text-sm font-semibold sm:text-base"
                    dir="ltr"
                  >
                    {c.name}
                  </span>
                  <span className="card-year mx-4 mt-1 text-xs text-neutral-500">
                    {cipherTranslations[c.id].year}
                  </span>
                  <span className="card-link mx-4 mt-auto flex items-center gap-2 pt-4 pb-5 text-xs font-semibold text-neutral-900 rtl:[&_svg]:scale-x-[-1]">
                    {t.explore} <Icon name="arrow" />
                  </span>
                </button>
              ))}
          </div>
          {selected && info && (
            <dialog
              ref={dialogRef}
              className="cipher-modal fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[1020px] overflow-auto rounded-[20px] border border-neutral-200 bg-white p-0 text-neutral-800 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:max-h-[90dvh] sm:w-[calc(100%-40px)]"
              aria-labelledby="cipher-modal-title"
              onClose={() => setSelected(null)}
              onClick={(e) => {
                if (e.target === e.currentTarget) e.currentTarget.close();
              }}
            >
              <div className="modal-header sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-neutral-200 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-7 [&_h2]:mt-0.5 [&_h2]:text-start [&_h2]:text-xl [&_h2]:font-semibold">
                <div>
                  <span className="modal-kicker text-[11px] text-neutral-500">
                    {t.story}
                  </span>
                  <h2 id="cipher-modal-title" dir="ltr">
                    {selected.name}
                  </h2>
                </div>
                <button
                  className="modal-close grid size-[42px] shrink-0 place-items-center rounded-full border border-neutral-200 bg-white transition hover:bg-neutral-100"
                  onClick={() => dialogRef.current?.close()}
                  aria-label={t.close}
                  autoFocus
                >
                  <Icon name="close" />
                </button>
              </div>
              <div className="cipher-detail grid md:grid-cols-2">
                <div className="detail-story bg-[#f6f6f6] p-6 md:border-e md:border-neutral-200 sm:p-7 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-neutral-600 [&>h3]:text-sm [&>h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:mb-2 [&_li]:text-sm [&_li]:leading-relaxed [&_li]:text-neutral-600">
                  <div className="modal-art mb-6 h-[130px] overflow-hidden rounded-2xl bg-[#ebebeb] text-[#555555] sm:h-[158px]">
                    <CipherArtwork id={selected.id} large />
                  </div>
                  <span className="eyebrow text-[11px] font-semibold tracking-wider text-neutral-500">
                    {t.story}
                  </span>
                  <div className="detail-title my-3 flex items-center gap-3 [&_h2]:text-xl [&_h2]:font-semibold [&_span]:rounded-full [&_span]:bg-neutral-200 [&_span]:px-2 [&_span]:py-1 [&_span]:text-[11px]">
                    <h2 dir="ltr">{selected.name}</h2>
                    <span>{t[selected.kind]}</span>
                  </div>
                  <p>{info.story}</p>
                  <div className="detail-meta my-6 grid grid-cols-2 gap-5 border-y border-neutral-200 py-4 [&_small]:block [&_small]:text-[11px] [&_small]:text-neutral-500 [&_strong]:mt-1 [&_strong]:block [&_strong]:text-[13px]">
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
                    <p className="warning border-s-[3px] border-neutral-600 bg-neutral-100 p-3 text-xs! text-neutral-800!">
                      {t.warning}
                    </p>
                  )}
                </div>
                <div className="detail-work p-6 sm:p-7 [&>h2]:text-xl [&>h2]:font-semibold [&>p]:text-sm [&>p]:text-neutral-500 [&>label]:mt-4 [&>label]:mb-2 [&>label]:block [&>label]:text-[13px] [&>label]:font-semibold [&_textarea]:w-full [&_textarea]:min-h-[110px] [&_textarea]:resize-y [&_textarea]:rounded-[14px] [&_textarea]:border [&_textarea]:border-neutral-300 [&_textarea]:p-3 [&_textarea]:text-sm [&_input]:w-full [&_input]:rounded-[14px] [&_input]:border [&_input]:border-neutral-300 [&_input]:p-3 [&_input]:text-sm">
                  <h2>{t.lab}</h2>
                  <p>{t.local}</p>
                  <div className="mode-switch my-6 flex gap-1 rounded-full bg-neutral-100 p-1">
                    <button
                      className={`min-h-10 flex-1 rounded-full text-[13px] font-semibold ${mode === "encrypt" ? "bg-white text-neutral-800 shadow-sm" : "text-neutral-500"}`}
                      onClick={() => {
                        setMode("encrypt");
                        setResult("");
                        setNotice(null);
                      }}
                    >
                      {selected.kind === "hash" ? t.digest : t.encrypt}
                    </button>
                    <button
                      disabled={!selected.decrypt}
                      className={`min-h-10 flex-1 rounded-full text-[13px] font-semibold ${mode === "decrypt" ? "bg-white text-neutral-800 shadow-sm" : "text-neutral-500"}`}
                      onClick={() => {
                        setMode("decrypt");
                        setResult("");
                        setNotice(null);
                      }}
                    >
                      {t.decrypt}
                    </button>
                  </div>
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
                  <div className="character-count mt-1 text-end font-mono text-xs text-neutral-500">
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
                  <button
                    className="primary-button relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-neutral-800 bg-neutral-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 hover:shadow-lg disabled:opacity-50 motion-reduce:transition-none"
                    onClick={run}
                    disabled={busy}
                  >
                    <Icon name="lock" />
                    {busy
                      ? t.processing
                      : mode === "decrypt"
                        ? t.decrypt
                        : selected.kind === "hash"
                          ? t.digest
                          : t.encrypt}
                  </button>
                  <label htmlFor="cipher-result">{t.result}</label>
                  <div className="cipher-result relative [&_textarea]:pe-14 [&_button]:absolute [&_button]:end-2 [&_button]:top-2 [&_button]:grid [&_button]:size-10 [&_button]:place-items-center [&_button]:rounded-full [&_button]:border [&_button]:border-neutral-200 [&_button]:bg-white">
                    <textarea
                      id="cipher-result"
                      readOnly
                      value={result}
                      placeholder={t.resultPlaceholder}
                    />
                    <button
                      onClick={copy}
                      disabled={!result}
                      aria-label={t.copy}
                    >
                      <Icon name="copy" />
                    </button>
                  </div>
                  <p
                    className="status mt-2 min-h-5 text-xs text-neutral-600"
                    role="status"
                  >
                    {notice ? t[notice] : ""}
                  </p>
                </div>
              </div>
            </dialog>
          )}
        </section>
      </div>
    </Shell>
  );
}
