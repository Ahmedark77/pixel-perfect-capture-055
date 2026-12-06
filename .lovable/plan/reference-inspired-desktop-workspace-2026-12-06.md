# Reference-inspired desktop workspace

## Desktop shell
- Rebuild the computer layout around a fixed, collapsible sidebar with brand, grouped navigation, account access, and cloud status.
- Add a desktop top bar with keyboard-accessible section search, synchronization status, theme control, and the signed-in Google account.
- Keep the current compact bottom navigation and touch layout unchanged on phones and tablets below desktop width.

## Dashboard and module design
- Rework the desktop dashboard into the references' composition: personalized greeting and quick actions, a large progress panel, an accent-colored daily quote panel, finance summary, compact category cards, and balanced lower panels.
- Add a seven-day prayer consistency visualization using existing saved records; introduce no new data or tracking rules.
- Restyle desktop module tabs as clean underlined navigation like the references while retaining the existing mobile segmented controls.
- Preserve the current navy ink-blue, muted steel-blue, and light-grey semantic palette; do not embed the reference images.

## Validation
- Verify dashboard search, sidebar collapse, navigation, theme, and quick actions at desktop width.
- Check that phone navigation and dashboard content remain intact.
- Run type safety checks and inspect browser/runtime errors before completion.

## Technical details
- Use responsive `lg:` styling and existing shared components/storage; no account, synchronization, or tracker data shapes change.
- Derive the greeting and seven-day visualization from existing account/date data only.
