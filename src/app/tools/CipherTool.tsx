"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ciphers, type Cipher } from "./ciphers";
import { CipherArtwork } from "./CipherArtwork";
import { Icon } from "./Icon";
import { Shell, useIntro, useLang, copyText } from "./shared";
import { english, type T } from "./translations";

export function CipherTool() {
  const { lang, t, change } = useLang();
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
  const [notice, setNotice] = useState<keyof T | null>(null);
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
  const info = selected && lang === "en" ? english[selected.id] : selected;
  return (
    <Shell active="cipher" lang={lang} t={t} change={change}>
      <div className="page cipher-page" ref={root}>
        <div className="page-heading reveal">
          <span className="eyebrow">02 / {t.cipher}</span>
          <h1>{t.introCipher}</h1>
          <p>{t.cipherDesc}</p>
        </div>
        <section>
          <div className="collection-heading reveal">
            <div>
              <h2>{t.collection}</h2>
              <p>{t.collectionDesc}</p>
            </div>
            <div className="filters" aria-label={t.collection}>
              {(["all", "historical", "modern", "hash"] as const).map((id) => (
                <button
                  key={id}
                  className={filter === id ? "selected" : ""}
                  onClick={() => setFilter(id)}
                  aria-pressed={filter === id}
                >
                  {t[id]}
                </button>
              ))}
            </div>
          </div>
          <div className="cipher-grid">
            {ciphers
              .filter((c) => filter === "all" || c.kind === filter)
              .map((c) => (
                <button
                  key={c.id}
                  className={`cipher-card ${selected?.id === c.id ? "chosen" : ""}`}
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
                  <div className="card-visual">
                    <CipherArtwork id={c.id} />
                    <span className="card-type">{t[c.kind]}</span>
                  </div>
                  <span className="card-name" dir="ltr">
                    {c.name}
                  </span>
                  <span className="card-year">
                    {lang === "en" ? english[c.id].year : c.year}
                  </span>
                  <span className="card-link">
                    {t.explore} <Icon name="arrow" />
                  </span>
                </button>
              ))}
          </div>
          {selected && info && (
            <dialog
              ref={dialogRef}
              className="cipher-modal"
              aria-labelledby="cipher-modal-title"
              onClose={() => setSelected(null)}
              onClick={(e) => {
                if (e.target === e.currentTarget) e.currentTarget.close();
              }}
            >
              <div className="modal-header">
                <div>
                  <span className="modal-kicker">{t.story}</span>
                  <h2 id="cipher-modal-title" dir="ltr">
                    {selected.name}
                  </h2>
                </div>
                <button
                  className="modal-close"
                  onClick={() => dialogRef.current?.close()}
                  aria-label={t.close}
                  autoFocus
                >
                  <Icon name="close" />
                </button>
              </div>
              <div className="cipher-detail">
                <div className="detail-story">
                  <div className="modal-art">
                    <CipherArtwork id={selected.id} large />
                  </div>
                  <span className="eyebrow">{t.story}</span>
                  <div className="detail-title">
                    <h2 dir="ltr">{selected.name}</h2>
                    <span>{t[selected.kind]}</span>
                  </div>
                  <p>{info.story}</p>
                  <div className="detail-meta">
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
                    {info.how.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {selected.kind === "historical" && (
                    <p className="warning">{t.warning}</p>
                  )}
                </div>
                <div className="detail-work">
                  <h2>{t.lab}</h2>
                  <p>{t.local}</p>
                  <div className="mode-switch">
                    <button
                      className={mode === "encrypt" ? "selected" : ""}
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
                      className={mode === "decrypt" ? "selected" : ""}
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
                  <div className="character-count">
                    {text.length} / {limit}
                  </div>
                  {selected.keyLabel && (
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
                    className="primary-button"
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
                  <div className="cipher-result">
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
                  <p className="status" role="status">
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
