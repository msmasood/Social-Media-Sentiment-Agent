# Social Media Sentiment & Trend Analysis Agent (Demo)

Demo pipeline for ingesting small social media samples and running sentiment scoring (migrated from Python/FastAPI to Node.js/Express).

Quickstart:
```bash
npm install
npm run dev
```

Endpoints:
- `GET /` — Interactive API demo UI
- `POST /analyze` — Accepts a JSON array of strings (e.g. `["I love this product!", "This is terrible service."]`) or `{"texts": [...]}`
- `GET /health` — Health check

