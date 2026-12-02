import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/config.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const productsJsonPath = path.join(__dirname, '../data/products.json');

// Helper to load catalog
export const getCatalogProducts = async () => {
  try {
    if (isDbConnected()) {
      const dbProducts = await Product.find({}).sort({ no: 1 }).lean();
      if (dbProducts && dbProducts.length > 0) return dbProducts;
    }
  } catch (err) {
    console.warn('[AI Service] DB query fallback to local products.json:', err.message);
  }

  try {
    const raw = fs.readFileSync(productsJsonPath, 'utf-8').replace(/^\uFEFF/, '');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[AI Service] Could not read products.json:', err.message);
    return [];
  }
};

/**
 * High-Precision Semantic Natural Language Fireworks Engine
 * Evaluates user query across Sivakasi fireworks domain, intent scoring,
 * Tamil/Tanglish/English terminology, and dynamic catalog matching.
 */
export const runSemanticAiEngine = (query, catalog, cartInfo = {}) => {
  const q = (query || '').toLowerCase().trim();
  const totalCartCount = cartInfo.totalItemsCount || 0;
  const subtotal = cartInfo.subtotal || 0;

  // 1. GREETINGS & INTRO
  if (
    /^(hi|hello|hey|vanakkam|namaste|good morning|good evening|good afternoon|namaskaram|eppadi irukinga|who are you|help)\b/i.test(q) ||
    q === 'hi' || q === 'hello' || q === 'vanakkam'
  ) {
    return {
      reply: `Vanakkam! 🙏 Welcome to Sri Natchiyar Crackers (ஸ்ரீ நாச்சியார் பட்டாசு கடை), Sivakasi!\n\nI am your AI Personal Fireworks Shopping Advisor. I can help you with:\n• Finding perfect sparklers, flower pots, sky shots, or gift boxes\n• Festival recommendations for kids & families\n• Budget shopping (e.g. "crackers under ₹1000")\n• Direct factory wholesale prices (80% flat discount)\n• Transport delivery status across Tamil Nadu & India\n\nWhat are you planning for your celebration today?`,
      products: catalog.filter(p => [1, 46, 60, 95].includes(p.no)).slice(0, 4),
      actionType: 'link',
      actionText: 'Browse Full Catalogue →',
      actionUrl: '/products'
    };
  }

  // 2. KIDS & FAMILY SAFE FIREWORKS (குறைந்த சத்தம், வண்ண மத்தாப்பு)
  if (
    q.includes('kid') || q.includes('child') || q.includes('children') ||
    q.includes('baby') || q.includes('pasanga') || q.includes('chinna') ||
    q.includes('safe') || q.includes('family') || q.includes('smoke less') ||
    q.includes('smokeless') || q.includes('குழந்தை')
  ) {
    const kidsItems = catalog.filter(p =>
      p.category === 'fancy-kids' ||
      p.category === 'twinkling-pencils' ||
      p.category === 'sparklers' ||
      (p.name && /pencil|drone|peacock|siren|sparkler|pot/i.test(p.name))
    );

    return {
      reply: `🌟 Safe & Magical Crackers for Children & Families:\n\nFor kids, we highly recommend our low-smoke electric sparklers, colorful ground chakkars, and fancy visual novelty items (like color whistles, cartoon pencils, and flower pots) with safe ignition fuse:`,
      products: kidsItems.slice(0, 4),
      actionType: 'link',
      actionText: 'Explore Kids & Fancy Collection →',
      actionUrl: '/products?category=fancy-kids'
    };
  }

  // 3. SPARKLERS (மத்தாப்பு / கம்பி மத்தாப்பு)
  if (
    q.includes('sparkle') || q.includes('sparkler') || q.includes('sparkles') ||
    q.includes('mathapu') || q.includes('kambi') || q.includes('electric sparkler') ||
    q.includes('மத்தாப்பு')
  ) {
    const sparklers = catalog.filter(p => p.category === 'sparklers');
    return {
      reply: `✨ Authentic Sivakasi Sparklers (மத்தாப்பு) with 80% Direct Factory Discount:\n\nManufactured with high-grade barium-free glittering chemicals for continuous, golden, crackling, and multi-color sparks. Safe for hands with cool handles:`,
      products: sparklers.slice(0, 4),
      actionType: 'link',
      actionText: `View all ${sparklers.length} Sparkler Varieties →`,
      actionUrl: '/products?category=sparklers'
    };
  }

  // 4. FLOWER POTS & FOUNTAINS (பூந்தொட்டி / கலர் பவுண்டன்)
  if (
    q.includes('flower pot') || q.includes('flowerpot') || q.includes('pot') ||
    q.includes('pots') || q.includes('fountain') || q.includes('ashok') ||
    q.includes('பூந்தொட்டி')
  ) {
    const pots = catalog.filter(p => p.category === 'flower-pots');
    return {
      reply: `🌋 Majestic Flower Pots & Fountains (பூந்தொட்டி) from Sivakasi:\n\nThick, dense showers of golden, silver, tri-color, and crackling fountain sprays shooting up to 15-25 feet:`,
      products: pots.slice(0, 4),
      actionType: 'link',
      actionText: 'View Flower Pots Range →',
      actionUrl: '/products?category=flower-pots'
    };
  }

  // 5. AERIAL SKY SHOTS & MULTISHOTS (வானவெடி / ஸ்கை ஷாட்ஸ்)
  if (
    q.includes('aerial') || q.includes('sky shot') || q.includes('skyshot') ||
    q.includes('multishot') || q.includes('multi shot') || q.includes('shot') ||
    q.includes('shots') || q.includes('night display') || q.includes('வானவெடி')
  ) {
    const shots = catalog.filter(p => p.category === 'shots-set-outs');
    return {
      reply: `🎆 Spectacular Aerial Sky Shots (வானவெடி):\n\nSingle ignition sends continuous aerial shells booming into the night sky, bursting into glittering palm trees, brocade crowns, crackling willows, and chrysanthemums:`,
      products: shots.slice(0, 4),
      actionType: 'link',
      actionText: `Explore all ${shots.length} Sky Shot Varieties →`,
      actionUrl: '/products?category=shots-set-outs'
    };
  }

  // 6. GROUND CHAKKARS (தரை சக்கரம்)
  if (
    q.includes('chakkar') || q.includes('chakkars') || q.includes('wheel') ||
    q.includes('sakkaram') || q.includes('vishnu') || q.includes('சக்கரம்')
  ) {
    const chakkars = catalog.filter(p =>
      p.category === 'chorsa-kurvi' && /chakkar|wheel|chorsa/i.test(p.name)
    );
    const fallbackChakkars = chakkars.length > 0 ? chakkars : catalog.filter(p => p.category === 'chorsa-kurvi');

    return {
      reply: `🌀 High-Speed Spinning Ground Chakkars (தரை சக்கரம்):\n\nFast-spinning concentric rings of brilliant silver and golden sparks with long spin duration:`,
      products: fallbackChakkars.slice(0, 4),
      actionType: 'link',
      actionText: 'View Ground Chakkars Varieties →',
      actionUrl: '/products?category=chorsa-kurvi'
    };
  }

  // 7. SOUND CRACKERS, BIJLI & BOMBS (சத்தம், வெடி, சரவெடி)
  if (
    q.includes('sound') || q.includes('loud') || q.includes('satham') ||
    q.includes('bomb') || q.includes('bombs') || q.includes('thunder') ||
    q.includes('hydro') || q.includes('bijili') || q.includes('saravedi') ||
    q.includes('wala') || q.includes('titanic') || q.includes('வெடி') || q.includes('சத்தம்')
  ) {
    const soundCrackers = catalog.filter(p =>
      p.category === 'bijli-sound' ||
      p.category === 'bombs-rockets' ||
      p.category === 'single-sound'
    );

    return {
      reply: `💥 Sivakasi Powerful Sound Crackers & Bombs (சரவெடி & அதிரடி வெடி):\n\nRhythmic paper-wrapped crackles and deep thunder booms made strictly according to government decibel safety limits:`,
      products: soundCrackers.slice(0, 4),
      actionType: 'link',
      actionText: 'Explore Sound & Bombs Collection →',
      actionUrl: '/products?category=bijli-sound'
    };
  }

  // 8. GIFT BOXES & COMBOS (கிப்ட் பாக்ஸ் / குடும்ப பேக்)
  if (
    q.includes('gift') || q.includes('box') || q.includes('combo') ||
    q.includes('hamper') || q.includes('maharaja') || q.includes('family pack') ||
    q.includes('கிப்ட்')
  ) {
    const giftBoxes = catalog.filter(p => p.category === 'gift-boxes');
    return {
      reply: `🎁 Sri Natchiyar Maharaja Gift Boxes & Combos:\n\nOur pre-curated festive assortment boxes contain an all-in-one mix of sparklers, flower pots, chakkars, fancy novelties, and sound crackers. Packed in rigid luxury gift packaging with 80% discount:`,
      products: giftBoxes.slice(0, 4),
      actionType: 'link',
      actionText: 'View All Gift Boxes & Hampers →',
      actionUrl: '/products?category=gift-boxes'
    };
  }

  // 9. BUDGET / PRICE CONSTRAINTS (e.g. "under 1000", "under 500", "budget 2000", "cheap")
  const budgetMatch = q.match(/under\s*₹?\s*(\d+)/i) ||
                      q.match(/below\s*₹?\s*(\d+)/i) ||
                      q.match(/less\s*than\s*₹?\s*(\d+)/i) ||
                      q.match(/budget\s*₹?\s*(\d+)/i) ||
                      q.match(/within\s*₹?\s*(\d+)/i);

  if (budgetMatch) {
    const maxBudget = parseInt(budgetMatch[1], 10);
    const budgetProducts = catalog
      .filter(p => p.price <= maxBudget)
      .sort((a, b) => b.price - a.price);

    if (budgetProducts.length > 0) {
      return {
        reply: `🏷️ Best-Selling Fireworks Under ₹${maxBudget} (Factory Direct with 80% Flat Discount):\n\nHere are top customer-rated varieties that fit perfectly within your ₹${maxBudget} budget:`,
        products: budgetProducts.slice(0, 4),
        actionType: 'link',
        actionText: 'View All Budget Friendly Items →',
        actionUrl: '/products'
      };
    }
  }

  // 10. FESTIVALS & OCCASIONS (தீபாவளி, புத்தாண்டு, திருமணம், கோவில் திருவிழா)
  if (
    q.includes('diwali') || q.includes('deepavali') || q.includes('new year') ||
    q.includes('pongal') || q.includes('wedding') || q.includes('marriage') ||
    q.includes('temple') || q.includes('thiruvizha') || q.includes('kalyanam') ||
    q.includes('தீபாவளி')
  ) {
    const festivalPicks = catalog.filter(p => [1, 46, 60, 95].includes(p.no));
    return {
      reply: `🎉 Festive & Celebration Recommendations:\n\nFor major celebrations like Diwali, Weddings, and Temple Festivals, we recommend starting with an assortment of:\n1. 15cm/30cm Color Sparklers for guests\n2. Deluxe & Ashoka Flower Pots for evening grandeur\n3. 12-Shot or 30-Shot Aerial Multishots for night sky illumination\n4. Red Bijili / Chorsa for celebratory pooja beats\n\nCheck out these top festival picks:`,
      products: festivalPicks.length > 0 ? festivalPicks : catalog.slice(0, 4),
      actionType: 'link',
      actionText: 'Open 2026 Price List →',
      actionUrl: '/products'
    };
  }

  // 11. MINIMUM ORDER POLICY (குறைந்தபட்ச ஆர்டர்)
  if (q.includes('min') || q.includes('minimum') || q.includes('limit') || q.includes('rule')) {
    return {
      reply: `📦 Minimum Dispatch Order Policy:\n\n• Minimum Order: ₹3,000\n• Why? Commercial explosive and PESO safety rules require licensed hazardous transport vehicle dispatch from our Sivakasi factory.\n• Free Delivery Offer: Orders over ₹3,000 get Free City Transport Hub Delivery across all Tamil Nadu hubs!`,
      actionType: 'link',
      actionText: 'Start Ordering Fireworks →',
      actionUrl: '/products'
    };
  }

  // 12. 80% DISCOUNT / WHOLESALE PRICING (80% நேரடி தள்ளுபடி)
  if (
    q.includes('discount') || q.includes('wholesale') || q.includes('offer') ||
    q.includes('rate') || q.includes('why so cheap') || q.includes('percentage') ||
    q.includes('தள்ளுபடி')
  ) {
    return {
      reply: `💰 Flat 80% Sivakasi Direct Factory Discount:\n\nSri Natchiyar Crackers operates directly from the manufacturing hub of Sivakasi (சிவகாசி நேரடி விற்பனை). We eliminate distributors, regional wholesalers, and retail markups, passing 100% factory savings straight to you with fresh 2026 stock!`,
      actionType: 'link',
      actionText: 'Check Wholesale Catalogue →',
      actionUrl: '/products'
    };
  }

  // 13. DELIVERY, SHIPPING & TRANSPORT HUBS (டெலிவரி விவரங்கள்)
  if (
    q.includes('delivery') || q.includes('transport') || q.includes('shipping') ||
    q.includes('chennai') || q.includes('madurai') || q.includes('coimbatore') ||
    q.includes('trichy') || q.includes('salem') || q.includes('tirunelveli') ||
    q.includes('bangalore') || q.includes('lr') || q.includes('tracking') ||
    q.includes('how many days') || q.includes('parcel')
  ) {
    return {
      reply: `🚚 Fast Licensed Transport Delivery Across Tamil Nadu & Pan-India:\n\n• Delivery Time: 2 to 4 working days from Sivakasi factory dispatch.\n• Major Hubs: Chennai, Madurai, Coimbatore, Trichy, Salem, Tirunelveli, Erode, Tiruppur, Vellore, Bangalore, etc.\n• How it works: As soon as your parcel is handed over to the transport agency, we send the LR Tracking Docket Copy on WhatsApp for easy collection at your nearest city transport godown.`,
      actionType: 'link',
      actionText: 'Transport & Logistics Details →',
      actionUrl: '/wholesale'
    };
  }

  // 14. PESO GREEN CRACKER SAFETY & LEGALITY (பசுமை பட்டாசு)
  if (
    q.includes('legal') || q.includes('peso') || q.includes('green') ||
    q.includes('safe') || q.includes('court') || q.includes('original') ||
    q.includes('qr') || q.includes('green cracker')
  ) {
    return {
      reply: `🌿 100% Legal PESO Green Crackers:\n\nAll Sri Natchiyar Crackers are manufactured in strict compliance with the Supreme Court of India and Petroleum & Explosives Safety Organization (PESO) regulations. Each box has CSIR-NEERI Green Cracker QR codes ensuring 30% reduced particulate emissions, no banned barium salts, and safe formulation.`,
      actionType: 'info'
    };
  }

  // 15. CART & ORDER TOTAL INQUIRY
  if (q.includes('cart') || q.includes('my order') || q.includes('item total') || q.includes('how much in cart')) {
    if (totalCartCount === 0) {
      return {
        reply: `🛒 Your cart is currently empty!\n\nYou can click the [+ Add] button on any product card in this chat or explore our catalogue to begin your booking.`,
        actionType: 'link',
        actionText: 'Explore Fireworks Catalogue →',
        actionUrl: '/products'
      };
    }
    return {
      reply: `🛒 Current Cart Status:\n• Total Items: ${totalCartCount}\n• Current Value: ₹${subtotal.toLocaleString('en-IN')}\n\n${
        subtotal >= 3000
          ? '✅ Minimum order requirement qualified! Ready for checkout and transport booking.'
          : `⚠️ Minimum order is ₹3,000 (Add ₹${(3000 - subtotal).toLocaleString('en-IN')} more to unlock transport dispatch).`
      }`,
      actionType: 'link',
      actionText: 'Proceed to Checkout →',
      actionUrl: '/checkout'
    };
  }

  // 16. DIRECT SIVAKASI DESK CONTACT / CALL / WHATSAPP
  if (
    q.includes('call') || q.includes('phone') || q.includes('number') ||
    q.includes('whatsapp') || q.includes('human') || q.includes('agent') ||
    q.includes('talk') || q.includes('owner') || q.includes('contact')
  ) {
    return {
      reply: `📞 Sri Natchiyar Sivakasi Customer Support Desk:\n\n• Direct Phone Desk: 99941 00905 / 94427 01264 / 93637 79531\n• WhatsApp Desk: +91 99941 00905\n• Address: Sivakasi Main Road, Virudhunagar District, Tamil Nadu - 626123.\n\nOur team is available daily from 9:00 AM to 9:00 PM for festival orders and custom corporate bookings!`,
      actionType: 'whatsapp',
      actionUrl: 'https://wa.me/919994100905?text=Hello%20Sri%20Natchiyar%20Crackers%2C%20I%20have%20an%20enquiry'
    };
  }

  // 17. SPECIFIC MATCH SEARCH FALLBACK
  const matchingProducts = catalog.filter(p => {
    const nameMatch = p.name && p.name.toLowerCase().includes(q);
    const catMatch = p.categoryName && p.categoryName.toLowerCase().includes(q);
    const descMatch = p.description && p.description.toLowerCase().includes(q);
    return nameMatch || catMatch || descMatch;
  });

  if (matchingProducts.length > 0 && q.length >= 3) {
    return {
      reply: `🔍 Here are ${matchingProducts.length} certified fireworks matching "${query}" from our 2026 Sivakasi inventory (all with flat 80% discount):`,
      products: matchingProducts.slice(0, 4),
      actionType: 'link',
      actionText: 'View All Matches in Catalogue →',
      actionUrl: '/products'
    };
  }

  // 18. INTELLIGENT DEFAULT FALLBACK
  return {
    reply: `Thank you for your question! As your Sivakasi Fireworks Advisor, I can help you find any crackers, recommend festival packs, calculate orders with 80% discount, or coordinate transport delivery.\n\nTry asking me:\n• "Suggest crackers for kids under 1000"\n• "Show me loud bombs and sound crackers"\n• "Sparklers varieties and prices"\n• "Minimum order and delivery to Chennai"\n• "Maharaja Gift Box details"`,
    products: catalog.filter(p => [1, 46, 60, 95].includes(p.no)).slice(0, 4),
    actionType: 'link',
    actionText: 'Browse Full 2026 Catalogue →',
    actionUrl: '/products'
  };
};

const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-latest'
];

const parseGeminiJson = (rawText) => {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
};

const callGeminiWithFallback = async (apiKey, requestBody) => {
  let lastError = null;
  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        }
      );

      if (response.ok) {
        const data = await response.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidateText) {
          return { model, parsed: parseGeminiJson(candidateText) };
        }
        lastError = `Empty response from ${model}`;
      } else {
        const errText = await response.text();
        lastError = `${response.status} (${model}): ${errText}`;
      }
    } catch (err) {
      lastError = `${model}: ${err.message}`;
    } finally {
      clearTimeout(timeoutId);
    }
  }
  throw new Error(lastError || 'All Gemini models failed');
};

/**
 * Main AI Chat Processor
 * Evaluates request with Google Gemini API when GEMINI_API_KEY is available,
 * with seamless fallback to the local Semantic Fireworks Engine.
 */
export const processAiChat = async ({ message, history = [], cartInfo = {} }) => {
  const catalog = await getCatalogProducts();
  const apiKey = process.env.GEMINI_API_KEY || config.geminiApiKey || '';

  // Mode 1: Real Generative AI via Google Gemini
  if (apiKey && apiKey.trim() !== '') {
    try {
      const catalogSummary = catalog
        .map(p => `#${p.no}: ${p.name} | ${p.categoryName} | ${p.packSize || '1 Box'} | Price ₹${p.price} (MRP ₹${p.mrp})${p.availability === 'In Stock' ? '' : ' [Out of Stock]'}`)
        .join('\n');

      const totalCartCount = cartInfo.totalItemsCount || 0;
      const subtotal = cartInfo.subtotal || 0;

      const systemPrompt = `You are "Sri Natchiyar AI", the senior fireworks shopping advisor for Sri Natchiyar Crackers (ஸ்ரீ நாச்சியார் பட்டாசு கடை), Sivakasi, Tamil Nadu.

Store Facts & Policies:
1. Direct Sivakasi Factory Wholesale with flat 80% discount on 2026 fresh stock.
2. Minimum order is ₹3,000 for licensed chemical transport dispatch from Sivakasi. Free Transport Hub delivery in Tamil Nadu for orders ₹3,000+.
3. Deliveries take 2 to 4 days via licensed parcel transport godowns across Tamil Nadu (Chennai, Madurai, Coimbatore, Trichy, Salem, Tirunelveli, Erode, Vellore, etc.) and Pan-India. Tracking LR provided.
4. 100% legal PESO Green Crackers with CSIR-NEERI QR codes.
5. Phones: 99941 00905 / 94427 01264 / 93637 79531. WhatsApp: +91 99941 00905.
6. Customer Cart Status: ${totalCartCount} items, Subtotal ₹${subtotal}.

Live Catalog (${catalog.length} items):
${catalogSummary}

Guidelines:
- Tone: Warm, respectful, authentic Indian festive advisor. Use polite greetings (Vanakkam / Deepavali greetings).
- Languages: Answer fluently in the customer's language (English, Tamil தமிழ், or Tanglish).
- Only recommend products that exist in the Live Catalog above and are In Stock. Mention the exact S.No and discounted price (e.g., S.No 1: 7 CM Electric at ₹10, S.No 46: Flower Pot Big at ₹75).
- Include up to 4 most relevant S.No integers in "recommendedProductNos" when recommending products, or [] when not needed.
- For "actionType": use "link" with "actionUrl" like "/products", "/products?category=sparklers", or "/checkout" when recommending products; use "whatsapp" with "https://wa.me/919994100905" or "call" only when the user asks to contact support.
- You MUST respond strictly in valid JSON format matching this schema:
{
  "reply": "Your friendly, comprehensive advice string here...",
  "recommendedProductNos": [1, 2, 46],
  "actionType": "link" | "call" | "whatsapp" | "info",
  "actionText": "Optional button text",
  "actionUrl": "Optional relative or absolute link"
}`;

      // Convert conversation history to Gemini format
      const contents = [];
      if (Array.isArray(history)) {
        for (const item of history.slice(-6)) {
          const text = item.content || item.text || '';
          if (text) {
            contents.push({
              role: item.role === 'assistant' || item.role === 'model' ? 'model' : 'user',
              parts: [{ text }]
            });
          }
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const { model, parsed } = await callGeminiWithFallback(apiKey, {
        contents,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1500,
          responseMimeType: 'application/json'
        }
      });

      const recNos = Array.isArray(parsed.recommendedProductNos)
        ? parsed.recommendedProductNos.map(Number)
        : [];
      const matchedProducts = catalog.filter(p => recNos.includes(p.no)).slice(0, 4);

      return {
        success: true,
        aiEngine: `Google Gemini (${model})`,
        reply: parsed.reply,
        products: matchedProducts,
        actionType: parsed.actionType || 'link',
        actionText: parsed.actionText || 'Browse Catalogue →',
        actionUrl: parsed.actionUrl || '/products'
      };
    } catch (geminiErr) {
      console.warn('[Gemini API Error] Falling back to Semantic Engine:', geminiErr.message);
    }
  }

  // Mode 2: High-Precision Semantic Natural Language Fireworks Engine
  const result = runSemanticAiEngine(message, catalog, cartInfo);
  return {
    success: true,
    aiEngine: 'Sri Natchiyar Semantic AI Engine',
    ...result
  };
};

export default {
  getCatalogProducts,
  runSemanticAiEngine,
  processAiChat
};
