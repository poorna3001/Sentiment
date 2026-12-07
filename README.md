# JK Cement Sentiment Dashboard (React + Vite)

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
Needs Node.js 18+.

## Data
`public/data.csv` is loaded in the browser and every chart is computed from it. Replace it with a newer export (same columns) and refresh.
Columns used: id, source_name, source_type, entity, matched_keyword, author_display, has_person_author, published_date, published_year, published_year_month, title, text, sentiment, sentiment_score, positive_words, negative_words, neutral_words, final_url / url.





## Structure
- `src/App.jsx` – layout, filters, KPI cards, all charts
- `src/utils.js` – CSV loading, grouping, word counting
- `src/styles.css` – theme
- `public/logo.png` – logo (top-left)

## Stock price vs sentiment
`public/prices.json` holds daily closes of J.K. Cement Ltd (NSE: JKCEMENT). The copy in this zip covers 7 Sep - 18 Nov 2026 only.
`npm run dev` tries to download the full history from Yahoo Finance first (needs internet); run `npm run prices` to do it manually.
Only the parent is listed; JK White Cement, Toshali Cements, Acro Paints and JK Cement Fujairah have no share price of their own.
