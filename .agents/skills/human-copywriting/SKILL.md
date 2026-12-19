---
name: human-copywriting
description: >-
  Copywriting and content-editing standards for Ketan Jakhar's portfolio to keep
  all UI labels, bios, project descriptions, NPC dialogue, HUD tooltips, and SEO
  copy natural, creative, concise, and free of AI slop or repetition. Use whenever
  writing or editing user-facing text in portfolio.ts, interiors.ts, HUD, modals,
  or pages.
---

# Human Copywriting Standards

Write like a sharp, thoughtful engineer talking to a founder or peer — not like a marketing brochure or an LLM filling a template.

## Core Principles

1. **Less words, stronger signal:** Cut filler sentences before adding new ones. If a line works in 6 words, do not write 18.
2. **Show, don't hype:** Lead with concrete actions, decisions, and outcomes instead of adjectives (`passionate`, `innovative`, `cutting-edge`, `world-class`, `seamless`, `robust`, `scalable` used as wallpaper).
3. **One idea per spot:** Never repeat the same role, metric, or tagline across the HUD card, bio, modal subtitle, banner, and loading screen. Give each surface its own job.
4. **Warm and specific:** Prefer crisp, plain English with light personality over corporate jargon or robotic label lists.
5. **Respect exact facts:** Check `src/data/portfolio.ts` so every role, company, date, and metric belongs to the right employer.

## Patterns to Avoid (AI Slop Check)

- **Banned buzzword filler:** *leveraging, spearheading, harnessing, delving, empowering, revolutionizing, game-changing, next-gen, synergy, craft compelling, passionate about, holistic, end-to-end solution, unlock, elevate.*
- **Fake cadence:** Don't force rule-of-three adjective chains, dramatic em-dash stacks, or hollow contrast lines (*"Not just X — it's Y"*).
- **Repeated anchors:** Avoid writing `"AI"` / `"AI-First"` / `"AI Builder"` in every heading, button, and sentence. Let the title and work carry it.
- **Unnecessary hype metrics:** Do not turn a routine feature into a billboard stat. Mention numbers only where they tell a real story (e.g., scale of a platform or users served).
- **Empty intros:** Skip *"Welcome to my portfolio!"*, *"Here you can explore..."*, or long explanatory paragraphs inside modals or NPC dialogue.

## Writing by Surface

- **Title & Role:** Short and exact (`Fullstack AI Engineer`). Keep supporting strengths (`backend`, `design`, `product`) in the summary or services, not stuffed into the title.
- **Summary / Bio (CV & `/about`):** 1–2 grounded sentences — who you are, credibility, what you build, and how you think.
- **Loading Screen & HUD:** 1 punchy line max that complements (never repeats) the title right above it.
- **Building / Interior Labels:** Plain nouns and dates (`SEPHORA`, `Nov 2025 – Present`, `ELEVATOR · F2`). Keep prompts short and device-aware (`Press E` vs `Tap`).
- **NPC Dialogue:** 1–2 natural sentences that point the visitor somewhere useful — sound like a person greeting someone at a desk, not a script reading a resume.
- **SEO Descriptions:** One clear, complete sentence under ~155 characters that reads naturally in Google results (no keyword stuffing).

## Quick Edit Checklist

Before saving any user-facing text:
1. Read it aloud — would a real human say this in conversation?
2. Cut 20–30% of the words without losing meaning.
3. Scan for repeated words (`AI`, `build`, `modern`, `smart`, `fast`, `seamless`) in the same screen or paragraph.
4. Confirm zero invented claims, mismatched company metrics, `"Jaipur"`, or `"Ketan City"`.
5. Run `npm test` if editing `src/data/portfolio.ts` or `src/lib/seo.ts`.
