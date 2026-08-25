# Arc Entertainment Contribution Engine

A full-stack JavaScript prototype that extends an entertainment/RWA investment-allocation concept into member-level contribution and payout modeling.

## Model

1. **Weighted contribution**  
   `Σ(categoryRevenue × normalizedCategoryWeight)`

2. **Contribution share**  
   `memberWeightedContribution / totalWeightedContribution`

3. **Investment share**  
   `memberInvestment / totalInvestment`

4. **Distribution share**  
   `performanceWeight × contributionShare + investmentWeight × investmentShare`

5. **Payout**  
   `distributablePool × distributionShare`

6. **Payout / investment**  
   `payout / investmentAmount`

The sample configuration uses 70% performance weighting and 30% investment weighting.

## Revenue categories in the example

- Advertising
- Music / streaming
- Performances
- Merchandise
- Social / content

All category weights and the performance-vs-investment blend are configurable.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm start
```

Open `http://localhost:3000`.

Run tests:

```bash
npm test
```

## API

`POST /api/calculate`

Input example is in `data/example.json`.

## Arc / onchain extension

A sensible next version would keep sensitive raw entertainment revenue offchain, while committing verified member IDs, investment amounts, category weights, contribution scores, distribution epochs, and final payout ratios onchain.

## Disclaimer

Prototype only. Production use would require accounting, contract, privacy, securities, tax, and smart-contract review.
