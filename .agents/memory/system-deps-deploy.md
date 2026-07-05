---
name: Dev-ambient system tools are absent in deployments
description: Why a binary like ffmpeg works in dev but throws ENOENT only in production, and how to fix it
---

## System binaries must be declared to be included in deployments

Some system tools (e.g. `ffmpeg`) are present in the dev container ambiently via
`replit-runtime-path` and resolve fine with `which ffmpeg` in dev. The deployed
(published) image does NOT include `replit-runtime-path`, so any code spawning
that binary fails **only in production** with `spawn <tool> ENOENT`.

**Symptom:** feature works in dev, silently fails in the published app; deploy
logs show `Error: spawn ffmpeg ENOENT` (or similar) from a `child_process`.
**Rule:** if server code shells out to a system tool, declare it as a Nix system
dependency (`installSystemDependencies(["ffmpeg"])`) so it lands in `replit.nix`
and ships with the deploy. Verify: `which ffmpeg` should resolve to a
`/nix/store/...-ffmpeg-.../bin/ffmpeg` path, not `...-replit-runtime-path/...`.
**Why:** the webm→wav conversion for OpenAI `gpt-audio` (voice chat) never ran in
prod because ffmpeg was only dev-ambient; installing it as a declared dep fixed
it. Installing reboots workflows.
**How to apply:** whenever a feature depends on a CLI binary, don't trust dev
`which`; confirm it's a declared dependency before relying on it in production.
