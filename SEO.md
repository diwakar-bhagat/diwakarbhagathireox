# SEO.md

Read this before changing a page, title, link or anything a search engine reads. `CLAUDE.md` still decides the copy and `DESIGN.md` the looks.

**The goal:** someone who searches "hireox" finds hireox.in first, and someone who wants to show their code to an interviewer finds the proof report. Nobody can promise a position, so never write one down as certain.

## The name

Write `hireox`, one word, lowercase, everywhere: the site, GitHub, LinkedIn, the portfolio and posts. One spelling and one address (https://hireox.in) put every mention behind the same result. The name is not ours alone: a WordPress theme on ThemeForest is also called Hireox, and Google showed it first on 2026-12-15. HireVox and Hirex are close too. So the homepage title starts with the name, and `/about` says which hireox this is.

## One phrase per page

The phrase goes in the title, the `h1` or the first paragraph, and the link text that points to the page. Two pages never target the same phrase.

| Page | The search it answers |
| --- | --- |
| `/` | hireox; turn your GitHub into proof of work |
| `/proof` | proof report from GitHub, LeetCode and Codeforces |
| `/open-work` | open issues in YC open-source projects |
| `/assignments` | coding assignments with real bugs to fix |
| `/assignments/agent-loop` | AI engineering take-home assignment |
| `/assignments/webhook-delivery` | backend take-home assignment, webhooks exactly once |
| `/assignments/ledger-import` | data engineering take-home assignment |
| `/rounds/hr`, `/rounds/technical` | mock interview questions for that round |
| `/about` | what hireox is and who builds it |
| `/connect` | proof report in Claude, over MCP, or with curl |

## Every page

- [ ] Built with `pageSeo()` in `web/lib/seo.ts`: own title, description, canonical address and sharing picture
- [ ] Title has the searched words first; description is one true sentence under 160 characters
- [ ] One `h1`, and nothing in the structured data that the page doesn't show
- [ ] Listed in `web/app/sitemap.ts` and linked from at least one other page
- [ ] An address that doesn't exist answers 404 (`web/lib/rewrites.ts`)

After a release that adds or changes pages, run `node scripts/indexnow.mjs` in `web/`. It tells Bing, Yandex, Naver and Seznam. Google has no such button: use URL Inspection in Search Console.

## What Google has saved

Search Console, URL Inspection, View crawled page shows the copy Google holds. Look there before changing a page that "shows wrong": on 2026-12-15 Google had read the new title and description at 1:40 while the results page still showed the old "HireOX.AI" with no description. A right copy means wait, not edit.

Text that repeats only for movement stays out of the HTML, as in `web/components/home/LogoRow.tsx`.

## The icon in search results

Google keeps an icon by its address and can take weeks to look again. So `/favicon.ico`, `/icon.png` and `/apple-icon.png` stay in `web/public/` at those names, and `/image.png`, the old site's icon, answers with the new one. On 2026-12-15 Google still showed the old "H!" icon and the title "HireOX.AI", saved before the rebuild.

## Never

- Invented numbers, reviews, customers or partners
- The same page copied with a different city or job title in it
- Bought links, link swaps or comments left only for a link

## Next, in order

1. Search Console: hireox.in was added on 2026-12-15 as the URL prefix `https://hireox.in/`. `web/public/google43233851276d3e2c.html` proves who owns it; never delete that file. After a change to a page, request indexing of its address there.
2. Link to hireox.in from LinkedIn, X, GitHub and Reddit profiles.
3. Write one post about something only hireox knows, such as what sorting evidence by who checked it showed on real profiles. Link to `/proof`.
4. A month after indexing, read the searches in Search Console and improve the page that is closest to page one.
