import React from 'react';
import { MarketItem } from '../types';
import { Button } from './Button';

interface MarketplaceProps {
  items: MarketItem[];
  onInspect: (item: MarketItem) => void;
  userCash: number;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ items, onInspect, userCash }) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://placehold.co/400x300/1e293b/475569?text=No+Image';
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-100">Live Marketplace</h2>
        <span className="text-slate-400 text-sm">Found {items.length} deals nearby</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 hover:border-brand-500 transition-all group">
            <div className="relative h-48 overflow-hidden bg-slate-900">
              <img 
                src={item.imageUrl} 
                alt={item.name} 
                onError={handleImageError}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-2 right-2 bg-slate-900/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                {item.category}
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-white leading-tight">{item.name}</h3>
                <span className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded ml-2 whitespace-nowrap">
                  {item.condition}
                </span>
              </div>
              
              <p className="text-slate-400 text-sm mb-4 line-clamp-2">{item.description}</p>
              
              <div className="flex justify-between items-center mt-4">
                <div className="text-emerald-400 font-bold text-xl">
                  ${item.listedPrice}
                </div>
                <Button 
                  onClick={() => onInspect(item)}
                  variant={userCash >= item.listedPrice * 0.5 ? "primary" : "outline"}
                  disabled={userCash < item.listedPrice * 0.1}
                >
                  Inspect & Buy
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};