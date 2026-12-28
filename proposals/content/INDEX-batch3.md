# Essays batch 3: the 15 merge posts drafted as 5 pages

Follow-up to batch 1 (#81 / PR #82) and batch 2 (#83). Batch 1 `INDEX.md` marks 15 posts as **merge**, in five groups. Each group is now one Markdown file in [`essays-merged/`](essays-merged/). `INDEX.md`, batch 2 and the batch 1 essays are untouched. Proposal-only: nothing under the live site changed. Pub Club is out of scope.

Front matter as batch 1: `title`, `date`, `summary`, `tags`, `original`. Difference: `original` is a **list** of source files (in `_posts/posts/`). `date` is the earliest source date. Summaries and tags are mine. Each source post is a separate `##` section, in date order, so nothing is rewritten into new prose.

Conventions: typos fixed; `<br />` and single line breaks became paragraphs (the poem-like list and the fable keep their line breaks as in the source); `modified/image/layout` front matter dropped; `<figure>` blocks became Markdown images with alt text (the old ones had empty links and no alt text).

## Table

| Group | Page | Sources (date, old title) | Merged / cut |
|---|---|---|---|
| Finding People | [`finding-people.md`](essays-merged/finding-people.md) | 2015-04-21 *Finding People*; 2015-05-21 *Finding People* | Both posts kept in full, in order, one after the other. Nothing cut. Both old posts shared the same slug, so the new page resolves the duplicate. |
| If we could edit our minds and bodies | [`if-we-could-edit-our-minds-and-bodies.md`](essays-merged/if-we-could-edit-our-minds-and-bodies.md) | 2015-04-27 *We Need to Find a Way to Delete Things From Our Brain/mind*; 2015-05-01 *Only if We Could Turn Off Parts of Our Brain When We Wanted To*; 2015-05-12 *What If We Had Full Control Over Our Bodies?* | Three sections: Delete, On and off, Full control over our bodies. One sentence of the 05-01 post cut (the backwards link to the 04-27 post), see wording changes. |
| Notes on the brain | [`notes-on-the-brain.md`](essays-merged/notes-on-the-brain.md) | 2015-05-08 *Why We Don't Know How the Brain Works?*; 2015-05-27 *Computation Under Stress*; 2015-09-16 *Why It Takes More Time to Access Our Older Memories* | Three sections, full text of each. Nothing cut. The 09-16 "Any thoughts?" ending stays last. |
| Fragments | [`fragments.md`](essays-merged/fragments.md) | 2015-05-15 *The Man and the Robot Who Wanted to Be On*; 2015-05-18 *I Don't Know How to Rest?*; 2015-05-20 *Self Development and Selfishness* | Three sections, full text. Nothing cut. |
| Wallpapers | [`wallpapers.md`](essays-merged/wallpapers.md) | 2015-04-24 *Keep Calm and Power Through the Awkwardness*; 2015-04-29 *Mobile Wallpaper*; 2015-05-04 *It Is Our Choices*; 2017-11-16 *Do Not Ascribe What Can Be Explained by Mediocrity to Malice* | Four sections, full text, 5 images copied to [`essays-merged/images/`](essays-merged/images/) with new lowercase names. The old `OurChoicesOfBagel.png` casing break is fixed (source file is `OurChoicesofBagel.png`). |

Check: 2 + 3 + 3 + 3 + 4 = 15 posts.

## Typos fixed (no meaning change)

- **Edit**: "Through out" to "Throughout"; "can not" to "cannot"; "chose" to "choose"; "comeback" to "come back"; "look at things a new light" to "in a new light"; "anything other power" to "any other power"; "it's consequences" to "its consequences"; "facial hair growth. and pattern. and color." to commas.
- **Notes on the brain**: "it's most interesting jobs" to "its"; "who brain does" to "how brain does".
- **Fragments**: "enjoy me free time" to "my free time"; "optimums balance" to "optimum balance".
- **Wallpapers, Finding People**: none needed.

## WORDING changes (beyond typos)

1. **Finding People**: added a link sentence, "Weeks later I came back to it.", before the 05-21 text. Cut it if you want the two texts side by side without it. (The dates are not shown on the page.)
2. **Edit**: the 05-01 post opened "I wrote before about the need for a `delete` function in our brain operating system. But even beyond that, we have uses for...". Because the delete piece is now the section above, I cut the first sentence (it was also a broken link) and shortened the second to "Beyond that, we have uses for...".
3. **Edit**: titles of the three source posts are replaced by section headings "Delete", "On and off", "Full control over our bodies" (the originals were long and question-like). **Notes on the brain / Fragments / Wallpapers**: section headings are the old titles, shortened only in capitalisation (sentence case) and, for Wallpapers, "Mobile wallpaper" and "It is our choices".
4. **All pages**: the new page titles ("If We Could Edit Our Minds and Bodies", "Notes on the Brain", "Fragments", "Wallpapers") come from the batch 1 INDEX group names, not from Ali.
5. **Wallpapers**: the 2017-11-16 post's INDEX note suggests naming Hanlon's razor. I did **not** add it (would be a new fact). See question 4.
6. **Edit**: the capital "Obviously" in the Computation Under Stress sentence, "turing", "iphone6p" and similar are left as written.

## Open questions for Ali

1. **Mobile photo**: the file was named `...ElkridgeMDUSA.jpg`. I renamed it `mobile-wallpaper.jpg` and the text never says the place, but the photo shows where you walk. Keep it, or drop the section? (The JPEG has no GPS data in its EXIF; I checked the header only.) Image files are large (up to ~550 KB each); resizing is a migration task.
2. **Fragments**: "I Don't Know How to Rest?" ends on an open question from 2015. Add an update, or leave as a dated fragment? Same for Notes on the brain ("Any thoughts?"): do you want to say whether you have thoughts now?
3. **Dates**: each page uses the earliest source date. Should the page show all source dates (for example as "2015" in the intro), or is one date fine?
4. **Hanlon's razor**: add a line naming it for the last wallpaper? I left it out to avoid adding facts.
5. **"Weeks later I came back to it."** in Finding People: keep, change, or cut?
6. **Edit page**: the claim "I would be willing to bet it will happen in my lifetime" is from 2015. Leave as is, or add a "written in 2015" note like the one suggested for batch 1's AI essay?
7. **Quote**: the Dumbledore line is a Harry Potter quote (J.K. Rowling). Fair use for one line, but should I add the attribution? The original only says "from Dumbledore".
8. **Wallpaper downloads**: the old site served full-size files from `/Wallpapers/`. Keep that gallery path alive after migration, or only the page images?
