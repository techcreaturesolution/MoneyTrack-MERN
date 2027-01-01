import express from 'express';

const router = express.Router();

const SUGGESTIVE_WEBSITES = [
  {
    id: 'ad-groww-sip',
    placement: 'banner',
    badge: 'Sponsored · Mutual Funds & SIP',
    title: 'Groww — Start a ₹100 Daily/Monthly SIP',
    description: 'Turn your MoneySaving4U savings into automated Nifty 50 index funds or zero-commission direct mutual funds.',
    cta: 'Explore Groww',
    url: 'https://groww.in/calculators/sip-calculator',
    domain: 'groww.in',
    accent: 'emerald',
  },
  {
    id: 'ad-zerodha-coin',
    placement: 'grid',
    badge: 'Suggested · Direct Investments',
    title: 'Zerodha Coin — Direct Mutual Funds & SGB',
    description: 'Park your completed ₹1 Lakh or ₹2 Lakh milestone jar in zero-commission direct funds and debt ETFs.',
    cta: 'Visit Coin',
    url: 'https://coin.zerodha.com/',
    domain: 'coin.zerodha.com',
    accent: 'blue',
  },
  {
    id: 'ad-rbi-retail',
    placement: 'grid',
    badge: 'Suggested · Govt Backed',
    title: 'RBI Retail Direct — T-Bills & Govt Bonds',
    description: 'Invest directly in sovereign Treasury Bills, G-Secs, and Sovereign Gold Bonds with zero intermediary fee.',
    cta: 'Open RBI Direct',
    url: 'https://rbiretaildirect.org.in/',
    domain: 'rbiretaildirect.org.in',
    accent: 'amber',
  },
  {
    id: 'ad-jar-gold',
    placement: 'grid',
    badge: 'Sponsored · Micro Savings',
    title: 'Jar — Automated ₹10 Daily Digital Gold',
    description: 'Automate your daily ₹10 and ₹20 saving habit into 24K digital gold via UPI AutoPay.',
    cta: 'Try Micro-Saving',
    url: 'https://www.myjar.app/',
    domain: 'myjar.app',
    accent: 'purple',
  },
  {
    id: 'ad-stablemoney-fd',
    placement: 'grid',
    badge: 'Suggested · Fixed Deposits',
    title: 'Stable Money — Compare High-Yield FDs & RDs',
    description: 'Compare DICGC-insured bank Fixed Deposits & Recurring Deposits up to 8.5%+ p.a. once you hit your goal.',
    cta: 'Compare FD Rates',
    url: 'https://www.stablemoney.in/',
    domain: 'stablemoney.in',
    accent: 'teal',
  },
];

router.get('/', (req, res) => {
  res.json({
    ads: SUGGESTIVE_WEBSITES,
    disclosure: 'Sponsored & suggestive personal finance websites to grow your saved milestones.',
  });
});

export default router;
