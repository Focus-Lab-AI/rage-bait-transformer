# Work Log

## 2026-02-25 - Project created and MVP built

- Initial project setup with TST template
- Built Chrome extension MVP (MV3, no build step)
- Content script detects tweets on Twitter/X using MutationObserver
- Background service worker calls Groq API for rage bait detection + transformation
- Options page for Groq API key and learning topic
- Inspired by youtube-addiction-rehab-prototype extension architecture

## 2026-12-24 - Safer badge, request timeout, threads.com
- Badge label is built with textContent instead of innerHTML (it is model output influenced by the post)
- Groq requests time out after 10 s so a stalled request no longer leaves a post blurred
- Added www.threads.com, which www.threads.net now redirects to
