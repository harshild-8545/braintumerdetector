# Brain Report Explainer

A no-account, static educational website for highlighting common terms in written brain imaging reports. It can extract text from a photo in the browser, then show a short glossary and the surrounding report wording.

**This is not an AI diagnostic tool.** It does not determine whether a tumor is present and cannot interpret MRI/CT image pixels. It only finds terms in report text and gives general definitions. A qualified clinician should interpret the complete report.

## Run locally

```sh
npm install
npm run dev
```

No API key or server is required. The first photo OCR use downloads the OCR engine and English language data from public CDNs. The photo itself is processed locally in your browser.

## Deploy

GitHub Pages deploys the static site automatically when changes are pushed to `main`. Enable Pages in the repository settings with **GitHub Actions** as the build and deployment source.

Website: <https://harshild-8545.github.io/braintumerdetector/>

## Checks

```sh
npm test
npm run build
```
