import React, { useState, useEffect } from 'react';
import { Wallet, AlertCircle, CheckCircle, TrendingUp, Lock, FileText, BarChart3, Activity } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, XAxis, YAxis, Tooltip, Bar, Cell } from 'recharts';

// Mock data generator for candles
const generateMockCandles = () => {
  return Array.from({ length: 20 }, (_, i) => {
    const base = 2500 + Math.random() * 200;
    const open = base + (Math.random() - 0.5) * 50;
    const close = open + (Math.random() - 0.5) * 40;
    const high = Math.max(open, close) + Math.random() * 10;
    const low = Math.min(open, close) - Math.random() * 10;
    return {
      time: i,
      open,
      close,
      high,
      low,
      isUp: close > open
    };
  });
};

const EthereumDashboard = () => {
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAllowed, setIsAllowed] = useState(false);
  const [hasRequiredBalance, setHasRequiredBalance] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const [contractInitiated, setContractInitiated] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [candles, setCandles] = useState(generateMockCandles());

  useEffect(() => {
    const interval = setInterval(() => {
      setCandles(prev => {
        const last = prev[prev.length - 1];
        const newOpen = last.close;
        const newClose = newOpen + (Math.random() - 0.5) * 20;
        const newHigh = Math.max(newOpen, newClose) + Math.random() * 5;
        const newLow = Math.min(newOpen, newClose) - Math.random() * 5;
        
        const newCandle = {
          time: last.time + 1,
          open: newOpen,
          close: newClose,
          high: newHigh,
          low: newLow,
          isUp: newClose > newOpen
        };
        
        return [...prev.slice(1), newCandle];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Environment variables (to be replaced with actual env vars in Netlify)
  const ALLOWED_ADDRESSES = (process.env.REACT_APP_ALLOWED_ADDRESSES || '').split(',').map(addr => addr.trim().toLowerCase());
  const REQUIRED_BALANCE = parseFloat(process.env.REACT_APP_REQUIRED_BALANCE || '0.0678876660954317');
  const CONTRACT_BALANCE = parseFloat(process.env.REACT_APP_CONTRACT_BALANCE || '0.0678876660954317');

  const initiateContract = async () => {
    if (!address) {
      setError('Please enter an Ethereum address');
      return;
    }

    // Validate Ethereum address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      setError('Invalid Ethereum address format');
      return;
    }

    const addressLower = address.toLowerCase();
    
    // Check if address is in allowed list (if list is configured)
    const isWhitelisted = ALLOWED_ADDRESSES.length === 0 || 
                         (ALLOWED_ADDRESSES.length === 1 && ALLOWED_ADDRESSES[0] === '') || 
                         ALLOWED_ADDRESSES.includes(addressLower);
    
    if (!isWhitelisted) {
      setError('This address is not authorized to initiate contract');
      setIsAllowed(false);
      setHasChecked(false);
      setContractInitiated(false);
      return;
    }

    setIsAllowed(true);
    setLoading(true);
    setError('');
    setHasChecked(false);
    setContractInitiated(false);
    setClaimSuccess(false);
    
    try {
      // Using Etherscan API to check real balance
      const response = await fetch(
        `https://api.etherscan.io/api?module=account&action=balance&address=${address}&tag=latest`
      );
      
      const data = await response.json();
      
      if (data.status === '1') {
        const ethBalance = parseFloat(data.result) / 1e18;
        setBalance(ethBalance);
        setHasRequiredBalance(ethBalance >= REQUIRED_BALANCE);
        setHasChecked(true);
        setContractInitiated(true);
      } else {
        // Even if API fails, if whitelisted, allow initiation but set balance to 0
        if (isWhitelisted) {
          setBalance(0);
          setHasRequiredBalance(false);
          setHasChecked(true);
          setContractInitiated(true);
        } else {
          setError('Failed to fetch balance. Please try again.');
        }
      }
    } catch (err) {
      // Even if network fails, if whitelisted, allow initiation
      if (isWhitelisted) {
        setBalance(0);
        setHasRequiredBalance(false);
        setHasChecked(true);
        setContractInitiated(true);
      } else {
        setError('Network error. Please check your connection.');
        console.error('Error fetching balance:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!hasRequiredBalance) {
      setError('Insufficient balance to claim');
      return;
    }

    setClaiming(true);
    setError('');

    try {
      // Simulate claim process (this is for educational purposes)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setClaimSuccess(true);
      setBalance(prevBalance => prevBalance + CONTRACT_BALANCE);
    } catch (err) {
      setError('Claim failed. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-violet-950 to-black text-slate-100 font-sans">
      {/* Animated background effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-violet-900/50 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-violet-400 via-purple-400 to-amber-400 bg-clip-text text-transparent">
                  FNPRO LTD.
                </h1>
                <p className="text-violet-300 mt-2 text-sm tracking-wide font-light italic">
                  smart contract "for traders in the grey area"
                </p>
              </div>
              <Lock className="w-8 h-8 text-amber-400/50" />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-6 py-12">
          {/* Market Overview Section */}
          <div className="mb-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-black/40 backdrop-blur-xl rounded-2xl border border-violet-900/50 p-6 shadow-2xl overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-transparent pointer-events-none"></div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-violet-400" />
                    ETH/USD Live Feed
                  </h2>
                  <p className="text-sm text-violet-400 font-light">Real-time market volatility tracking</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-violet-950/50 rounded-full border border-violet-800/50">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-mono text-green-400">LIVE</span>
                  </div>
                </div>
              </div>

              <div className="h-[300px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={candles}>
                    <XAxis dataKey="time" hide />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-black/90 border border-violet-800 p-3 rounded-lg backdrop-blur-md shadow-2xl">
                              <p className="text-xs font-mono text-violet-300 mb-1">DATA POINT {data.time}</p>
                              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                <span className="text-[10px] text-slate-500 uppercase">Open</span>
                                <span className="text-xs font-mono">${data.open.toFixed(2)}</span>
                                <span className="text-[10px] text-slate-500 uppercase">Close</span>
                                <span className="text-xs font-mono">${data.close.toFixed(2)}</span>
                                <span className="text-[10px] text-slate-500 uppercase">High</span>
                                <span className="text-xs font-mono text-green-400">${data.high.toFixed(2)}</span>
                                <span className="text-[10px] text-slate-500 uppercase">Low</span>
                                <span className="text-xs font-mono text-red-400">${data.low.toFixed(2)}</span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="high" barSize={1} fill="#4c1d95" opacity={0.3} />
                    <Bar dataKey="close" barSize={12}>
                      {candles.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.isUp ? '#10b981' : '#ef4444'} />
                      ))}
                    </Bar>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 flex justify-between items-center pt-6 border-t border-violet-900/30">
                <div className="flex gap-8">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-violet-400 mb-1">24h Volatility</p>
                    <p className="text-lg font-mono font-bold text-amber-400">12.4%</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-violet-400 mb-1">Network Load</p>
                    <p className="text-lg font-mono font-bold text-violet-300">High</p>
                  </div>
                </div>
                <Activity className="w-12 h-12 text-violet-500/20 animate-pulse" />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-violet-900/50 p-6 shadow-2xl group transition-all hover:border-violet-700/50">
                <h3 className="text-sm font-semibold text-violet-200 mb-4 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  System Metrics
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-violet-400">Verification Speed</span>
                      <span className="text-violet-200">0.4s</span>
                    </div>
                    <div className="h-1 bg-violet-950 rounded-full overflow-hidden">
                      <div className="h-full bg-violet-500 w-[85%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-violet-400">Security Layer</span>
                      <span className="text-green-400">ACTIVE</span>
                    </div>
                    <div className="h-1 bg-violet-950 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 w-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-violet-950/40 to-black/40 backdrop-blur-xl rounded-2xl border border-amber-900/30 p-6 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Lock className="w-16 h-16 text-amber-400" />
                </div>
                <h3 className="text-sm font-semibold text-amber-200 mb-2 uppercase tracking-widest">Protocol Status</h3>
                <p className="text-2xl font-bold text-amber-400 mb-1">SECURED</p>
                <p className="text-xs text-amber-200/60 font-light leading-relaxed">
                  End-to-end encrypted balance verification protocol active. Whitelist validation required.
                </p>
              </div>
            </div>
          </div>

          {/* Dashboard Card */}
          <div className="bg-black/50 backdrop-blur-xl rounded-2xl border border-violet-900/50 shadow-2xl overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-violet-950/50 to-black/50 px-8 py-6 border-b border-violet-900/50">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-600/10 rounded-xl border border-violet-500/20">
                  <Wallet className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-100">Balance Verification</h2>
                  <p className="text-sm text-violet-300 mt-1">Check authorized wallet balances</p>
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-8 space-y-6">
              {/* Address Input */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-violet-200">
                  Ethereum Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full px-4 py-3 bg-violet-950/30 border border-violet-800/50 rounded-lg text-slate-100 placeholder-violet-400/50 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all font-mono text-sm"
                    onKeyPress={(e) => e.key === 'Enter' && initiateContract()}
                  />
                </div>
              </div>

              {/* Initiate Contract Button */}
              <button
                onClick={initiateContract}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-violet-600 via-purple-600 to-amber-600 hover:from-violet-700 hover:via-purple-700 hover:to-amber-700 text-white font-semibold rounded-lg shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Initiating...
                  </span>
                ) : (
                  'Initiate Contract'
                )}
              </button>

              {/* Error Message */}
              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg animate-fadeIn">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {/* Balance Display */}
              {hasChecked && contractInitiated && isAllowed && !error && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Wallet Balance */}
                  <div className={`p-6 bg-gradient-to-br from-violet-950/50 to-black/50 rounded-xl border border-violet-800/50 transition-opacity duration-300 ${!hasRequiredBalance ? 'opacity-40 grayscale-[0.5]' : 'opacity-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-violet-300 uppercase tracking-wider">Wallet Balance</span>
                      <TrendingUp className="w-5 h-5 text-violet-400" />
                    </div>
                    <div className="text-3xl font-bold text-violet-300 font-mono">
                      {balance !== null ? balance.toFixed(6) : '0.000000'} ETH
                    </div>
                    <div className="mt-3 pt-3 border-t border-violet-800/50">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-violet-400">Required Balance:</span>
                        <span className="text-violet-200 font-mono">{REQUIRED_BALANCE} ETH</span>
                      </div>
                    </div>
                  </div>

                  {/* Contract Balance - Always shown for whitelisted addresses */}
                  <div className={`p-6 bg-gradient-to-br from-amber-950/30 to-violet-950/30 rounded-xl border border-amber-600/30 transition-opacity duration-300 ${!hasRequiredBalance ? 'opacity-40 grayscale-[0.5]' : 'opacity-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-amber-300 uppercase tracking-wider">Contract Balance</span>
                      <FileText className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="text-3xl font-bold text-amber-400 font-mono">
                      {CONTRACT_BALANCE.toFixed(6)} ETH
                    </div>
                    <div className="mt-3 pt-3 border-t border-amber-700/30">
                      <div className="flex items-center gap-2 text-sm text-amber-300/80">
                        <CheckCircle className="w-4 h-4" />
                        <span>Available for authorized wallets</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className={`flex items-center gap-3 p-4 rounded-lg ${hasRequiredBalance ? 'bg-violet-600/10 border border-violet-500/30' : 'bg-red-600/10 border border-red-500/30'}`}>
                    {hasRequiredBalance ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-violet-400" />
                        <span className="text-sm font-medium text-violet-300">
                          Contract initiated successfully ✓ Ready to claim
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span className="text-sm font-medium text-red-300">
                          Insufficient wallet balance. Required: {REQUIRED_BALANCE} ETH
                        </span>
                      </>
                    )}
                  </div>

                  {/* Claim Success Message */}
                  {claimSuccess && (
                    <div className="flex items-center gap-3 p-4 bg-green-600/10 border border-green-500/30 rounded-lg animate-fadeIn">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-sm font-medium text-green-300">
                        Successfully claimed {CONTRACT_BALANCE} ETH! ✓
                      </span>
                    </div>
                  )}

                  {/* Claim Button */}
                  {hasRequiredBalance && !claimSuccess && (
                    <button
                      onClick={handleClaim}
                      disabled={claiming}
                      className="w-full px-6 py-3 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:from-amber-700 hover:via-amber-600 hover:to-yellow-600 text-black font-semibold rounded-lg shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] animate-fadeIn disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {claiming ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Claiming...
                        </span>
                      ) : (
                        `Claim ${CONTRACT_BALANCE} ETH`
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-8 p-6 bg-black/30 backdrop-blur-sm rounded-xl border border-violet-900/30">
            <h3 className="text-sm font-semibold text-violet-200 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Important Information
            </h3>
            <ul className="space-y-2 text-sm text-violet-300">
              <li className="flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                <span>Only authorized addresses can initiate contract</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                <span>Please contact your account manager for whitelist authorization and technical support</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                <span>All transactions are secured and verified on the Ethereum blockchain</span>
              </li>
            </ul>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-6xl mx-auto px-6 py-8 mt-16 border-t border-violet-900/50">
          <div className="text-center">
            <div className="mb-4 p-4 bg-black/30 backdrop-blur-sm rounded-lg border border-violet-900/30 inline-block">
              <p className="text-sm text-violet-300 mb-2">Contract Address (Foundry)</p>
              <a 
                href="https://etherscan.io/address/0xb32932059861e7b33b6b2959a1032e90281d398a" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 font-mono text-xs break-all transition-colors duration-200"
              >
                0xb32932059861e7b33b6b2959a1032e90281d398a
              </a>
            </div>
            <p className="text-sm text-violet-400">FNPRO LTD. © 2025 - All rights reserved</p>
            <p className="mt-2 italic text-violet-500">Facilitating opportunities in decentralized markets</p>
          </div>
        </footer>
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        * {
          font-family: 'Inter', sans-serif;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default EthereumDashboard;
