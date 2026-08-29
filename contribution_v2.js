// revenue share prototype v2
// trying category normalization before adding real revenue data
// TODO: move member / revenue data outside this file later

const categoryWeights = {
  ads: 0.4,
  music: 0.35,
  performance: 0.25,
};

const members = [
  {
    name: "Member A",
    investment: 120000,
    active: true,
    revenue: {
      ads: 50000,
      music: 20000,
      performance: 15000,
    },
  },
  {
    name: "Member B",
    investment: 80000,
    active: true,
    revenue: {
      ads: 15000,
      music: 45000,
      performance: 25000,
    },
  },
  {
    name: "Member C",
    investment: 50000,
    active: true,
    revenue: {
      ads: 10000,
      music: 12000,
      performance: 30000,
    },
  },
];

const distributionPool = 100000;

const PERFORMANCE_WEIGHT = 0.7;
const INVESTMENT_WEIGHT = 0.3;


// calculate total revenue for each category first
function getCategoryTotals(list) {
  const totals = {};

  Object.keys(categoryWeights).forEach((category) => {
    totals[category] = list.reduce((sum, member) => {
      return sum + (member.revenue[category] || 0);
    }, 0);
  });

  return totals;
}


// changed from previous version:
// revenue is normalized inside each category before weight is applied
function contributionScore(member, categoryTotals) {
  let score = 0;

  Object.entries(categoryWeights).forEach(([category, weight]) => {
    const total = categoryTotals[category];

    if (total === 0) {
      return;
    }

    const memberRevenue = member.revenue[category] || 0;
    const categoryShare = memberRevenue / total;

    score += categoryShare * weight;
  });

  return score;
}


function calculateDistribution() {
  const activeMembers = members.filter((member) => member.active);

  const totalInvestment = activeMembers.reduce((sum, member) => {
    return sum + member.investment;
  }, 0);

  const categoryTotals = getCategoryTotals(activeMembers);

  const scoredMembers = activeMembers.map((member) => {
    return {
      ...member,
      score: contributionScore(member, categoryTotals),
    };
  });

  const totalScore = scoredMembers.reduce((sum, member) => {
    return sum + member.score;
  }, 0);

  const result = scoredMembers.map((member) => {
    const contributionRate =
      totalScore > 0 ? member.score / totalScore : 0;

    const investmentRate =
      totalInvestment > 0
        ? member.investment / totalInvestment
        : 0;

    const payoutRate =
      contributionRate * PERFORMANCE_WEIGHT +
      investmentRate * INVESTMENT_WEIGHT;

    return {
      name: member.name,
      contributionRate: Number(contributionRate.toFixed(4)),
      investmentRate: Number(investmentRate.toFixed(4)),
      payoutRate: Number(payoutRate.toFixed(4)),
      payout: Math.round(distributionPool * payoutRate),
    };
  });

  return result;
}


const result = calculateDistribution();

console.table(result);


// temporary check
const totalPaid = result.reduce((sum, member) => {
  return sum + member.payout;
}, 0);

console.log("distribution pool:", distributionPool);
console.log("calculated payout:", totalPaid);

// TODO
// - add revenue period (monthly / quarterly)
// - decide how to handle inactive members
// - replace hardcoded revenue data
// - add basic validation