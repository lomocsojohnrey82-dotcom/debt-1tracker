# Debt Tracker – Two-API Dashboard

A responsive personal debt tracker and public financial data dashboard built with HTML, CSS, and JavaScript.

## Features
- Add personal debt records with creditor, original amount, amount paid, due date, and notes.
- Record payments and automatically calculate remaining balances.
- View total outstanding debt, total paid, active debt count, next due date, and repayment progress.
- Save personal records in browser `localStorage` (records stay in that browser/device).
- Three API-powered charts using two public APIs.
- Responsive layout for desktop and mobile.

## Public APIs
### 1. World Bank Indicators API
Used for Philippine external debt history.
- Total external debt: `DT.DOD.DECT.CD`
- Public and publicly guaranteed external debt: `DT.DOD.DPPG.CD`
- Example request: `https://api.worldbank.org/v2/country/PHL/indicator/DT.DOD.DECT.CD?format=json&per_page=100`
- Documentation: https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation

### 2. Frankfurter API
Used for historical USD/PHP exchange rates.
- Example request: `https://api.frankfurter.dev/v2/rates?base=USD&quotes=PHP&from=2024-01-01&to=2026-12-07`
- Documentation: https://frankfurter.dev/

## Charts and reasons
1. **Philippine Total External Debt (line chart):** shows how total external debt changes over the years.
2. **Public External Debt (bar chart):** compares annual public and publicly guaranteed external debt values.
3. **USD to PHP Exchange Rate (line chart):** shows historical changes in the peso value of one US dollar.

## Data transformation
- The World Bank JSON response is read from its second array element.
- Records with null values are removed.
- Year and numeric values are extracted and sorted in ascending order.
- Frankfurter exchange-rate observations are extracted, filtered, sorted by date, and sampled for readable chart labels.
- Chart.js formats the values for display.

## Run locally
1. Extract the ZIP file.
2. Open the `debt-tracker` folder in VS Code.
3. Start a local server (recommended: VS Code Live Server).
4. Open the local URL in a browser.
5. Allow internet access so the APIs and Chart.js CDN can load.

You can also open `index.html` directly in a modern browser, but a local server is recommended.

## Deploy to Vercel
1. Create a public GitHub repository named `debt-tracker`.
2. Upload `index.html`, `styles.css`, `app.js`, and this README.
3. Sign in to Vercel and choose **Add New → Project**.
4. Import your `debt-tracker` GitHub repository.
5. Use the default settings for a static site; no build command is needed.
6. Deploy and copy the live URL for your lab submission.

## Important notes
- Personal debt data is stored locally in the browser using `localStorage`. It is not uploaded to a server and will not automatically sync across devices.
- World Bank debt indicators are public national statistics, not the user's personal debts.
- Exchange rates are reference data and should not be treated as a bank's real-time transaction quote.
- API availability and the latest available year depend on the API providers.
- This project is an educational tracker, not financial advice.

- ## lice vercel app link
- https://debt-1tracker.vercel.app/#analytics
