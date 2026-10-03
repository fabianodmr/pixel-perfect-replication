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
- Dynamic QR Codes print `/q/<slug>`; the `/q/$slug` server route resolves via the `resolve_qr` security-definer RPC (counts scans) so `dynamic_qrs` stays admin-only under RLS. Why: printed plaques must never change while destinations do.
- Admin access = `admin` row in `user_roles` (first signup auto-admin; admins grant others via `set_admin`). Why: avoids role-on-profile privilege escalation.
