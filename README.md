# Antigravity Credit Optimizer

Help developers maximize their free-tier Antigravity AI credits through intelligent task routing and real-time quota tracking.

## Features

- **Real-Time Quota Dashboard:** Live updates and interactive webviews displaying your Gemini and Claude credit usage.
- **Intelligent Model Routing:** Automatically assigns complex architectural tasks to Claude Opus/Sonnet while saving your budget by using Gemini for routine refactoring.
- **Task Decomposer:** Breaks down large project steps into bite-sized actionable lists and estimates token/credit usage instantly.
- **Smart Alerts:** Warns you when your premium credits deplete under 15% and recommends adjustments to maximize AI assistance time.

## Installation

1. Launch VS Code Quick Open (Cmd/Ctrl + P).
2. Paste `ext install antigravity-credit-optimizer` and press Enter.

## Setup & Authentication

This extension operates safely. It directly connects to your local `antigravity-language-server` to source metrics. 
Tokens are securely stored in the native VS Code `SecretStorage`—they are *never* logged to disk as plaintext files.

1. Open the command palette (`Ctrl+Shift+P`).
2. Run `Antigravity: Authenticate`.
3. Provide your secure Refresh Token.

## Usage

- **Optimize Active Selection:** Select text in any editor, then run `Antigravity: Optimize Current Task`. The extension immediately advises on the cheapest and most appropriate model tier for the code highlighted.
- **Check Dashboard:** Invoke `Antigravity: Show Usage Dashboard` to view lifetime estimated savings tracked exclusively on your machine.
- **Decompose Work:** Select a multi-line project prompt and run `Antigravity: Decompose Task & Estimate` to receive step-by-step guidance.

## Security Disclosure

- Exclusively queries your localhost bound Antigravity Engine interface on port discovery.
- Adheres entirely to `vscode.SecretStorage` for OAuth credential persistence.
- Zero telemetry beyond locally stored usage trends.

## Contributions

Open-source MIT. See `CONTRIBUTING.md` for local testing guides.
