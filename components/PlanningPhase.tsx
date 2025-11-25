import React from 'react';

interface Props {
  onNext: () => void;
}

const PlanningPhase: React.FC<Props> = ({ onNext }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl">
        <h2 className="text-2xl font-bold text-emerald-400 mb-4">Phase 1: Acquisition & Strategy</h2>
        <p className="text-slate-300 mb-6 leading-relaxed">
          To build your own VPN, you need a physical or virtual machine running 24/7.
          The application (this website) acts as the <strong>Control Center</strong>, but the traffic travels through your <strong>Server</strong>.
        </p>
        
        {/* Logic about IP Addresses */}
        <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl mb-8 flex flex-col md:flex-row gap-4">
          <div className="text-3xl">🌍</div>
          <div>
            <h3 className="font-bold text-blue-100">One Server = One Location</h3>
            <p className="text-sm text-blue-200 mt-1">
              Your VPN IP address will be the IP of the server you rent. 
              If you want to switch between countries (e.g., Germany 🇩🇪 and USA 🇺🇸), 
              you simply need to rent two small servers and run this setup for each one.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors">
            <div className="text-3xl mb-2">☁️</div>
            <h3 className="font-semibold text-white mb-2">1. Rent a VPS</h3>
            <p className="text-sm text-slate-400">
              Providers like Aeza, Hetzner, or DigitalOcean. Cost: ~$3-5/month. 
              <strong>Choose the location based on the IP you want.</strong>
            </p>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors">
            <div className="text-3xl mb-2">🔑</div>
            <h3 className="font-semibold text-white mb-2">2. Get Access</h3>
            <p className="text-sm text-slate-400">
              You will receive an IP Address (e.g., <code>45.12.34.56</code>) and a <code>root</code> password via email from the provider.
            </p>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors">
            <div className="text-3xl mb-2">🚀</div>
            <h3 className="font-semibold text-white mb-2">3. Deployment</h3>
            <p className="text-sm text-slate-400">
              We will generate a magic code. You paste it into the server's terminal via SSH. Done in 60 seconds.
            </p>
          </div>
        </div>

        <button 
          onClick={onNext}
          className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
        >
          I have a server, let's build! ➜
        </button>
      </div>
    </div>
  );
};

export default PlanningPhase;