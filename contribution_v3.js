// revenue share prototype v3
// small follow-up: add period config + basic validation
// still using sample data for now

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

const revenuePeriod = "monthly";

const distributionPools = {
  monthly: 100000,
  quarterly: 300000,
};

const PERFORMANCE_WEIGHT = 0.7;
const INVESTMENT_WEIGHT = 0.3;


function validateConfig() {
  const weightTotal = Object.values(categoryWeights).reduce((sum, weight) => {
    return sum + weight;
  }, 0);

  if (Math.abs(weightTotal - 1) > 0.0001) {
    throw new Error("category weights must add up to 1");
  }

  if (!distributionPools[revenuePeriod]) {
    throw new Error(`unsupported revenue period: ${revenuePeriod}`);
  }

  members.forEach((member) => {
    if (member.investment < 0) {
      throw new Error(`invalid investment value for ${member.name}`);
    }

    Object.values(member.revenue).forEach((value) => {
      if (value < 0) {
        throw new Error(`invalid revenue value for ${member.name}`);
      }
    });
  });
}


function getCategoryTotals(list) {
  const totals = {};

  Object.keys(categoryWeights).forEach((category) => {
    totals[category] = list.reduce((sum, member) => {
      return sum + (member.revenue[category] || 0);
    }, 0);
  });

  return totals;
}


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
  validateConfig();

  const activeMembers = members.filter((member) => member.active);
  const distributionPool = distributionPools[revenuePeriod];

  if (activeMembers.length === 0) {
    return [];
  }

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

  return scoredMembers.map((member) => {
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
      period: revenuePeriod,
      contributionRate: Number(contributionRate.toFixed(4)),
      investmentRate: Number(investmentRate.toFixed(4)),
      payoutRate: Number(payoutRate.toFixed(4)),
      payout: Math.round(distributionPool * payoutRate),
    };
  });
}


const result = calculateDistribution();

console.table(result);

const distributionPool = distributionPools[revenuePeriod];
const totalPaid = result.reduce((sum, member) => {
  return sum + member.payout;
}, 0);

console.log("period:", revenuePeriod);
console.log("distribution pool:", distributionPool);
console.log("calculated payout:", totalPaid);

// TODO
// - move member / revenue data to a separate file
// - support multiple periods instead of one selected period
// - decide final rule for inactive members
// - handle rounding difference in final payout