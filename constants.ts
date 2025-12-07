import { MarketItem } from './types';

export const INITIAL_CASH = 2000;

export const MOCK_ITEMS: MarketItem[] = [
  {
    id: 'item-1',
    name: 'Breville Barista Express',
    category: 'Appliances',
    description: 'Espresso machine in good working order. Pressure gauge works. Includes portafilter and tamper. Minor scratches on the drip tray.',
    condition: 'Good',
    listedPrice: 450,
    realValue: 550,
    lowestAcceptablePrice: 380,
    imageUrl: 'https://images.unsplash.com/photo-1565453006698-a17d83dd9a8d?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-2',
    name: 'Fender Player Stratocaster',
    category: 'Musical Instruments',
    description: 'Sunburst finish. Maple neck. A few minor buckle scratches on the back but plays beautifully.',
    condition: 'Like New',
    listedPrice: 550,
    realValue: 650,
    lowestAcceptablePrice: 480,
    imageUrl: 'https://images.unsplash.com/photo-1550291623-679495229ad2?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-3',
    name: 'Herman Miller Aeron Chair',
    category: 'Furniture',
    description: 'Size B. Classic mesh office chair. Lumbar support included. Gas lift is strong. Armrests slightly worn.',
    condition: 'Fair',
    listedPrice: 300,
    realValue: 450,
    lowestAcceptablePrice: 250,
    imageUrl: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-4',
    name: 'Sony A7III Body',
    category: 'Electronics',
    description: 'Mirrorless camera body. Low shutter count (15k). Sensor is pristine. Comes with 2 batteries and charger.',
    condition: 'Good',
    listedPrice: 1200,
    realValue: 1400,
    lowestAcceptablePrice: 1100,
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-5',
    name: 'Le Creuset Dutch Oven (5.5qt)',
    category: 'Kitchen',
    description: 'Signature flame orange color. Enamel has some staining but no chips. Heavy and durable.',
    condition: 'Fair',
    listedPrice: 120,
    realValue: 200,
    lowestAcceptablePrice: 90,
    imageUrl: 'https://images.unsplash.com/photo-1585457223019-270cb462cbda?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-6',
    name: 'MacBook Air M1',
    category: 'Electronics',
    description: 'Space Gray, 2020 model. 256GB SSD. Tiny dent on the corner, screen is perfect.',
    condition: 'Good',
    listedPrice: 600,
    realValue: 700,
    lowestAcceptablePrice: 550,
    imageUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-7',
    name: 'Vintage Turntable',
    category: 'Audio',
    description: 'Direct drive. Needs a new needle but spins perfectly. Dust cover has scratches.',
    condition: 'Fair',
    listedPrice: 180,
    realValue: 250,
    lowestAcceptablePrice: 140,
    imageUrl: 'https://images.unsplash.com/photo-1603375836057-367ddc0e862a?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-8',
    name: 'DJI Mini 2 Drone',
    category: 'Electronics',
    description: 'Fly More Combo. Crashed once, replaced one propeller arm. Flies stable. Camera 4K.',
    condition: 'Good',
    listedPrice: 280,
    realValue: 350,
    lowestAcceptablePrice: 240,
    imageUrl: 'https://images.unsplash.com/photo-1579829366248-204fe8413f31?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-9',
    name: 'Road Bike',
    category: 'Sports',
    description: 'Aluminum frame with carbon fork. Needs new bar tape and a tune-up. Great starter bike.',
    condition: 'Good',
    listedPrice: 400,
    realValue: 600,
    lowestAcceptablePrice: 350,
    imageUrl: 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'item-10',
    name: 'Leather Biker Jacket',
    category: 'Clothing',
    description: 'Genuine leather, vintage style. Heavy duty zippers. Size L. Minimal wear.',
    condition: 'Like New',
    listedPrice: 150,
    realValue: 250,
    lowestAcceptablePrice: 120,
    imageUrl: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?q=80&w=800&auto=format&fit=crop'
  }
];

export const BUYER_PERSONAS = [
  "frugal student",
  "busy professional",
  "collector",
  "reseller",
  "parent",
  "hobbyist"
];

export const SELLER_NAMES = ["Dave", "Sarah", "Mike", "Elena", "Marcus", "Jen", "Lucas", "Priya"];
export const BUYER_NAMES = ["Alex", "Jordan", "Taylor", "Casey", "Riley", "Sam", "Morgan", "Quinn"];

interface ItemTemplate {
  name: string;
  category: string;
  description: string;
  baseValue: number;
  imageId: string;
}

const ITEM_TEMPLATES: ItemTemplate[] = [
  {
    name: 'Nintendo Switch OLED',
    category: 'Electronics',
    description: 'Handheld gaming console. Vibrant screen. Comes with dock and Joy-Cons.',
    baseValue: 300,
    imageId: '1678761432244-191b9d4d5e9d'
  },
  {
    name: 'Dyson V10 Vacuum',
    category: 'Appliances',
    description: 'Cordless vacuum cleaner. Powerful suction. Battery lasts about 40 mins.',
    baseValue: 350,
    imageId: '1558317374-a3545eca640e'
  },
  {
    name: 'Gibson Les Paul Studio',
    category: 'Musical Instruments',
    description: 'Classic electric guitar. Mahogany body. Warm tone. Includes soft case.',
    baseValue: 900,
    imageId: '1564186763535-ebb21ef5277f'
  },
  {
    name: 'Seiko SKX007 Diver Watch',
    category: 'Fashion',
    description: 'Automatic movement. ISO certified diver. Jubilee bracelet. Classic look.',
    baseValue: 250,
    imageId: '1619145639149-968b209e51c8'
  },
  {
    name: 'Air Jordan 1 High OG',
    category: 'Clothing',
    description: 'Classic colorway. Size 10. Lightly worn. No box.',
    baseValue: 180,
    imageId: '1513188732907-5f732b831cce'
  },
  {
    name: 'Canon AE-1 Program',
    category: 'Photography',
    description: '35mm film camera. Includes 50mm f/1.8 lens. Light meter works.',
    baseValue: 150,
    imageId: '1500634245200-e5245c7574ef'
  },
  {
    name: 'Bose QuietComfort 35 II',
    category: 'Electronics',
    description: 'Noise cancelling headphones. Silver. Ear pads recently replaced.',
    baseValue: 120,
    imageId: '1505740420928-5e560c06d30e'
  },
  {
    name: 'Gaggia Classic Pro',
    category: 'Appliances',
    description: 'Home espresso machine. Commercial steam wand. Brushed stainless steel.',
    baseValue: 400,
    imageId: '1594631252845-29fc4cc8cde9'
  },
  {
    name: 'Keychron K2 Keyboard',
    category: 'Electronics',
    description: 'Mechanical keyboard. Brown switches. RGB backlight. Bluetooth/Wired.',
    baseValue: 70,
    imageId: '1595225476474-87563907a212'
  },
  {
    name: 'Vintage Typewriter',
    category: 'Antiques',
    description: 'Smith Corona manual typewriter. All keys work. Needs new ribbon.',
    baseValue: 80,
    imageId: '1527668752968-14dc70a27c73'
  },
  {
    name: 'KitchenAid Artisan Mixer',
    category: 'Appliances',
    description: 'Tilt-head stand mixer. Empire Red. Includes bowl, beater, and hook.',
    baseValue: 280,
    imageId: '1594385208974-2e75f8d7bb48'
  },
  {
    name: 'Patagonia Fleece',
    category: 'Clothing',
    description: 'Vintage pattern snap-t fleece. Size M. Very warm and cozy.',
    baseValue: 60,
    imageId: '1616892523274-12349b1a5975'
  },
  {
    name: 'Dell 4K Monitor',
    category: 'Electronics',
    description: '27-inch 4K USB-C monitor. Great color accuracy. Adjustable stand.',
    baseValue: 300,
    imageId: '1527443224154-c4a3942d3acf'
  },
  {
    name: 'Yeti Cooler',
    category: 'Sports',
    description: 'Hard cooler. Indestructible. Keeps ice for days. Tan color.',
    baseValue: 200,
    imageId: '1623946244498-3164916a4c28'
  },
  {
    name: 'GoPro Hero',
    category: 'Electronics',
    description: 'Action camera. Waterproof. Comes with floaty handler and extra battery.',
    baseValue: 220,
    imageId: '1565715101975-38d389a94116'
  },
  {
    name: 'Marshall Stanmore',
    category: 'Audio',
    description: 'Bluetooth speaker. Classic amp look. Great bass and volume.',
    baseValue: 200,
    imageId: '1612450821612-4014902c3886'
  },
  {
    name: 'RayBan Aviators',
    category: 'Fashion',
    description: 'Classic gold frame with green lenses. Minor scratch on left lens.',
    baseValue: 90,
    imageId: '1572635196237-14b3f281503f'
  },
  {
    name: 'Fujifilm X100V',
    category: 'Photography',
    description: 'Premium compact camera. Silver. Film simulation modes are amazing.',
    baseValue: 1300,
    imageId: '1624823126760-b747306260a9'
  }
];

export const generateRandomMarketItem = (): MarketItem => {
  const template = ITEM_TEMPLATES[Math.floor(Math.random() * ITEM_TEMPLATES.length)];
  const rand = Math.random();
  
  let condition: MarketItem['condition'] = 'Good';
  let valueMultiplier = 1.0;
  
  if (rand > 0.85) { condition = 'New'; valueMultiplier = 1.25; }
  else if (rand > 0.65) { condition = 'Like New'; valueMultiplier = 1.15; }
  else if (rand > 0.35) { condition = 'Good'; valueMultiplier = 1.0; }
  else if (rand > 0.15) { condition = 'Fair'; valueMultiplier = 0.8; }
  else { condition = 'Poor'; valueMultiplier = 0.6; }

  const realValue = Math.round(template.baseValue * valueMultiplier);
  
  // Market price variation: usually listed slightly above or below real value
  const priceVariation = 0.85 + (Math.random() * 0.4); // 0.85 to 1.25
  const listedPrice = Math.round(realValue * priceVariation);
  
  // Lowest acceptable is usually a percentage of real value, depending on condition
  const lowestAcceptablePrice = Math.round(realValue * 0.75);

  return {
    id: `generated-${Date.now()}-${Math.floor(Math.random()*10000)}`,
    name: template.name,
    category: template.category,
    description: `${template.description} Condition is ${condition}.`,
    condition,
    listedPrice,
    realValue,
    lowestAcceptablePrice,
    imageUrl: `https://images.unsplash.com/photo-${template.imageId}?q=80&w=800&auto=format&fit=crop`
  };
};
