import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Wifi, WifiOff, Bell, MessageSquare, Info } from 'lucide-react';

export default function MessagesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'notifications' | 'chat'>('chat');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [messages, setMessages] = useState<{id: number, text: string, sender: 'user' | 'dispatcher', time: string}[]>([
    { id: 1, text: "Rescue Command is monitoring this channel. How can we assist?", sender: 'dispatcher', time: "10:45 AM" }
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'chat') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const handleSend = () => {
    if (!input.trim() || !isOnline) return;
    
    const newMsg = {
      id: Date.now(),
      text: input,
      sender: 'user' as const,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages([...messages, newMsg]);
    setInput("");
    
    // Mock dispatcher response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "Understood. We are routing this to the nearest available team.",
        sender: 'dispatcher',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  return (
    <div className="h-full w-full flex flex-col bg-primary-light font-sans text-primary-dark">
      
      {/* Header - Matching Home/Dashboard */}
      <div
        className="w-full flex flex-col flex-shrink-0 bg-primary-light z-50"
        style={{
          borderBottom: '3px solid var(--color-primary-dark)',
        }}
      >
        <div className="flex flex-row justify-between items-center px-5 h-[72px]">
          <button 
            aria-label="Back" 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex justify-center items-center rounded-full active:scale-95 transition-all bg-primary-dark/5 hover:bg-primary-dark/10 -ml-2"
          >
            <ArrowLeft className="w-6 h-6 text-primary-dark" />
          </button>
          
          <div className="flex flex-col items-center justify-center -mt-0.5">
            <h1 className="font-heading font-extrabold text-lg text-primary-dark tracking-tight leading-none">
              Notifications & Chat
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-success animate-pulse' : 'bg-critical'}`}></div>
              <span className="text-[9px] font-bold tracking-[0.2em] text-primary-dark/60 uppercase leading-none">
                {isOnline ? 'INTERNET CONNECTED' : 'OFFLINE MODE'}
              </span>
            </div>
          </div>

          <div className="w-10 h-10" /> {/* Spacer for centering */}
        </div>

        {/* Tabs */}
        <div className="flex w-full px-4 pb-0 mt-2 gap-2">
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 rounded-t-2xl transition-all ${
              activeTab === 'notifications' 
                ? 'bg-primary-dark text-white' 
                : 'bg-primary-dark/5 text-primary-dark/60 active:bg-primary-dark/10'
            }`}
          >
            <Bell className="w-4 h-4" />
            Alerts
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 rounded-t-2xl transition-all ${
              activeTab === 'chat' 
                ? 'bg-primary-dark text-white' 
                : 'bg-primary-dark/5 text-primary-dark/60 active:bg-primary-dark/10'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Command
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col bg-white">
        
        {activeTab === 'notifications' ? (
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-primary-light/30">
            <h2 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-primary-dark/60 ml-2 mb-1 mt-2">Recent Alerts</h2>
            
            <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5 flex gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Wifi className="w-5 h-5 text-primary-dark" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Internet Restored</h4>
                <p className="text-xs font-medium text-primary-dark/70 mt-0.5">Your device has reconnected to the global internet. Cloud sync active.</p>
                <span className="text-[10px] font-bold text-primary-dark/40 mt-2 block">10:42 AM</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5 flex gap-3">
              <div className="w-10 h-10 rounded-full bg-urgent/20 flex items-center justify-center flex-shrink-0">
                <Info className="w-5 h-5 text-urgent" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Mesh Node Discovered</h4>
                <p className="text-xs font-medium text-primary-dark/70 mt-0.5">Connected to RM-A3C4. You are now part of a 4-node cluster.</p>
                <span className="text-[10px] font-bold text-primary-dark/40 mt-2 block">09:15 AM</span>
              </div>
            </div>
          </div>

        ) : (
          
          <>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-primary-light/30">
              {!isOnline && (
                <div className="bg-urgent/20 border border-urgent/50 text-primary-dark text-xs p-3 rounded-2xl font-bold flex flex-col items-center text-center gap-1">
                  <WifiOff className="w-5 h-5 text-urgent mb-1" />
                  <span>You are currently offline.</span>
                  <span className="font-medium opacity-80">Command chat requires an active internet connection. Mesh will still function.</span>
                </div>
              )}
              
              {messages.map(m => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[80%] rounded-[20px] px-4 py-2.5 ${
                    m.sender === 'user' 
                      ? 'bg-primary-dark text-white rounded-br-sm' 
                      : 'bg-white text-primary-dark rounded-bl-sm shadow-sm border border-primary-dark/5'
                  }`}>
                    <p className="font-medium text-sm leading-relaxed">{m.text}</p>
                  </div>
                  <span className="text-[10px] font-bold text-primary-dark/40 mt-1.5 px-1 tracking-wide">
                    {m.time}
                  </span>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-primary-dark/10 flex items-center gap-2 flex-shrink-0 z-10">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={!isOnline}
                placeholder={isOnline ? "Message Command..." : "Offline"}
                className="flex-1 bg-primary-dark/5 border-none rounded-2xl px-4 py-3.5 text-sm font-bold text-primary-dark placeholder-primary-dark/40 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              />
              <button 
                onClick={handleSend}
                disabled={!isOnline || !input.trim()}
                className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-primary-dark disabled:opacity-50 disabled:bg-primary-dark/10 transition-transform active:scale-90"
              >
                <Send className="w-5 h-5 -ml-0.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
