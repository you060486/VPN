import React, { useState, useEffect } from 'react';
import { VpsConfig } from '../types';
import { generateVpnScript } from '../services/geminiService';
import Markdown from 'react-markdown';

interface Props {
  config: VpsConfig;
  onNext: () => void;
}

const ScriptGenerator: React.FC<Props> = ({ config, onNext }) => {
  const [loading, setLoading] = useState(false);
  const [scriptData, setScriptData] = useState<{ script: string; explanation: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateVpnScript(config);
      setScriptData(data);
    } catch (e: any) {
      setError(e.message || "Failed to generate script");
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate on mount
  useEffect(() => {
    if (!scriptData) {
      generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopy = () => {
    if (scriptData) {
      navigator.clipboard.writeText(scriptData.script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-pulse">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-6"></div>
        <h3 className="text-xl text-emerald-400 font-semibold">AI is engineering your VPN server...</h3>
        <p className="text-slate-400 mt-2">Calculating iptables rules, generating keypairs, creating systemd units.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-900/20 border border-red-500/50 rounded-xl text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={generate} className="px-4 py-2 bg-red-600 rounded text-white hover:bg-red-500">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
        <h2 className="text-2xl font-bold text-white mb-2">Phase 3: Deployment</h2>
        <p className="text-slate-400 mb-6">
          Connect to your VPS via SSH (<code>ssh root@your_ip</code>) and paste the command below.
        </p>

        {scriptData && (
          <>
             <div className="mb-6 bg-slate-900 rounded-lg border border-slate-800 p-4">
               <div className="prose prose-invert prose-sm max-w-none">
                 <Markdown>{scriptData.explanation}</Markdown>
               </div>
             </div>

             <div className="relative group">
                <div className="absolute top-0 right-0 p-2">
                  <button 
                    onClick={handleCopy}
                    className={`
                      px-3 py-1 text-xs font-medium rounded transition-colors
                      ${copied ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}
                    `}
                  >
                    {copied ? 'Copied!' : 'Copy Script'}
                  </button>
                </div>
                <pre className="bg-black/80 text-emerald-400 p-4 pt-10 rounded-lg overflow-x-auto text-sm font-mono border border-slate-700/50 shadow-inner">
                  {scriptData.script}
                </pre>
             </div>

             <div className="mt-6 flex flex-col md:flex-row gap-4 items-center bg-blue-900/20 p-4 rounded-xl border border-blue-500/30">
               <div className="text-2xl">⚠️</div>
               <div className="text-sm text-blue-200">
                 After running this on your server, the script will print a configuration block starting with <code>[Interface]</code>. 
                 Copy that output for the next step.
               </div>
             </div>

             <div className="mt-6 text-right">
                <button 
                  onClick={onNext}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all"
                >
                  I have run the script & have the config →
                </button>
             </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ScriptGenerator;
