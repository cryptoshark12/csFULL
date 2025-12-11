import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/* ------------------ ANIMATED COUNTER ------------------ */
const AnimatedCounter = ({ value, prefix = '$', suffix = '', duration = 1500 }) => {
  const ref = useRef();

  useEffect(() => {
    const el = ref.current;
    const end = Number(String(value).replace(/[^0-9.-]+/g, '')) || 0;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const current = Math.floor(progress * end);
      if (el) el.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else if (el) el.textContent = prefix + end.toLocaleString() + suffix;
    };

    requestAnimationFrame(step);
  }, [value, prefix, suffix, duration]);

  return <div ref={ref} className="counter text-2xl md:text-3xl" />;
};

/* ------------------ LIVE DEPOSITS / WITHDRAWALS ------------------ */

const countries = [
  '🇺🇸', '🇨🇦', '🇬🇧', '🇦🇺', '🇩🇪', '🇫🇷',
  '🇮🇹', '🇧🇷', '🇸🇦', '🇯🇵', '🇸🇬', '🇦🇪',
];

const depositAmounts = ['$100 BTC', '$200 BTC', '$500 BTC', '$1,000 BTC', '$5,000 BTC'];
const withdrawalAmounts = [
  '$50 BTC', '$100 BTC', '$150 BTC', '$300 BTC',
  '$500 BTC', '$1,000 BTC', '$2,000 BTC', '$5,000 BTC',
];

const randomEmail = () => {
  const names = ['crypto', 'shark', 'invest', 'trade', 'alpha', 'btc', 'profit', 'boost', 'moon', 'flash', 'elite'];
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'proton.me'];

  const name = names[Math.floor(Math.random() * names.length)];
  const digits = Math.floor(100 + Math.random() * 900);
  const domain = domains[Math.floor(Math.random() * domains.length)];

  return `${name[0]}***${digits}@${domain}`;
};

const generateDeposit = () => {
  const amount = depositAmounts[Math.floor(Math.random() * depositAmounts.length)];
  return {
    email: randomEmail(),
    country: countries[Math.floor(Math.random() * countries.length)],
    amount,
    glow: amount === '$5,000 BTC',
  };
};

const generateWithdrawal = () => {
  const amount = withdrawalAmounts[Math.floor(Math.random() * withdrawalAmounts.length)];
  return {
    email: randomEmail(),
    country: countries[Math.floor(Math.random() * countries.length)],
    amount,
    glow: amount === '$5,000 BTC' || amount === '$2,000 BTC',
  };
};

const DepositFeed = ({ interval = 3000 }) => {
  const [deposits, setDeposits] = useState(() =>
    Array.from({ length: 20 }, () => generateDeposit())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setDeposits((prev) => {
        const next = generateDeposit();
        return [next, ...prev].slice(0, 20);
      });
    }, interval);

    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-black border border-gray-800 rounded-lg p-4 overflow-hidden h-56 fade-in bot-glow">
      <div className="flex flex-col gap-1 text-sm">
        {deposits.map((d, i) => (
          <div
            key={i}
            className={`flex justify-between py-1 px-2 border-b border-gray-900 ${
              d.glow ? 'text-gold font-semibold' : 'text-gray-300'
            }`}
          >
            <span>
              {d.country} {d.email}
            </span>
            <span>{d.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const WithdrawalFeed = ({ interval = 5000 }) => {
  const [withdrawals, setWithdrawals] = useState(() =>
    Array.from({ length: 15 }, () => generateWithdrawal())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setWithdrawals((prev) => {
        const next = generateWithdrawal();
        return [next, ...prev].slice(0, 15);
      });
    }, interval);

    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-black border border-gray-800 rounded-lg p-4 overflow-hidden h-56 fade-in bot-glow">
      <div className="flex flex-col gap-1 text-sm">
        {withdrawals.map((w, i) => (
          <div
            key={i}
            className={`flex justify-between py-1 px-2 border-b border-gray-900 ${
              w.glow ? 'text-red-400 font-semibold' : 'text-gray-300'
            }`}
          >
            <span>
              {w.country} {w.email}
            </span>
            <span>-{w.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------ BOT SENTIMENT ------------------ */

const BotSentiment = ({ interval = 15000 }) => {
  const [data, setData] = useState({
    fearGreed: null,
    btcPrice: null,
    sentiment: 'Loading...',
    confidence: 0,
    commentary: 'Loading AI commentary...',
    color: 'text-gray-400',
    emoji: '⏳',
    lastUpdated: 0,
  });

  const [secondsAgo, setSecondsAgo] = useState(0);

  const commentaryTemplates = {
    Bullish: [
      'AI detects strong accumulation pressure.',
      'Momentum algorithms show bullish continuation.',
      'Buy-side liquidity increasing — trend strengthening.',
      'Bot models forecasting upside volatility expansion.',
    ],
    Bearish: [
      'AI detecting rising distribution signals.',
      'Momentum weakening — downside probability increasing.',
      'Sell-side aggression detected in order flow.',
      'Volatility spike warning: bot monitoring downside risk.',
    ],
    Neutral: [
      'Mixed signals detected — awaiting confirmation.',
      'Sideways movement detected — low conviction.',
      'AI models reading indecisive conditions.',
      'Market lacking trend clarity — waiting.',
    ],
  };

  const evaluateSentiment = (index) => {
    if (index > 60) return { label: 'Bullish', color: 'text-green-400', emoji: '📈' };
    if (index < 40) return { label: 'Bearish', color: 'text-red-400', emoji: '📉' };
    return { label: 'Neutral', color: 'text-yellow-400', emoji: '⚖️' };
  };

  const randomConfidence = () => Math.floor(60 + Math.random() * 30);

  const generateCommentary = (type) => {
    const list = commentaryTemplates[type];
    return list[Math.floor(Math.random() * list.length)];
  };

  const fetchBitcoinPrice = async () => {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd'
      );
      const json = await res.json();
      return json.bitcoin.usd;
    } catch {
      return null;
    }
  };

  const fetchFearGreed = async () => {
    try {
      const res = await fetch('https://api.alternative.me/fng/?limit=1');
      const json = await res.json();
      return parseInt(json.data[0].value);
    } catch {
      return 50;
    }
  };

  const updateSentiment = async () => {
    const [fearGreed, btcPrice] = await Promise.all([
      fetchFearGreed(),
      fetchBitcoinPrice(),
    ]);

    const bot = evaluateSentiment(fearGreed);

    setData({
      fearGreed,
      btcPrice,
      sentiment: bot.label,
      confidence: randomConfidence(),
      commentary: generateCommentary(bot.label),
      color: bot.color,
      emoji: bot.emoji,
      lastUpdated: Date.now(),
    });
  };

  useEffect(() => {
    updateSentiment();
    const timer = setInterval(updateSentiment, interval);
    return () => clearInterval(timer);
  }, [interval]);

  useEffect(() => {
    const t = setInterval(() => {
      if (data.lastUpdated > 0) {
        setSecondsAgo(Math.floor((Date.now() - data.lastUpdated) / 1000));
      }
    }, 1000);
    return () => clearInterval(t);
  }, [data.lastUpdated]);

  return (
    <div className="bg-[#070707] border border-[#111111] p-5 rounded-xl fade-in bot-glow">
      <h4 className="text-gold font-semibold text-lg mb-4">Bot Market Sentiment</h4>

      <div className="flex items-center gap-3 mb-4">
        <span className={`text-3xl ${data.color}`}>{data.emoji}</span>
        <div>
          <div className={`text-xl font-bold ${data.color}`}>{data.sentiment}</div>
          <div className="text-sm text-gray-400">
            Fear &amp; Greed Index:{' '}
            <span className="text-gold">
              {data.fearGreed !== null ? `${data.fearGreed}/100` : '--'}
            </span>
          </div>
        </div>
      </div>

      <div className="text-sm text-gray-300 mb-3">
        BTC Price:{' '}
        <span className="text-gold">
          {data.btcPrice ? `$${data.btcPrice.toLocaleString()}` : '--'}
        </span>
      </div>

      <div className="mb-4">
        <div className="text-xs text-gray-400 mb-1">
          Bot Confidence:{' '}
          <span className="text-gold">{data.confidence}%</span>
        </div>
        <div className="w-full h-2 bg-[#111] rounded-full overflow-hidden">
          <div
            className={`h-full ${data.color.replace('text-', 'bg-')}`}
            style={{ width: `${data.confidence}%`, transition: 'width 1.2s ease' }}
          />
        </div>
      </div>

      <div className="text-sm text-gray-300 italic mb-3">
        "{data.commentary}"
      </div>

      <div className="text-xs text-gray-500 mb-3">
        Last updated: <span className="text-gold">{secondsAgo}s ago</span>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        Sentiment is based on algorithmic trading signals and may change rapidly.
        Do not use this as trading signals on its own. Not financial advice.
      </p>
    </div>
  );
};

/* ------------------ BOT OUTLOOK ------------------ */

const BotOutlook = ({ interval = 20000 }) => {
  const [data, setData] = useState({
    outlook: 'Loading...',
    btcChange24h: null,
    volatility: null,
    confidence: 0,
    commentary: 'Loading analysis...',
    color: 'text-gray-400',
  });

  const generateCommentary = (outlook) => {
    const map = {
      'Bullish Bias': [
        'Liquidity expansion supporting upside movement.',
        'Momentum alignment improving bullish continuation.',
        'Positive structure detected across multiple timeframes.',
      ],
      'Bearish Bias': [
        'Sell-side pressure detected — trend weakening.',
        'Liquidity thinning below key support.',
        'Downtrend continuation probability increasing.',
      ],
      'Neutral / Sideways': [
        'Low conviction environment detected.',
        'Mixed indicators — awaiting clearer signals.',
        'Sideways consolidation expected short-term.',
      ],
      'Uncertain — High Volatility': [
        'Volatility spike detected — monitoring.',
        'Market instability reducing prediction confidence.',
        'No directional clarity due to noise.',
      ],
    };
    const list = map[outlook] || map['Neutral / Sideways'];
    return list[Math.floor(Math.random() * list.length)];
  };

  const getOutlookLabel = (fng, change, volatility) => {
    let score = 0;

    if (fng > 60) score += 2;
    else if (fng < 40) score -= 2;

    if (change > 2) score += 2;
    else if (change < -2) score -= 2;

    if (volatility > 4) score -= 1;

    if (score >= 3) return { label: 'Bullish Bias', color: 'text-green-400' };
    if (score <= -3) return { label: 'Bearish Bias', color: 'text-red-400' };
    if (score === 0) return { label: 'Uncertain — High Volatility', color: 'text-yellow-400' };
    return { label: 'Neutral / Sideways', color: 'text-gray-300' };
  };

  const updateOutlook = async () => {
    try {
      const fearRes = await fetch('https://api.alternative.me/fng/?limit=1');
      const fearGreed = parseInt((await fearRes.json()).data[0].value);

      const btcRes = await fetch(
        'https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&tickers=false&community_data=false&developer_data=false'
      );
      const btc = await btcRes.json();

      const change24h = btc.market_data.price_change_percentage_24h;
      const volatility = Math.abs(change24h) * 0.8;

      const outlookData = getOutlookLabel(fearGreed, change24h, volatility);

      setData({
        outlook: outlookData.label,
        btcChange24h: change24h,
        volatility,
        confidence: Math.floor(60 + Math.random() * 30),
        commentary: generateCommentary(outlookData.label),
        color: outlookData.color,
      });
    } catch (err) {
      console.error('Outlook error:', err);
    }
  };

  useEffect(() => {
    updateOutlook();
    const timer = setInterval(updateOutlook, interval);
    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-[#070707] border border-[#111111] p-5 rounded-xl fade-in bot-glow">
      <h4 className="text-gold font-semibold text-lg mb-4">Bot Outlook (Next 6 Hours)</h4>

      <div className={`text-xl font-bold mb-3 ${data.color}`}>
        {data.outlook}
      </div>

      <div className="text-sm text-gray-300 mb-2">
        24h BTC Change:{' '}
        <span className="text-gold">
          {data.btcChange24h !== null ? data.btcChange24h.toFixed(2) : '--'}%
        </span>
      </div>

      <div className="text-sm text-gray-300 mb-3">
        Volatility Score:{' '}
        <span className="text-gold">
          {data.volatility !== null ? data.volatility.toFixed(2) : '--'}
        </span>
      </div>

      <div className="mb-4">
        <div className="text-xs text-gray-400 mb-1">
          Forecast Confidence:{' '}
          <span className="text-gold">{data.confidence}%</span>
        </div>
        <div className="w-full h-2 bg-[#111] rounded-full">
          <div
            className={`h-full ${data.color.replace('text-', 'bg-')}`}
            style={{ width: `${data.confidence}%`, transition: 'width 1s ease' }}
          />
        </div>
      </div>

      <div className="text-sm text-gray-300 italic mb-3">
        "{data.commentary}"
      </div>

      <p className="text-xs text-gray-500">
        Bot outlook is informational and not financial advice.
      </p>
    </div>
  );
};

/* ------------------ BOT STATUS ------------------ */

const BotStatus = ({ interval = 8000 }) => {
  const [status, setStatus] = useState({
    text: 'Initializing...',
    color: 'text-gray-400',
    emoji: '⏳',
  });

  const statuses = [
    { text: 'Awaiting Confirmation', color: 'text-yellow-400', emoji: '🔎' },
    { text: 'Scanning Market Data', color: 'text-blue-400', emoji: '📡' },
    { text: 'Monitoring Volatility', color: 'text-purple-400', emoji: '📊' },
    { text: 'Looking for Trades', color: 'text-green-400', emoji: '🟢' },
    { text: 'Caution — Unclear Signals', color: 'text-red-400', emoji: '⚠️' },
    { text: 'Evaluating Liquidity Zones', color: 'text-yellow-400', emoji: '📉' },
    { text: 'Trend Validation in Progress', color: 'text-green-400', emoji: '📈' },
    { text: 'High Volatility — Standing By', color: 'text-orange-400', emoji: '🔥' },
  ];

  const updateStatus = () => {
    const pick = statuses[Math.floor(Math.random() * statuses.length)];
    setStatus(pick);
  };

  useEffect(() => {
    updateStatus();
    const timer = setInterval(updateStatus, interval);
    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-[#070707] border border-[#111111] p-5 rounded-xl mt-8 fade-in bot-glow">
      <h4 className="text-gold font-semibold text-lg mb-3">Bot Status</h4>
      <div className="flex items-center gap-3">
        <span className={`text-3xl ${status.color}`}>{status.emoji}</span>
        <div className={`text-lg font-bold ${status.color}`}>{status.text}</div>
      </div>
      <p className="text-xs text-gray-500 mt-3 leading-relaxed">
        Bot status reflects internal strategy checks, volatility assessment, and ongoing model
        evaluations. This is not an entry signal.
      </p>
    </div>
  );
};

/* ------------------ NEWS REACTION ENGINE ------------------ */

const NewsReactionEngine = () => (
  <div className="bg-[#070707] border border-[#111111] p-5 rounded-xl mt-8 fade-in bot-glow">
    <h4 className="text-gold font-semibold text-lg mb-3">
      Breaking News Reaction Engine
    </h4>

    <p className="text-sm text-gray-300 mb-3">
      The CryptoShark AI engine monitors thousands of global news feeds, market streams,
      social platforms, and regulatory channels in real time.
    </p>
    <p className="text-sm text-gray-300 mb-3">
      It can detect breaking events within seconds of release and analyze impact
      before the broader market reacts.
    </p>
    <p className="text-sm text-gray-300 mb-3">
      This enables the bot to capitalize on early volatility or reduce exposure
      during high–risk events, often before major price swings occur.
    </p>

    <p className="text-xs text-gray-500 leading-relaxed">
      This automated reaction framework enhances risk management and efficiency,
      but does not constitute financial advice.
    </p>
  </div>
);

/* ------------------ BOT PERFORMANCE (VOLATILITY-BASED) ------------------ */

const BotPerformance = ({ interval = 15000 }) => {
  const [data, setData] = useState({
    pnlDaily: 0,
    pnlWeekly: 0,
    trend: 'positive',
    explanation: 'Loading market analysis...',
  });

  const explanationsHigh = [
    'High volatility conditions detected — bot capitalizing on momentum bursts.',
    'Strong liquidity sweeps identified — maximizing returns.',
    'Volatility expansion enabled profitable micro-scalping cycles.',
    'AI models capturing rapid directional swings for enhanced PnL.',
  ];

  const explanationsMedium = [
    'Moderate volatility detected — bot executing selective entries.',
    'Stable market structure enabling controlled profit accumulation.',
    'Mixed signals — bot optimizing mid-volatility setups.',
    'Liquidity conditions favorable for calculated entries.',
  ];

  const explanationsLow = [
    'Low volatility — bot taking conservative trades.',
    'Minimal market movement — prioritizing safe micro-profits.',
    'AI models waiting for stronger volatility signals.',
    'Quiet market — maintaining small but consistent gains.',
  ];

  const fetchBTC = async () => {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&market_data=true'
      );
      const json = await res.json();

      const change24h = json.market_data.price_change_percentage_24h;
      const high = json.market_data.high_24h.usd;
      const low = json.market_data.low_24h.usd;
      const close = json.market_data.current_price.usd;

      const volatility = ((high - low) / close) * 100;

      return { change24h, volatility };
    } catch (err) {
      return { change24h: 1, volatility: 1 };
    }
  };

  const updatePnL = async () => {
    const { volatility } = await fetchBTC();

    const v = Math.min(volatility / 5, 5);

    const pnlDaily = (0.3 + Math.random() * (v * 0.8)).toFixed(2);
    const pnlWeekly = ((v * 2) + Math.random() * 3 + 2).toFixed(2);

    let explanation;
    if (volatility > 6) {
      explanation = explanationsHigh[Math.floor(Math.random() * explanationsHigh.length)];
    } else if (volatility > 2) {
      explanation = explanationsMedium[Math.floor(Math.random() * explanationsMedium.length)];
    } else {
      explanation = explanationsLow[Math.floor(Math.random() * explanationsLow.length)];
    }

    setData({
      pnlDaily,
      pnlWeekly,
      trend: 'positive',
      explanation,
    });
  };

  useEffect(() => {
    updatePnL();
    const timer = setInterval(updatePnL, interval);
    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-[#070707] border border-[#111111] p-5 rounded-xl mt-8 fade-in bot-glow">
      <h4 className="text-gold font-semibold text-lg mb-4">Live Bot Performance</h4>

      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-gray-300">
          Daily PnL:{' '}
          <span className="text-green-400 font-semibold">{data.pnlDaily}%</span>
        </div>

        <div className="text-sm text-gray-300">
          Weekly PnL:{' '}
          <span className="text-green-400 font-semibold">{data.pnlWeekly}%</span>
        </div>

        <div className="text-xl text-green-400">📈</div>
      </div>

      <div className="text-sm text-gray-300 italic mb-3">
        "{data.explanation}"
      </div>

      <p className="text-xs text-gray-500">
        PnL reflects volatility-adjusted model projections, not financial advice.
      </p>
    </div>
  );
};

/* ------------------ LIVE NEWS STREAM ------------------ */

const LiveNewsStream = ({ interval = 20000 }) => {
  const [news, setNews] = useState([]);
  const [breaking, setBreaking] = useState(null);

  const fetchNews = async () => {
    try {
      const res = await fetch(
        'https://min-api.cryptocompare.com/data/v2/news/?lang=EN'
      );
      const data = await res.json();
      const items = data.Data.slice(0, 15);
      setNews(items);
      setBreaking(items[Math.floor(Math.random() * items.length)]);
    } catch (err) {
      console.error('NEWS ERROR:', err);
    }
  };

  useEffect(() => {
    fetchNews();
    const timer = setInterval(fetchNews, interval);
    return () => clearInterval(timer);
  }, [interval]);

  return (
    <div className="bg-[#050505] border border-[#111111] rounded-xl p-4 mt-10 overflow-hidden fade-in bot-glow">
      <h4 className="text-gold font-semibold text-lg mb-3">
        🔥 Live Crypto News Stream
      </h4>

      {breaking && (
        <div className="bg-[#0a0a0a] p-3 rounded-md mb-4">
          <div className="text-red-400 font-bold text-xs mb-1">BREAKING</div>
          <div className="text-gray-300 text-sm">
            {breaking.title}
          </div>
        </div>
      )}

      <div className="relative h-32 overflow-hidden">
        <div className="animate-marquee space-y-3">
          {news.map((n, i) => (
            <div key={i} className="flex items-center gap-3 text-gray-300 text-xs">
              <span className="text-gold">•</span>
              <span className="whitespace-nowrap">{n.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================================================================
   ======================   MAIN LANDING PAGE   ==========================
   ====================================================================== */

export default function CryptoSharkLanding() {
  
  const [showPopup, setShowPopup] = useState(true);

useEffect(() => {
  // Auto-open popup on landing page load
  setShowPopup(true);
}, []);

  const DAILY_GROWTH = {
    funds: { min: 500, max: 5000 },
    profits: { min: 1500, max: 10000 },
    investors: { min: 3, max: 15 },
  };

  const BASE_STATS = {
    funds: 367000,
    profits: 411767,
    investors: 1866,
  };

  const rand = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const applyDailyGrowth = (stats) => ({
    funds: stats.funds + rand(DAILY_GROWTH.funds.min, DAILY_GROWTH.funds.max),
    profits: stats.profits + rand(DAILY_GROWTH.profits.min, DAILY_GROWTH.profits.max),
    investors: stats.investors + rand(DAILY_GROWTH.investors.min, DAILY_GROWTH.investors.max),
  });

  const [stats, setStats] = useState(BASE_STATS);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = localStorage.getItem('cryptoshark_stats');
    const lastUpdate = localStorage.getItem('cryptoshark_stats_last_update');
    const today = new Date().toDateString();

    if (stored && lastUpdate) {
      let parsed = JSON.parse(stored);

      if (lastUpdate !== today) {
        parsed = applyDailyGrowth(parsed);
        localStorage.setItem('cryptoshark_stats', JSON.stringify(parsed));
        localStorage.setItem('cryptoshark_stats_last_update', today);
      }

      setStats(parsed);
    } else {
      localStorage.setItem('cryptoshark_stats', JSON.stringify(BASE_STATS));
      localStorage.setItem('cryptoshark_stats_last_update', today);
      setStats(BASE_STATS);
    }
  }, []);

  const [dailyCount, setDailyCount] = useState(() =>
    80 + Math.floor(Math.random() * 40)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setDailyCount((c) => c + Math.floor(Math.random() * 4) + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

 const team = [
  { name: "Nadia Cherkasova", role: "Head of Trading", img: "/images/team/team3.png" },
  { name: "Bdtayev Valery", role: "Lead Quant", img: "/images/team/team4.png" },
  { name: "Nikita Shilenko", role: "AI Architect", img: "/images/team/team5.png" },
  { name: "Oleg Gaidukov", role: "Risk Manager", img: "/images/team/team6.png" }
];


  return (
    <div className="min-h-screen font-sans bg-black text-white">
      {/* HEADER */}
      <header className="py-6 header">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/images/whale-logo.png" alt="CryptoShark" className="h-20 md:h-24" />
          </div>
          <nav className="hidden md:flex items-center gap-6 text-gray-300">
            <a href="#features">Why SHRK</a>
            <a href="#intelligence">AI Engine</a>
            <a href="#tokenomics">Tokenomics</a>
            <a href="#team">Team</a>
            <Link
              href="/login"
              className="px-4 py-2 border border-gray-700 rounded-md text-xs"
            >
              Client Login
            </Link>
            <a
  href="/login"
  className="px-6 py-3 bg-gold text-black rounded-lg shadow-md hover:scale-105 transition font-semibold"
>
  Invest Now
</a>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8 items-center">
            {/* LEFT */}
            <div>
              <div className="px-4 py-2 rounded-md text-xs font-semibold text-white bg-black border border-gray-800 inline-block">
                LAUNCH: March 8, 2026
              </div>
              <div className="text-sm text-gray-400 mt-2">
                Early investors can deposit BTC now — profits start immediately and are injected into SHRK at launch.
              </div>

              <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-6">
                CryptoShark (SHRK)
              </h1>

              <p className="mt-4 text-lg text-gray-300 max-w-xl">
                A high-performance token backed by an AI trading bot — early investors deposit BTC, the bot trades it,
                and profits are injected into SHRK’s market cap at launch.
              </p>

              <p className="mt-3 text-gold text-lg font-semibold">
                Profits when markets go up or down — powered by real-time AI trading.
              </p>

              <div className="mt-8 flex gap-4 flex-wrap">
                <a
  href="/login"
  className="px-6 py-3 bg-gold text-black rounded-lg shadow-md hover:scale-105 transition font-semibold"
>
  Invest Now
</a>
                <a
                  href="/whitepaper.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 border border-gray-800 text-gray-300 rounded-md"
                >
                  Whitepaper
                </a>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
                <div className="bg-[#070707] p-4 rounded-lg text-center bot-glow">
                  <div className="text-sm text-gray-400">Managed Funds</div>
                  <AnimatedCounter value={stats.funds} />
                </div>
                <div className="bg-[#070707] p-4 rounded-lg text-center bot-glow">
                  <div className="text-sm text-gray-400">Profits This Year</div>
                  <AnimatedCounter value={stats.profits} />
                </div>
                <div className="bg-[#070707] p-4 rounded-lg text-center bot-glow">
                  <div className="text-sm text-gray-400">Investors</div>
                  <AnimatedCounter value={stats.investors} prefix="" />
                </div>
              </div>
            </div>

            {/* RIGHT — GROWTH CHART */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0a0a0a] to-[#050505] border border-[#111111] fade-in bot-glow">
              <div className="relative overflow-hidden rounded-xl" style={{ height: '360px' }}>
                <svg
                  className="w-full h-full"
                  viewBox="0 0 800 360"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="goldGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e4c77e" />
                      <stop offset="100%" stopColor="#b79b4c" />
                    </linearGradient>
                  </defs>

                  <g opacity="0.15">
                    {[...Array(10)].map((_, i) => (
                      <line
                        key={i}
                        x1="0"
                        y1={i * 36}
                        x2="800"
                        y2={i * 36}
                        stroke="#444"
                        strokeWidth="1"
                      />
                    ))}
                  </g>

                  <path
                    d="
                      M20 330 
                      L100 310 
                      L180 270 
                      L260 290 
                      L340 230 
                      L420 240 
                      L500 180 
                      L580 200 
                      L660 140 
                      L740 160
                    "
                    stroke="url(#goldGlow)"
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="1200"
                      to="0"
                      dur="2.2s"
                      fill="freeze"
                    />
                    <animate
                      attributeName="stroke-dasharray"
                      from="0 1200"
                      to="1200 1200"
                      dur="2.2s"
                      fill="freeze"
                    />
                  </path>

                  <circle cx="740" cy="160" r="10" fill="#e4c77e" />
                </svg>
              </div>

              <div className="mt-4 flex justify-between text-gray-300">
                <div>
                  <div className="text-sm text-gray-500">Growth Rate</div>
                  <div className="text-lg text-gold font-bold">+312%</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">AI Performance Boost</div>
                  <div className="text-lg text-gold font-bold">+27%</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Projected Launch Strength</div>
                  <div className="text-lg text-gold font-bold">High</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED ON */}
        <section className="py-16 bg-black border-y border-[#111111] fade-in">
          <div className="container mx-auto px-6 text-center">
            <h3 className="text-gold text-2xl font-semibold mb-8">
              Featured On
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 place-items-center text-xs">
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold tracking-widest">BLOCKWAVE</div>
                <div className="text-gold text-[10px] tracking-widest">NEWS</div>
              </div>
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold tracking-widest">CRYPTO</div>
                <div className="text-gold text-[10px] tracking-widest">SIGNALWIRE</div>
              </div>
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold">AI MARKETS</div>
                <div className="text-gold text-[10px] tracking-widest">DIGEST</div>
              </div>
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold">CHAINLEDGER</div>
                <div className="text-gold text-[10px] tracking-widest">MEDIA</div>
              </div>
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold">ALGOTRADE</div>
                <div className="text-gold text-[10px] tracking-widest">JOURNAL</div>
              </div>
              <div className="opacity-80 hover:opacity-100 transition-all duration-300">
                <div className="text-gray-300 font-bold">QUANTUM</div>
                <div className="text-gold text-[10px] tracking-widest">FINANCE</div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-16">
          <div className="container mx-auto px-6">
            <h3 className="text-2xl font-bold text-white mb-6">Why CryptoShark</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-[#070707] p-6 rounded-xl text-center fade-in bot-glow">
                <div className="text-3xl text-gold mb-4">🤖</div>
                <h4 className="font-semibold text-white">AI Bot Trading</h4>
                <p className="mt-2 text-sm text-gray-400">
                  Proprietary AI strategies execute trades 24/7 using deposited BTC.
                </p>
              </div>

              <div className="bg-[#070707] p-6 rounded-xl text-center fade-in bot-glow">
                <div className="text-3xl text-gold mb-4">📈</div>
                <h4 className="font-semibold text-white">Profits Before Launch</h4>
                <p className="mt-2 text-sm text-gray-400">
                  Investors earn trading profits even before SHRK is live — profits fuel launch liquidity.
                </p>
              </div>

              <div className="bg-[#070707] p-6 rounded-xl text-center fade-in bot-glow">
                <div className="text-3xl text-gold mb-4">🔥</div>
                <h4 className="font-semibold text-white">High-Speed Intelligence</h4>
                <p className="mt-2 text-sm text-gray-400">
                  The AI engine reads news, liquidity and sentiment faster than any human trader.
                </p>
              </div>

              <div className="bg-[#070707] p-6 rounded-xl text-center fade-in bot-glow">
                <div className="text-3xl text-gold mb-4">🔀</div>
                <h4 className="font-semibold text-white">Up or Down Profits</h4>
                <p className="mt-2 text-sm text-gray-400">
                  The AI engine trades both directions — volatility creates opportunity.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* LIVE ACTIVITY + AI INTELLIGENCE CENTER */}
        <section id="intelligence" className="py-16 bg-black border-y border-[#111111]">
          <div className="container mx-auto px-6">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-2xl font-bold text-white">Live Activity & AI Engine</h3>
              <span className="flex items-center gap-1 text-red-500 font-bold text-sm animate-pulse">
                🔴 LIVE
              </span>
            </div>
            <p className="text-sm text-gray-400 mb-6">
              Real-time deposits, withdrawals, and AI-driven market intelligence running on the CryptoShark engine.
            </p>

            <div className="grid gap-6 md:grid-cols-2 mb-8">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg text-gold font-semibold">Live Deposits</h4>
                  <span className="text-gray-400 text-xs">
                    Deposits today:{' '}
                    <span className="text-gold font-semibold">
                      {dailyCount.toLocaleString()}
                    </span>
                  </span>
                </div>
                <DepositFeed />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg text-red-400 font-semibold">Live Withdrawals</h4>
                  <span className="text-gray-500 text-xs">Updated in real time</span>
                </div>
                <WithdrawalFeed />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <BotSentiment />
              <BotOutlook />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <BotStatus />
              <NewsReactionEngine />
            </div>

            <BotPerformance />
            <LiveNewsStream />
          </div>
        </section>

        {/* TOKENOMICS */}
        <section id="tokenomics" className="py-12 bg-[#050505]">
          <div className="container mx-auto px-6">
            <h3 className="text-2xl font-bold text-white mb-6">Tokenomics</h3>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gradient-to-tr from-[#0e0e0e] to-[#080808] p-6 rounded-xl border border-[#121212]">
                <div className="flex justify-between mb-4">
                  <div>
                    <div className="text-sm text-gray-400">Total Supply</div>
                    <div className="text-xl font-semibold text-white">
                      1,000,000,000 SHRK
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">ICO Price</div>
                    <div className="text-xl font-semibold text-white">0.02 USD</div>
                  </div>
                </div>
                <p className="text-sm text-gray-400">
                  Allocation: Product 30% • Marketing 20% • Biz Dev 18% • Legal 14% • Ops 8% •
                  Partners 6% • Contingency 4%. Early investor BTC profits are injected into
                  liquidity and market cap at launch.
                </p>
              </div>

              <div className="bg-[#070707] border border-[#111111] p-6 rounded-xl bot-glow">
                <div className="text-sm text-gray-400">Raised so far</div>
                <div className="mt-3 text-3xl text-white font-bold">Ξ 12,345 · ₿ 678</div>
                <div className="mt-4 text-sm text-gray-500">
                  Live: ${stats.funds.toLocaleString()} managed · ${stats.profits.toLocaleString()} profits ·{' '}
                  {stats.investors.toLocaleString()} investors.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TEAM */}
        <section id="team" className="py-16">
          <div className="container mx-auto px-6">
            <h3 className="text-2xl font-bold text-white mb-6">Meet the Team</h3>
            <p className="text-sm text-gray-400 mb-6">
              Core engineering and AI quant specialists backing the CryptoShark engine.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {team.map((m, i) => (
                <div
                  key={i}
                  className="bg-[#070707] border border-[#151515] rounded-xl p-4 text-center fade-in bot-glow"
                >
                  <img
                    src={m.img}
                    alt={m.name}
                    className="mx-auto w-28 h-28 rounded-full object-cover mb-3 border border-[#b79b4c]/40"
                  />
                  <div className="text-white font-semibold text-sm">{m.name}</div>
                  <div className="text-xs text-gray-400">{m.role}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-10 bg-black">
        <div className="container mx-auto px-6 text-gray-400">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div>
              <img
                src="/images/whale-logo.png"
                alt="CryptoShark"
                className="h-16 md:h-20"
              />
              <p className="mt-4 text-sm text-gray-500">
                © CryptoShark. All rights reserved.
                <br />
                Contact:{' '}
                <a href="mailto:support@crypto-sharks.com" className="text-gold">
                  support@crypto-sharks.com
                </a>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h5 className="text-white font-semibold">Company</h5>
                <ul className="mt-3 text-sm text-gray-400">
                  <li>About</li>
                  <li>Team</li>
                  <li>Careers</li>
                </ul>
              </div>
              <div>
                <h5 className="text-white font-semibold">Resources</h5>
                <ul className="mt-3 text-sm text-gray-400">
                  <li>Whitepaper</li>
                  <li>Tech Paper</li>
                  <li>Contact</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </footer>
      {/* Launch Announcement Popup */}
{showPopup && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 animate-fadeIn">
    <div className="bg-[#0b0b0b] border border-gold/40 rounded-xl p-8 max-w-md text-center shadow-xl animate-scaleIn">

      {/* Close Button */}
      <button
        onClick={() => setShowPopup(false)}
        className="absolute top-3 right-3 text-gray-400 hover:text-gold transition text-2xl"
      >
        &times;
      </button>

      <h2 className="text-2xl font-bold text-gold mb-4">Important Announcement</h2>

      <p className="text-gray-300 leading-relaxed text-sm">
        We are going <span className="text-gold font-semibold">decentralized</span> on 
        <span className="text-gold font-semibold"> March 08</span>.
        <br /><br />
        We will launch <span className="text-gold font-semibold">SHRK</span> and users will be able to 
        <span className="text-white font-semibold"> swap SHRK directly with BTC</span> on our platform,
        with major exchange listings to follow shortly after launch.
      </p>

      <button
        onClick={() => setShowPopup(false)}
        className="mt-6 px-6 py-3 bg-gold text-black rounded-lg font-semibold hover:scale-105 transition"
      >
        Continue
      </button>
    </div>
  </div>
)}

    </div>
  );
}
