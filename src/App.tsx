import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { AddWarrantyScreen } from './screens/AddWarrantyScreen';
import { AnalyticsScreen } from './screens/AnalyticsScreen';
import { BudgetScreen } from './screens/BudgetScreen';
import { ExportScreen } from './screens/ExportScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ReceiptDetailScreen } from './screens/ReceiptDetailScreen';
import { ReceiptImageScreen } from './screens/ReceiptImageScreen';
import { RecordsScreen } from './screens/RecordsScreen';
import { ReviewSaveScreen } from './screens/ReviewSaveScreen';
import { ScannerScreen } from './screens/ScannerScreen';
import { WarrantiesScreen } from './screens/WarrantiesScreen';

function ScreenRouter() {
  const { screen, toastMessage } = useApp();

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'records':
        return <RecordsScreen />;
      case 'receipt-detail':
        return <ReceiptDetailScreen />;
      case 'receipt-image':
        return <ReceiptImageScreen />;
      case 'scanner':
        return <ScannerScreen />;
      case 'review-save':
        return <ReviewSaveScreen />;
      case 'analytics':
        return <AnalyticsScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'export':
        return <ExportScreen />;
      case 'budget':
        return <BudgetScreen />;
      case 'warranties':
        return <WarrantiesScreen />;
      case 'add-warranty':
        return <AddWarrantyScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-[#0f172a] relative selection:bg-[#ff4799]/20 selection:text-[#0f172a]">
      {/* Subtle Light Ambient Accents */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-28 -right-24 w-96 h-96 rounded-full bg-[#ff4799]/8 blur-[120px]" />
        <div className="absolute top-[42%] -left-32 w-80 h-80 rounded-full bg-[#06b6d4]/8 blur-[120px]" />
        <div className="absolute -bottom-24 right-[20%] w-80 h-80 rounded-full bg-[#f97316]/6 blur-[120px]" />
      </div>

      {/* Main Active Screen */}
      <div className="relative z-10">{renderScreen()}</div>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 w-full max-w-sm flex justify-center"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/95 backdrop-blur-xl border border-cyan-600/30 text-slate-900 text-xs font-semibold shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-cyan-700 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ScreenRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
