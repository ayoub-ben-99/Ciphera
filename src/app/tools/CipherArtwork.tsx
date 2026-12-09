import { ciphers } from "./ciphers";

export function CipherArtwork({
  id,
  large = false,
}: {
  id: string;
  large?: boolean;
}) {
  const index = ciphers.findIndex((c) => c.id === id);
  return (
    <svg
      className={`cipher-artwork h-full w-full overflow-visible ${large ? "artwork-large" : ""}`}
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
    >
      <g
        className="art-grid"
        stroke="currentColor"
        strokeWidth=".8"
        opacity=".13"
      >
        <path d="M0 112H220M12 120h196M30 126h160" />
        <circle cx="110" cy="68" r="54" />
        <circle cx="110" cy="68" r="63" strokeDasharray="2 6" />
        <path d="M21 22h20M31 12v20M184 91h19M193.5 81v20M48 48h8M165 24h12" />
      </g>
      <g
        className="art-orbit-outer"
        stroke="currentColor"
        strokeWidth="1"
        opacity=".28"
      >
        <path d="M57 63c8-29 34-48 62-44M163 74c-4 29-28 49-57 49" />
        <circle cx="119" cy="19" r="2" fill="currentColor" />
        <circle cx="106" cy="123" r="2" fill="currentColor" />
      </g>
      <g
        className="art-center"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {id === "atbash" && (
          <>
            <path
              d="M75 37c-10-2-15 2-15 9v50c0 7 5 11 15 9h70c10 2 15-2 15-9V46c0-7-5-11-15-9H75Z"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path d="M75 37c8 0 11 4 11 10v48c0 7-3 10-11 10M145 37c-8 0-11 4-11 10v48c0 7 3 10 11 10" />
            <path d="M92 57h35M92 70h35M92 83h35" opacity=".35" />
            <text
              x="96"
              y="66"
              fill="currentColor"
              stroke="none"
              fontFamily="serif"
              fontSize="12"
            >
              A → Z
            </text>
            <text
              x="96"
              y="81"
              fill="currentColor"
              stroke="none"
              fontFamily="serif"
              fontSize="12"
            >
              Z → A
            </text>
          </>
        )}
        {id === "caesar" && (
          <>
            <circle
              cx="110"
              cy="70"
              r="44"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <circle cx="110" cy="70" r="36" />
            <circle cx="110" cy="70" r="24" />
            <path d="M110 26v20M110 94v20M66 70h20M134 70h20M79 39l14 14M127 87l14 14M141 39l-14 14M93 87l-14 14" />
            <circle cx="110" cy="70" r="5" fill="currentColor" />
            <path d="M110 65V53M114 72l9 6" />
            <path d="m149 38 5 1-1-5" />
          </>
        )}
        {id === "vigenere" && (
          <>
            <rect
              x="66"
              y="34"
              width="88"
              height="72"
              rx="5"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path
              d="M66 52h88M84 34v72M102 34v72M120 34v72M138 34v72M66 70h88M66 88h88"
              opacity=".55"
            />
            <path
              d="M85 53h17v17H85zM103 71h17v17h-17zM121 89h17v17h-17z"
              fill="currentColor"
              opacity=".18"
              stroke="none"
            />
            <text
              x="70"
              y="47"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
              fontSize="9"
            >
              A B C D E
            </text>
            <text
              x="71"
              y="66"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
              fontSize="9"
            >
              K L M N O
            </text>
            <text
              x="71"
              y="84"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
              fontSize="9"
            >
              E F G H I
            </text>
            <text
              x="71"
              y="102"
              fill="currentColor"
              stroke="none"
              fontFamily="monospace"
              fontSize="9"
            >
              Y Z A B C
            </text>
          </>
        )}
        {id === "railfence" && (
          <>
            <path d="M57 43h106M57 70h106M57 97h106" opacity=".5" />
            <path d="M66 105V35M154 105V35" strokeWidth="5" />
            <path d="m67 43 22 54 21-54 22 54 21-54" strokeWidth="2.5" />
            <circle
              cx="67"
              cy="43"
              r="4"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <circle
              cx="89"
              cy="97"
              r="4"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <circle
              cx="110"
              cy="43"
              r="4"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <circle
              cx="132"
              cy="97"
              r="4"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <circle
              cx="153"
              cy="43"
              r="4"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
          </>
        )}
        {id === "otp" && (
          <>
            <path
              d="M66 42h71v57H66z"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path d="m66 43 35 28 36-28M66 99l25-26M137 99l-26-26" />
            <circle
              cx="135"
              cy="80"
              r="14"
              fill="#ebebeb"
              className="dark:fill-neutral-700"
            />
            <circle cx="135" cy="80" r="5" />
            <path d="m145 90 14 14m-4-4 5-5m-10 0 4-4" strokeWidth="3" />
          </>
        )}
        {id === "aes" && (
          <>
            <path
              d="M110 24 67 39v29c0 26 17 41 43 49 26-8 43-23 43-49V39l-43-15Z"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path
              d="M110 32 75 44v24c0 21 14 34 35 41 21-7 35-20 35-41V44l-35-12Z"
              opacity=".4"
            />
            <rect
              x="94"
              y="65"
              width="32"
              height="26"
              rx="5"
              fill="#ededed"
              className="dark:fill-neutral-700"
            />
            <path d="M100 65v-7a10 10 0 0 1 20 0v7M110 74v8" strokeWidth="2" />
          </>
        )}
        {id === "sha256" && (
          <>
            <path
              d="M70 32h55l25 24v51H70z"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path d="M125 32v24h25M81 51h29M81 61h26M81 71h19" opacity=".45" />
            <circle
              cx="121"
              cy="82"
              r="20"
              fill="#ebebeb"
              className="dark:fill-neutral-700"
            />
            <path
              d="m117 70-3 24m12-24-3 24m-16-16h27m-28 8h27"
              strokeWidth="2"
            />
          </>
        )}
        {id === "pbkdf2" && (
          <>
            <rect
              x="63"
              y="43"
              width="94"
              height="57"
              rx="8"
              fill="#f7f7f7"
              className="dark:fill-neutral-700"
            />
            <path d="M63 58h94M76 51h2M85 51h2M94 51h2" />
            <path d="M77 72h22M77 81h13M77 90h22" opacity=".5" />
            <circle
              cx="124"
              cy="77"
              r="14"
              fill="#ebebeb"
              className="dark:fill-neutral-700"
            />
            <path d="M124 69v8l6 4M116 62l2 5M132 62l-2 5M116 92l2-5M132 92l-2-5" />
          </>
        )}
      </g>
      <g fill="currentColor" opacity=".35">
        <circle cx="31" cy="31" r="2" />
        <circle cx="188" cy="109" r="2" />
        <circle cx="175" cy="28" r="1.5" />
      </g>
      <text
        x="17"
        y="133"
        fill="currentColor"
        opacity=".48"
        fontFamily="monospace"
        fontSize="8"
        letterSpacing="2"
      >
        {String(index + 1).padStart(2, "0")} / 08
      </text>
    </svg>
  );
}
