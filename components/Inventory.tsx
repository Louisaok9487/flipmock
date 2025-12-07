import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { Button } from './Button';
import { generateListingContent } from '../services/geminiService';

interface InventoryProps {
  items: InventoryItem[];
  onListItem: (item: InventoryItem, listingDetails: { price: number, description: string, title: string }) => void;
  onRespondToOffer: (item: InventoryItem) => void;
}

export const Inventory: React.FC<InventoryProps> = ({ items, onListItem, onRespondToOffer }) => {
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Listing Form State
  const [listingTitle, setListingTitle] = useState('');
  const [listingDesc, setListingDesc] = useState('');
  const [listingPrice, setListingPrice] = useState<number>(0);

  const handleSelect = (item: InventoryItem) => {
    // If it's already listed, we might want to edit or view offers, but for now only select unlisted to list
    if (item.isListed) return;

    setSelectedItem(item);
    setListingTitle(item.name);
    setListingDesc(item.description);
    setListingPrice(Math.round(item.purchasePrice * 1.3)); // Default markup
  };

  const handleAiGenerate = async () => {
    if (!selectedItem) return;
    setIsGenerating(true);
    const result = await generateListingContent(selectedItem);
    setListingTitle(result.title);
    setListingDesc(result.description);
    setListingPrice(result.suggestedPrice);
    setIsGenerating(false);
  };

  const handleSubmit = () => {
    if (selectedItem) {
      onListItem(selectedItem, {
        title: listingTitle,
        description: listingDesc,
        price: listingPrice
      });
      setSelectedItem(null);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col md:flex-row gap-6">
      {/* Left: Inventory Grid */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-slate-100 mb-6">Your Warehouse</h2>
        {items.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
            <p className="text-slate-400">Inventory is empty. Go buy items from the Marketplace!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map(item => (
              <div 
                key={item.id} 
                className={`group p-4 rounded-xl border transition-all flex flex-col sm:flex-row gap-4 relative overflow-hidden ${
                  selectedItem?.id === item.id 
                    ? 'bg-brand-900/20 border-brand-500 ring-1 ring-brand-500' 
                    : item.activeOffer 
                        ? 'bg-indigo-900/20 border-indigo-500/50 hover:border-indigo-400'
                        : 'bg-slate-800 border-slate-700 hover:border-slate-500'
                }`}
              >
                {/* Status Badges */}
                <div className="absolute top-0 right-0 p-4 flex gap-2">
                    {item.activeOffer && (
                        <span className="flex items-center gap-1 bg-red-500/90 text-white text-xs font-bold px-2 py-1 rounded shadow-lg animate-pulse">
                            <span>💬</span> New Inquiry
                        </span>
                    )}
                    {item.isListed && !item.activeOffer && (
                         <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-medium px-2 py-1 rounded">
                             Listed
                         </span>
                    )}
                </div>

                <div 
                    onClick={() => !item.isListed && handleSelect(item)}
                    className={`flex gap-4 flex-1 ${!item.isListed ? 'cursor-pointer' : ''}`}
                >
                    <img src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-lg bg-slate-900 shadow-md" />
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white truncate">{item.name}</h3>
                        
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
                            <span>Paid: <span className="text-slate-200">${item.purchasePrice}</span></span>
                            {item.listingPrice && <span>List: <span className="text-emerald-300">${item.listingPrice}</span></span>}
                            <span>Cond: {item.condition}</span>
                        </div>

                        {/* Action Area within Card */}
                        <div className="mt-3">
                             {!item.isListed ? (
                                 <span className="text-xs text-brand-400 font-medium group-hover:underline">Tap to list for sale &rarr;</span>
                             ) : item.activeOffer ? (
                                 <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700 mt-2">
                                     <div className="flex justify-between items-start mb-2">
                                         <div>
                                             <div className="text-xs text-slate-400">Message from <span className="text-indigo-300 font-bold">{item.activeOffer.buyerName}</span></div>
                                             <div className="text-sm text-slate-200 italic">"{item.activeOffer.message}"</div>
                                         </div>
                                     </div>
                                     <Button size="sm" variant="primary" onClick={() => onRespondToOffer(item)} className="w-full sm:w-auto">
                                         Reply & Negotiate
                                     </Button>
                                 </div>
                             ) : (
                                 <div className="text-xs text-slate-500 italic flex items-center gap-2">
                                     <span className="w-2 h-2 rounded-full bg-slate-600 animate-pulse"></span>
                                     Waiting for potential buyers...
                                 </div>
                             )}
                        </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Listing Editor (Overlay or Sidebar) */}
      {selectedItem && (
        <div className="w-full md:w-96 bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-2xl h-fit sticky top-6">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-xl font-bold text-white">List Item</h3>
             <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-white">&times;</button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Listing Title</label>
              <input 
                value={listingTitle}
                onChange={(e) => setListingTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white focus:border-brand-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
              <textarea 
                value={listingDesc}
                onChange={(e) => setListingDesc(e.target.value)}
                className="w-full h-32 bg-slate-900 border border-slate-600 rounded p-2 text-white text-sm focus:border-brand-500 focus:outline-none transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">List Price ($)</label>
              <input 
                type="number"
                value={listingPrice}
                onChange={(e) => setListingPrice(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white font-bold text-lg focus:border-brand-500 focus:outline-none"
              />
              <div className="flex justify-between text-xs mt-1">
                 <span className="text-slate-500">Paid: ${selectedItem.purchasePrice}</span>
                 <span className={listingPrice > selectedItem.purchasePrice ? "text-emerald-400" : "text-red-400"}>
                   Proj. Profit: ${listingPrice - selectedItem.purchasePrice}
                 </span>
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-3">
               <Button 
                 variant="secondary" 
                 onClick={handleAiGenerate} 
                 isLoading={isGenerating}
                 className="w-full relative overflow-hidden group"
               >
                 <span className="relative z-10 flex items-center justify-center gap-2">
                   <span className="group-hover:scale-110 transition-transform">✨</span> AI Auto-Fill
                 </span>
               </Button>
               
               <Button variant="primary" onClick={handleSubmit} className="w-full">
                 Post Listing
               </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};