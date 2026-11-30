import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  X,
  Send,
  Phone,
  RotateCcw,
  ShoppingBag,
  Truck,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Check,
  Plus,
  Flame,
  Gift,
  Smile,
  Tag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { products } from '../data/products';
import apiService from '../services/api';

const STORE_PHONE = '9994100905';
const STORE_PHONE_2 = '9442701264';
const STORE_PHONE_3 = '9363779531';
const WHATSAPP_NUMBER = '919994100905';

// 2x2 Hero Action Cards (Matching user's reference image layout)
const HERO_PROMPTS = [
  {
    id: 'sparklers',
    label: 'Find ideal sparklers',
    query: 'Show me sparklers varieties',
    icon: Sparkles
  },
  {
    id: 'flower_pots',
    label: 'Flower pots & fountains',
    query: 'Show me flower pots and fountains',
    icon: Flame
  },
  {
    id: 'aerial_shots',
    label: 'Aerial night sky shots',
    query: 'Show me aerial sky shots',
    icon: Sparkles
  },
  {
    id: 'gift_boxes',
    label: 'Maharaja gift boxes',
    query: 'Tell me about Maharaja Gift Boxes',
    icon: Gift
  }
];

// Quick suggestion chips
const QUICK_CHIPS = [
  { id: 'kids', label: '👶 Safe for Kids', query: 'What crackers are safe for kids?' },
  { id: 'budget', label: '🏷️ Under ₹1000 Deals', query: 'Show crackers under 1000 rs' },
  { id: 'sound', label: '💥 Loud Sound Crackers', query: 'Show me loud sound crackers and bombs' },
  { id: 'delivery', label: '🚚 Delivery & Min Order', query: 'Minimum order and delivery locations' },
  { id: 'call', label: '📞 Call Sivakasi Desk', query: 'Contact phone numbers' }
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'bot',
    text: 'Vanakkam! 🙏 Welcome to Sri Natchiyar Crackers (ஸ்ரீ நாச்சியார் பட்டாசு கடை), Sivakasi! How can I assist you with your festival celebration or wholesale booking today?',
    time: 'Just now'
  }
];

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [addedItemIds, setAddedItemIds] = useState({});
  const messagesEndRef = useRef(null);

  const { addToCart, cartItems, totalItemsCount, subtotal, minOrderAmount, getWhatsAppOrderMessage } = useCart();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setHasUnread(false);
    }
  }, [messages, isOpen, isTyping]);

  // Handle Add to Cart from within Chat
  const handleAddProductToCart = (product) => {
    const standardized = {
      ...product,
      id: product.id || String(product._id),
      no: product.no || product.code || 1,
      price: product.price ?? product.displayPrice,
      mrp: product.mrp,
      packSize: product.packSize || product.pieceCount || '1 Pack'
    };
    addToCart(standardized, 1);
    const key = standardized.id;
    setAddedItemIds(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setAddedItemIds(prev => ({ ...prev, [key]: false }));
    }, 2500);
  };

  // Intelligent Personal Shopping Assistant Search & Reply Generator
  const generateBotReply = (query) => {
    const q = query.toLowerCase().trim();

    // ---------------------------------------------------------
    // 0. GREETINGS & INTRO
    // ---------------------------------------------------------
    if (
      /^(hi|hello|hey|vanakkam|namaste|good morning|good evening|good afternoon|namaskaram|who are you|eppadi irukinga)\b/i.test(q) ||
      q === 'hi' || q === 'hello' || q === 'vanakkam'
    ) {
      return {
        text: 'Vanakkam! 🙏 Welcome to Sri Natchiyar Crackers (ஸ்ரீ நாச்சியார் பட்டாசு கடை), Sivakasi!\n\nI am your AI Personal Fireworks Shopping Assistant. I can help you with:\n• Finding sparklers, flower pots, sky shots, or gift boxes\n• Safe festival packs for kids & families\n• Budget calculations (e.g. "crackers under 1000")\n• Direct wholesale orders (80% flat discount)\n• Transport delivery across Tamil Nadu & India\n\nHow can I help you light up your celebration today?',
        products: products.filter(p => [1, 20, 27, 95].includes(p.no)).slice(0, 4),
        actionType: 'link',
        actionText: 'Browse Full Catalogue →',
        actionUrl: '/products'
      };
    }

    // ---------------------------------------------------------
    // 0.1 FESTIVALS & OCCASIONS (தீபாவளி, புத்தாண்டு, திருமணம், கோவில் திருவிழா)
    // ---------------------------------------------------------
    if (
      q.includes('diwali') || q.includes('deepavali') || q.includes('marriage') ||
      q.includes('wedding') || q.includes('kalyanam') || q.includes('new year') ||
      q.includes('pongal') || q.includes('temple') || q.includes('thiruvizha') ||
      q.includes('தீபாவளி')
    ) {
      return {
        text: '🎉 Grand Festival & Celebration Recommendations:\n\nFor major occasions like Diwali, Weddings, and Temple festivals, our top recommendations are:\n• 15cm & 30cm Sparklers for all family members\n• Ashoka & Deluxe Flower Pots for grand courtyards\n• 12-Shot & 30-Shot Aerial Multishots for night sky display\n• Red Bijili / Chorsa for celebratory rhythms\n\nHere are popular festival favorites:',
        products: products.filter(p => [20, 27, 47, 95].includes(p.no)),
        actionType: 'link',
        actionText: 'Open 2026 Price List →',
        actionUrl: '/products'
      };
    }

    // ---------------------------------------------------------
    // 1. SPARKLERS (மத்தாப்பு)
    // ---------------------------------------------------------
    if (
      q.includes('sparkle') ||
      q.includes('sparkler') ||
      q.includes('sparkles') ||
      q.includes('sparklers') ||
      q.includes('மத்தாப்பு') ||
      q.includes('kambi') ||
      q.includes('electric') ||
      q === 'sparklers'
    ) {
      const sparklersList = products.filter(p => p.category === 'sparklers');
      return {
        text: '✨ Here are our top certified Sivakasi Sparklers (மத்தாப்பு)! Handcrafted with safe, long-lasting golden and multi-color glittering sparks at flat 80% factory discount:',
        products: sparklersList.slice(0, 4),
        actionType: 'link',
        actionText: `View all ${sparklersList.length} Sparklers Varieties →`,
        actionUrl: '/products?category=sparklers'
      };
    }

    // ---------------------------------------------------------
    // 2. FLOWER POTS / FOUNTAINS (பூந்தொட்டி / பூசட்டி)
    // ---------------------------------------------------------
    if (
      q.includes('pot') ||
      q.includes('pots') ||
      q.includes('flower pot') ||
      q.includes('flowerpot') ||
      q.includes('flower pots') ||
      q.includes('ashok') ||
      q.includes('ashoka') ||
      q.includes('பூந்தொட்டி') ||
      q.includes('பூசட்டி') ||
      q.includes('fountain') ||
      q === 'flower_pots'
    ) {
      const potsList = products.filter(
        p => p.category === 'flower-pots' || p.name.toLowerCase().includes('flower pot') || p.name.toLowerCase().includes('ashok')
      );
      return {
        text: '🌋 Here are our spectacular Volcanic Flower Pots & Ashok Fountains (பூந்தொட்டி)! Glittering golden, silver, and color-changing showers reaching up to 15-20 feet:',
        products: potsList.slice(0, 4),
        actionType: 'link',
        actionText: 'Explore Flower Pots & Tins Collection →',
        actionUrl: '/products?category=flower-pots'
      };
    }

    // ---------------------------------------------------------
    // 3. GROUND CHAKKARS / WHEELS (தரை சக்கரம்)
    // ---------------------------------------------------------
    if (
      q.includes('chakkar') ||
      q.includes('chakkars') ||
      q.includes('wheel') ||
      q.includes('wheels') ||
      q.includes('chakra') ||
      q.includes('vishnu') ||
      q.includes('சக்கரம்') ||
      q.includes('தரை சக்கரம்') ||
      q.includes('spinner') ||
      q === 'chakkars'
    ) {
      const chakkarsList = products.filter(
        p => p.name.toLowerCase().includes('chakkar') || p.name.toLowerCase().includes('wheel') || p.name.toLowerCase().includes('vishnu')
      );
      return {
        text: '🌀 Here are our vibrant spinning Ground Chakkars & Vishnu Wheels (தரை சக்கரம்)! High-speed smooth rotation with brilliant circular fire rings:',
        products: chakkarsList.slice(0, 4),
        actionType: 'link',
        actionText: 'Explore Ground Fireworks →',
        actionUrl: '/products?category=chorsa-kurvi'
      };
    }

    // ---------------------------------------------------------
    // 4. ROCKETS & BOMBS (ராக்கெட் & வெடி)
    // ---------------------------------------------------------
    if (
      q.includes('rocket') ||
      q.includes('rockets') ||
      q.includes('bomb') ||
      q.includes('bombs') ||
      q.includes('thunder') ||
      q.includes('hydro') ||
      q.includes('ராக்கெட்') ||
      q.includes('வெடி') ||
      q.includes('atom')
    ) {
      const rocketsList = products.filter(
        p => p.category === 'bombs-rockets' || p.name.toLowerCase().includes('rocket') || p.name.toLowerCase().includes('bomb')
      );
      return {
        text: '🚀 Here are our whistling Sky Rockets and high-impact Thunder Bombs (ராக்கெட் & வெடி)! Rapid vertical ascension with intense acoustic bursts:',
        products: rocketsList.slice(0, 4),
        actionType: 'link',
        actionText: 'Explore Bombs & Rockets →',
        actionUrl: '/products?category=bombs-rockets'
      };
    }

    // ---------------------------------------------------------
    // 5. AERIAL SHOTS & MULTISHOTS (வானவெடி / வானவேடிக்கை)
    // ---------------------------------------------------------
    if (
      q.includes('shot') ||
      q.includes('shots') ||
      q.includes('aerial') ||
      q.includes('sky shot') ||
      q.includes('multishot') ||
      q.includes('cake') ||
      q.includes('set out') ||
      q.includes('12 shot') ||
      q.includes('30 shot') ||
      q.includes('60 shot') ||
      q.includes('120 shot') ||
      q.includes('வானவெடி') ||
      q.includes('வானவேடிக்கை') ||
      q === 'aerial_shots'
    ) {
      const shotsList = products.filter(p => p.category === 'shots-set-outs');
      return {
        text: '🎆 Here are our grand Multi-Shot Aerial Cakes (வானவெடி)! Automatic sequential sky bursts showering palm breaks, crackling willows, and vibrant colors:',
        products: shotsList.slice(0, 4),
        actionType: 'link',
        actionText: `Explore all ${shotsList.length} Aerial Multishots →`,
        actionUrl: '/products?category=shots-set-outs'
      };
    }

    // ---------------------------------------------------------
    // 6. GIFT BOXES & COMBOS (கிப்ட் பாக்ஸ்)
    // ---------------------------------------------------------
    if (
      q.includes('gift') ||
      q.includes('box') ||
      q.includes('combo') ||
      q.includes('hamper') ||
      q.includes('maharaja') ||
      q.includes('family pack') ||
      q.includes('pack') ||
      q.includes('கிப்ட்') ||
      q.includes('பாக்ஸ்') ||
      q === 'gift_boxes'
    ) {
      const giftBoxes = products.filter(p => p.category === 'gift-boxes');
      return {
        text: '🎁 Here are our luxury Maharaja Diwali Gift Boxes (கிப்ட் பாக்ஸ்)! Fully assorted family celebration hampers containing sparklers, pots, chakkars, and novelties at 80% discount:',
        products: giftBoxes.slice(0, 4),
        actionType: 'link',
        actionText: 'View All Festival Gift Boxes →',
        actionUrl: '/products?category=gift-boxes'
      };
    }

    // ---------------------------------------------------------
    // 7. KIDS & FANCY NOVELTIES (குழந்தைகள் பட்டாசு)
    // ---------------------------------------------------------
    if (
      q.includes('kid') ||
      q.includes('kids') ||
      q.includes('child') ||
      q.includes('children') ||
      q.includes('pencil') ||
      q.includes('drone') ||
      q.includes('helicopter') ||
      q.includes('peacock') ||
      q.includes('siren') ||
      q.includes('snake') ||
      q.includes('twinkling') ||
      q.includes('roll cap') ||
      q.includes('pop') ||
      q.includes('குழந்தை')
    ) {
      const kidsList = products.filter(
        p => p.category === 'fancy-kids' || p.category === 'twinkling-pencils'
      );
      return {
        text: '🦚 Here are our safe, cheerful Kids & Fancy Novelty Fireworks (குழந்தைகள் பட்டாசு)! Colorful peacock fountains, sirens, helicopters, and magic pencils safe for backyard fun:',
        products: kidsList.slice(0, 4),
        actionType: 'link',
        actionText: 'View Kids & Fancy Collection →',
        actionUrl: '/products?category=fancy-kids'
      };
    }

    // ---------------------------------------------------------
    // 8. BIJLI & SOUND CRACKERS (சத்தம் & சரவெடி)
    // ---------------------------------------------------------
    if (
      q.includes('bijli') ||
      q.includes('bijili') ||
      q.includes('sound') ||
      q.includes('titanic') ||
      q.includes('jurassic') ||
      q.includes('chorsa') ||
      q.includes('kurvi') ||
      q.includes('garland') ||
      q.includes('wala') ||
      q.includes('சரவெடி') ||
      q.includes('சத்தம்')
    ) {
      const soundList = products.filter(
        p => p.category === 'bijli-sound' || p.category === 'chorsa-kurvi' || p.category === 'single-sound'
      );
      return {
        text: '💥 Here are our energetic Sound Crackers and Red Bijili (சத்தம் & சரவெடி)! Authentic Sivakasi paper-wrapped rhythmic crackles:',
        products: soundList.slice(0, 4),
        actionType: 'link',
        actionText: 'Explore Sound Crackers →',
        actionUrl: '/products?category=bijli-sound'
      };
    }

    // ---------------------------------------------------------
    // 9. BUDGET / PRICE RANGE (e.g. "under 50", "under 100", "cheap")
    // ---------------------------------------------------------
    const budgetMatch = q.match(/under\s*₹?\s*(\d+)/i) || q.match(/below\s*₹?\s*(\d+)/i) || q.match(/less\s*than\s*₹?\s*(\d+)/i);
    if (budgetMatch) {
      const maxPrice = parseInt(budgetMatch[1], 10);
      const budgetItems = products.filter(p => p.price <= maxPrice).sort((a, b) => a.price - b.price);
      if (budgetItems.length > 0) {
        return {
          text: `🏷️ Here are top-rated fireworks under ₹${maxPrice} (all with flat 80% Sivakasi discount):`,
          products: budgetItems.slice(0, 4),
          actionType: 'link',
          actionText: 'View Complete Price List →',
          actionUrl: '/products'
        };
      }
    }

    // ---------------------------------------------------------
    // 10. SPECIFIC PRODUCT SEARCH FALLBACK
    // ---------------------------------------------------------
    const specificMatches = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );

    if (specificMatches.length > 0 && q.length >= 3) {
      return {
        text: `🔍 I searched our 2026 factory inventory and found ${specificMatches.length} item${specificMatches.length > 1 ? 's' : ''} matching "${query}":`,
        products: specificMatches.slice(0, 4),
        actionType: 'link',
        actionText: 'Browse All Matches in Catalogue →',
        actionUrl: `/products?category=all`
      };
    }

    // ---------------------------------------------------------
    // 11. CART & ORDER STATUS
    // ---------------------------------------------------------
    if (q.includes('cart') || q.includes('my order') || q.includes('items') || q === 'cart') {
      if (totalItemsCount === 0) {
        return {
          text: '🛒 Your celebration cart is currently empty! Would you like me to recommend our best-selling sparklers or gift boxes?',
          actionType: 'link',
          actionText: 'Browse Fireworks Catalogue',
          actionUrl: '/products'
        };
      }
      return {
        text: `🛒 You currently have ${totalItemsCount} item${totalItemsCount > 1 ? 's' : ''} in your cart totaling ₹${subtotal.toLocaleString('en-IN')}.\n\n${
          subtotal >= minOrderAmount
            ? '✅ Minimum order requirement qualified! Ready for licensed transport booking.'
            : `⚠️ Minimum order is ₹${minOrderAmount.toLocaleString('en-IN')} (Add ₹${(minOrderAmount - subtotal).toLocaleString('en-IN')} more to unlock transport dispatch).`
        }`,
        actionType: 'link',
        actionText: 'View Cart & Checkout →',
        actionUrl: '/cart'
      };
    }

    // ---------------------------------------------------------
    // 12. MINIMUM ORDER & LOGISTICS
    // ---------------------------------------------------------
    if (q.includes('min') || q.includes('minimum') || q.includes('limit') || q.includes('rule') || q === 'min_order') {
      return {
        text: `📦 Minimum Order Policy:\n\nTo ensure safe and licensed chemical transport from our Sivakasi factory, the minimum dispatch order value is ₹${minOrderAmount.toLocaleString('en-IN')}.\n\n🎉 Special Offer: Orders of ₹3,000+ qualify for Free Licensed Transport Hub Delivery across Tamil Nadu!`,
        actionType: 'link',
        actionText: 'Start Your Order →',
        actionUrl: '/products'
      };
    }

    // ---------------------------------------------------------
    // 13. WHOLESALE & DISCOUNTS (80% OFF)
    // ---------------------------------------------------------
    if (q.includes('discount') || q.includes('offer') || q.includes('wholesale') || q.includes('rate') || q.includes('price') || q === 'discount') {
      return {
        text: '💰 Flat 80% Direct Factory Discount:\n\nSri Natchiyar Crackers offers factory-gate wholesale prices (சிவகாசி நேரடி விற்பனை) directly to consumers, festival organizers, and bulk retail partners. No middlemen markups!',
        actionType: 'link',
        actionText: 'Open Wholesale Catalogue →',
        actionUrl: '/products'
      };
    }

    // ---------------------------------------------------------
    // 14. TRANSPORT & DELIVERY HUBS
    // ---------------------------------------------------------
    if (q.includes('transport') || q.includes('deliver') || q.includes('shipping') || q.includes('chennai') || q.includes('madurai') || q.includes('coimbatore') || q.includes('bangalore') || q.includes('salem') || q.includes('trichy')) {
      return {
        text: '🚚 Fast Licensed Transport Delivery:\n\nWe dispatch daily to all major city transport hubs across Tamil Nadu (Chennai, Madurai, Coimbatore, Trichy, Salem, Tirunelveli, Erode, Vellore, etc.) and Pan-India. Once dispatched, your parcel tracking LR number will be sent for secure city hub collection.',
        actionType: 'link',
        actionText: 'Delivery & Transport Details →',
        actionUrl: '/wholesale'
      };
    }

    // ---------------------------------------------------------
    // 15. CONTACT & PHONE NUMBERS
    // ---------------------------------------------------------
    if (q.includes('call') || q.includes('phone') || q.includes('number') || q.includes('contact') || q.includes('address') || q === 'call') {
      return {
        text: `📍 Sri Natchiyar Crackers (ஸ்ரீ நாச்சியார் பட்டாசு கடை)\nSivakasi Main Road, Virudhunagar District, Tamil Nadu - 626123.\n\n📞 Direct Sales Desk:\n• 99941 00905\n• 94427 01264\n• 93637 79531\n\nDaily 9:00 AM to 9:00 PM for festival & wholesale support!`,
        actionType: 'call',
        actionPhone: STORE_PHONE
      };
    }

    // ---------------------------------------------------------
    // 16. WHATSAPP CONNECT
    // ---------------------------------------------------------
    if (q.includes('whatsapp') || q.includes('human') || q.includes('agent')) {
      const waMsg = totalItemsCount > 0 ? getWhatsAppOrderMessage() : encodeURIComponent('Hello Sri Natchiyar Crackers! I would like to inquire about fireworks wholesale booking.');
      return {
        text: '💬 You can chat directly with our Sivakasi sales executive on WhatsApp for custom festival orders or transport updates.',
        actionType: 'whatsapp',
        actionUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`
      };
    }

    // ---------------------------------------------------------
    // 17. PESO GREEN CRACKERS LEGALITY
    // ---------------------------------------------------------
    if (q.includes('legal') || q.includes('peso') || q.includes('green') || q.includes('safe') || q.includes('court')) {
      return {
        text: '🌿 100% Legal PESO Green Crackers:\n\nAll Sri Natchiyar Crackers strictly adhere to Supreme Court guidelines and Petroleum and Explosives Safety Organization (PESO) regulations. Each pack features authentic CSIR-NEERI Green Cracker QR codes with reduced emissions.',
        actionType: 'info'
      };
    }

    // ---------------------------------------------------------
    // DEFAULT PERSONAL SHOPPING ASSISTANT FALLBACK
    // ---------------------------------------------------------
    return {
      text: `I'm happy to help you with that! At Sri Natchiyar Crackers, we provide 99+ factory-direct fireworks varieties with up to 80% discount.\n\nTry asking me for:\n• "Sparklers" or "Flower pots"\n• "Aerial shots" or "Rockets"\n• "Gift boxes" or "Fireworks under 50"\n• "Minimum order" or "Delivery locations"`,
      actionType: 'link',
      actionText: 'Browse Full Catalogue',
      actionUrl: '/products'
    };
  };

  const handleSendMessage = async (textToSend) => {
    const messageText = (textToSend || inputValue).trim();
    if (!messageText) return;

    // Append user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: messageText,
      time: 'Just now'
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      // 1. Prepare history context for multi-turn conversation
      const conversationHistory = updatedMessages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        content: m.text
      }));

      // 2. Call Backend AI Endpoint
      const aiResponse = await apiService.sendChatMessage(
        messageText,
        conversationHistory,
        { totalItemsCount, subtotal, minOrderAmount }
      );

      if (aiResponse && aiResponse.success && aiResponse.reply) {
        const botMsg = {
          id: Date.now() + 1,
          sender: 'bot',
          text: aiResponse.reply,
          products: aiResponse.products || [],
          actionType: aiResponse.actionType,
          actionText: aiResponse.actionText,
          actionUrl: aiResponse.actionUrl,
          actionPhone: aiResponse.actionPhone,
          aiEngine: aiResponse.aiEngine,
          time: 'Just now'
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
        return;
      }
    } catch (err) {
      console.warn('[ChatBot] Remote AI failed, utilizing local NLP engine:', err);
    }

    // 3. Fallback to Local Semantic NLP Engine
    setTimeout(() => {
      const reply = generateBotReply(messageText);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: reply.text || reply.reply,
        products: reply.products || [],
        actionType: reply.actionType,
        actionText: reply.actionText,
        actionUrl: reply.actionUrl,
        actionPhone: reply.actionPhone,
        time: 'Just now'
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  const handlePromptClick = (prompt) => {
    handleSendMessage(prompt.label);
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  return (
    <div
      className={`fixed ${
        totalItemsCount > 0 ? 'bottom-20 sm:bottom-22' : 'bottom-4 sm:bottom-6'
      } right-3 sm:right-6 z-[60] flex flex-col items-end font-sans transition-all duration-300`}
    >
      {/* Interactive Glassmorphic AI Chat Window (Matching Reference Glass Design in Site Colors) */}
      {isOpen && (
        <div className="relative mb-2 sm:mb-3 w-[calc(100vw-24px)] sm:w-[410px] h-[520px] sm:h-[600px] max-h-[calc(100dvh-150px)] sm:max-h-[82vh] rounded-[32px] sm:rounded-[36px] bg-white/80 backdrop-blur-2xl border border-white/85 shadow-[0_25px_80px_rgba(13,92,58,0.18),0_10px_30px_rgba(0,0,0,0.06)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Ambient Frosted Glow Orbs (Subtle Emerald & Golden Sheen) */}
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gradient-to-br from-emerald-300/30 to-teal-200/10 blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 -left-16 w-56 h-56 rounded-full bg-gradient-to-tr from-amber-300/25 to-yellow-200/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 right-1/4 w-52 h-52 rounded-full bg-gradient-to-t from-emerald-400/20 to-emerald-200/5 blur-3xl pointer-events-none" />

          {/* Top Brand Header Matching Reference Layout */}
          <div className="p-4 sm:p-5 pb-3 flex items-center justify-between shrink-0 border-b border-white/70 relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/95 p-1 shadow-xs border border-emerald-100 flex items-center justify-center shrink-0">
                <img
                  src="/assets/natchiyar_square_logo.png"
                  alt="Sri Natchiyar"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <h3 className="font-sans font-black text-xs sm:text-sm text-gray-900 tracking-tight leading-none uppercase">
                  SRI NATCHIYAR
                </h3>
                <p className="text-[11px] text-gray-500 font-normal mt-0.5 leading-none">
                  Your AI fireworks assistant.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50/90 backdrop-blur-sm border border-emerald-200/70 text-[#0D5C3A] text-[10px] font-bold flex items-center gap-1 shadow-2xs">
                <Sparkles className="w-3 h-3 text-[#0D5C3A]" />
                <span>2026 AI</span>
              </span>

              <button
                type="button"
                onClick={handleResetChat}
                className="w-7 h-7 rounded-full bg-white/70 hover:bg-white text-gray-500 hover:text-gray-900 flex items-center justify-center transition-all shadow-2xs cursor-pointer"
                title="Restart conversation"
                aria-label="Restart conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full bg-white/70 hover:bg-white text-gray-500 hover:text-gray-900 flex items-center justify-center transition-all shadow-2xs cursor-pointer"
                title="Close chat"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages & Hero Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 relative z-10 no-scrollbar">
            {/* When only initial message exists: Show Hero Section matching user reference */}
            {messages.length <= 1 && (
              <div className="pt-2 pb-1 animate-in fade-in duration-300">
                <span className="text-[9px] font-extrabold tracking-[0.2em] uppercase text-emerald-800/70 block mb-2 font-mono">
                  SIVAKASI FACTORY DIRECT • 80% OFF
                </span>
                <h2 className="font-serif text-3xl sm:text-[34px] font-normal tracking-tight text-gray-900 leading-[1.18]">
                  How can I help you <br />
                  <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#0D5C3A] via-[#059669] to-[#D97706]">
                    celebrate today?
                  </span>
                </h2>

                {/* 2x2 Grid Action Pills Matching Reference */}
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5 mt-4">
                  {HERO_PROMPTS.map((prompt) => {
                    const IconComp = prompt.icon;
                    return (
                      <button
                        key={prompt.id}
                        type="button"
                        onClick={() => handleSendMessage(prompt.query)}
                        className="p-3 rounded-2xl bg-white/75 hover:bg-white/95 backdrop-blur-md border border-white/90 hover:border-emerald-300 text-gray-800 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex items-center gap-2.5 transition-all duration-200 hover:scale-[1.02] active:scale-95 text-left cursor-pointer group"
                      >
                        <div className="w-7 h-7 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#0D5C3A] group-hover:bg-[#0D5C3A] group-hover:text-white transition-colors shrink-0">
                          <IconComp className="w-3.5 h-3.5 stroke-[2.2]" />
                        </div>
                        <span className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-2">
                          {prompt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Additional Quick Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 select-none">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => handleSendMessage(chip.query)}
                      className="whitespace-nowrap px-3 py-1.5 rounded-full bg-white/70 hover:bg-white border border-white/90 hover:border-emerald-300 text-gray-700 text-[10px] font-bold transition-all shrink-0 shadow-2xs hover:scale-102"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Conversation Thread Messages */}
            {messages.length > 1 &&
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {msg.sender === 'bot' && (
                    <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] font-bold text-[#0D5C3A]">
                      <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-emerald-500 to-[#0D5C3A] flex items-center justify-center text-[8px] text-white font-black shadow-2xs">
                        ✨
                      </span>
                      <span className="font-sans font-semibold">Sri Natchiyar AI</span>
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] rounded-3xl px-4 py-3 leading-relaxed shadow-xs text-xs sm:text-[13px] ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-[#0D5C3A] to-[#15803D] text-white rounded-br-sm'
                        : 'bg-white/85 backdrop-blur-md border border-white/90 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Interactive Mini Product Cards */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-3 space-y-2 w-full">
                        {msg.products.map((prod) => {
                          const prodId = prod.id || String(prod._id);
                          const isAlreadyInCart = cartItems.some(i => i.id === prodId);
                          const isJustAdded = addedItemIds[prodId];
                          const displayPrice = prod.price ?? prod.displayPrice ?? 0;
                          const pack = prod.packSize || prod.pieceCount || '1 Pack';
                          const badgeNo = prod.no || prod.code || '•';

                          return (
                            <div
                              key={prodId}
                              className="p-2 sm:p-2.5 rounded-2xl bg-white/90 backdrop-blur-md border border-emerald-100 hover:border-[#0D5C3A]/50 shadow-2xs transition-all flex items-center justify-between gap-2"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-mono font-bold bg-emerald-50 text-[#0D5C3A] px-1.5 py-0.2 rounded border border-emerald-200">
                                    #{badgeNo}
                                  </span>
                                  <h4 className="font-serif font-bold text-gray-900 text-[11px] truncate">
                                    {prod.name}
                                  </h4>
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[10px] flex-wrap">
                                  <span className="text-gray-500 font-mono text-[9px]">{pack}</span>
                                  <span className="font-black text-[#0D5C3A] font-sans">₹{displayPrice}</span>
                                  {prod.mrp && (
                                    <span className="text-gray-400 line-through font-mono text-[9px]">
                                      ₹{prod.mrp}
                                    </span>
                                  )}
                                  <span className="text-[8px] font-bold text-[#2E7D32] bg-emerald-50 px-1 rounded">
                                    80% OFF
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleAddProductToCart(prod)}
                                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all shrink-0 flex items-center gap-1 shadow-2xs active:scale-95 ${
                                  isJustAdded || isAlreadyInCart
                                    ? 'bg-[#2E7D32] text-white hover:bg-[#1B5E20]'
                                    : 'bg-[#0D5C3A] hover:bg-[#073822] text-white'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check className="w-3 h-3 stroke-[2.5]" />
                                    <span>Added!</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3 h-3 stroke-[2.5]" />
                                    <span>{isAlreadyInCart ? '+1 More' : 'Add'}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Action Links */}
                    {msg.actionType === 'link' && msg.actionUrl && (
                      <Link
                        to={msg.actionUrl}
                        onClick={() => setIsOpen(false)}
                        className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D5C3A] hover:bg-[#073822] text-white font-bold text-[11px] shadow-xs transition-colors"
                      >
                        <span>{msg.actionText}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {msg.actionType === 'call' && (
                      <a
                        href={`tel:${msg.actionPhone || STORE_PHONE}`}
                        className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D5C3A] hover:bg-[#073822] text-white font-bold text-[11px] shadow-xs transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Sivakasi: {msg.actionPhone || STORE_PHONE}</span>
                      </a>
                    )}

                    {msg.actionType === 'whatsapp' && (
                      <a
                        href={msg.actionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-[11px] shadow-xs transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat on WhatsApp Desk</span>
                      </a>
                    )}
                  </div>
                  <span className="text-[9px] text-gray-400 mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-1.5 bg-white/80 backdrop-blur-sm border border-emerald-100 text-gray-500 rounded-2xl px-3.5 py-2.5 w-fit shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-[10px] text-gray-400 font-medium ml-1">Assistant searching products...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Follow-up Pills (When in conversation) */}
          {messages.length > 1 && (
            <div className="px-4 py-2 bg-white/50 backdrop-blur-md border-t border-white/60 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0 select-none relative z-10">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleSendMessage(chip.query)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/80 hover:bg-emerald-50 border border-white/90 hover:border-emerald-300 text-gray-700 hover:text-[#0D5C3A] text-[10px] font-bold transition-all shrink-0 shadow-2xs active:scale-95"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Floating Pill Input Bar (Matching Reference Layout) */}
          <div className="p-3 sm:p-4 pt-1 pb-3 sm:pb-4 relative z-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-1.5 sm:p-2 rounded-full bg-white/90 backdrop-blur-xl border border-white/90 shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-emerald-300/80 transition-all flex items-center gap-1.5 sm:gap-2"
            >
              <button
                type="button"
                onClick={() => handleSendMessage('Show me all fireworks categories')}
                className="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-100/80 text-[#0D5C3A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title="Quick Fireworks Categories"
                aria-label="Add or view categories"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </button>

              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask Sri Natchiyar anything..."
                className="flex-1 bg-transparent px-1.5 text-xs sm:text-[13px] text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="w-9 h-9 rounded-full bg-gradient-to-r from-[#0D5C3A] via-[#10B981] to-[#0D5C3A] hover:from-[#062D1B] hover:to-[#0D5C3A] text-white flex items-center justify-center shadow-md disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Chat Trigger with AI Teaser Pill */}
      <div className="flex items-center gap-2 sm:gap-2.5 relative z-10">
        {/* Floating AI Deals Callout Pill (Frosted Glass Style) */}
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-xl border border-white/90 shadow-[0_8px_30px_rgba(13,92,58,0.15)] hover:shadow-[0_12px_40px_rgba(13,92,58,0.25)] text-gray-900 transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div className="flex flex-col text-left leading-tight">
              <span className="text-[11px] font-black text-gray-900 flex items-center gap-1 tracking-tight">
                <span>Sri Natchiyar AI</span>
                <span className="text-emerald-600">✨</span>
              </span>
              <span className="text-[9px] text-gray-500 font-medium">
                Ask Deals &amp; Advice
              </span>
            </div>
            <span className="ml-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#0D5C3A] font-mono shadow-2xs">
              80% OFF
            </span>
          </button>
        )}

        {/* Floating Glassmorphic Launcher Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open Sri Natchiyar Fireworks Assistant Chatbot"
          className="group relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/85 hover:bg-white backdrop-blur-2xl border border-white/90 ring-2 ring-emerald-500/20 shadow-[0_12px_40px_rgba(13,92,58,0.22)] transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
        >
          {/* Ambient gentle emerald/gold aura */}
          <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-emerald-400/25 to-amber-300/25 blur-sm pointer-events-none"></span>

          {/* Unread indicator */}
          {hasUnread && !isOpen && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center shadow-xs">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
            </span>
          )}

          {isOpen ? (
            <X className="w-6 h-6 text-gray-800 transition-transform duration-200 group-hover:rotate-90 stroke-[2.2]" />
          ) : (
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-tr from-[#062D1B] via-[#0D5C3A] to-[#10B981] text-white shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
          )}

          <span className="sr-only">Toggle Sri Natchiyar Fireworks Assistant</span>
        </button>
      </div>
    </div>
  );
};

export default ChatBot;
