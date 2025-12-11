// pages/admin/index.jsx
import React, { useEffect, useState } from 'react';

function UserBalanceForm({ adminKey, setLog }) {
  const [form, setForm] = useState({
    email: '',
    balance_usd: '',
    total_deposited_usd: '',
    total_profit_usd: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email) {
      setLog('Email is required');
      return;
    }

    setLoading(true);
    setLog('Sending request…');

    try {
      const res = await fetch('/api/admin/updateUserBalance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({
          email: form.email,
          balance_usd: Number(form.balance_usd || 0),
          total_deposited_usd: Number(form.total_deposited_usd || 0),
          total_profit_usd: Number(form.total_profit_usd || 0),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setLog(`Error: ${json.error || 'Unknown error'}`);
      } else {
        setLog('User balance saved!');
      }
    } catch (err) {
      setLog('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-4 text-xs">
      <div className="md:col-span-2">
        <label className="block text-gray-300 mb-1">User Email</label>
        <input
          type="email"
          className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="user@example.com"
        />
      </div>

      <div>
        <label className="block text-gray-300 mb-1">Balance (USD)</label>
        <input
          type="number"
          className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
          value={form.balance_usd}
          onChange={(e) => handleChange('balance_usd', e.target.value)}
          placeholder="15000"
        />
      </div>

      <div>
        <label className="block text-gray-300 mb-1">Total Deposited (USD)</label>
        <input
          type="number"
          className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
          value={form.total_deposited_usd}
          onChange={(e) => handleChange('total_deposited_usd', e.target.value)}
          placeholder="8000"
        />
      </div>

      <div>
        <label className="block text-gray-300 mb-1">Total Profit (USD)</label>
        <input
          type="number"
          className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
          value={form.total_profit_usd}
          onChange={(e) => handleChange('total_profit_usd', e.target.value)}
          placeholder="7000"
        />
      </div>

      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 btn-gold rounded-md text-xs font-semibold text-black disabled:opacity-60"
        >
          {loading ? 'Saving…' : 'Save User Balance'}
        </button>
      </div>
    </form>
  );
}

export default function AdminPanel() {
  const [adminKey, setAdminKey] = useState('');
  const [storedKeyLoaded, setStoredKeyLoaded] = useState(false);

  const [perfForm, setPerfForm] = useState({
    date: '',
    total_profit_usd: '',
    daily_profit_usd: '',
    total_trades: '',
    win_trades: '',
    loss_trades: '',
    notes: '',
  });

  const [tradeForm, setTradeForm] = useState({
    opened_at: '',
    closed_at: '',
    pair: 'BTC/USDT',
    direction: 'Long',
    size_usd: '',
    profit_usd: '',
    status: 'Closed',
    note: '',
  });

  const [statusForm, setStatusForm] = useState({
    status: 'LIVE — Trading 24/7',
    message: 'Bot actively trading BTC volatility.',
  });

  const [log, setLog] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cryptoshark_admin_key');
      if (stored) setAdminKey(stored);
      setStoredKeyLoaded(true);
    }
  }, []);

  const saveKey = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cryptoshark_admin_key', adminKey);
      setLog('Admin key saved locally.');
      setTimeout(() => setLog(''), 2000);
    }
  };

  const callAdminApi = async (path, body) => {
    setLog('Sending request...');
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) {
        setLog(`Error: ${json.error || 'Unknown error'}`);
      } else {
        setLog('Success!');
      }
    } catch (err) {
      setLog('Network error');
    }
  };

  const submitPerf = (e) => {
    e.preventDefault();
    if (!perfForm.date) {
      setLog('Date is required');
      return;
    }
    callAdminApi('/api/admin/updatePerformance', {
      ...perfForm,
      total_profit_usd: Number(perfForm.total_profit_usd || 0),
      daily_profit_usd: Number(perfForm.daily_profit_usd || 0),
      total_trades: Number(perfForm.total_trades || 0),
      win_trades: Number(perfForm.win_trades || 0),
      loss_trades: Number(perfForm.loss_trades || 0),
    });
  };

  const submitTrade = (e) => {
    e.preventDefault();
    callAdminApi('/api/admin/addTrade', {
      ...tradeForm,
      size_usd: Number(tradeForm.size_usd || 0),
      profit_usd: Number(tradeForm.profit_usd || 0),
    });
  };

  const submitStatus = (e) => {
    e.preventDefault();
    callAdminApi('/api/admin/updateStatus', statusForm);
  };

  if (!storedKeyLoaded) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading admin panel…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-[#111111]">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/whale-logo.png" alt="CryptoShark" className="h-10" />
            <div>
              <div className="text-sm font-semibold text-gold">CryptoShark Admin</div>
              <div className="text-xs text-gray-500">Bot Control Panel</div>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Keep this page private. Do not share your admin key.
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-8">
        {/* Admin key */}
        <section className="bg-[#050505] border border-[#111111] rounded-xl p-4">
          <h2 className="text-sm font-semibold text-gold mb-2">Admin Key</h2>
          <p className="text-xs text-gray-400 mb-2">
            This key must match <span className="text-gold">ADMIN_API_KEY</span> in your server environment.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              className="flex-1 bg-black border border-gray-700 rounded-md px-3 py-2 text-xs"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter admin API key"
            />
            <button
              className="px-3 py-2 btn-gold rounded-md text-xs font-semibold text-black"
              onClick={saveKey}
            >
              Save
            </button>
          </div>
        </section>

        {/* Performance */}
        <section className="bg-[#050505] border border-[#111111] rounded-xl p-4 bot-glow">
          <h2 className="text-sm font-semibold text-gold mb-4">Daily Performance</h2>
          <form onSubmit={submitPerf} className="grid md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 mb-1">Date (YYYY-MM-DD)</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.date}
                onChange={(e) => setPerfForm({ ...perfForm, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Total Profit USD</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.total_profit_usd}
                onChange={(e) => setPerfForm({ ...perfForm, total_profit_usd: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Daily Profit USD</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.daily_profit_usd}
                onChange={(e) => setPerfForm({ ...perfForm, daily_profit_usd: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Total Trades</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.total_trades}
                onChange={(e) => setPerfForm({ ...perfForm, total_trades: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Winning Trades</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.win_trades}
                onChange={(e) => setPerfForm({ ...perfForm, win_trades: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Losing Trades</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={perfForm.loss_trades}
                onChange={(e) => setPerfForm({ ...perfForm, loss_trades: e.target.value })}
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-gray-300 mb-1">Notes</label>
              <textarea
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1 h-16"
                value={perfForm.notes}
                onChange={(e) => setPerfForm({ ...perfForm, notes: e.target.value })}
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="px-4 py-2 btn-gold rounded-md text-xs font-semibold text-black"
              >
                Save Daily Performance
              </button>
            </div>
          </form>
        </section>

        {/* Trade add */}
        <section className="bg-[#050505] border border-[#111111] rounded-xl p-4 bot-glow">
          <h2 className="text-sm font-semibold text-gold mb-4">Add Trade</h2>
          <form onSubmit={submitTrade} className="grid md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 mb-1">Opened At (ISO)</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                placeholder="2025-12-06T12:30:00Z"
                value={tradeForm.opened_at}
                onChange={(e) => setTradeForm({ ...tradeForm, opened_at: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Closed At (ISO)</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                placeholder="2025-12-06T12:35:00Z"
                value={tradeForm.closed_at}
                onChange={(e) => setTradeForm({ ...tradeForm, closed_at: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Pair</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.pair}
                onChange={(e) => setTradeForm({ ...tradeForm, pair: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Direction</label>
              <select
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.direction}
                onChange={(e) => setTradeForm({ ...tradeForm, direction: e.target.value })}
              >
                <option>Long</option>
                <option>Short</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Size (USD)</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.size_usd}
                onChange={(e) => setTradeForm({ ...tradeForm, size_usd: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Profit (USD)</label>
              <input
                type="number"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.profit_usd}
                onChange={(e) => setTradeForm({ ...tradeForm, profit_usd: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-1">Status</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.status}
                onChange={(e) => setTradeForm({ ...tradeForm, status: e.target.value })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-300 mb-1">Note</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={tradeForm.note}
                onChange={(e) => setTradeForm({ ...tradeForm, note: e.target.value })}
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="px-4 py-2 btn-gold rounded-md text-xs font-semibold text-black"
              >
                Add Trade
              </button>
            </div>
          </form>
        </section>

        {/* Bot status */}
        <section className="bg-[#050505] border border-[#111111] rounded-xl p-4 bot-glow">
          <h2 className="text-sm font-semibold text-gold mb-4">Bot Status</h2>
          <form onSubmit={submitStatus} className="grid md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 mb-1">Status Text</label>
              <input
                type="text"
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1"
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-300 mb-1">Message</label>
              <textarea
                className="w-full bg-black border border-gray-700 rounded-md px-2 py-1 h-16"
                value={statusForm.message}
                onChange={(e) => setStatusForm({ ...statusForm, message: e.target.value })}
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="px-4 py-2 btn-gold rounded-md text-xs font-semibold text-black"
              >
                Save Bot Status
              </button>
            </div>
          </form>
        </section>

        {/* USER BALANCES */}
        <section className="bg-[#050505] border border-[#111111] rounded-xl p-4 bot-glow">
          <h2 className="text-sm font-semibold text-gold mb-4">User Balance Control</h2>
          <p className="text-[11px] text-gray-400 mb-3">
            Set or override a user&apos;s balance manually by email. This controls what they
            see in their dashboard.
          </p>

          <UserBalanceForm adminKey={adminKey} setLog={setLog} />
        </section>

        {/* Log */}
        {log && (
          <div className="text-xs text-gray-300 bg-[#050505] border border-[#333] rounded-md p-3">
            {log}
          </div>
        )}
      </main>
    </div>
  );
}
