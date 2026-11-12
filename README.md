# Language Translation Tool

The app sends text to Google Cloud Translation Basic through a local Node.js server. It supports 15 languages, automatic source-language detection, right-to-left text and copying the result.

## Run

Requires Node.js 20 or newer. Enable Cloud Translation for your Google Cloud project, then create an API key with access to that API. The key stays on the server.

```powershell
$env:GOOGLE_TRANSLATE_API_KEY = "YOUR_KEY"
node server.mjs
```

Open http://127.0.0.1:3000. On macOS/Linux, use `export GOOGLE_TRANSLATE_API_KEY=YOUR_KEY` before running the server. Set `PORT` to change the port.

Try translating “Good morning” from English to Urdu. The translation service receives the text you enter.

[Google Cloud Translation Basic API reference](https://docs.cloud.google.com/translate/docs/reference/rest/v2/translate)

See the [run report](REPORT.md) for screenshots and results.
