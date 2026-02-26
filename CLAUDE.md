# Rage Bait Transformer

## Vision

Chrome extension that detects rage bait on Twitter/X and transforms it in-place into content about what the user actually wants to learn. Phase 1 of the Focus Lab vision — nobody is building the antidote to rage bait, we are.

Core mechanic: detect rage bait tweet -> rewrite it as content about the user's chosen learning topic -> replace in-place in the feed.

Uses Groq for fast inference (speed is critical for in-feed transformation).

## Work Documentation

### Status Updates
- Read `docs/status.md` at the start of every session to understand current project state
- Update `docs/status.md` after completing work with what was done and what's next

### Work Logging
- Append entries to `docs/worklog.md` for every work session
- Format: `## YYYY-MM-DD - Brief description` followed by bullet points of changes

### Inbox
- Check `docs/inbox.md` at the start of every session for action items from co-founder discussions or standups
- Mark items as `[SEEN]` after reading them
- Address action items in your current work session

## Project Conventions

- Plain Chrome Extension (MV3) — no build step, no framework
- Groq API for LLM inference (fast, cheap)
- Twitter/X only for now
- Content script injects into twitter.com/x.com
- Options page for API key + learning topic configuration

## Allowed Commands

(No custom commands yet)
