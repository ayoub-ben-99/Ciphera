<div align="center">
  <img src="./public/athar-cover.svg" alt="Ciphera: privacy tools, made simple" width="100%" />
  <h1>Ciphera</h1>
  <p><strong>Generate stronger passwords. Explore the art of ciphers.</strong></p>
  <p>A bilingual, browser-based workspace for privacy tools and cryptography education.</p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-171717?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-262626?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-404040?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Web_Crypto-525252?style=flat-square&logo=webcryptographyapi&logoColor=white" alt="Web Crypto API" />
  </p>
  <p><a href="#the-tools">The tools</a> &nbsp;·&nbsp; <a href="#getting-started">Getting started</a> &nbsp;·&nbsp; <a href="#built-with">Built with</a> &nbsp;·&nbsp; <a href="#privacy-and-cryptography">Privacy</a></p>
</div>

---

## The tools

Ciphera brings two tools together in a minimal, monochrome interface. Passwords and cipher operations are processed in your browser; the app does not send your text to a server for processing.

### ◉ &nbsp; Password generator

Create a password locally, with just the controls you need.

- Choose a length from **8 to 64 characters**.
- Include uppercase letters, lowercase letters, numbers, and symbols.
- Generate random passwords with the browser's cryptographic random number generator.
- View an estimated strength indicator and copy the result.

### ◇ &nbsp; Cipher explorer

Explore the history and mechanics of eight algorithms, then try them in an interactive dialog.

| Category                 | Algorithms                                         |
| :----------------------- | :------------------------------------------------- |
| Historical               | Atbash, Caesar, Vigenère, Rail Fence, One-Time Pad |
| Modern                   | AES-256-GCM                                        |
| Hashing & key derivation | SHA-256, PBKDF2-SHA256                             |

Cipher descriptions are available in Arabic and English. The substitution examples operate on printable ASCII; characters outside that range remain unchanged.

> [!IMPORTANT]
> Historical ciphers are educational examples, not protection for sensitive data. The One-Time Pad demonstration includes its key in the output and therefore **does not provide secrecy**. Hashing is one-way and cannot be decrypted. The password strength indicator is an estimate, not a security guarantee.

### ◎ &nbsp; Made for more people

- **Bilingual** — Arabic and English, with RTL and LTR layouts.
- **Responsive** — designed for mobile, tablet, and desktop.
- **Accessible** — keyboard-accessible controls and reduced-motion support.
- **Expressive** — GSAP transitions and custom SVG cipher illustrations.

---

## Getting started

**Requirements:** Node.js 20.9 or later and npm. Web Crypto requires a secure context: use HTTPS when deployed, or `localhost` for local development.

```bash
git clone https://github.com/ayoub-ben-99/passwordGenerator.git
cd passwordGenerator
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) in your browser.

### Commands

| Command             | Description                  |
| :------------------ | :--------------------------- |
| `npm run dev`       | Start the development server |
| `npm run build`     | Create a production build    |
| `npm run start`     | Run the production build     |
| `npm run typecheck` | Check TypeScript types       |
| `npm run lint`      | Check code with ESLint       |
| `npm test`          | Run cipher and password regression tests  |

## Built with

| Technology                                                                        | Purpose                                    |
| :-------------------------------------------------------------------------------- | :----------------------------------------- |
| [Next.js](https://nextjs.org/) · [React](https://react.dev/)                      | App Router and user interface              |
| [TypeScript](https://www.typescriptlang.org/)                                     | Type-safe application code                 |
| [Tailwind CSS](https://tailwindcss.com/)                                          | Responsive styling                         |
| [next-intl](https://next-intl.dev/)                                               | Arabic and English translations            |
| [GSAP](https://gsap.com/)                                                         | Interface animations                       |
| [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) | Secure randomness, encryption, and hashing |

<details>
<summary><strong>Project structure</strong></summary>

```text
src/
├── app/                 # Routes, layout, global styles, and application icon
├── components/          # Shared interface elements and application shell
├── features/
│   ├── ciphers/         # Cipher explorer, dialog, artwork, and algorithms
│   └── password/        # Password generator UI and generation logic
├── hooks/               # Shared React hooks
├── i18n/                # Locale provider
├── lib/                 # Shared clipboard and animation utilities
└── messages/            # Arabic and English JSON translations
tests/                   # Cipher and password regression tests
docs/                    # README artwork
```

</details>

## Theme

The light and dark palettes live in `src/app/globals.css`: edit the semantic variables in `:root` and `.dark` to update the interface. Tailwind utilities use these values through `@theme inline`; the existing theme switch stores the preference locally.

## Privacy and cryptography

The app uses `crypto.getRandomValues` for password generation and the Web Crypto API for AES-GCM, SHA-256, and PBKDF2. AES derives a key from a passphrase with PBKDF2-SHA256, a random salt, and 600,000 iterations. A random IV is used for each encryption. Keep your passphrase and encrypted output safe: losing the passphrase means the data cannot be recovered by the app.

Clipboard access also depends on browser permissions and a secure context. Language preference is saved in local storage on your device.

---

<div align="center">
  <strong>Ciphera</strong><br />
  <sub>Built for the curious. Designed with privacy in mind.</sub>
</div>
