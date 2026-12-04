# Elmitech site: updating and publishing

## Current version

The public website is in the root HTML files, `styles.css`, and shared JavaScript files. The homepage, laptop catalogue, product detail, guides, and video library use the published feeds through `content-manager.js`. Individual products, articles, and videos live in `content/products/`, `content/articles/`, and `content/videos/`; the aggregate public feeds are generated into `content/*.json`. The visitor chat interface is in `assistant.js` and `assistant.css`, with its server endpoint in `functions/api/assistant.js`.

The customer-facing order link opens WhatsApp. The visitor AI reads the published product feed and answers general everyday tech questions. It does not know live stock, cannot confirm current prices, does not save chat history in the ElmiTech application, and cannot publish content. The Decap CMS at `/admin/` is the publishing interface for products, articles, and videos. It writes individual JSON entries to the GitHub repository; the `Build published content feeds` workflow rebuilds the public JSON feeds, and Cloudflare Pages deploys the updated site from `main`.

The AI endpoint requires a Cloudflare Workers AI binding named `AI`; without it, the chat stays in a clear “being connected” state and directs people to WhatsApp. Check the current Cloudflare Workers AI pricing and account limits before promoting the assistant widely. Pricing and free allowances can change. See [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/).

## Updating this draft

You can edit page text and layout in `index.html`; styles in `styles.css`; language strings and menu behavior in `script.js`; and the product record in `content/products/`. The article and video examples describe the fields to prepare. After edits, refresh the browser preview.

Do not open `admin/index.html` directly as a `file://` URL. Browsers block the CMS from fetching `admin/config.yml` from local files, so Decap reports “Failed to fetch.” The local editor page now explains this. The CMS is designed to load from the deployed website over HTTPS, after GitHub and OAuth are configured.

## Publishing and shared editing

An initial Decap CMS editor configuration is in `admin/`. The content model covers laptops and equipment, articles, and video/social links. The CMS uses GitHub as its content store, so each editor needs a GitHub account with write access to the repository. You can invite the second person later.

The CMS uses the configured Decap Turbo authentication service. The Laptop Shop, Guides & Articles, and YouTube Videos collections are folder collections: each saved entry is an individual file, so Add Laptop opens a clean form instead of displaying the entire existing inventory. Product photos are stored within the product content folder under `content/products/assets/uploads/products/`; the frontend image helper resolves those paths from that location. Article covers and video thumbnails use their configured upload folders. Videos themselves remain hosted on YouTube. The editor commits changes to the configured GitHub branch.

### Enable the visitor AI

1. In Cloudflare, open **Workers & Pages → elmitechsite → Settings → Functions → Bindings → Add → Workers AI**.
2. Set the variable name to `AI`, save the binding for Production (and Preview if desired), then redeploy the Pages project.
3. The public chat endpoint is `/api/assistant`. It reads the published product feed and currently calls the `@cf/qwen/qwen3-30b-a3b-fp8` model. It is instructed not to invent prices or stock and to hand those questions to WhatsApp.
4. Test the chat in English, Swahili, and Somali. Review translations before advertising language support. The widget tells visitors it is AI and warns them not to share passwords or payment details. The server does not persist conversation history.
5. Monitor Workers AI usage. The endpoint has request-size and answer-length limits, but it does not yet have a robust per-visitor abuse limiter. Before promoting the chat heavily, add bot protection or a rate-limit service. The application does not persist chat history; visitors should still avoid entering passwords, payment details, or other sensitive information.

### Recommended account setup

1. Use the dedicated `Elmi-boop/ELMITECHSITE` repository for this website. Keep the separate `Elmi-boop/Elmitech` repository unchanged; it contains the e‑Ledger project.
2. Upload the contents of this website folder to `ELMITECHSITE` on its `main` branch.
3. In Cloudflare, create a Pages project by importing `ELMITECHSITE`. For this plain HTML site, set the production branch to `main`, leave the build command empty (or `exit 0`), and use `.` as the output directory. GitHub changes then trigger deployment and branch previews.
4. Enable the visitor AI by following the steps above.
5. Configure Decap's documented GitHub OAuth proxy/hosted authentication. Set the CMS `repo` value to `Elmi-boop/ELMITECHSITE`, and replace the OAuth hostname placeholder only after the auth endpoint is deployed and restricted to the correct GitHub OAuth application.
6. Test editor login with your own account first. Give the second editor repository write access when you are ready to invite them.
7. Confirm CMS changes are visible on the deployed site. After an editor saves a product, article, or video, the `Build published content feeds` GitHub Actions workflow regenerates the public JSON feeds. Cloudflare Pages must be connected to the repository's `main` branch so the updated feeds deploy to the public site. Check the Actions run and the Cloudflare deployment after the first test publish.

Cloudflare can connect a Pages project to GitHub and deploy automatically on pushes. GitHub Pages is not recommended for this shop: GitHub says Pages is not intended as free hosting for online businesses or sites primarily facilitating commercial transactions. Vercel's free Hobby plan is personal/non-commercial. Verify current plan limits and terms when you connect accounts. [Cloudflare integration](https://developers.cloudflare.com/pages/configuration/git-integration/) · [Decap GitHub auth](https://decapcms.org/docs/github-backend/) · [Decap CMS](https://decapcms.org/docs/intro/)

A custom domain is optional and usually has an annual registration cost. Keep original copies of all content and images in the GitHub repository so the site can be moved to another host.

## Privacy and editorial content

A public privacy notice is available at `/privacy`. It describes the current Cloudflare hosting, WhatsApp enquiry and AI-assistant handling. Review and update it before enabling analytics, Google AdSense, online payments or any new third-party tracking. The Guides & Articles collection now includes original laptop buying, laptop specification and camera selection guides; keep these practical and verify product-specific claims before publishing.

## Before launch

- Confirm laptop condition, actual stock, price, and whether the provided photo depicts the exact unit being sold.
- Add additional genuine product photos if available.
- Review English, Swahili, and Somali translations with fluent speakers, especially the Somali wording.
- Add a privacy page before enabling analytics or applying for Google AdSense. AdSense acceptance is Google's decision and requires useful original content and clear navigation.
- Add a clear return/warranty and delivery policy that matches Elmitech's real practices.

