// pages/dashboard.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [botStatus, setBotStatus] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  const [userBalance, setUserBalance] = useState(null);
  const [loadingBalance, setLoadingBalance] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();

      if (!data?.user) {
        window.location.href = '/login';
        return;
      }

      setUser(data.user);
      setLoadingUser(false);

      // Fetch bot dashboard data
      try {
        const [dashRes, balRes] = await Promise.all([
          fetch('/api/public/getDashboardData'),
          fetch(`/api/public/getUserBalance?userId=${data.user.id}`),
        ]);

        const dashJson = await dashRes.json();
        const balJson = await balRes.json();

        const perf = dashJson.performance;
        if (perf) {
          const totalProfit = Number(perf.total_profit_usd || 0);
          const dailyProfit = Number(perf.daily_profit_usd || 0);

          setSummary({
            totalDeposited: 367000, // placeholder global pool
            totalProfit,
            balance: 367000 + totalProfit,
            todayProfit: dailyProfit,
            weeklyProfit: 8400, // placeholder
          });
        } else {
          setSummary({
            totalDeposited: 367000,
            totalProfit: 411767,
            balance: 367000 + 411767,
            todayProfit: 1320,
            weeklyProfit: 8400,
          });
        }

        setTransactions(
          (dashJson.trades || []).map((t) => ({
            id: t.id,
            type: t.note || 'Bot Trade',
            amount: `$${Number(t.profit_usd || 0).toFixed(2)}`,
            date: t.closed_at || t.created_at,
            status: t.status || 'Closed',
          }))
        );

        setBotStatus(dashJson.status || null);
        setUserBalance(balJson.balance || null);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoadingData(false);
        setLoadingBalance(false);
      }
    };

    load();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  if (loadingUser || loadingData || loadingBalance) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading dashboard…</div>
      </div>
    );
  }

  const s = summary || {
    totalDeposited: 367000,
    totalProfit: 411767,
    balance: 367000 + 411767,
    todayProfit: 1320,
    weeklyProfit: 8400,
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top bar */}
      <header className="border-b border-[#111111]">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/whale-logo.png" alt="CryptoShark" className="h-10" />
            <div>
              <div className="text-sm font-semibold text-gold">CryptoShark Portal</div>
              <div className="text-xs text-gray-500">AI-Managed BTC Profit Dashboard</div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs">
            {user && (
              <span className="text-gray-400 hidden sm:inline">
                {user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-3 py-1 border border-gray-700 rounded-md text-gray-200 hover:border-gold text-xs"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="container mx-auto px-6 py-6">
        {/* GLOBAL SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Pool Deposited</div>
            <div className="text-2xl font-bold text-gold">
              ${s.totalDeposited.toLocaleString()}
            </div>
          </div>
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Pool Profit</div>
            <div className="text-2xl font-bold text-green-400">
              ${s.totalProfit.toLocaleString()}
            </div>
          </div>
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Pool Value</div>
            <div className="text-2xl font-bold text-white">
              ${s.balance.toLocaleString()}
            </div>
          </div>
        </div>

        {/* USER ACCOUNT SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Your Balance</div>
            <div className="text-2xl font-bold text-gold">
              ${userBalance?.balance_usd
                ? userBalance.balance_usd.toLocaleString()
                : '0'}
            </div>
          </div>
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Your Total Deposited</div>
            <div className="text-2xl font-bold text-white">
              ${userBalance?.total_deposited_usd
                ? userBalance.total_deposited_usd.toLocaleString()
                : '0'}
            </div>
          </div>
          <div className="bg-[#070707] rounded-xl p-4 bot-glow">
            <div className="text-xs text-gray-400 mb-1">Your Total Profit</div>
            <div className="text-2xl font-bold text-green-400">
              ${userBalance?.total_profit_usd
                ? userBalance.total_profit_usd.toLocaleString()
                : '0'}
            </div>
          </div>
        </div>

        {/* PROFIT STATS + CTA BUTTONS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-[#050505] border border-[#111111] rounded-xl p-5 bot-glow">
            <h3 className="text-sm font-semibold text-gray-200 mb-2">
              Today&apos;s Pool Profit
            </h3>
            <div className="text-3xl font-bold text-green-400 mb-1">
              ${s.todayProfit.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mb-4">
              Based on current bot performance.
            </div>
            <Link
              href="/deposit"
              className="inline-block px-4 py-2 btn-gold rounded-md text-xs font-semibold"
            >
              Make a Deposit
            </Link>
          </div>

          <div className="bg-[#050505] border border-[#111111] rounded-xl p-5 bot-glow">
            <h3 className="text-sm font-semibold text-gray-200 mb-2">
              Last 7 Days Pool Profit
            </h3>
            <div className="text-3xl font-bold text-gold mb-1">
              ${s.weeklyProfit.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mb-4">
              Compounded performance across all managed BTC.
            </div>
            <Link
              href="/withdraw"
              className="inline-block px-4 py-2 border border-gray-700 rounded-md text-xs font-semibold text-gray-200 hover:border-gold"
            >
              Request Withdrawal
            </Link>
          </div>

          <div className="bg-[#050505] border border-[#111111] rounded-xl p-5 bot-glow">
            <h3 className="text-sm font-semibold text-gray-200 mb-2">
              Bot Status
            </h3>
            <div className="text-sm font-semibold text-green-400 mb-1">
              {botStatus?.status || 'LIVE — Trading 24/7'}
            </div>
            <p className="text-xs text-gray-400">
              {botStatus?.message ||
                'Profits are distributed algorithmically based on your share of total managed BTC. Market conditions can change rapidly.'}
            </p>
          </div>
        </div>

        {/* TRANSACTION HISTORY */}
        <div className="bg-[#050505] border border-[#111111] rounded-xl p-5 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-gray-200">
              Recent Bot Trades
            </h3>
            <span className="text-[10px] text-gray-500">
              Last {transactions.length} events
            </span>
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="min-w-full">
              <thead>
                <tr className="text-gray-500 border-b border-[#111111]">
                  <th className="text-left py-2 pr-4">Type</th>
                  <th className="text-left py-2 pr-4">PnL</th>
                  <th className="text-left py-2 pr-4">Time</th>
                  <th className="text-left py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-[#111111] text-gray-300">
                    <td className="py-2 pr-4">{tx.type}</td>
                    <td className="py-2 pr-4">{tx.amount}</td>
                    <td className="py-2 pr-4">
                      {tx.date ? new Date(tx.date).toLocaleString() : '--'}
                    </td>
                    <td className="py-2 pr-4">
                      <span className="px-2 py-[2px] rounded-full text-[10px] bg-green-900/40 text-green-300">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-3 text-center text-gray-500 italic"
                    >
                      No trades recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[10px] text-gray-500">
            Historical performance does not guarantee future returns. Always manage your own risk.
          </p>
        </div>
      </main>
    </div>
  );
}
