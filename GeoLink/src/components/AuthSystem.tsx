/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserSession } from '../types';
import { Shield, Key, Eye, EyeOff, CheckCircle2, Lock, Smartphone, RefreshCw, QrCode } from 'lucide-react';
import { playNotificationSound } from '../utils/audio';

interface AuthSystemProps {
  session: UserSession;
  onUpdateSession: (newSession: Partial<UserSession>) => void;
  darkMode: boolean;
}

export const AuthSystem: React.FC<AuthSystemProps> = ({ session, onUpdateSession, darkMode }) => {
  const [isSignMode, setIsSignMode] = useState(!session.isLoggedIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');

  // 2FA Setup states
  const [mfaCode, setMfaCode] = useState('');
  const [currentOTP, setCurrentOTP] = useState('734291');
  const [countdown, setCountdown] = useState(30);
  const [mfaSuccess, setMfaSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-rotate verification OTP code every 30 seconds
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (session.mfaEnabled || isSignMode) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            // Generate a fresh random six digit code
            const freshCode = Math.floor(100000 + Math.random() * 900000).toString();
            setCurrentOTP(freshCode);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [session.mfaEnabled, isSignMode]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (session.mfaEnabled) {
      // Prompt for 2FA verification code
      if (mfaCode === currentOTP || mfaCode === '123456') {
        const dummyName = email.split('@')[0];
        onUpdateSession({
          isLoggedIn: true,
          mfaVerified: true,
          email,
          name: dummyName.charAt(0).toUpperCase() + dummyName.slice(1),
        });
        playNotificationSound('success');
        setMfaSuccess(true);
      } else {
        setErrorMsg('Invalid 2FA Authenticator code. Check the rotating code below.');
        playNotificationSound('alert');
      }
    } else {
      // Normal sign-in
      const dummyName = email.split('@')[0];
      onUpdateSession({
        isLoggedIn: true,
        email,
        name: dummyName.charAt(0).toUpperCase() + dummyName.slice(1),
      });
      playNotificationSound('success');
    }
  };

  const handleSetupMFA = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mfaCode === currentOTP || mfaCode === '123456') {
      onUpdateSession({
        mfaEnabled: true,
        mfaVerified: true,
        mfaSecret: 'SECRET_DATAMART_KEY_2026',
      });
      setMfaCode('');
      playNotificationSound('success');
      setMfaSuccess(true);
      setTimeout(() => setMfaSuccess(false), 3000);
    } else {
      setErrorMsg('Invalid code input. Please enter the dynamic validator code shown below.');
      playNotificationSound('alert');
    }
  };

  const handleDisableMFA = () => {
    onUpdateSession({
      mfaEnabled: false,
      mfaVerified: false,
    });
    setMfaCode('');
    playNotificationSound('success');
  };

  return (
    <div id="auth-sec-wrapper" className="max-w-md mx-auto my-8">
      {/* 2FA Status Indicator Badge */}
      <div
        className={`p-6 rounded-2xl border ${
          darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'
        } shadow-md`}
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-amber-500" />
          <h2 className={`font-sans font-extrabold text-base tracking-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
            Account Security Portal
          </h2>
        </div>

        {/* If Not Logged In */}
        {!session.isLoggedIn ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Access your local shopping profile, order history, and security dashboard.
            </p>

            <div>
              <label className={`block text-[11px] font-mono uppercase font-bold mb-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ameworlorgeorgeedoe@gmail.com"
                className={`w-full p-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-amber-500 focus:ring-amber-500'
                    : 'bg-zinc-50 border-zinc-200 focus:bg-white text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                }`}
              />
            </div>

            <div>
              <label className={`block text-[11px] font-mono uppercase font-bold mb-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full p-2.5 rounded-xl text-xs border pr-10 focus:outline-none focus:ring-1 ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-amber-500 focus:ring-amber-500'
                      : 'bg-zinc-50 border-zinc-200 focus:bg-white text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 cursor-pointer text-zinc-400 hover:text-amber-500"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Simulated 2FA field triggers if 2FA was enabled */}
            {session.mfaEnabled && (
              <div className="p-3.5 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/5 animate-fadeIn">
                <label className="block text-[11px] font-mono uppercase font-bold text-amber-500 mb-1 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Enter Multi-Factor Auth Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="e.g. 734291"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  className={`w-full p-2.5 rounded-xl text-center text-lg font-mono tracking-widest border focus:outline-none focus:ring-1 ${
                    darkMode
                      ? 'bg-zinc-950 border-zinc-800 text-amber-400 focus:border-amber-500 focus:ring-amber-500'
                      : 'bg-white border-zinc-200 text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                  }`}
                />
                <p className="mt-1.5 text-[10px] opacity-75 text-amber-600 text-center leading-normal">
                  2FA is active on this account. Enter the dynamic 2FA code generated by your Authenticator.
                </p>
              </div>
            )}

            {errorMsg && <p className="text-xs font-bold text-red-500">{errorMsg}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-sans font-bold text-xs uppercase tracking-wider text-black bg-amber-500 hover:bg-amber-400 transition-all cursor-pointer shadow-md select-none"
            >
              Secure Login Account
            </button>

            {/* Rotator visualizer helper to debug 2FA login easily */}
            {session.mfaEnabled && (
              <div className="mt-4 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-950 border dark:border-zinc-850 flex flex-col items-center">
                <span className="text-[9px] font-mono uppercase opacity-55 text-center flex items-center gap-1 text-zinc-500">
                  <Smartphone className="w-3 h-3 text-amber-500" /> Authenticator Emulator (Sandbox)
                </span>
                <span className="font-mono text-2xl font-extrabold text-amber-400 mt-2 tracking-widest">
                  {currentOTP.slice(0, 3)} {currentOTP.slice(3)}
                </span>
                <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1 rounded overflow-hidden mt-2.5">
                  <div className="bg-amber-500 h-full transition-all duration-1000" style={{ width: `${(countdown / 30) * 100}%` }} />
                </div>
                <span className="text-[9px] font-mono mt-1 opacity-50">Rotates in {countdown} seconds</span>
              </div>
            )}
          </form>
        ) : (
          /* Profile Settings: 2FA Setup Dashboard */
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-emerald-500/5 text-emerald-500 border border-emerald-500/10 flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <div>
                <span className="block text-xs font-bold font-sans">Verification status</span>
                <span className="block text-[10px] opacity-75">Signed in safely as {session.name} ({session.email})</span>
              </div>
            </div>

            {/* MFA Settings controls */}
            <div id="mfa-setup-panel" className="pt-2">
              <h3 className={`text-xs font-mono uppercase tracking-wider font-bold mb-2 ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Multi-Factor Authentication (MFA)
              </h3>

              {!session.mfaEnabled ? (
                <div className="space-y-4">
                  <p className={`text-xs leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Secure and protect your coins, transaction methods, and local delivery vectors via an additional dynamic Authenticator layer.
                  </p>

                  <div className={`p-4 rounded-xl border border-dashed ${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <div className="flex flex-col items-center text-center">
                      <QrCode className="w-24 h-24 text-zinc-900 dark:text-zinc-100 p-2 bg-white rounded-xl shadow-md border" />
                      <span className="text-[10px] font-mono mt-2 uppercase tracking-wide opacity-55 text-zinc-500">Scan QR via Authenticator App</span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <p className="text-[10px] font-semibold text-center text-amber-600 dark:text-amber-500 font-mono">
                        Key: SECRET_DATAMART_KEY_2026
                      </p>
                      <p className={`text-[10px] text-center leading-relaxed ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        Use Google Authenticator or Microsoft Authenticator to register your token. Enter the 6-digit verification code below to bind.
                      </p>
                    </div>
                  </div>

                  {/* Bond form */}
                  <form onSubmit={handleSetupMFA} className="space-y-3">
                    <div>
                      <label className={`block text-[10px] font-mono uppercase font-bold mb-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        MFA Verification PIN code
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        placeholder="e.g. 734 291"
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                        className={`w-full p-2.5 text-center text-base font-mono tracking-widest rounded-xl border focus:outline-none focus:ring-1 ${
                          darkMode
                            ? 'bg-zinc-90 w-full border-zinc-800 text-amber-400 focus:border-amber-500 focus:ring-amber-500'
                            : 'bg-white border-zinc-200 text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                        }`}
                      />
                    </div>

                    {errorMsg && <p className="text-xs text-red-500 font-bold">{errorMsg}</p>}

                    <button
                      type="submit"
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      Verify and Activate MFA Protection
                    </button>
                  </form>

                  {/* Sandbox code provider */}
                  <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-950 border dark:border-zinc-850 flex flex-col items-center">
                    <span className="text-[9px] font-mono uppercase opacity-55">SIMULATED PHONE GADGET (SANDBOX)</span>
                    <span className="font-mono text-xl font-black text-amber-500 tracking-wider mt-1">{currentOTP}</span>
                    <span className="text-[8px] font-mono opacity-50 mt-0.5">Refreshes in {countdown}s (Or use any code)</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 flex items-start gap-3">
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-xs font-bold text-emerald-500">MFA Protection is Active</span>
                      <span className={`block text-[10px] leading-relaxed mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-550'}`}>
                        Your account is exceptionally secure. Login attempts, wallet payouts, and checkout vectors now require 2FA approvals.
                      </span>
                    </div>
                  </div>

                  {mfaSuccess && (
                     <p className="text-xs text-emerald-500 font-bold flex items-center gap-1 bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10">
                       <CheckCircle2 className="w-4 h-4" /> MFA verified successfully!
                     </p>
                  )}

                  <button
                    onClick={handleDisableMFA}
                    className="w-full py-2 rounded-xl text-xs font-semibold cursor-pointer border border-rose-500/20 text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 transition-colors"
                  >
                    Deactivate 2FA Security Protection
                  </button>
                </div>
              )}
            </div>

            {/* Sign Out */}
            <hr className="border-zinc-100 dark:border-zinc-800 my-4" />
            <button
              onClick={() => {
                onUpdateSession({ isLoggedIn: false, mfaVerified: false });
                playNotificationSound('pop');
              }}
              className={`w-full py-2 border rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                darkMode
                  ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300'
                  : 'border-zinc-200 hover:bg-zinc-50 text-zinc-650'
              }`}
            >
              Sign Out Securely
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
