# Important to-dos

Things that need doing by hand (outside the code). Tick them off as you go.

## Get welcomeme.in onto Google search

Do this once the push with `robots.txt` and `sitemap.xml` is live (check that
https://welcomeme.in/robots.txt and https://welcomeme.in/sitemap.xml open). It takes about 10 minutes.

- [ ] Go to **search.google.com/search-console** and sign in with your Google account. Click **Add property**, choose **Domain**, and enter `welcomeme.in`.
- [ ] Google shows a **TXT record** (`google-site-verification=…`). In GoDaddy, open welcomeme.in → DNS → **Add record**. Choose type **TXT**, name **@**, and paste the value. Save it, then click **Verify** in Search Console. It can take a few minutes before Google sees the record.
- [ ] In Search Console, open **Sitemaps**, enter `https://welcomeme.in/sitemap.xml`, and click **Submit**.
- [ ] Open **URL inspection**, enter `https://welcomeme.in/`, and click **Request indexing**.

**What to expect:**
- The home page usually appears within a few days.
- Searches for "welcomeme" find the site sooner once links to it exist (Instagram, WhatsApp bios, listings).
- Exact-name searches such as "welcomeme.in" work first. Ranking for "wedding invitation website" takes much longer and needs more content on the site.
- Invitations (`<slug>.welcomeme.in`) never appear in search, on purpose. Each one carries a noindex tag.

More detail is in [docs/05-operations.md](docs/05-operations.md#google-search).
