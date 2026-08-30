# The Architect — refinement plan

## Goal
Turn the app from a functional tracker into a polished daily operating system: a more premium icon, cleaner module navigation, deeper Muslim tools, a compound-effect system builder in Progress, a focused study workspace, and clearer finance insights.

## 1. Sophisticated app logo
- Redesign the icon as a minimal luxury mark: deep navy field, refined silver/navy “A” arch, cleaner geometry, subtle inner glow, no tiny unreadable text.
- Optimize it for a phone home screen first: strong silhouette, balanced padding, maskable-safe center, readable at 48px.
- Update the existing app icon assets used by the manifest, favicon, and Apple touch icon while keeping the app name “The Architect”.

## 2. Shared subtab header design
- Create one reusable module-tab component for Muslim, Knowledge, Finance, Progress, Projects, Schedule, and Programs.
- Use a polished segmented-control design: icons, short labels, active navy state, subtle border/blur, mobile horizontal scrolling where needed, and optional counts/badges.
- Keep the main bottom navigation unchanged.

## 3. Muslim module restructure
Split the current long screen into dedicated subtabs inside Muslim:

1. **Overview**
   - Keep the verse of the day, prayer/Qur’an/book stats, weekly/monthly summaries, streaks, missed prayers, and reminders in one dashboard.
2. **Prayers**
   - Improve the prayer tracker with larger bilingual cards, clear completion state, daily score, missed-prayer visibility, and reset/edit options.
3. **Qur’an**
   - Build a Qur’an-focused workspace inspired by dedicated Qur’an apps.
   - Include the complete 114-surah list with English/Arabic names, ayah counts, and search.
   - Track reading, revision, and memorisation by surah.
   - Add memorisation plans with target surah/ayah range, daily target, deadline, progress, and reminders.
   - Add guided challenges such as Juz Amma, Al-Kahf Friday, 30-day reading, and custom challenges.
4. **Adhkar & Dhikr**
   - Combine morning/evening adhkar, dua/hadith check-ins, and the editable dhikr counters in one tab.
5. **Guards**
   - Convert personal guards from fixed items into fully customizable habits with add, edit, delete, daily toggles, streaks, and defaults for gaze, tongue, and halal-only.
6. **Islamic library & studies**
   - Keep the combined Islamic books experience, but develop it with category dropdowns, reading targets, finished/reading stats, notes, and session logging.

## 4. Progress: systems and compound effect
- Add a new **Systems** area inside Progress alongside Overview, Habits, Skills, and Journal.
- Let the user build systems instead of isolated tasks:
  - system name and identity/goal
  - linked habits or skills
  - daily/weekly action set
  - minimum viable action
  - cue/trigger and reward
  - active/archived status
- Add templates for Deen, Deep Work, Fitness, Founder/Entrepreneur, Health, and Character.
- Track each system’s completion chain, weekly consistency, bottleneck actions, and a “compound score”.
- Surface the top systems and weakest link on the Overview so Progress becomes an execution cockpit, not just a list of trackers.

## 5. Knowledge study workspace
- Redesign the Study tab as a productivity command center:
  - today’s focus and study goal at the top
  - Pomodoro presets: 25/5, 50/10, 90/20, and custom durations
  - focus/break state, cycle count, pause/resume, session logging, and manual entry
  - session history and weekly focus-time stats
- Add time-management methods such as Deep Work, 3-3-3, Eat the Frog, Time Blocking, and Weekly Review, with the option to apply one to today’s plan.
- Keep roadmaps, library, and quotes in Knowledge, but improve the tab header and visual hierarchy.

## 6. Finance refinement
- Reorganize Finance into clearer areas:
  - **Overview**: net worth, month net, savings rate, budget health, treasury projection, accounts
  - **Cash flow**: income and expenses together with filters, recurring items, category/type breakdowns, and quick-add entry
  - **Budget**: category limits, spent/remaining, overspend warnings
  - **Goals**: savings goals, monthly plans, deadlines, ETA, emergency-fund progress
  - **Portfolio**: holdings, cost basis, current value, gain/loss, allocation
  - **Year**: monthly earnings vs expenses, best/worst months, averages, savings-rate trend
- Replace crowded stat boxes with a cleaner financial dashboard: one hero net-worth card, secondary metric cards, larger labels, consistent spacing, and clearer charts.
- Add visibility metrics such as recurring monthly burden, top spending category, burn rate, runway, and projected year-end savings.

## Technical approach
- Keep the existing localStorage-based architecture and preserve current user data.
- Add data normalization/migration helpers where shapes change, especially for customizable guards, Qur’an progress, systems, and finance organization.
- Extract reusable UI pieces instead of duplicating page-specific tab controls.
- Keep the navy/silver design system, dark mode, safe-area spacing, mobile-first layout, and iOS zoom protection.
- Verify the affected routes after implementation: dashboard, Muslim, Progress, Knowledge, Finance, and the installed app icon/manifest.
