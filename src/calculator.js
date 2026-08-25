function assertFiniteNonNegative(value, label) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
}

function normalizeWeights(weights) {
  const entries = Object.entries(weights || {});
  if (!entries.length) throw new Error("At least one category weight is required.");

  let total = 0;
  for (const [category, weight] of entries) {
    assertFiniteNonNegative(weight, `Weight for ${category}`);
    total += weight;
  }
  if (total <= 0) throw new Error("The sum of category weights must be greater than 0.");

  return Object.fromEntries(entries.map(([category, weight]) => [category, weight / total]));
}

function calculateDistribution(input) {
  const {
    members,
    categoryWeights,
    distributablePool,
    performanceWeight = 0.7,
    investmentWeight = 0.3
  } = input || {};

  if (!Array.isArray(members) || !members.length) {
    throw new Error("members must be a non-empty array.");
  }

  assertFiniteNonNegative(distributablePool, "distributablePool");
  assertFiniteNonNegative(performanceWeight, "performanceWeight");
  assertFiniteNonNegative(investmentWeight, "investmentWeight");

  if (Math.abs((performanceWeight + investmentWeight) - 1) > 1e-9) {
    throw new Error("performanceWeight + investmentWeight must equal 1.");
  }

  const normalizedWeights = normalizeWeights(categoryWeights);

  const prepared = members.map((member, index) => {
    if (!member?.name?.trim()) throw new Error(`members[${index}].name is required.`);
    assertFiniteNonNegative(member.investmentAmount, `${member.name}.investmentAmount`);

    let weightedContribution = 0;
    let grossAttributedRevenue = 0;
    const categoryBreakdown = {};

    for (const [category, weight] of Object.entries(normalizedWeights)) {
      const revenue = Number(member.revenues?.[category] || 0);
      assertFiniteNonNegative(revenue, `${member.name}.revenues.${category}`);

      const weightedValue = revenue * weight;
      weightedContribution += weightedValue;
      grossAttributedRevenue += revenue;
      categoryBreakdown[category] = { revenue, normalizedWeight: weight, weightedValue };
    }

    return {
      name: member.name.trim(),
      investmentAmount: member.investmentAmount,
      grossAttributedRevenue,
      weightedContribution,
      categoryBreakdown
    };
  });

  const totalInvestment = prepared.reduce((s, m) => s + m.investmentAmount, 0);
  const totalWeightedContribution = prepared.reduce((s, m) => s + m.weightedContribution, 0);

  if (totalInvestment <= 0) throw new Error("Total investment must be greater than 0.");
  if (totalWeightedContribution <= 0) throw new Error("Total weighted contribution must be greater than 0.");

  const results = prepared.map(member => {
    const investmentShare = member.investmentAmount / totalInvestment;
    const contributionShare = member.weightedContribution / totalWeightedContribution;
    const distributionShare =
      investmentWeight * investmentShare +
      performanceWeight * contributionShare;
    const payout = distributablePool * distributionShare;

    return {
      ...member,
      investmentShare,
      contributionShare,
      distributionShare,
      payout,
      payoutToInvestmentRatio:
        member.investmentAmount === 0 ? null : payout / member.investmentAmount
    };
  });

  return {
    meta: {
      distributablePool,
      performanceWeight,
      investmentWeight,
      categoryWeights: normalizedWeights,
      totalInvestment,
      totalWeightedContribution
    },
    results
  };
}

module.exports = { calculateDistribution, normalizeWeights };
