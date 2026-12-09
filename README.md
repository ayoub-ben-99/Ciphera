<div align="center">
  <img src="docs/athar-cover.svg" alt="Ciphera: privacy tools, made simple" width="100%" />
  <h1>Ciphera</h1>
  <p><strong>Generate stronger passwords. Explore the art of ciphers.</strong></p>
  <p>A bilingual, browser-based workspace for privacy tools and cryptography education.</p>
</div>

---

## Overview

Ciphera brings two tools together in a minimal, monochrome interface: a password generator and an interactive cipher explorer. Passwords and cipher operations are processed in your browser; the app does not send your text to a server for processing.

### ◉ Password generator

- Generate random passwords using the browser's cryptographic random number generator.
- Choose a length from 8 to 64 characters and include uppercase letters, lowercase letters, numbers, and symbols.
- View an estimated strength indicator and copy the result.

### ◇ Cipher explorer

Explore the history and mechanics of eight algorithms, then try them in an interactive dialog:

| Category | Algorithms |
| --- | --- |
| Historical | Atbash, Caesar, Vigenère, Rail Fence, One-Time Pad |
| Modern | AES-256-GCM |
| Hashing and key derivation | SHA-256, PBKDF2-SHA256 |

Cipher descriptions are available in Arabic and English. The substitution examples operate on printable ASCII; characters outside that range remain unchanged.

> **Security note:** Historical ciphers are educational examples, not protection for sensitive data. The One-Time Pad demonstration includes its key in the output and therefore does **not** provide secrecy. Hashing is one-way and cannot be decrypted. The password strength indicator is an estimate, not a security guarantee.

### ◎ Designed for everyone

- Arabic and English translations, with RTL and LTR layouts.
- Responsive components, keyboard-accessible controls, and reduced-motion support.
- GSAP transitions and custom SVG cipher illustrations.

## Built with

| Technology | Purpose |
| --- | --- |
| [Next.js](https://nextjs.org/) and [React](https://react.dev/) | App Router and user interface |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe application code |
| [Tailwind CSS](https://tailwindcss.com/) | Responsive styling |
| [next-intl](https://next-intl.dev/) | Arabic and English translations |
| [GSAP](https://gsap.com/) | Interface animations |
| [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) | Secure randomness, encryption, and hashing |

## Getting started

**Requirements:** Node.js 20.9 or later and npm. Web Crypto requires a secure context: use HTTPS when deployed, or `localhost` for local development.

```bash
git clone https://github.com/ayoub-ben-99/passwordGenerator.git
cd passwordGenerator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Commands

```bash
npm run dev        # Start the development server
npm run build      # Create a production build
npm run start      # Run the production build
npm run typecheck  # Check TypeScript types
npm test           # Run cipher regression tests
```

## Project structure

```text
src/
├── app/                 # Routes, metadata, and application icon
│   └── tools/           # Generator, cipher registry, shared UI, and SVG artwork
├── i18n/                # Locale provider
└── messages/            # Arabic and English JSON translations
docs/                    # README artwork
```

## Privacy and cryptography

The app uses `crypto.getRandomValues` for password generation and the Web Crypto API for AES-GCM, SHA-256, and PBKDF2. AES derives a key from a passphrase with PBKDF2-SHA256, a random salt, and 600,000 iterations. A random IV is used for each encryption. Keep your passphrase and encrypted output safe: losing the passphrase means the data cannot be recovered by the app.

Clipboard access also depends on browser permissions and a secure context. Language preference is saved in local storage on your device.

---

<div align="center"><sub>Built for the curious. Designed with privacy in mind.</sub></div>
