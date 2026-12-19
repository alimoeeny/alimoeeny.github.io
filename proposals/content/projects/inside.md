# inside (project page draft)

**One-line summary:** A multiplayer world where you live on the inside of a hollow sphere, walk around, claim a plot and build.

## Description (about 120 words)

Inside is a multiplayer prototype I'm building where everyone lives on the inner surface of a hollow sphere. Gravity pulls you toward the nearest point on the shell, so there are no poles and no dead zones. You can join as a visitor and look around. If you sign in with your email, you can claim a plot of land and build on it with trees, glass cubes and other catalog items. There is a shopping mall with a lift, a photo booth that posts to billboards, and a dog called Dug who gets petted and streams on Twitch. It runs natively and in the browser. I write it in Rust, with Bevy for the game and SpacetimeDB for the server. [confirm: tone and which features to name publicly]

## What it does

- Gravity toward the nearest point of the shell, not rotation-based.
- Visitors walk and look around; signed-in players claim one plot each.
- Build with catalog items and glass cubes; private plots with a fence and a guest list.
- A mall with lifts, a rooftop with seats, a photo booth and billboards.
- Dug, an NPC dog that players can pet, who streams to Twitch from a Windows machine. [confirm: Twitch channel name and whether it is public]
- Runs natively and in the browser (WebGPU, so a recent Chrome).

## Status

Working prototype, live and public. [confirm: "prototype" vs "alpha"; whether it is open to all signups] Last commit I read was 2026-12-03 (inside@aac7066), with a few features on `develop` not yet deployed. Known gaps from the project's own notes: no database backups, and movement is trusted from the client. [confirm: whether to mention these publicly]

## Links

- Live: https://inside.earshot.studio (from the repo README)
- Studio page: https://earshot.studio [confirm: live and the right link; the repo has a `site/` folder for it]
- Source: github.com/alimoeeny/inside is **private**. Don't link it. [confirm: keep private, or open it?]

## Images and alt text

No images in the repo that I'd rely on. Suggested screenshots (to be taken [confirm]):

- Alt: "View from a street inside a hollow sphere, with the curved ground rising away on every side toward the far wall overhead."
- Alt: "A player's plot with trees and a glass cube, outlined in green on the ground."
- Alt: "Dug, a dog, sitting while a player pets him, with small hearts above his head."
