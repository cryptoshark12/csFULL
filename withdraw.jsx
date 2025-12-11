// pages/withdraw.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';

export default function WithdrawPage() {
  const [user, setUser] = useState(null);
  const [btcAddress, setBtcAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        window.location.href = '/login';
      } else {
        setUser(data.user);
      }
    };
    getUser();
  }, []);

  const submitRequest = (e) => {
    e.preventDefault();

    // Later: send to DB / API. For now just simulate.
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);

    setBtcAddress('');
    setAmount('');
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-[#111111]">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/whale-logo.png" className="h-10" alt="CryptoShark" />
            <div>
              <div className="text-sm font-semibold text-gold">CryptoShark Portal</div>
              <div className="text-xs text-gray-500">Withdraw Funds</div>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="text-xs text-gray-400 hover:text-gold"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 max-w-md">
        <h1 className="text-2xl font-bold mb-6">Request Withdrawal</h1>

        <form
          onSubmit={submitRequest}
          className="bg-[#070707] border border-[#111111] p-6 rounded-xl bot-glow"
        >
          <div className="mb-4">
            <label className="text-sm text-gray-300 mb-1 block">BTC Address</label>
            <input
              required
              type="text"
              value={btcAddress}
              onChange={(e) => setBtcAddress(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded-md px-3 py-2 text-sm"
              placeholder="Enter your BTC address"
            />
          </div>

          <div className="mb-4">
            <label className="text-sm text-gray-300 mb-1 block">Amount (USD)</label>
            <input
              required
              type="number"
              value={amount}
              min="10"
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-black border border-gray-700 rounded-md px-3 py-2 text-sm"
              placeholder="Minimum $10"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 btn-gold rounded-md text-black text-sm font-semibold"
          >
            Submit Withdrawal
          </button>

          {success && (
            <div className="mt-3 text-xs text-green-400 bg-green-900/30 border border-green-800 p-2 rounded-md">
              Withdrawal request submitted! Our team will process it shortly.
            </div>
          )}
        </form>

        <p className="text-[10px] text-gray-500 mt-4">
          Withdrawals are manually reviewed to prevent fraud.
          Processing time: 1–24 hours.
        </p>
      </main>
    </div>
  );
}
