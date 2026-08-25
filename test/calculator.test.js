const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateDistribution } = require("../src/calculator");

test("distribution shares and payouts add up", () => {
  const output = calculateDistribution({
    distributablePool: 1000,
    performanceWeight: 0.7,
    investmentWeight: 0.3,
    categoryWeights: { ads: 0.6, music: 0.4 },
    members: [
      { name: "A", investmentAmount: 100, revenues: { ads: 100, music: 50 } },
      { name: "B", investmentAmount: 100, revenues: { ads: 50, music: 100 } }
    ]
  });
  assert.ok(Math.abs(output.results.reduce((s,r)=>s+r.distributionShare,0)-1) < 1e-9);
  assert.ok(Math.abs(output.results.reduce((s,r)=>s+r.payout,0)-1000) < 1e-9);
});
