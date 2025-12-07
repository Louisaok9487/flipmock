import React, { useState, useEffect } from 'react';
import { AppPhase, MarketItem, InventoryItem, PlayerStats, IncomingOffer } from './types';
import { MOCK_ITEMS, INITIAL_CASH, SELLER_NAMES, BUYER_NAMES, BUYER_PERSONAS, generateRandomMarketItem } from './constants';
import { Marketplace } from './components/Marketplace';
import { Negotiation } from './components/Negotiation';
import { Inventory } from './components/Inventory';

// Toast Notification Component
const ToastContainer: React.FC<{ toasts: Toast[] }> = ({ toasts }) => (
  <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
    {toasts.map(toast => {
      let bgClass = 'bg-slate-800/90 border-slate-500/50 text-slate-100';
      let icon = '📢';
      
      if (toast.type === 'success') {
        bgClass = 'bg-emerald-900/90 border-emerald-500/50 text-emerald-100';
        icon = '💰';
      } else if (toast.type === 'expense') {
        bgClass = 'bg-red-900/90 border-red-500/50 text-red-100';
        icon = '💸';
      } else if (toast.type === 'info') {
        bgClass = 'bg-blue-900/90 border-blue-500/50 text-blue-100';
        icon = '🔔';
      }

      return (
        <div 
          key={toast.id} 
          className={`px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border transform transition-all duration-500 animate-slide-up flex items-center gap-3 ${bgClass}`}
        >
          <span className="text-2xl">{icon}</span>
          <div>
            <div className="font-bold text-lg">{toast.message}</div>
            {toast.subMessage && <div className="text-sm opacity-80">{toast.subMessage}</div>}
          </div>
        </div>
      );
    })}
  </div>
);

interface Toast {
  id: string;
  type: 'success' | 'expense' | 'info';
  message: string;
  subMessage?: string;
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>(AppPhase.MARKETPLACE);
  const [cash, setCash] = useState(INITIAL_CASH);
  
  // Market State
  const [marketItems, setMarketItems] = useState<MarketItem[]>(MOCK_ITEMS);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  
  const [stats, setStats] = useState<PlayerStats>({ cash: INITIAL_CASH, reputation: 100, itemsFlipped: 0, totalProfit: 0 });
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Active Interaction State
  const [activeItem, setActiveItem] = useState<MarketItem | InventoryItem | null>(null);
  const [negotiationOpponent, setNegotiationOpponent] = useState<string>('');
  const [negotiationLimit, setNegotiationLimit] = useState<number>(0);
  const [negotiationStartPrice, setNegotiationStartPrice] = useState<number>(0);
  const [negotiationInitialMessage, setNegotiationInitialMessage] = useState<string>('');

  // Notification badge logic
  const activeOffersCount = inventory.filter(i => i.activeOffer).length;

  const addToast = (type: 'success' | 'expense' | 'info', message: string, subMessage?: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message, subMessage }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // --- Game Loop: Incoming Offers & New Listings ---
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Chance for New Market Listings (Dynamic Market)
      // Only add if we have fewer than 30 items to prevent overflow
      if (Math.random() > 0.6 && marketItems.length < 30) {
        const newItem = generateRandomMarketItem();
        // Avoid duplicate IDs just in case
        setMarketItems(prev => {
           if (prev.some(i => i.id === newItem.id)) return prev;
           return [newItem, ...prev];
        });
        addToast('info', 'New Listing Alert', `${newItem.name} listed for $${newItem.listedPrice}`);
      }

      // 2. Chance for Incoming Offers on Inventory
      setInventory(prevInv => {
        // Find a listed item that doesn't have an active offer yet
        const listedItemsWithoutOffers = prevInv.filter(i => i.isListed && !i.activeOffer);
        
        if (listedItemsWithoutOffers.length === 0) return prevInv;

        // 30% chance to generate an offer per tick if items are available
        if (Math.random() > 0.7) return prevInv;

        const targetItem = listedItemsWithoutOffers[Math.floor(Math.random() * listedItemsWithoutOffers.length)];
        
        const buyerName = BUYER_NAMES[Math.floor(Math.random() * BUYER_NAMES.length)];
        const persona = BUYER_PERSONAS[Math.floor(Math.random() * BUYER_PERSONAS.length)];
        // Buyer logic: Budget is usually around real value
        const buyerMaxBudget = Math.round(targetItem.realValue * (0.85 + Math.random() * 0.35));
        // Initial offer is usually lowball
        const initialOffer = Math.round((targetItem.listingPrice || targetItem.realValue) * (0.7 + Math.random() * 0.2));

        const newOffer: IncomingOffer = {
          id: Date.now().toString(),
          buyerName: `${buyerName}`,
          buyerPersona: persona,
          maxBudget: buyerMaxBudget,
          offerAmount: initialOffer,
          message: `Hey, is this still available? Would you take $${initialOffer}?`,
          timestamp: new Date()
        };

        addToast('info', 'New Offer Received', `Offer of $${initialOffer} for ${targetItem.name}`);

        return prevInv.map(item => item.id === targetItem.id ? { ...item, activeOffer: newOffer } : item);
      });
    }, 4000); // Check every 4 seconds

    return () => clearInterval(interval);
  }, [marketItems.length]); // Re-bind if market length changes drastically, though state updates are safe


  // --- Actions ---

  const handleInspectItem = (item: MarketItem) => {
    setActiveItem(item);
    setNegotiationOpponent(SELLER_NAMES[Math.floor(Math.random() * SELLER_NAMES.length)]);
    setNegotiationLimit(item.lowestAcceptablePrice);
    setNegotiationStartPrice(Math.round(item.listedPrice * 0.8)); // Auto-fill a lowball offer
    setNegotiationInitialMessage('');
    setPhase(AppPhase.NEGOTIATING_BUY);
  };

  const handleBuySuccess = (success: boolean, finalPrice: number) => {
    if (!success) return;
    if (activeItem) {
      setCash(prev => prev - finalPrice);
      setStats(prev => ({...prev, cash: prev.cash - finalPrice}));
      
      addToast('expense', `- $${finalPrice}`, `Bought ${activeItem.name}`);

      const newItem: InventoryItem = {
        ...(activeItem as MarketItem),
        purchasePrice: finalPrice,
        isListed: false
      };
      
      setInventory(prev => [...prev, newItem]);
      
      // Remove bought item from the marketplace feed
      setMarketItems(prev => prev.filter(i => i.id !== activeItem.id));

      setActiveItem(null);
      setPhase(AppPhase.INVENTORY);
    }
  };

  const handleListItem = (item: InventoryItem, details: { title: string, description: string, price: number }) => {
    setInventory(prev => prev.map(invItem => {
      if (invItem.id === item.id) {
        return { 
          ...invItem, 
          isListed: true,
          listingPrice: details.price,
          listingDescription: details.description,
          name: details.title 
        };
      }
      return invItem;
    }));
    // User stays in inventory, waiting for notifications
  };

  const handleRespondToOffer = (item: InventoryItem) => {
    if (!item.activeOffer) return;
    
    setActiveItem(item);
    setNegotiationOpponent(item.activeOffer.buyerName);
    setNegotiationLimit(item.activeOffer.maxBudget);
    setNegotiationStartPrice(item.activeOffer.offerAmount);
    setNegotiationInitialMessage(item.activeOffer.message);
    setPhase(AppPhase.NEGOTIATING_SELL);
  };

  const handleSellSuccess = (success: boolean, finalPrice: number) => {
    if (!success) return;
    if (activeItem && 'purchasePrice' in activeItem) {
      const profit = finalPrice - activeItem.purchasePrice;
      
      setCash(prev => prev + finalPrice);
      setStats(prev => ({
        cash: prev.cash + finalPrice,
        itemsFlipped: prev.itemsFlipped + 1,
        totalProfit: prev.totalProfit + profit,
        reputation: prev.reputation + 5
      }));
      
      addToast('success', `+ $${finalPrice}`, `Sold ${activeItem.name} (Profit: $${profit})`);

      // Remove from inventory
      setInventory(prev => prev.filter(i => i.id !== activeItem.id));
      setActiveItem(null);
      setPhase(AppPhase.MARKETPLACE);
    }
  };

  const handleNegotiationFailure = () => {
    // Deal fell through
    if (phase === AppPhase.NEGOTIATING_SELL && activeItem) {
        // Remove the offer, keep the item
        setInventory(prev => prev.map(i => {
            if (i.id === activeItem.id) {
                const { activeOffer, ...rest } = i;
                return rest;
            }
            return i;
        }));
        setPhase(AppPhase.INVENTORY);
    } else {
        // Buying failed
        setPhase(AppPhase.MARKETPLACE);
    }
    setActiveItem(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <ToastContainer toasts={toasts} />
      
      {/* Navbar */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-accent-500 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/20">
              F
            </div>
            <h1 className="font-bold text-xl tracking-tight hidden sm:block">FlipAI</h1>
          </div>
          
          <nav className="flex gap-2 bg-slate-900/50 p-1.5 rounded-lg">
             <button 
               onClick={() => setPhase(AppPhase.MARKETPLACE)}
               className={`relative px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${phase === AppPhase.MARKETPLACE ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
             >
               Marketplace
             </button>
             <button 
               onClick={() => setPhase(AppPhase.INVENTORY)}
               className={`relative px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${phase === AppPhase.INVENTORY ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
             >
               Inventory
               {activeOffersCount > 0 && (
                 <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
                   {activeOffersCount}
                 </span>
               )}
             </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Balance</span>
              <span className="font-mono font-bold text-emerald-400 text-lg transition-all duration-300">
                ${cash.toLocaleString()}
              </span>
            </div>
             <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Net Profit</span>
              <span className={`font-mono font-bold text-sm ${stats.totalProfit >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
                {stats.totalProfit >= 0 ? '+' : ''}${stats.totalProfit.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full">
        {phase === AppPhase.MARKETPLACE && (
          <Marketplace 
            items={marketItems}
            userCash={cash}
            onInspect={handleInspectItem}
          />
        )}

        {phase === AppPhase.NEGOTIATING_BUY && activeItem && (
          <Negotiation 
            item={activeItem}
            mode="buying"
            opponentName={negotiationOpponent}
            limitPrice={negotiationLimit} // Lowest Seller will go
            initialOffer={negotiationStartPrice}
            onEndNegotiation={handleBuySuccess}
            onCancel={handleNegotiationFailure}
          />
        )}

        {phase === AppPhase.INVENTORY && (
          <Inventory 
            items={inventory}
            onListItem={handleListItem}
            onRespondToOffer={handleRespondToOffer}
          />
        )}

        {phase === AppPhase.NEGOTIATING_SELL && activeItem && (
          <Negotiation 
            item={activeItem}
            mode="selling"
            opponentName={negotiationOpponent}
            limitPrice={negotiationLimit} // Max buyer will pay
            initialOffer={negotiationStartPrice} // Buyer's lowball start
            initialMessage={negotiationInitialMessage}
            onEndNegotiation={handleSellSuccess}
            onCancel={handleNegotiationFailure}
          />
        )}
      </main>
    </div>
  );
}