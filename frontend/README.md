# React + Vite

## Setup

1. Create `.env` in `Frontend/`:
   - `VITE_API_BASE_URL=http://127.0.0.1:9000`
   - `VITE_API_KEY=` for local development, or the backend `API_KEY` value when the backend requires API-key protection.
2. Start the dev server:
   - `npm run dev`

## Security notes

- Do not commit real `.env` files.
- `VITE_API_KEY` is included in the built frontend bundle, so for a public deployment it should be treated as a client access key, not as a user-level secret.
- The backend still needs rate limiting, upload validation, and network restrictions because browser-visible keys can be copied.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
