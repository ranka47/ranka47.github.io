# Sumeet Ranka's portfolio

A static, accessible portfolio hosted at https://ranka47.github.io/. The checked-in HTML is the deployable site: no JavaScript framework, package install, external fonts, or build service is required.

## Design

The homepage is a connected work map with comfortable body type and restrained headings. Its desktop composition is capped at 1120px, with a fixed portrait column and bounded project cards. The original portrait aspect ratio is preserved at every breakpoint; wider monitors do not turn the image into a cropped banner. Below 900px, the identity block moves above a two-column project grid; phones use a single column. Six project stories preserve problem, ownership, decisions, and outcomes. Native disclosures let readers explore details; a small local script adds company filters, expand/collapse controls, and a compact work-and-education timeline showing one chapter at a time. On narrow screens, its milestones scroll horizontally. Without JavaScript, all projects and the native timeline disclosures remain accessible. The script also reveals destinations when a link targets a filtered project or timeline chapter.

## Preview and check

From this directory, run `python -m http.server 8765 --bind 127.0.0.1` and open http://127.0.0.1:8765/. Use an HTTP server rather than opening HTML as a local file because URLs are rooted at `/`.

Run `python scripts/check_site.py` to validate HTML structure, metadata, JSON-LD, local links and fragment targets, the sitemap, and the machine-readable profile. A GitHub Actions workflow runs the same checks on pushes and pull requests; it does not deploy.

For layout changes, inspect actual landscape viewports at 1366×768 and 1920×1080, as well as a larger 2560px-wide monitor, the 900px breakpoint, and a 320px-wide phone. Check portrait proportions, card clipping, horizontal overflow, and the complete timeline. Do not use the narrow embedded preview as the desktop acceptance check.

## Editing

- `index.html`: current profile, detailed project stories, combined work/education timeline, contact.
- `js/site.js`: optional project filters, disclosure controls, and compact timeline. Keep all content and native navigation usable without it.
- `projects/index.html`: earlier research, projects, publications, and talks.
- `writing/index.html`: writing index.
- `writing/ai-coding-assistants/index.html`: October 2025 LinkedIn post, with the original source linked. Preserve the author's wording when updating presentation.
- `css/site.css`: responsive layout, system typography, focus states, reduced-motion and print styles.
- `files/CV.tex` and `files/CV.pdf`: editable LaTeX resume and compiled PDF. Build with `pdflatex -interaction=nonstopmode -halt-on-error -output-directory=files files/CV.tex` from the repo root. Check the rendered PDF after edits.

Existing report and talk URLs are preserved. The unused Bootstrap, jQuery, and Font Awesome theme assets have been removed; the redesigned site has no third-party runtime dependencies. Its small deferred script progressively enhances content already present in HTML.

## Search and agent access

- Meaningful static HTML, one H1 per page, descriptive links, native disclosures, and normal navigation expose content without JavaScript.
- Each page has a unique title, description, canonical URL, and social-preview metadata.
- The homepage has Schema.org `ProfilePage`/`Person` JSON-LD; the writing sample has `Article` data with a linked author. Keep structured data consistent with visible claims.
- `profile.json` provides an explicitly linked, machine-readable professional profile.
- `sitemap.xml` lists canonical HTML pages. Update it when adding or removing a page. `robots.txt` allows crawling and points to the sitemap.
- `llms.txt` is an optional plain-text directory for tools that choose to use it. It is not a ranking signal, a crawler permission mechanism, or a guarantee of inclusion in AI answers.
- There are no hidden agent instructions, invented endorsements, or private analytics scripts.

When updating a role or identity details, update `index.html`, `profile.json`, embedded Person data in the article, `llms.txt`, and the resume together. Do not promote targets to achieved outcomes. The long-term buyer-profile pipeline is described at its confirmed 30M+ daily scale. Distinguish personal ownership from teammates' implementation or training.

## Publishing

Keep the existing GitHub Pages branch/folder configuration. `.nojekyll` allows these static files to be served directly. Merging this redesign into the configured publishing branch should update the site; verify the public pages and the PDF after deployment. Submit the canonical sitemap in Google Search Console and Bing Webmaster Tools if those properties are available. Search indexing and AI citations are controlled by the providers and cannot be guaranteed.

References: [Google's guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page).
