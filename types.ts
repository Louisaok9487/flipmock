export enum AppPhase {
  MARKETPLACE = 'MARKETPLACE',
  NEGOTIATING_BUY = 'NEGOTIATING_BUY',
  INVENTORY = 'INVENTORY',
  LISTING_CREATION = 'LISTING_CREATION',
  NEGOTIATING_SELL = 'NEGOTIATING_SELL',
  SOLD_SUMMARY = 'SOLD_SUMMARY'
}

export interface MarketItem {
  id: string;
  name: string;
  description: string;
  condition: 'New' | 'Like New' | 'Good' | 'Fair' | 'Poor';
  listedPrice: number; // The seller's asking price
  realValue: number; // Hidden from user, used for AI logic
  lowestAcceptablePrice: number; // Hidden, lowest seller will go
  imageUrl: string;
  category: string;
}

export interface IncomingOffer {
  id: string;
  buyerName: string;
  buyerPersona: string;
  offerAmount: number;
  maxBudget: number;
  message: string;
  timestamp: Date;
}

export interface InventoryItem extends MarketItem {
  purchasePrice: number;
  listingPrice?: number;
  listingDescription?: string;
  isListed: boolean;
  activeOffer?: IncomingOffer; // The current potential buyer interacting with this item
}

export interface Message {
  id: string;
  sender: 'user' | 'opponent' | 'system';
  text: string;
  timestamp: Date;
  isOffer?: boolean;
  offerAmount?: number;
}

export interface NegotiationState {
  active: boolean;
  itemId: string;
  opponentName: string;
  messages: Message[];
  currentOffer: number | null;
  dealStatus: 'pending' | 'accepted' | 'rejected' | 'walked_away';
}

export interface PlayerStats {
  cash: number;
  reputation: number;
  itemsFlipped: number;
  totalProfit: number;
}