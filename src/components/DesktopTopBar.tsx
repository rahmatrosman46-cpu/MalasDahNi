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
  const { navigate } = useApp();

  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'home', label: 'Utama' },
    { id: 'records', label: 'Rekod' },
    { id: 'analytics', label: 'Analisis' },
    { id: 'warranties', label: 'Waranti' },
    { id: 'budget', label: 'Bajet' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#211d2e]/85 backdrop-blur-md border-b border-[#5a3f48]/25">
      <div className="max-w-6xl mx-auto flex justify-between items-center gap-8 px-5 py-2.5">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-lg py-1"
        >
          <span className="text-[#00dbe9]">
            <ReceiptText className="w-6 h-6" />
          </span>
          <span className="font-display text-xl font-bold text-[#e6dff7] tracking-tight">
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
                    ? 'text-[#00dbe9] border-[#00dbe9]'
                    : 'text-[#e2bdc7] border-transparent hover:text-[#e6dff7] hover:border-[#5a3f48]'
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
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#ff4799] to-[#c55002] text-[#fffbff] text-xs font-semibold hover:brightness-110 active:scale-95 transition-all whitespace-nowrap shrink-0 neon-pink-glow"
          >
            <Camera className="w-4 h-4" />
            <span>Imbas Resit</span>
          </button>
          <button
            type="button"
            aria-label={accountAriaLabel}
            onClick={() => navigate('profile')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#e2bdc7] hover:bg-[#2b2839] hover:text-[#e6dff7] active:scale-95 transition-all"
          >
            <CircleUser className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
