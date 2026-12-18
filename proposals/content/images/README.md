# Image inventory and alt text for the 51 old posts (proposal only)

Source: `_posts/posts/` (51 posts, 2015-2019). Full list in `IMAGES.csv`.

## Summary

- Only **8 of the 51 posts** contain images. The other 43 have none (their `image: feature:` front matter is empty).
- **11 image references** in total: 5 wallpapers, 1 photo of the laptop skin, 3 Instagram photos (external), 2 Google static maps (external).
- Alt text is proposed for all 11. Guesses are marked `[confirm]`.
- Flags found:
  - **Broken link (1 local):** `it-is-our-choices` points to `/images/OurChoicesOfBagel.png`, but the file is `images/OurChoicesofBagel.png` (lowercase "of"). It works on a case-insensitive Mac and fails on GitHub Pages or Linux. The file is also not in `public/images/`, so the Astro build would 404 it.
  - **Broken link (5 external):** 3 Instagram CDN URLs (expired, photos not in the repo) and 2 Google Static Maps URLs (http, no API key, now rejected). I did not check them: no network was used.
  - **Missing alt:** all 5 wallpapers and the bagel photo have no `alt`. The DC startup Instagram image has `alt=''`. Both map images have the literal template text `#{loc_alt}`.
  - **Huge:** bagel photo (1.6 MB), `BanalIntentions...jpg` (554 KB), Elkridge photo (513 KB). `KeepCalm...png` is only 139 KB but 5120x2880 px. Threshold used: over 300 KB or over 2500 px wide.
  - **Duplicate:** the 5 wallpapers exist both in `Wallpapers/` and `public/images/` with identical byte sizes. I could not run a hash, so please treat this as likely, not certain.
- Posts link to `/Wallpapers/...`. Check this path still resolves after migration; `public/images/` has the copies.
- `images/` holds many other files (theme samples, icons, `NIHEvents512.png`, etc.) that no old post uses. Not inventoried.

## Method and limits

I grepped the posts for `<img>`, markdown images, and image file names, and viewed the local files to write the alt text. I did not view the external images (offline), so those descriptions are placeholders.

## Open questions for Ali

1. Do you still have the 3 Instagram photos? The URLs are dead. If yes, drop them in the repo and I will write real alt text. If not, should we drop the images and keep the Instagram links?
2. Should the two map images be dropped, replaced with a text location, or regenerated (e.g. OpenStreetMap)? What are the place names for 38.897241,-77.035693 and 38.907704,-77.024445?
3. Is the Elkridge photo of bittersweet berries (a plant), and was it taken in Elkridge, MD? [confirm]
4. Is it fine to treat `Wallpapers/` and `public/images/` as duplicates and keep one copy?
5. Do you want the wallpapers and bagel photo resized (e.g. 1600px wide, WebP) for the migration? The original wallpapers may be worth linking as downloads.
