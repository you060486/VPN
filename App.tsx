import React, { useState } from 'react';
import { SetupStep, VpsConfig, ViewMode, UserConfig } from './types';
import { INITIAL_VPS_CONFIG } from './constants';
import StepWizard from './components/StepWizard';
import PlanningPhase from './components/PlanningPhase';
import ServerConfigForm from './components/ServerConfigForm';
import ScriptGenerator from './components/ScriptGenerator';
import ClientSetup from './components/ClientSetup';
import QRCode from 'react-qr-code';

// --- Sub-components for Auth/Portal (Inline for simplicity) ---

const LandingPage: React.FC<{ setView: (v: ViewMode) => void }> = ({ setView }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fadeIn">
    <div className="text-center space-y-4">
      <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-tight">
        AI CONNECT
      </h1>
      <p className="text-slate-400 text-lg md:text-xl max-w-lg mx-auto">
        Secure, Private, AI-Managed Network.
      </p>
    </div>

    <div className="grid gap-4 w-full max-w-md">
      <button 
        onClick={() => setView('USER_PORTAL')}
        className="w-full py-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-500/50 text-white rounded-xl transition-all flex items-center justify-center gap-3 text-lg font-semibold group"
      >
        <span>👤</span> Login to VPN
        <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
      </button>

      <button 
        onClick={() => setView('ADMIN_LOGIN')}
        className="w-full py-3 bg-transparent text-slate-500 hover:text-emerald-400 text-sm font-medium transition-colors"
      >
        Admin Dashboard
      </button>
    </div>
  </div>
);

const AdminLogin: React.FC<{ onSuccess: () => void; onBack: () => void }> = ({ onSuccess, onBack }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = () => {
    // Client-side protection
    if (pass === 'Aezakmi01') { 
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 p-8 rounded-2xl animate-fadeIn">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Admin Access</h2>
      <div className="space-y-4">
        <div>
          <label className="text-sm text-slate-400 block mb-2">Password</label>
          <input 
            type="password" 
            value={pass}
            onChange={(e) => { setPass(e.target.value); setError(false); }}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            placeholder="Enter Admin Password"
          />
          {error && <p className="text-red-500 text-xs mt-2">Incorrect password</p>}
        </div>
        <button 
          onClick={handleLogin}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
        >
          Enter Dashboard
        </button>
        <button onClick={onBack} className="w-full text-center text-slate-500 text-sm hover:text-white">Back</button>
      </div>
    </div>
  );
};

const UserPortal: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    // Validates that the input looks like a WireGuard config
    if (name && key.includes('[Interface]')) {
      setIsLoggedIn(true);
    } else {
      alert("Invalid credentials. Please use the Name and Access Key provided by your Administrator.");
    }
  };

  return (
    <div className="max-w-lg mx-auto animate-fadeIn">
       {!isLoggedIn ? (
         <div className="bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-2xl shadow-2xl">
           <div className="text-center mb-8">
             <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🔒</div>
             <h2 className="text-2xl font-bold text-white">VPN Portal</h2>
             <p className="text-slate-400 text-sm">Sign in to access your secure connection.</p>
           </div>
           
           <div className="space-y-4">
             <div>
               <label className="text-sm text-slate-400 block mb-2">Username</label>
               <input 
                 type="text" 
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                 placeholder="e.g. User"
               />
             </div>
             <div>
               <label className="text-sm text-slate-400 block mb-2">Access Key (Password)</label>
               <input
                 type="password"
                 value={key}
                 onChange={(e) => setKey(e.target.value)}
                 className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                 placeholder="Paste your Access Key..."
               />
             </div>
             <button 
               onClick={handleLogin}
               className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors shadow-lg shadow-emerald-900/20"
             >
               Connect
             </button>
             <button onClick={onBack} className="w-full text-center text-slate-500 text-sm hover:text-white pt-2">Back to Home</button>
           </div>
         </div>
       ) : (
         <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome, {name}</h2>
            <p className="text-slate-500 mb-6">Scan this code with the WireGuard app to connect.</p>
            
            <div className="bg-white p-2 inline-block mb-6 border-2 border-slate-100 rounded-lg">
               <QRCode value={key} size={220} className="w-full h-auto" />
            </div>

            <div className="space-y-3">
               <a href="https://apps.apple.com/us/app/wireguard/id1441195209" target="_blank" rel="noreferrer" className="block w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors shadow-lg">
                  Download App (iOS)
               </a>
               <a href="https://play.google.com/store/apps/details?id=com.wireguard.android" target="_blank" rel="noreferrer" className="block w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors shadow-lg">
                  Download App (Android)
               </a>
               <button onClick={() => setIsLoggedIn(false)} className="text-slate-400 text-sm hover:text-slate-600 mt-4 underline">
                 Log Out
               </button>
            </div>
         </div>
       )}
    </div>
  );
}

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('LANDING');
  const [currentStep, setCurrentStep] = useState<SetupStep>(SetupStep.PLANNING);
  const [config, setConfig] = useState<VpsConfig>(INITIAL_VPS_CONFIG);
  // Lifted state to persist parsed user configs across tabs
  const [parsedUsers, setParsedUsers] = useState<UserConfig[]>([]);

  const renderAdminContent = () => {
    switch (currentStep) {
      case SetupStep.PLANNING:
        return <PlanningPhase onNext={() => setCurrentStep(SetupStep.SERVER_CONFIG)} />;
      case SetupStep.SERVER_CONFIG:
        return <ServerConfigForm config={config} setConfig={setConfig} onNext={() => setCurrentStep(SetupStep.SCRIPT_GENERATION)} />;
      case SetupStep.SCRIPT_GENERATION:
        return <ScriptGenerator config={config} onNext={() => setCurrentStep(SetupStep.CLIENT_CONFIG)} />;
      case SetupStep.CLIENT_CONFIG:
        return <ClientSetup 
                  vpsConfig={config} 
                  setConfig={setConfig}
                  parsedUsers={parsedUsers} 
                  setParsedUsers={setParsedUsers}
                  onGoToScript={() => setCurrentStep(SetupStep.SCRIPT_GENERATION)}
               />;
      default:
        return <PlanningPhase onNext={() => setCurrentStep(SetupStep.SERVER_CONFIG)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-emerald-500/30 font-sans">
      <div className="max-w-4xl mx-auto px-4 py-6 md:py-8">
        
        {/* Header only for non-landing pages or small header for dashboard */}
        {viewMode !== 'LANDING' && (
          <header className="mb-6 md:mb-8 flex justify-between items-center">
             <div 
               className="font-extrabold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 cursor-pointer"
               onClick={() => setViewMode('LANDING')}
             >
               AI CONNECT
             </div>
             {viewMode === 'ADMIN_DASHBOARD' && (
               <button onClick={() => setViewMode('LANDING')} className="text-xs text-slate-500 hover:text-white border border-slate-700 px-3 py-1 rounded-full">
                 Exit Admin
               </button>
             )}
          </header>
        )}

        <main className="transition-all duration-300 pb-10">
          {viewMode === 'LANDING' && <LandingPage setView={setViewMode} />}
          {viewMode === 'ADMIN_LOGIN' && <AdminLogin onSuccess={() => setViewMode('ADMIN_DASHBOARD')} onBack={() => setViewMode('LANDING')} />}
          {viewMode === 'USER_PORTAL' && <UserPortal onBack={() => setViewMode('LANDING')} />}
          
          {viewMode === 'ADMIN_DASHBOARD' && (
            <>
              <StepWizard currentStep={currentStep} setStep={setCurrentStep} />
              {renderAdminContent()}
            </>
          )}
        </main>

        <footer className="mt-10 md:mt-20 text-center text-slate-600 text-xs md:text-sm pb-8">
          <p>Powered by Google Gemini 2.5 Flash • React • WireGuard</p>
          <p className="mt-2 text-[10px] md:text-xs opacity-50">
            System generated scripts run at your own risk. Verify contents before execution.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;