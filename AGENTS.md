<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project rules

- Client-only app on TanStack Start: no server functions, server routes, SSR data loading, Cloud, auth, analytics or network requests — the product must run offline from a file.
- Offline deliverables are built by `vite.offline.config.ts` (entry `src/offline/`, vite-plugin-singlefile, hash history), not by the Start build, into `offline/<mode>/index.html` (outside `dist/`, git-ignored); `src/routes/*` and `src/offline/router.tsx` must list the same screens — because the HTML files open via `file://`.
- The app version (instructor/methodologist) comes only from the Vite build mode (`src/appMode.ts`); editor code is imported only behind an `import.meta.env.MODE` condition in `src/offline/router.tsx` — so the bundler drops it from the instructor build.
- Code is split by feature under `src/features` (home, attention-game, editor, reports, files); route files stay thin wrappers — one file, one task.
- The final score is computed only by `computeScore` (attention-game/rules/score.ts); the round engine (`simulateRound`) takes explicit time and an action log, timers live only in the UI layer — so game and editor preview always agree.
- All rule numbers live in scenario data, never in engine code; the scenario/report zod schemas in `src/features/files` are the single file format for game and editor.
- No external resources (fonts, icons, images must be local or inline); no camera/microphone; no speculative abstractions.
- Every localStorage key starts with `STORAGE_PREFIX` from `src/appMode.ts` — the two offline files share one `file://` origin and must not share data.
