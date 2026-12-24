<p align="center">
  <img src="assets/header.svg" width="100%" alt="Ali Abbas. I build finance tools that show their working. A sample equity curve rises from $10,000 to $10,241 over 60 trades, but the 95% interval on the average result runs from -0.01 to +0.65. The lower end is circled in red: includes zero, so not proven. A drawn character in sunglasses stands beside the chart.">
</p>

I'm a final-year Business Analytics student at FAST-NUCES Karachi. I build tools that measure financial risk, and that say so when the data can't support an answer.

**Open to internships in finance, business and data analysis.** [See my portfolio](https://aliabbashaider.vercel.app) or [try Jules Intel live](https://julesintel.vercel.app)

## What I work with

<p>
  <img src="assets/stack-tools.svg" width="412" alt="Business tools: Excel, Power BI, Google Sheets">
  <img src="assets/stack-data.svg" width="412" alt="Data: Python, pandas, NumPy, SQL, scikit-learn">
  <img src="assets/stack-analysis.svg" width="412" alt="Analysis: statistics, forecasting, risk analysis, financial modelling">
  <img src="assets/stack-practice.svg" width="412" alt="Business analysis: requirements writing, process mapping, Agile and Jira, presenting findings">
</p>

## [Quorum](https://github.com/AliAbbasAi/quorum-rms)

<a href="https://github.com/AliAbbasAi/quorum-rms"><img src="assets/quorum.png" width="100%" alt="Quorum's profile screen for a synthetic history of 60 trades. The strongest pattern is re-entering after a loss, scored 0.98 from 26 of the 60 trades."></a>

**Shows traders which habits cost them money.** Upload a trade history and Quorum looks for patterns such as jumping back in after a loss, tests whether the profit could be luck, and checks the history against prop-firm rules.

- Each pattern it flags points to the exact trades behind it, and every result shows its sample size and how strong the evidence is.
- When there isn't enough data, it says what's missing. On the 60-trade sample above, it reports 31 of 47 results and explains the other 16.
- 493 automated tests cover the Python backend.

Python, pandas, NumPy, FastAPI, React, TypeScript. Final year project.

## [Jules Intel](https://julesintel.vercel.app)

<a href="https://julesintel.vercel.app"><img src="assets/jules-intel.png" width="100%" alt="Jules Intel's home screen for a fictional textile exporter: a possible one-day currency loss of 11.29 million rupees, 6 payments waiting for review, and 965.35 million rupees of cash across all accounts."></a>

**Currency risk, payment checks and cash forecasting for companies that trade across borders.** The demo company is fictional. The exchange rates are real, mostly from the European Central Bank.

- Estimates the loss on a bad day by replaying the last 500 real trading days against today's positions.
- Scores every supplier payment from 0 to 100 and gives a written reason for each flag.
- Uses a forecasting model only if it beat "the rate won't change" by more than 2% in back-tests.

Python, pandas, scikit-learn, FastAPI, SQLAlchemy, JavaScript. [Code](https://github.com/AliAbbasAi/nexora)

<details>
<summary><strong>Which methods I used, and where the code is</strong></summary>

| Method | Used for | Code |
|---|---|---|
| Value-at-Risk and expected shortfall | Loss on a bad currency day | [fx_engine.py](https://github.com/AliAbbasAi/nexora/blob/main/backend/app/services/fx_engine.py) |
| Bootstrap and Wilson intervals | Telling an edge from luck | [evidence.py](https://github.com/AliAbbasAi/quorum-rms/blob/main/backend/src/quorum/engine/evidence.py) |
| Monte Carlo simulation | Hedging and risk of ruin | [fx_engine.py](https://github.com/AliAbbasAi/nexora/blob/main/backend/app/services/fx_engine.py), [metrics.py](https://github.com/AliAbbasAi/quorum-rms/blob/main/backend/src/quorum/engine/systematic/metrics.py) |
| Isolation Forest | Spotting unusual payments | [payment_engine.py](https://github.com/AliAbbasAi/nexora/blob/main/backend/app/services/payment_engine.py) |
| 13-week cash forecast | Seeing a shortfall early | [liquidity_engine.py](https://github.com/AliAbbasAi/nexora/blob/main/backend/app/services/liquidity_engine.py) |

</details>

## How I work

I build with Claude Code. I choose the problem, decide the scope and rules, and sign off each phase before it's merged. Quorum's [decision log](https://github.com/AliAbbasAi/quorum-rms/blob/main/docs/DECISIONS.md) records those calls and the reasons for them.

Also live: [Finish Line](https://finishline-1xv.pages.dev), a free way into forward deployed engineering, and [Goldmines](https://goldmines.pages.dev), a hand-checked list of people building with Claude.

<p align="center">
  <img src="assets/snake.svg" width="100%" alt="My GitHub contributions over the last year, with a small red snake eating the active days">
</p>
