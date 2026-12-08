# Debt Tracker – Lab 1 Results Report

## 1. Project description
Debt Tracker is a personal finance dashboard that allows users to record personal debts, monitor outstanding balances, record payments, and explore public financial indicators.

## 2. APIs used
**World Bank Indicators API**
- Purpose: retrieve Philippine external debt statistics.
- Indicators: `DT.DOD.DECT.CD` and `DT.DOD.DPPG.CD`.
- Example: `https://api.worldbank.org/v2/country/PHL/indicator/DT.DOD.DECT.CD?format=json&per_page=100`

**Frankfurter API**
- Purpose: retrieve historical USD-to-PHP exchange rates.
- Example: `https://api.frankfurter.dev/v2/rates?base=USD&quotes=PHP&from=2024-01-01&to=2026-12-07`

## 3. Chart plan and reasons
1. Philippine Total External Debt – line chart to show the national external-debt trend over time.
2. Public External Debt – bar chart to compare public and publicly guaranteed external debt across years.
3. USD to PHP Exchange Rate – line chart to show historical currency movements.

## 4. Data transformation
The application extracts the relevant values from JSON responses, filters missing values, converts values to numbers, sorts observations chronologically, and formats values for chart display. Historical exchange-rate observations are sampled to keep the chart readable.

## 5. Interactivity
Users can add debt records, record payments, view updated balances and repayment progress, and delete records. Personal debt records are stored in browser localStorage.

## 6. Screenshots
Insert screenshots of:
- The dashboard overview.
- The three API charts after successful loading.
- The add-debt form.
- A debt record with a payment recorded.

## 7. Findings
Complete this section after running the app and reviewing the live API data. Describe the trend shown by the World Bank charts and the movement shown by the USD/PHP exchange-rate chart. Do not invent values; use the data displayed by the application.

## 8. Links
- GitHub repository: [paste your public repository URL]
- Live Vercel app: [paste your deployed URL]
- Video demonstration: [paste your 2–3-minute video URL]
