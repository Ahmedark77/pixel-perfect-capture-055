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

- Persist existing app keys through the shared state sync engine with owner-only RLS, revision checks, and private per-user broadcasts; this preserves existing tracker formats without silent cross-device overwrites.
- Keep device cache unavailable until account verification and cloud hydration, and import pre-account data only on explicit request; this prevents account switches from exposing or mixing data.
- Keep native mobile delivery separate from the TanStack web app; this environment cannot produce native Android/iOS builds.
- Use the shared page-head helper for content metadata so every screen has its own title and share description.
- Use the CSS-responsive glass workspace at 768px and above, with an inset sidebar, shared desktop card surfaces, and a separate DesktopOverview composition; below that keep touch navigation. This prevents desktop redesigns from altering tracker or phone behavior.
- Animate the shared desktop active pill with GSAP and honor reduced-motion preferences; this keeps navigation feedback consistent without animating mobile controls.

- Keep task board stages compatible with the existing done flag and date-keyed task store; this preserves dashboard, phone, and synchronization behavior.
- Derive finance analytics and project health from saved records in shared client-safe insight helpers, never sample values; this makes chart and deadline rules testable.
- Use MetricCard for new desktop summaries and leave touch compositions separate; this provides consistent accessible details and reduced-motion counters.
