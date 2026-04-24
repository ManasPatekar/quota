# Contributing to Antigravity Credit Optimizer

We welcome contributions from the community to improve the tool!

## Getting Started

1. Fork this repository.
2. Clone your fork locally.
3. Run `npm install` to grab all dependencies.

## Debugging

Press `F5` in VS Code. It will compile via Webpack and launch an Extension Development Host automatically.

## Testing

Ensure your logic changes don't fracture the routing AI:
```bash
npm run test
```

## Security Expectations
Do not introduce external APIs. Do not append tokens directly to the application state or local `.json` configs. Use `vscode.secrets` exclusively.
