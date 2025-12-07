import { GoogleGenAI, Type } from "@google/genai";
import { Message, MarketItem } from '../types';

const getClient = () => {
    // Falls back to a placeholder if env is missing to prevent crash during initial render before key check,
    // although the prompt instructions say assume valid key.
    const apiKey = process.env.API_KEY || 'MISSING_KEY'; 
    return new GoogleGenAI({ apiKey });
};

/**
 * Generates a response from a seller or buyer persona during negotiation.
 */
export const generateNegotiationResponse = async (
    role: 'seller' | 'buyer',
    item: MarketItem,
    history: Message[],
    currentOffer: number | null,
    opponentName: string,
    limitPrice: number // The floor (seller) or ceiling (buyer)
): Promise<{ text: string; newOffer?: number; dealAccepted: boolean; dealRejected: boolean }> => {
    
    const ai = getClient();
    
    // Construct the chat history for context
    const chatContext = history.map(m => `${m.sender === 'user' ? 'User' : role}: ${m.text}`).join('\n');
    
    let systemInstruction = "";
    
    if (role === 'seller') {
        systemInstruction = `You are ${opponentName}, selling a ${item.condition} ${item.name} on an online marketplace. 
        Your listed price is $${item.listedPrice}. You absolutely cannot go lower than $${limitPrice} (this is your hidden reserve price).
        The user is a potential buyer.
        
        Personality: Casual, responsive, typical marketplace seller.
        
        Rules:
        1.  Start by defending your price or offering a small discount. Do not drop to your lowest price immediately.
        2.  If the user offers >= $${limitPrice}, you CAN accept. If it's close to your listed price, accept immediately. If it's barely above your limit, maybe ask for $20 more once before accepting.
        3.  If the user offers < $${limitPrice}, reject it politely or counter-offer with something higher.
        4.  If the user's offer is ridiculously low (e.g. 50% of value), be annoyed or firm.
        5.  Keep responses short (1-2 sentences). Text message style.
        6.  To ACCEPT the deal: Your response MUST start with "[ACCEPT]".
        7.  To REJECT/WALK AWAY (if user won't budge): Your response MUST start with "[REJECT]".
        8.  If you propose a new number, just include it in the text like "$450".
        
        Current Offer on table: ${currentOffer ? `$${currentOffer}` : 'None'}.
        `;
    } else {
        // Role is Buyer
        systemInstruction = `You are ${opponentName}, interested in buying a used ${item.name}.
        The seller (User) has it listed for $${item.listedPrice}.
        Your absolute maximum budget is $${limitPrice}. You cannot pay more than this.
        
        Personality: Varies (could be polite, could be blunt, could be a student).
        
        Rules:
        1.  You want the best deal. Start lower than the asking price.
        2.  If the seller's price is <= $${limitPrice}, you CAN accept. If it's a steal, accept immediately with excitement.
        3.  If the seller asks for > $${limitPrice}, say it's out of your budget or counter with your max.
        4.  If the seller won't drop below your $${limitPrice} after 2-3 tries, you must walk away.
        5.  Keep responses short (1-2 sentences).
        6.  To ACCEPT the deal: Your response MUST start with "[ACCEPT]".
        7.  To REJECT/WALK AWAY: Your response MUST start with "[WALKAWAY]".
        
        Current Offer on table: ${currentOffer ? `$${currentOffer}` : 'None'}.
        `;
    }

    const prompt = `
    Context:
    ${chatContext}
    
    User just said: "${history[history.length - 1].text}"
    User's formal offer: ${currentOffer ? `$${currentOffer}` : 'None'}
    
    Respond as ${role}.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.8, // Slightly higher for variation
                maxOutputTokens: 150,
            }
        });

        let text = response.text;
        
        // Fallback if the AI returns empty text (e.g., safety filter block or hiccup)
        if (!text || text.trim().length === 0 || text === "...") {
            if (role === 'seller') {
                 // Smart fallback: Meet halfway between user offer (or lowball assumption) and listed price, but respecting limit
                 const base = currentOffer || (item.listedPrice * 0.7);
                 // Calculate midpoint
                 let counter = Math.floor((base + item.listedPrice) / 2);
                 // Ensure we don't go below our limit
                 counter = Math.max(limitPrice, counter);
                 
                 text = `I can do $${counter} at best.`;
            } else {
                 // Smart fallback: Offer slightly below max budget
                 const counter = Math.floor(limitPrice * 0.95);
                 text = `I can offer $${counter}. That's the best I can do.`;
            }
        }

        let dealAccepted = false;
        let dealRejected = false;
        let newOffer = undefined;

        if (text.includes("[ACCEPT]")) {
            dealAccepted = true;
        } else if (text.includes("[REJECT]") || text.includes("[WALKAWAY]")) {
            dealRejected = true;
        }

        // Expanded Heuristic to extract counter-offer
        const numberMatch = text.match(/\$?(\d{2,})/);
        if (numberMatch && !dealAccepted && !dealRejected) {
             const price = parseInt(numberMatch[1]);
             // Detect intent to offer/sell/buy at this price
             const offerRegex = /(how about|can do|take|offer|at|sell for|buy for|price|is|go for|down to|meet at|would you do)\s*\$?\d+/i;
             // Also checking if the number is the only thing or very prominent
             const isJustPrice = text.replace(/[^0-9]/g, '').length === text.trim().length;
             
             if (offerRegex.test(text) || isJustPrice) {
                 newOffer = price;
             }
        }

        return {
            text: text.replace(/\[ACCEPT\]|\[REJECT\]|\[WALKAWAY\]/g, "").trim(),
            newOffer,
            dealAccepted,
            dealRejected
        };

    } catch (error) {
        console.error("Negotiation Error", error);
        // Meaningful error fallbacks with numbers to keep it moving
        let fallbackText = "";
        if (role === 'seller') {
             const safePrice = Math.max(limitPrice, Math.floor(item.listedPrice * 0.9));
             fallbackText = `Connection is bad. I said I can do $${safePrice}.`;
        } else {
             const safePrice = Math.floor(limitPrice * 0.9);
             fallbackText = `Sorry, bad signal. I can offer $${safePrice}.`;
        }
            
        return { text: fallbackText, dealAccepted: false, dealRejected: false };
    }
};

/**
 * AI Agent Assistant: Analyzes the market value of an item.
 */
export const getMarketAnalysis = async (item: MarketItem): Promise<{ estimatedValue: number; advice: string }> => {
    const ai = getClient();
    
    const prompt = `Analyze this item for a flipper: ${item.name} (${item.condition}).
    Description: ${item.description}.
    Seller is asking: $${item.listedPrice}.
    
    Provide:
    1. A realistic estimated market resale value (number only).
    2. Brief advice (max 2 sentences) on whether this is a good flip opportunity and a recommended target buy price.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    estimatedValue: { type: Type.NUMBER },
                    advice: { type: Type.STRING }
                },
                required: ['estimatedValue', 'advice']
            }
        }
    });

    try {
         const result = JSON.parse(response.text);
         return result;
    } catch (e) {
        return { estimatedValue: item.realValue, advice: "Data unavailable. Proceed with caution based on condition." };
    }
};

/**
 * AI Agent Assistant: Generates a high-converting listing.
 */
export const generateListingContent = async (item: MarketItem): Promise<{ title: string; description: string; suggestedPrice: number }> => {
    const ai = getClient();
    
    const prompt = `Write a compelling sales listing for a used ${item.name}.
    Condition: ${item.condition}.
    Original Details: ${item.description}.
    
    The goal is to sell it for maximum profit on a local marketplace. 
    1. Write a catchy Title (max 50 chars).
    2. Write a persuasive Description highlighting features (invent reasonable ones for this model) - max 200 chars.
    3. Suggest a Listing Price slightly higher than market value ($${item.realValue}) to allow negotiation room.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    suggestedPrice: { type: Type.NUMBER }
                },
                required: ['title', 'description', 'suggestedPrice']
            }
        }
    });

    try {
        return JSON.parse(response.text);
    } catch (e) {
        return { title: item.name, description: item.description, suggestedPrice: item.realValue * 1.1 };
    }
};