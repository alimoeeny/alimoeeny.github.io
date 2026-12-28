# Dropbox Photo Grid for Obsidian (project page draft)

**One-line summary:** An Obsidian plugin that shows the photos from a given day in your Dropbox as a grid inside your notes.

## Description (about 120 words)

I keep a daily note in Obsidian, and I wanted my photos from that day to show up in it without copying files around. Dropbox Photo Grid does that. You put a short code block in a note with a Dropbox folder and a date, and the plugin fetches the photos and draws them in a grid. With the Templater plugin, a daily-note template can show today's photos and also the same day from earlier years, an "on this day" view. It follows your Obsidian theme colours and handles large folders by loading more photos in pages. You connect your Dropbox account once in settings. It works on desktop only, and it is free and open source under the MIT licence.

## What it does

- Embeds a responsive photo grid from Dropbox using a `dropbox-photos` code block (folder or file path, plus a date).
- Filters by date; works with Templater for daily notes and "on this day" memories.
- Shows a loading indicator, handles pagination, respects theme colours.
- Release 1.0.8 notes say it shows image metadata.
- Per the README: needs Dropbox sign-in, stores credentials in Obsidian's local storage, and sends no data to third-party servers. [confirm: security claims are the README's; I haven't audited them]

## Status

Released and small. Latest release 1.0.8 (2025-03-18); no commits since. Desktop only (`isDesktopOnly: true`, Obsidian 0.15.0 or later). [confirm: whether I still maintain it, and whether it is listed in Obsidian's community plugins. The README says it's installable from there, but the 1.0.1 changelog says only "preparation for submission".]

## Links

- Source and releases: https://github.com/alimoeeny/obsidian-dropbox-photo-grid
- Issues: https://github.com/alimoeeny/obsidian-dropbox-photo-grid/issues
- Support link (Ko-fi): https://ko-fi.com/alimoeeny (from manifest.json) [confirm: still wanted on the page]

## Images and alt text

The repo has no screenshots that I found. Suggested, if I take one [confirm]:

- Alt: "An Obsidian daily note with a grid of nine photos from one day, under the heading 'Today's Photos'."
- Alt: "The same note with a second grid under 'On This Day Last Year'."
