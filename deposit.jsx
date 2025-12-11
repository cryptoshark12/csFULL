// pages/deposit.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Link from 'next/link';

const BTC_ADDRESS = 'bc1qhupl36re86yma0pewu7dk3qdwkgzfaf0tvx3wm';

export default function DepositPage() {
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState(false);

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

  const copyAddress = () => {
    navigator.clipboard.writeText(BTC_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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
              <div className="text-xs text-gray-500">Secure Deposit</div>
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

      <main className="container mx-auto px-6 py-10 max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Deposit BTC</h1>
        <p className="text-xs text-gray-400 mb-6">
          This address is unique to the CryptoShark managed pool. Your profit share is tracked internally.
        </p>

        <div className="bg-[#070707] border border-[#111111] p-6 rounded-xl mb-6 bot-glow">
          <p className="text-sm text-gray-300 mb-4">
            Send BTC to the address below. Deposits are detected automatically.
            Profits begin once confirmations are complete.
          </p>

          {/* QR CODE */}
          <div className="flex justify-center my-4">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${BTC_ADDRESS}`}
              alt="Deposit QR"
              className="rounded-lg border border-[#222]"
            />
          </div>

          {/* Deposit Address */}
          <div className="bg-black border border-[#222] rounded-lg p-3 text-center mb-2">
            <p className="text-xs break-all text-gold font-semibold">
              {BTC_ADDRESS}
            </p>
          </div>

          <button
            className="w-full mt-2 py-2 btn-gold rounded-md text-black text-sm font-semibold"
            onClick={copyAddress}
          >
            {copied ? 'Copied!' : 'Copy Address'}
          </button>

          <div className="text-[11px] text-gray-500 mt-4 text-center">
            Minimum deposit: 0.001 BTC<br />
            Network: Bitcoin (BTC)<br />
            1–3 confirmations required.
          </div>
        </div>
      </main>
    </div>
  );
}
