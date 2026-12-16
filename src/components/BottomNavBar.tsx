import React from 'react';
import { Home, Receipt, ScanLine } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types';

export function BottomNavBar({ activeTab }: { activeTab: 'Utama' | 'Imbas' | 'Rekod' }) {
  const { navigate } = useApp();

  const handleNav = (e: React.MouseEvent, target: ScreenId) => {
    e.preventDefault();
    navigate(target);
  };

  return (
    <nav
      aria-label="Navigasi Utama"
      className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-2 bg-[#211d2e]/90 backdrop-blur-lg border-t border-[#5a3f48]/30"
    >
      <a
        href="#utama"
        onClick={(e) => handleNav(e, 'home')}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[64px] min-h-[44px] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 ${
          activeTab === 'Utama'
            ? 'bg-[#ff4799]/20 text-[#00dbe9] neon-cyan-glow'
            : 'text-[#e2bdc7] hover:bg-[#2b2839] hover:text-[#e6dff7]'
        }`}
      >
        <Home className="w-5 h-5" strokeWidth={activeTab === 'Utama' ? 2.4 : 1.8} />
        <span className="text-[11px] font-medium mt-0.5 tracking-wide">Utama</span>
      </a>

      <a
        href="#imbas"
        onClick={(e) => handleNav(e, 'scanner')}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[64px] min-h-[44px] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 ${
          activeTab === 'Imbas'
            ? 'bg-[#ff4799]/20 text-[#00dbe9] neon-cyan-glow'
            : 'text-[#e2bdc7] hover:bg-[#2b2839] hover:text-[#e6dff7]'
        }`}
      >
        <ScanLine className="w-5 h-5" strokeWidth={activeTab === 'Imbas' ? 2.4 : 1.8} />
        <span className="text-[11px] font-medium mt-0.5 tracking-wide">Imbas</span>
      </a>

      <a
        href="#rekod"
        onClick={(e) => handleNav(e, 'records')}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[64px] min-h-[44px] active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0 ${
          activeTab === 'Rekod'
            ? 'bg-[#ff4799]/20 text-[#00dbe9] neon-cyan-glow'
            : 'text-[#e2bdc7] hover:bg-[#2b2839] hover:text-[#e6dff7]'
        }`}
      >
        <Receipt className="w-5 h-5" strokeWidth={activeTab === 'Rekod' ? 2.4 : 1.8} />
        <span className="text-[11px] font-medium mt-0.5 tracking-wide">Rekod</span>
      </a>
    </nav>
  );
}
