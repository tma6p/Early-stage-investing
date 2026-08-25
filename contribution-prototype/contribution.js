// early prototype
// TODO: replace sample revenue values with real data source

const categoryWeights = {
  ads: 0.4,
  music: 0.35,
  performance: 0.25,
};

const members = [
  {
    name: "Member A",
    investment: 120000,
    revenue: {
      ads: 50000,
      music: 20000,
      performance: 15000,
    },
  },
  {
    name: "Member B",
    investment: 80000,
    revenue: {
      ads: 15000,
      music: 45000,
      performance: 25000,
    },
  },
  {
    name: "Member C",
    investment: 50000,
    revenue: {
      ads: 10000,
      music: 12000,
      performance: 30000,
    },
  },
];

const distributionPool = 100000;

// still testing this ratio
const PERFORMANCE_WEIGHT = 0.7;
const INVESTMENT_WEIGHT = 0.3;

function contributionScore(member) {
  return Object.entries(categoryWeights).reduce((score, [category, weight]) => {
    return score + (member.revenue[category] || 0) * weight;
  }, 0);
}

function calculate() {
  const totalInvestment = members.reduce((sum, member) => {
    return sum + member.investment;
  }, 0);

  const scores = members.map((member) => ({
    ...member,
    score: contributionScore(member),
  }));

  const totalScore = scores.reduce((sum, member) => {
    return sum + member.score;
  }, 0);

  return scores.map((member) => {
    const contributionRate = member.score / totalScore;
    const investmentRate = member.investment / totalInvestment;

    const payoutRate =
      contributionRate * PERFORMANCE_WEIGHT +
      investmentRate * INVESTMENT_WEIGHT;

    return {
      name: member.name,
      contributionRate,
      investmentRate,
      payoutRate,
      payout: distributionPool * payoutRate,
    };
  });
}

console.table(calculate());
