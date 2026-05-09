# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # dev server at localhost:3000
npm run build    # production build
npm run lint     # ESLint
npx tsc --noEmit # type-check only
```

## Architecture

Single-page Next.js 15 app (App Router). All logic lives in `app/page.tsx` as a client component.

- `app/layout.tsx` — loads Pretendard via CDN link, Geist Mono via `next/font/google`; sets `lang="ko"` and `bg-neutral-950`
- `app/globals.css` — Tailwind v4 (`@import "tailwindcss"`), `@theme inline` maps `--font-sans` → Pretendard, `--font-mono` → Geist Mono
- `app/page.tsx` — registration form with client-side validation; `console.log` on submit (Supabase not yet connected)

Form state is plain `useState`. Duplicate email prevention uses a `useRef(new Set<string>())` so it persists across renders without causing re-renders.

## Design system

- Tailwind neutral gray only (no cool/zinc/slate/gray)
- Background: `neutral-950`. Text: `white`. Accent: `orange-500`
- Fonts: sans → Pretendard, mono → Geist Mono
- `font-semibold`/`bold` on headlines only; body is `font-regular`
- Labels/captions: always lowercase
- Icons: Heroicons micro (`@heroicons/react/16/solid`), color `neutral-500`, active state `white`
- No cards, no `box-shadow`, no `uppercase` text — section breaks use `border-t border-white/10`
- Form inputs: borderless, `bg-white/5`, focus `bg-white/10`, `h-10`, `text-sm`
- Submit button: `rounded-full`, `bg-orange-500`, hover `bg-orange-400`
- Max width: `max-w-2xl` centered. Section padding: `py-16`. Mobile: `px-6`

## Planned: Supabase integration

The form `handleSubmit` currently only does `console.log`. When connecting Supabase, replace the `console.log` call with a `supabase.from('registrations').insert(form)` call and handle the returned error.
