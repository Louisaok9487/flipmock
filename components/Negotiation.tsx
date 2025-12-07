import React, { useState, useEffect, useRef } from 'react';
import { MarketItem, Message } from '../types';
import { Button } from './Button';
import { generateNegotiationResponse, getMarketAnalysis } from '../services/geminiService';

interface NegotiationProps {
  item: MarketItem;
  mode: 'buying' | 'selling';
  opponentName: string;
  initialOffer: number;
  limitPrice: number; // Max for buyer, Min for seller
  initialMessage?: string;
  onEndNegotiation: (success: boolean, finalPrice: number) => void;
  onCancel: () => void;
}

export const Negotiation: React.FC<NegotiationProps> = ({
  item,
  mode,
  opponentName,
  initialOffer,
  limitPrice,
  initialMessage,
  onEndNegotiation,
  onCancel
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [offerAmount, setOfferAmount] = useState<string>(initialOffer.toString());
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ estimatedValue: number; advice: string } | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [lastOffer, setLastOffer] = useState<number>(initialOffer);

  // Initialize Chat
  useEffect(() => {
    // If buying, AI is Seller. If Selling, AI is Buyer.
    let text = '';
    if (initialMessage) {
        text = initialMessage;
    } else {
        text = mode === 'buying' 
        ? `Hi! I'm selling the ${item.name} for $${item.listedPrice}. Interested?`
        : `Hey, I saw your listing for the ${item.name}. Would you take $${initialOffer}?`;
    }

    const startMsg: Message = {
      id: 'init',
      sender: 'opponent',
      text: text,
      timestamp: new Date(),
      isOffer: true, // initial message usually implies an offer context
      offerAmount: mode === 'selling' ? initialOffer : item.listedPrice
    };
    setMessages([startMsg]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (isOffer: boolean = false) => {
    if (!inputText.trim() && !isOffer) return;

    const currentOfferVal = isOffer ? parseInt(offerAmount) : lastOffer;
    if (isOffer) setLastOffer(currentOfferVal);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: isOffer 
        ? `${inputText} (Official Offer: $${currentOfferVal})` 
        : inputText,
      timestamp: new Date(),
      isOffer,
      offerAmount: isOffer ? currentOfferVal : undefined
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsAiThinking(true);

    // AI Turn
    const response = await generateNegotiationResponse(
      mode === 'buying' ? 'seller' : 'buyer',
      item,
      newHistory,
      currentOfferVal,
      opponentName,
      limitPrice
    );

    setIsAiThinking(false);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'opponent',
      text: response.text,
      timestamp: new Date(),
      isOffer: !!response.newOffer,
      offerAmount: response.newOffer
    };

    setMessages(prev => [...prev, aiMsg]);
    if (response.newOffer) setLastOffer(response.newOffer);

    if (response.dealAccepted) {
      setTimeout(() => onEndNegotiation(true, currentOfferVal), 1500);
    } else if (response.dealRejected) {
        // AI Walked away
        if (response.text.toLowerCase().includes("walk away") || response.text.toLowerCase().includes("pass")) {
            // Visual delay before kicking out
            setTimeout(() => onCancel(), 2500);
        }
    }
  };

  const runAnalysis = async () => {
    setIsAnalysing(true);
    const data = await getMarketAnalysis(item);
    setAiAnalysis(data);
    setIsAnalysing(false);
  };

  const acceptCurrentOffer = () => {
     onEndNegotiation(true, lastOffer);
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row bg-slate-900">
      {/* Left: Chat Area */}
      <div className="flex-1 flex flex-col border-r border-slate-700 min-h-0">
        <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-sm ${mode === 'buying' ? 'bg-orange-600' : 'bg-indigo-600'}`}>
              {opponentName[0]}
            </div>
            <div>
              <h3 className="font-bold text-white leading-tight">{opponentName}</h3>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{mode === 'buying' ? 'Seller' : 'Buyer'}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400 font-medium">Current Offer</div>
            <div className={`text-xl font-bold ${mode === 'selling' && lastOffer < (item.realValue * 0.8) ? 'text-red-400' : 'text-emerald-400'}`}>
                ${lastOffer}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3 shadow-sm ${
                msg.sender === 'user' 
                  ? 'bg-brand-600 text-white rounded-br-none' 
                  : 'bg-slate-700 text-slate-200 rounded-bl-none'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                {msg.isOffer && msg.offerAmount && (
                  <div className={`mt-3 pt-2 border-t ${msg.sender === 'user' ? 'border-brand-500' : 'border-slate-600'} flex justify-between items-center`}>
                    <span className="text-[10px] uppercase tracking-wider opacity-75 font-bold">Offer Attached</span>
                    <span className="font-mono font-bold text-lg">${msg.offerAmount}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isAiThinking && (
             <div className="flex justify-start">
               <div className="bg-slate-700 text-slate-200 rounded-2xl rounded-bl-none px-4 py-3 flex items-center space-x-1.5 h-10">
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-slate-800 border-t border-slate-700 z-10">
          <div className="flex gap-2 mb-3">
             <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                <input 
                  type="number" 
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg py-2 pl-7 pr-3 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none transition-shadow font-mono"
                />
             </div>
             <Button variant="success" onClick={() => handleSendMessage(true)} disabled={isAiThinking}>
                 Counter
             </Button>
             
             <Button variant="primary" onClick={acceptCurrentOffer} className="whitespace-nowrap" disabled={isAiThinking}>
                Accept Deal (${lastOffer})
             </Button>
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(false)}
              placeholder="Type a message..."
              disabled={isAiThinking}
              className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none transition-shadow"
            />
            <Button onClick={() => handleSendMessage(false)} disabled={!inputText.trim() || isAiThinking}>Send</Button>
          </div>
          <div className="flex justify-center mt-3">
            <button onClick={onCancel} className="text-xs text-slate-500 hover:text-red-400 transition-colors px-4 py-1">
                {mode === 'buying' ? 'Exit Negotiation (Cancel Buy)' : 'Reject & Keep Item'}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Item Context & AI Help */}
      <div className="hidden md:flex w-80 lg:w-96 bg-slate-800 p-6 flex-col gap-6 overflow-y-auto border-l border-slate-700">
        <div>
          <img src={item.imageUrl} alt={item.name} className="w-full h-48 object-cover rounded-lg mb-4 shadow-md" />
          <h2 className="text-xl font-bold text-white leading-snug">{item.name}</h2>
          <div className="flex items-center gap-2 mt-2">
             <span className="px-2 py-0.5 bg-slate-700 border border-slate-600 text-xs rounded text-slate-200 font-medium">{item.condition}</span>
             <span className="text-slate-400 text-sm">{item.category}</span>
          </div>
          <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
             <div className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-1">Description</div>
             <p className="text-slate-300 text-sm leading-relaxed">{item.description}</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900/40 p-5 rounded-xl border border-indigo-500/20 shadow-inner">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2">
               <span className="text-lg">✨</span>
               <h3 className="font-bold text-indigo-200">AI Advisor</h3>
             </div>
             {!aiAnalysis && (
                <Button size="sm" variant="outline" onClick={runAnalysis} isLoading={isAnalysing} className="text-xs">
                   Get Advice
                </Button>
             )}
          </div>
          
          {aiAnalysis ? (
             <div className="space-y-4 animate-fade-in">
                <div className="bg-slate-900/50 p-3 rounded-lg">
                   <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Est. Real Value</div>
                   <div className="text-2xl font-bold text-emerald-400">${aiAnalysis.estimatedValue}</div>
                </div>
                <div>
                   <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Strategy</div>
                   <p className="text-sm text-indigo-100 leading-relaxed italic border-l-2 border-indigo-500 pl-3">"{aiAnalysis.advice}"</p>
                </div>
             </div>
          ) : (
             <p className="text-sm text-slate-500 italic">
                Unsure about the price? Ask the AI to analyze the market value and suggested negotiation strategy.
             </p>
          )}
        </div>
      </div>
    </div>
  );
};