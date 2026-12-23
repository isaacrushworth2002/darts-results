# World Darts Championship 2026/27 results

Static page showing the PDC World Darts Championship as a two-sided bracket.

Results are fetched in the browser from the
[Wikipedia article](https://en.wikipedia.org/wiki/2027_PDC_World_Darts_Championship)
and refreshed every five minutes. `snapshot.js` is a saved copy used if that fails.
Next match dates and session times on the Adams tab come from the same article.

To add an Adam, add one entry to `adams.js` and one freely licensed photo to `images/`,
and record the photo's author, licence, source and changes in `CREDITS.md`. Name the image
after the nickname. The player the Adams have to beat is `BOSS` in the same file.

Match data is from Wikipedia contributors, under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

`prototypes/` holds design ideas that are not linked from the site: `poster/`, `arcade/`
and `news/`. They use the same data and `war.js` logic as the site, plus
`prototypes/common.js`. The poster is laid out in `prototypes/poster/poster.html`.
