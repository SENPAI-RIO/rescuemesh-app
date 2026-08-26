import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Bell, Inbox, MapPin, AlertCircle, Radio } from 'lucide-react';

type Message = { id: number, text: string, sender: 'node' | 'responder', time: string };

type ChatThread = {
  id: string;
  nodeId: string;
  emergencyType: string;
  unread: number;
  messages: Message[];
};

export default function ResponderMessagesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'notices' | 'inbox'>('inbox');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Mock state for multiple node conversations
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: 'thread-1',
      nodeId: 'RM-B4X1',
      emergencyType: 'Flood Emergency',
      unread: 1,
      messages: [
        { id: 1, text: "We are trapped on the second floor, water is rising.", sender: 'node', time: "10:42 AM" },
        { id: 2, text: "Rescue team is 2km away. Stay put and save battery.", sender: 'responder', time: "10:45 AM" },
        { id: 3, text: "Understood. We have 3 children with us.", sender: 'node', time: "10:46 AM" }
      ]
    },
    {
      id: 'thread-2',
      nodeId: 'RM-A3C4',
      emergencyType: 'Medical Assistance',
      unread: 0,
      messages: [
        { id: 1, text: "Need medical supplies for a broken leg.", sender: 'node', time: "09:15 AM" },
        { id: 2, text: "Airdrop scheduled for your sector in 30 mins.", sender: 'responder', time: "09:20 AM" }
      ]
    }
  ]);

  useEffect(() => {
    if (activeChatId) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [threads, activeChatId]);

  const activeThread = threads.find(t => t.id === activeChatId);

  const handleSend = () => {
    if (!input.trim() || !activeChatId) return;
    
    setThreads(prev => prev.map(thread => {
      if (thread.id === activeChatId) {
        return {
          ...thread,
          messages: [...thread.messages, {
            id: Date.now(),
            text: input,
            sender: 'responder',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }]
        };
      }
      return thread;
    }));
    setInput("");
  };

  const openChat = (id: string) => {
    setThreads(prev => prev.map(t => t.id === id ? { ...t, unread: 0 } : t));
    setActiveChatId(id);
  };

  // Chat View
  if (activeChatId && activeThread) {
    return (
      <div className="h-full w-full flex flex-col bg-primary-light font-sans text-primary-dark">
        {/* Chat Header */}
        <div className="w-full flex flex-col flex-shrink-0 bg-primary-light z-50 border-b-[3px] border-primary-dark">
          <div className="flex flex-row items-center px-5 h-[72px] gap-3">
            <button 
              onClick={() => setActiveChatId(null)}
              className="w-10 h-10 flex justify-center items-center rounded-full active:bg-primary-dark/10 transition-all bg-primary-dark/5 -ml-2 flex-shrink-0"
            >
              <ArrowLeft className="w-6 h-6 text-primary-dark" />
            </button>
            <div className="flex flex-col justify-center flex-1 min-w-0">
              <h1 className="font-heading font-extrabold text-lg text-primary-dark truncate leading-none mt-1">
                Node {activeThread.nodeId}
              </h1>
              <span className="text-[10px] font-bold text-primary-dark/60 uppercase tracking-wider mt-1 truncate">
                {activeThread.emergencyType}
              </span>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-white">
          <div className="bg-primary/20 border border-primary/50 text-primary-dark text-xs p-3 rounded-2xl font-bold flex flex-col items-center text-center gap-1 mb-2">
            <Radio className="w-5 h-5 text-primary-dark mb-1" />
            <span>Direct Mesh Link Active</span>
            <span className="font-medium opacity-80">Connected to {activeThread.nodeId} via 2 hops.</span>
          </div>

          {activeThread.messages.map(m => (
            <div key={m.id} className={`flex flex-col ${m.sender === 'responder' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[80%] rounded-[20px] px-4 py-2.5 ${
                m.sender === 'responder' 
                  ? 'bg-primary-dark text-white rounded-br-sm' 
                  : 'bg-primary-light/50 text-primary-dark rounded-bl-sm border border-primary-dark/10'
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

        {/* Input */}
        <div className="p-4 bg-white border-t border-primary-dark/10 flex items-center gap-2 flex-shrink-0 z-10">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Reply to node..."
            className="flex-1 bg-primary-dark/5 border-none rounded-2xl px-4 py-3.5 text-sm font-bold text-primary-dark placeholder-primary-dark/40 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-primary-dark disabled:opacity-50 disabled:bg-primary-dark/10 transition-transform active:scale-90"
          >
            <Send className="w-5 h-5 -ml-0.5" />
          </button>
        </div>
      </div>
    );
  }

  // Main Tabs View
  return (
    <div className="h-full w-full flex flex-col bg-primary-light font-sans text-primary-dark">
      {/* Header */}
      <div className="w-full flex flex-col flex-shrink-0 bg-primary-light z-50 border-b-[3px] border-primary-dark">
        <div className="flex flex-row justify-between items-center px-5 h-[72px]">
          <button 
            onClick={() => navigate('/responder/dashboard')}
            className="w-10 h-10 flex justify-center items-center rounded-full active:bg-primary-dark/10 transition-all bg-primary-dark/5 -ml-2"
          >
            <ArrowLeft className="w-6 h-6 text-primary-dark" />
          </button>
          <div className="flex flex-col items-center justify-center -mt-0.5">
            <h1 className="font-heading font-extrabold text-lg text-primary-dark tracking-tight leading-none">
              Command Inbox
            </h1>
            <span className="text-[9px] font-bold tracking-[0.2em] text-primary-dark/60 uppercase leading-none mt-1.5">
              RESPONDER MODE
            </span>
          </div>
          <div className="w-10 h-10" />
        </div>

        {/* Tabs */}
        <div className="flex w-full px-4 pb-0 mt-2 gap-2">
          <button 
            onClick={() => setActiveTab('notices')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 rounded-t-2xl transition-all ${
              activeTab === 'notices' 
                ? 'bg-primary-dark text-white' 
                : 'bg-primary-dark/5 text-primary-dark/60 active:bg-primary-dark/10'
            }`}
          >
            <Bell className="w-4 h-4" />
            Notices
          </button>
          <button 
            onClick={() => setActiveTab('inbox')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 rounded-t-2xl transition-all ${
              activeTab === 'inbox' 
                ? 'bg-primary-dark text-white' 
                : 'bg-primary-dark/5 text-primary-dark/60 active:bg-primary-dark/10'
            }`}
          >
            <Inbox className="w-4 h-4" />
            Node Inbox
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col bg-white">
        {activeTab === 'notices' ? (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-primary-light/30">
            <h2 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-primary-dark/60 ml-2 mb-1 mt-2">System Notices</h2>
            
            <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5 flex gap-3">
              <div className="w-10 h-10 rounded-full bg-critical/20 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-critical" />
              </div>
              <div>
                <h4 className="font-bold text-sm">Gateway RM-GW-02 Offline</h4>
                <p className="text-xs font-medium text-primary-dark/70 mt-0.5">Connection lost to eastern sector gateway. Mesh routing reconfigured.</p>
                <span className="text-[10px] font-bold text-primary-dark/40 mt-2 block">11:05 AM</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5 flex gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary-dark" />
              </div>
              <div>
                <h4 className="font-bold text-sm">New SOS Cluster Detected</h4>
                <p className="text-xs font-medium text-primary-dark/70 mt-0.5">AI Triage fused 3 new incidents near the flooded riverbed.</p>
                <span className="text-[10px] font-bold text-primary-dark/40 mt-2 block">10:42 AM</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-primary-light/30">
            <h2 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-primary-dark/60 ml-2 mb-1 mt-2">Active Node Chats</h2>
            
            {threads.map(thread => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <button 
                  key={thread.id}
                  onClick={() => openChat(thread.id)}
                  className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5 flex flex-col gap-2 text-left active:scale-[0.98] transition-transform"
                >
                  <div className="flex justify-between items-start w-full">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <h4 className="font-bold text-sm text-primary-dark">Node {thread.nodeId}</h4>
                    </div>
                    {thread.unread > 0 && (
                      <div className="bg-critical text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                        {thread.unread}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-end w-full">
                    <div className="flex flex-col min-w-0 flex-1 pr-4">
                      <span className="text-[10px] font-extrabold tracking-wider text-primary-dark/50 uppercase mb-1">{thread.emergencyType}</span>
                      <p className={`text-xs truncate ${thread.unread > 0 ? 'font-bold text-primary-dark' : 'font-medium text-primary-dark/60'}`}>
                        {lastMsg.sender === 'responder' ? 'You: ' : ''}{lastMsg.text}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-primary-dark/40 flex-shrink-0">
                      {lastMsg.time}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
