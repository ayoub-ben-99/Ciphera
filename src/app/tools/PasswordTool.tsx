"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Icon } from "./Icon";
import { Shell, useIntro, useLang, copyText } from "./shared";
import type { T } from "./translations";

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
  const [notice, setNotice] = useState<keyof T | null>(null);
  const [generatedEntropy, setGeneratedEntropy] = useState<number | null>(null);
  useEffect(() => {
    if (
      !password ||
      !root.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    gsap.fromTo(
      root.current.querySelector(".password-output"),
      { scale: 0.985 },
      { scale: 1, duration: 0.55, ease: "elastic.out(1, .65)" },
    );
  }, [password]);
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
    setPassword(result.join(""));
    setGeneratedEntropy(length * Math.log2(pool.length));
    setNotice("generatedNotice");
  }
  async function copy() {
    setNotice(await copyText(password));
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
      <div className="page password-page" ref={root}>
        <div className="page-heading reveal">
          <span className="eyebrow">01 / {t.password}</span>
          <h1>{t.introPass}</h1>
          <p>{t.passDesc}</p>
        </div>
        <div className="password-layout">
          <section className="panel generator reveal">
            <div className="generator-top">
              <div>
                <span className="generator-overline">{t.generator}</span>
                <h2>{t.generated}</h2>
              </div>
              <div className="secure-badge">
                <Icon name="shield" />
                <span>{t.localOnly}</span>
              </div>
            </div>
            <div className="password-output">
              <div className="output-label">
                <span className={`status-dot ${password ? "is-ready" : ""}`} />
                {password ? t.ready : t.waiting}
              </div>
              <div className="output-main">
                <output dir="ltr" className={!password ? "placeholder" : ""}>
                  {password || "•••• •••• •••• ••••"}
                </output>
                <button
                  className="copy-button"
                  onClick={copy}
                  disabled={!password}
                  aria-label={t.copy}
                  title={t.copy}
                >
                  <Icon name="copy" />
                  <span>{t.copy}</span>
                </button>
              </div>
              <div className="strength-row">
                <span>{t.strength}</span>
                <div className="strength-bars" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <i
                      key={n}
                      className={
                        n <= strength ? `filled level-${strength}` : ""
                      }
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
            <div className="settings-heading">
              <div>
                <h3>{t.settings}</h3>
                <p>{t.settingsDesc}</p>
              </div>
              <div className="settings-icon">
                <Icon name="refresh" />
              </div>
            </div>
            <div className="length-heading">
              <label htmlFor="length">{t.length}</label>
              <span className="length-value">
                <strong>{length}</strong> {t.characters}
              </span>
            </div>
            <input
              id="length"
              type="range"
              min="8"
              max="64"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <div className="range-labels" dir="ltr">
              <span>8</span>
              <span>64</span>
            </div>
            <div className="presets" aria-label={t.quickLength}>
              {[12, 16, 20, 32].map((n) => (
                <button
                  key={n}
                  onClick={() => setLength(n)}
                  className={length === n ? "active" : ""}
                  aria-pressed={length === n}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="options-heading">{t.options}</div>
            <div className="options-grid">
              {groups.map((id) => (
                <label
                  className={`option ${options[id] ? "checked" : ""}`}
                  key={id}
                >
                  <input
                    type="checkbox"
                    checked={options[id]}
                    onChange={(e) =>
                      setOptions({ ...options, [id]: e.target.checked })
                    }
                  />
                  <span className="option-name">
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
                  <span className="option-check" aria-hidden="true">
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
            <button className="primary-button" onClick={generate}>
              <Icon name="refresh" />
              {t.generate}
              <span className="button-arrow" aria-hidden="true">
                <Icon name="arrow" />
              </span>
            </button>
            <p className="status" role="status">
              {notice ? t[notice] : ""}
            </p>
          </section>
          <aside className="password-aside reveal">
            <div className="aside-illustration" aria-hidden="true">
              <div className="aside-ring ring-one" />
              <div className="aside-ring ring-two" />
              <div className="aside-shield">
                <Icon name="shield" />
              </div>
              <span className="aside-spark spark-one">✦</span>
              <span className="aside-spark spark-two">✦</span>
            </div>
            <div className="aside-copy">
              <span className="aside-label">{t.privacy}</span>
              <h2>{t.security}</h2>
              <p>{t.securityDesc}</p>
              <div className="aside-rule" />
              <div className="aside-note">
                <span className="note-icon">
                  <Icon name="lock" />
                </span>
                <div>
                  <strong>{t.localOnly}</strong>
                  <p>{t.localOnlyDesc}</p>
                </div>
              </div>
              <div className="aside-note">
                <span className="note-icon">
                  <Icon name="shield" />
                </span>
                <div>
                  <strong>{t.tips}</strong>
                  <p>{t.tipShort}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
