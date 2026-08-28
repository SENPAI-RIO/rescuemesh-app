import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Users, Network, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../lib/i18n';

export default function LandingPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  return (
    <div 
      className="relative w-full h-full flex flex-col justify-center items-center px-6 overflow-hidden bg-primary-dark"
      style={{
        backgroundImage: `url(${import.meta.env.BASE_URL}custom-bg.png)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* Matte Liquid Glass Layer Effect */}
      <div className="absolute inset-0 bg-primary-dark/30 backdrop-blur-[12px] backdrop-saturate-150 z-0"></div>

      {/* Decorative Blobs (sitting under the glass for deep glow) */}
      <div className="absolute top-[-10%] left-[-20%] w-64 h-64 bg-primary rounded-full mix-blend-screen filter blur-[80px] opacity-40 animate-pulse z-0"></div>
      <div className="absolute bottom-[-10%] right-[-20%] w-80 h-80 bg-urgent rounded-full mix-blend-screen filter blur-[100px] opacity-20 z-0"></div>

      {/* Language Switcher */}
      <div className="absolute top-6 right-6 z-50">
        <div className="relative inline-block">
          <select 
            className="appearance-none bg-white/10 border border-white/20 text-white pl-10 pr-8 py-2 rounded-full text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary backdrop-blur-md"
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
          >
            {supportedLanguages.map(lang => (
              <option key={lang.code} value={lang.code} className="text-primary-dark">
                {lang.name}
              </option>
            ))}
          </select>
          <Globe className="absolute left-3 top-2.5 w-4 h-4 text-white/70" />
        </div>
      </div>

      <div className="z-10 flex flex-col items-center w-full max-w-sm">
        
        {/* Custom Logo (Falls back to icon if missing) */}
        <div className="w-44 h-44 mb-8 rounded-[2rem] bg-white flex justify-center items-center shadow-[0_8px_30px_rgba(0,0,0,0.2)] relative z-10 overflow-hidden border-4 border-white/40">
          <img 
            src={`${import.meta.env.BASE_URL}custom-logo.jpg`}
            alt="Logo" 
            className="w-full h-full object-cover object-center scale-[1.02]"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add('fallback-icon');
            }} 
          />
          <Network className="w-12 h-12 text-primary-dark hidden fallback-icon:block" />
        </div>

        <h1 className="font-heading font-extrabold text-4xl text-primary-light tracking-tight mb-3 text-center">
          {t('app_name', 'RescueMesh')}
        </h1>
        
        <p className="text-primary-light/70 text-center font-medium mb-12 px-4 leading-relaxed">
          {t('slogan', 'When infrastructure fails, you become the infrastructure.')}
        </p>

        <div className="w-full flex flex-col gap-4">
          <button
            onClick={() => navigate('/citizen/home')}
            className="w-full bg-primary text-primary-dark font-bold text-lg py-4 rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(138,176,77,0.3)] active:scale-95 transition-all"
          >
            <Users className="w-6 h-6" />
            {t('i_am_citizen', 'I am a Citizen')}
          </button>

          <button
            onClick={() => navigate('/responder/dashboard')}
            className="w-full bg-white/10 text-white font-bold text-lg py-4 rounded-2xl flex items-center justify-center gap-3 border border-white/20 active:scale-95 transition-all backdrop-blur-sm hover:bg-white/20"
          >
            <ShieldAlert className="w-6 h-6" />
            {t('i_am_responder', 'I am a Responder')}
          </button>
        </div>
      </div>
    </div>
  );
}
