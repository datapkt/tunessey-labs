# tunesseylabs.com

Website for Tunessey Labs, published with GitHub Pages.

## Stack

- **Jekyll on GitHub Pages**: GitHub builds the site on every push. There is no npm build step.
- **Bootstrap 5.3.3**, vendored in `assets/vendor/bootstrap-5.3.3/` (same version as datapkt.com).
- **GSAP 3.15.1** with ScrollTrigger, vendored in `assets/vendor/gsap/`, used only for light scroll reveals in `assets/js/site.js`. Respects `prefers-reduced-motion`.
- Brand styles live in `assets/css/site.css` (charcoal `#2E3338`, yellow `#F5C808`, Outfit + Inter).

## Editing

- **Pages** are the `.html` files in the repo root. Each starts with front matter (`title`, `description`, optional `faqs`, `service`, `hide_cta`, `noindex`). FAQ items in front matter render on the page and as FAQPage schema.
- **Shared parts** are in `_includes/`: `header.html`, `footer.html`, `faq.html`, `cta.html`. Change them once and every page updates.
- **Page shell** (meta tags, JSON-LD, scripts) is in `_layouts/default.html`.
- Update `sitemap.xml` and `llms.txt` when you add or rename a page.

## Local preview (optional)

```bash
gem install bundler jekyll
jekyll serve   # or: bundle exec jekyll serve, if you add a Gemfile
```

Then open http://localhost:4000.

## GitHub Pages and GoDaddy DNS

1. In the org's Settings → Pages, **verify the domain** `tunesseylabs.com` first (protects against domain takeover).
2. In the repo's Settings → Pages: Source = **Deploy from a branch**, branch `main`, folder `/ (root)`. Custom domain = `tunesseylabs.com` (matches the `CNAME` file).
3. At GoDaddy, delete the default parked A and CNAME records, then add:
   - `A` `@` → `185.199.108.153`
   - `A` `@` → `185.199.109.153`
   - `A` `@` → `185.199.110.153`
   - `A` `@` → `185.199.111.153`
   - `CNAME` `www` → `<org>.github.io` (the org name only, no repo name)
4. Wait for DNS (up to 24 hours), then tick **Enforce HTTPS**.

## Before launch

- [ ] Contact email (footer, contact page)
- [ ] Legal entity name (footer, privacy page)
- [ ] GA4 measurement ID with consent mode (`_layouts/default.html`)
- [ ] `assets/img/og-default.png` (1200×630)
- [ ] `assets/img/favicon-48.png`
- [ ] Form service for `contact.html` (e.g. Formspree) or mailto
- [ ] Final privacy policy reviewed by counsel
- [ ] Leadership names and credentials on `about.html`
