import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Network, Bell, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { id: 'home', icon: Home, label: t('nav_home', 'Home'), path: '/citizen/home' },
    { id: 'network', icon: Network, label: t('nav_network', 'Network'), path: '/citizen/network' },
    { id: 'alerts', icon: Bell, label: t('nav_alerts', 'My Alerts'), path: '/citizen/my-sos' },
    { id: 'profile', icon: User, label: t('nav_profile', 'Profile'), path: '/citizen/profile' }
  ];

  // Calculate sliding pill index
  const activeIndex = navItems.findIndex(item => location.pathname.includes(item.path));
  const safeIndex = activeIndex === -1 ? 0 : activeIndex;

  return (
    <div className="fixed bottom-0 w-full bg-[#DAE9D2] border-t border-[#193A33]/10 pb-safe z-50 shadow-[0_-8px_30px_rgba(25,58,51,0.08)]">
      <div className="relative flex w-full max-w-md mx-auto h-[64px] items-center">
        
        {/* Sliding Pill Indicator (From Figma CSS specs, widened for text) */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 bg-[#8AB04D] border border-[#193A33] rounded-full z-0 pointer-events-none"
          style={{
            width: '80px',
            height: '46px',
            left: `calc(${(safeIndex * 25) + 12.5}%)`,
            transform: 'translateX(-50%)',
            transition: 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
        />

        {navItems.map((item, index) => {
          const isActive = index === safeIndex;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className="relative flex-1 flex flex-col items-center justify-center z-10 h-full outline-none active:scale-95 transition-transform duration-200"
            >
              <Icon 
                className={`transition-colors duration-300 ${
                  isActive ? 'text-[#193A33]' : 'text-[#193A33]/50'
                }`} 
                style={{ width: '18px', height: '18px' }}
                strokeWidth={isActive ? 2.5 : 2} 
              />
              <span 
                className={`mt-[3px] transition-colors duration-300 text-[11px] leading-[16px] tracking-[0.5px] whitespace-nowrap text-center ${
                  isActive ? 'text-[#193A33] font-bold' : 'text-[#193A33]/50 font-medium'
                }`}
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
