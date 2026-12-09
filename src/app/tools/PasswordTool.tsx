"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Icon } from "./Icon";
import { animateInteraction } from "./motion";
import { Shell, useIntro, copyText } from "./shared";
import { useLang, type UIStrings } from "../../i18n/LocaleProvider";

const chars = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}",
};
type Group = keyof typeof chars;
const groups: Group[] = ["upper", "lower", "numbers", "symbols"];
function randomIndex(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const a = new Uint32Array(1);
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= limit);
  return a[0] % max;
}
export function PasswordTool() {
  const { lang, t, change } = useLang();
  const root = useRef<HTMLDivElement>(null);
  useIntro(root);
  const [length, setLength] = useState(20);
  const [options, setOptions] = useState({
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState("");
  const [revealed, setRevealed] = useState(true);
  const [displayedPassword, setDisplayedPassword] = useState("");
  const [copied, setCopied] = useState(false);
  const copyContentRef = useRef<HTMLSpanElement>(null);
  const [copyCount, setCopyCount] = useState(0);
  const [notice, setNotice] = useState<keyof UIStrings | null>(null);
  const [generatedEntropy, setGeneratedEntropy] = useState<number | null>(null);
  // Animate display only; the actual generated password is never modified.
  useLayoutEffect(() => {
    if (!password) {
      setDisplayedPassword("");
      return;
    }
    const finalText = revealed ? password : "*".repeat(password.length);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedPassword(finalText);
      return;
    }
    const symbols = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789@#$%&*";
    const animation = { progress: 0 };
    setDisplayedPassword("*".repeat(password.length));
    const tween = gsap.to(animation, {
      progress: 1,
      duration: 0.85,
      ease: "none",
      onUpdate: () => {
        const settled = Math.floor(animation.progress * password.length);
        let frame = "";
        for (let i = 0; i < password.length; i++) {
          frame +=
            i < settled
              ? finalText[i]
              : Math.random() < 0.5
                ? "*"
                : symbols[Math.floor(Math.random() * symbols.length)];
        }
        setDisplayedPassword(frame);
      },
      onComplete: () => setDisplayedPassword(finalText),
    });
    return () => {
      tween.kill();
    };
  }, [password, revealed]);
  useEffect(() => {
    if (
      !password ||
      !root.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();
      timeline.fromTo(
        ".password-output",
        { scale: 0.985 },
        { scale: 1, duration: 0.55, ease: "elastic.out(1, .65)" },
      );
      timeline.fromTo(
        ".password-output output",
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        "<0.05",
      );
      timeline.fromTo(
        ".strength-bars i",
        { scaleX: 0.35, opacity: 0.4 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        "<0.05",
      );
    }, root);
    return () => ctx.revert();
  }, [password]);
  useEffect(() => {
    if (!copyCount) return;
    const content = copyContentRef.current;
    if (
      content &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.fromTo(
        content,
        { opacity: 0, y: copied ? 6 : -6, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }
    if (!copied)
      return () => {
        if (content) gsap.killTweensOf(content);
      };
    const timer = window.setTimeout(() => {
      setCopied(false);
      setNotice((current) => (current === "copied" ? null : current));
    }, 2200);
    return () => {
      window.clearTimeout(timer);
      if (content) gsap.killTweensOf(content);
    };
  }, [copied, copyCount]);
  function generate() {
    const selected = groups.filter((id) => options[id]);
    if (!selected.length) {
      setNotice("choose");
      return;
    }
    const pool = selected.map((id) => chars[id]).join("");
    const result = selected.map(
      (id) => chars[id][randomIndex(chars[id].length)],
    );
    while (result.length < length) result.push(pool[randomIndex(pool.length)]);
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    setCopied(false);
    setPassword(result.join(""));
    setGeneratedEntropy(length * Math.log2(pool.length));
    setNotice("generatedNotice");
  }
  async function copy() {
    const result = await copyText(password);
    setNotice(result);
    setCopied(result === "copied");
    if (result === "copied") setCopyCount((count) => count + 1);
  }
  const strength =
    generatedEntropy === null
      ? 0
      : generatedEntropy >= 100
        ? 3
        : generatedEntropy >= 65
          ? 2
          : 1;
  return (
    <Shell active="password" lang={lang} t={t} change={change}>
      <div
        className="page password-page mx-auto w-[calc(100%-40px)] max-w-[1120px] py-11 sm:w-[calc(100%-56px)] sm:py-16 lg:pt-[76px] lg:pb-24"
        ref={root}
      >
        <div className="page-heading reveal mb-9 max-w-[690px] [&_h1]:my-3 [&_h1]:text-[32px] [&_h1]:font-normal [&_h1]:leading-snug [&_h1]:tracking-tight sm:[&_h1]:text-5xl [&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-neutral-500 dark:[&_p]:text-neutral-400">
          <span className="eyebrow text-[11px] font-semibold tracking-wider text-neutral-500 dark:text-neutral-400">
            01 / {t.password}
          </span>
          <h1>{t.introPass}</h1>
          <p>{t.passDesc}</p>
        </div>
        <div className="password-layout mx-auto max-w-[720px]">
          <section className="panel generator reveal rounded-3xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-5 pt-6 pb-5 shadow-sm sm:px-8 sm:pt-8">
            <div className="generator-top mb-5 flex items-center justify-between gap-4 [&_h2]:text-xl [&_h2]:font-semibold">
              <div>
                <span className="generator-overline mb-1 block text-xs text-neutral-500 dark:text-neutral-400">
                  {t.generator}
                </span>
                <h2>{t.generated}</h2>
              </div>
              <div className="secure-badge inline-flex items-center gap-1.5 rounded-full bg-[#f1f1f1] dark:bg-neutral-800 px-3 py-2 text-[11px] font-semibold text-[#404040] dark:text-neutral-200 max-sm:[&_span]:hidden">
                <Icon name="shield" />
                <span>{t.localOnly}</span>
              </div>
            </div>
            <div className="password-output relative mb-7 rounded-[18px] border border-[#e9e9e9] dark:border-neutral-700 bg-[#f5f5f5] dark:bg-neutral-800 p-5">
              <div className="output-label flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span
                  className={`size-[7px] rounded-full ${password ? "bg-[#404040]" : "bg-neutral-300"}`}
                />
                {password ? t.ready : t.waiting}
              </div>
              <div className="output-main my-4 flex items-center justify-between gap-3 [&_output]:min-w-0 [&_output]:break-all [&_output]:font-mono [&_output]:text-base sm:[&_output]:text-xl">
                <output
                  dir="ltr"
                  className={
                    !password
                      ? "text-neutral-400 tracking-widest"
                      : "text-neutral-800 dark:text-neutral-100"
                  }
                >
                  <span aria-hidden="true">
                    {password ? displayedPassword : "•••• •••• •••• ••••"}
                  </span>
                  <span className="sr-only">
                    {password
                      ? revealed
                        ? password
                        : t.passwordHidden
                      : t.waiting}
                  </span>
                </output>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(event) => {
                      setRevealed((current) => !current);
                      animateInteraction(
                        event.currentTarget.querySelector("svg"),
                      );
                    }}
                    disabled={!password}
                    aria-pressed={revealed}
                    aria-label={revealed ? t.hidePassword : t.showPassword}
                    title={revealed ? t.hidePassword : t.showPassword}
                    className="grid size-[42px] place-items-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-40 motion-reduce:transition-none"
                  >
                    <Icon name={revealed ? "eye-off" : "eye"} />
                  </button>
                  <button
                    className="copy-button inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 text-xs font-semibold transition hover:bg-neutral-100 dark:hover:bg-neutral-800 motion-reduce:transition-none"
                    onClick={copy}
                    disabled={!password}
                    aria-label={copied ? t.copied : t.copy}
                    title={copied ? t.copied : t.copy}
                  >
                    <span
                      ref={copyContentRef}
                      className="inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Icon name={copied ? "check" : "copy"} />
                      <span>{copied ? t.copied : t.copy}</span>
                    </span>
                  </button>
                </div>
              </div>
              <div className="strength-row flex items-center gap-2.5 border-t border-[#e3e3e3] dark:border-neutral-700 pt-3 text-[11px] text-neutral-500 dark:text-neutral-400 [&_strong]:ms-auto [&_strong]:font-semibold [&_strong]:text-neutral-600 dark:[&_strong]:text-neutral-300">
                <span>{t.strength}</span>
                <div className="strength-bars flex gap-1" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <i
                      key={n}
                      className={`h-1 w-4 sm:w-[22px] rounded-full ${n > strength ? "bg-[#dedede] dark:bg-neutral-600" : strength === 3 ? "bg-[#333333] dark:bg-neutral-200" : strength === 2 ? "bg-[#666666] dark:bg-neutral-400" : "bg-[#999999]"}`}
                    />
                  ))}
                </div>
                <strong>
                  {strength === 3
                    ? t.strong
                    : strength === 2
                      ? t.good
                      : strength === 1
                        ? t.weak
                        : "—"}
                </strong>
              </div>
            </div>
            <div className="settings-heading mb-5 flex items-center justify-between gap-3 [&_h3]:text-[15px] [&_h3]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-neutral-500 dark:[&_p]:text-neutral-400">
              <div>
                <h3>{t.settings}</h3>
                <p>{t.settingsDesc}</p>
              </div>
              <div className="settings-icon grid size-[38px] place-items-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                <Icon name="refresh" />
              </div>
            </div>
            <div className="length-heading flex items-center justify-between text-[13px] font-semibold">
              <label htmlFor="length">{t.length}</label>
              <span className="length-value rounded-full bg-neutral-100 dark:bg-neutral-800 px-3 py-1 text-xs font-normal text-neutral-500 dark:text-neutral-400 [&_strong]:text-base [&_strong]:text-neutral-800 dark:[&_strong]:text-neutral-100">
                <strong>{length}</strong> {t.characters}
              </span>
            </div>
            <div
              className="relative mt-5 flex h-6 items-center"
              dir={lang === "ar" ? "rtl" : "ltr"}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700"
              >
                <div
                  className="absolute inset-y-0 start-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                  style={{ width: `${((length - 8) / 56) * 100}%` }}
                />
              </div>
              <input
                id="length"
                dir={lang === "ar" ? "rtl" : "ltr"}
                className="relative h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-neutral-900 dark:[&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-neutral-900 dark:[&::-moz-range-thumb]:bg-white"
                type="range"
                min="8"
                max="64"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
              />
            </div>
            <div
              className="range-labels flex justify-between font-mono text-xs text-neutral-500 dark:text-neutral-400"
              dir={lang === "ar" ? "rtl" : "ltr"}
            >
              <span>8</span>
              <span>64</span>
            </div>
            <div className="presets mt-4 flex gap-2" aria-label={t.quickLength}>
              {[12, 16, 20, 32].map((n) => (
                <button
                  key={n}
                  onClick={(event) => {
                    setLength(n);
                    animateInteraction(event.currentTarget);
                  }}
                  className={`min-h-[34px] min-w-11 rounded-full border px-3 font-mono text-xs font-semibold transition-colors ${length === n ? "border-neutral-800 bg-neutral-800 dark:bg-neutral-100 text-white dark:text-neutral-900 dark:border-neutral-100 dark:hover:bg-white" : "border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}
                  aria-pressed={length === n}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="options-heading mt-6 mb-2.5 text-[13px] font-semibold">
              {t.options}
            </div>
            <div className="options-grid grid gap-2 min-[360px]:grid-cols-2">
              {groups.map((id) => (
                <label
                  className={`option group relative flex min-h-[64px] cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-neutral-900 motion-reduce:transition-none ${options[id] ? "bg-neutral-100 dark:bg-neutral-800" : "bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800"}`}
                  key={id}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={options[id]}
                    onChange={(e) => {
                      setOptions({ ...options, [id]: e.target.checked });
                      animateInteraction(
                        e.currentTarget
                          .closest("label")
                          ?.querySelector(".option-check") ?? null,
                      );
                    }}
                  />
                  <span className="option-name flex flex-col gap-1 text-[13px] font-semibold leading-snug [&_small]:font-mono [&_small]:text-[11px] [&_small]:font-normal [&_small]:text-neutral-500 dark:[&_small]:text-neutral-400">
                    {t[id]}
                    <small dir="ltr">
                      {
                        {
                          upper: "ABC",
                          lower: "abc",
                          numbers: "123",
                          symbols: "#&!",
                        }[id]
                      }
                    </small>
                  </span>
                  <span
                    className="option-check ms-auto grid size-6 shrink-0 place-items-center rounded-full bg-neutral-200 dark:bg-neutral-700 text-transparent transition-colors group-has-checked:bg-neutral-900 group-has-checked:text-white dark:group-has-checked:bg-white dark:group-has-checked:text-neutral-900 motion-reduce:transition-none [&_svg]:w-3.5"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 16 16" fill="none">
                      <path
                        d="m3 8 3 3 7-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </label>
              ))}
            </div>
            <button
              className="primary-button relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-neutral-800 bg-neutral-800 dark:bg-neutral-100 dark:border-neutral-100 px-5 py-3 text-sm font-semibold text-white dark:text-neutral-900 dark:hover:bg-white transition hover:bg-neutral-700 hover:shadow-lg disabled:opacity-50 motion-reduce:transition-none"
              onClick={generate}
            >
              <Icon name="refresh" />
              {t.generate}
              <span
                className="button-arrow absolute end-5 flex rtl:[&_svg]:scale-x-[-1]"
                aria-hidden="true"
              >
                <Icon name="arrow" />
              </span>
            </button>
            <p
              className="status mt-2 min-h-5 text-xs text-neutral-600 dark:text-neutral-300"
              role="status"
            >
              {notice ? t[notice] : ""}
            </p>
          </section>
        </div>
      </div>
    </Shell>
  );
}
