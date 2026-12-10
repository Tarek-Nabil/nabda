<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Styling uses Bootstrap 5.3 RTL (CDN in __root) plus custom `bl-*` classes in src/styles.css; no Tailwind utilities — the brief required Bootstrap.
- All bed/request state lives in src/lib/store.tsx (localStorage demo) and rules in src/lib/logic.ts — swap the store for Lovable Cloud tables later without touching pages.
- SMS goes through src/lib/sms.ts only; real sending must be a server function with a secret key, never browser code.
- Hospital names are an unverified research list; never add addresses, phones, map links or real-photo claims without verification.
