import React from 'react';
import { Camera, CircleUser, ReceiptText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types';

export function DesktopTopBar({
  activeScreen,
  accountAriaLabel = 'Akaun',
}: {
  activeScreen: ScreenId;
  accountAriaLabel?: 'Akaun' | 'Profil';
}) {
  const { navigate, user, profile } = useApp();
  const fullName = user?.displayName || profile.displayName || 'Pengguna';
  const firstName = fullName.trim().split(/\s+/)[0] || 'Akaun';

  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'home', label: 'Utama' },
    { id: 'records', label: 'Rekod' },
    { id: 'analytics', label: 'Analisis' },
    { id: 'warranties', label: 'Waranti' },
    { id: 'budget', label: 'Bajet' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-6xl mx-auto flex justify-between items-center gap-8 px-5 py-2.5">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 rounded-lg py-1"
        >
          <span className="text-[#ff4799]">
            <ReceiptText className="w-6 h-6" />
          </span>
          <span className="font-display text-xl font-bold text-slate-900 tracking-tight">
            Malasdahni
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Navigasi Desktop"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  isActive
                    ? 'text-pink-700 border-[#ff4799]'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Account Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('scanner')}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#ff4799] to-[#c55002] text-white text-xs font-semibold hover:brightness-105 active:scale-95 transition-all whitespace-nowrap shrink-0 neon-pink-glow"
          >
            <Camera className="w-4 h-4" />
            <span>Imbas Resit</span>
          </button>
          <button
            type="button"
            aria-label={accountAriaLabel}
            onClick={() => navigate('profile')}
            className={
              user
                ? 'h-10 pl-1.5 pr-3 rounded-full flex items-center gap-2 border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 hover:border-cyan-600/50 active:scale-95 transition-all'
                : 'w-11 h-11 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all'
            }
          >
            {user ? (
              <>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={fullName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-cyan-600/40 shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-cyan-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-semibold text-slate-900 max-w-[100px] truncate">
                  {firstName}
                </span>
              </>
            ) : (
              <CircleUser className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
