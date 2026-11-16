# Language Translation Tool — Run Report

The browser interface supports 15 languages and sends translation requests through the local Node.js server. The server keeps the Google Cloud Translation Basic API key out of the browser.

## Verification

- Submitted “Good morning” from English to Urdu through the standard app. The server returned HTTP 503 and the browser displayed instructions to configure the API key. [Live run screenshot](results/01-translation-live-status.png)
- Ran the same request with a simulated provider response. The browser displayed “صبح بخیر” right-to-left and enabled the copy button. [Simulated response screenshot](results/01-translation-simulated-response.png)

Live provider verification requires a valid `GOOGLE_TRANSLATE_API_KEY`. See the [setup instructions](README.md).
