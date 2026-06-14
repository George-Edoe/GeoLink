/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, UserSession } from '../types';
import { Sparkles, ArrowRight, MessageSquare, Send, X, Bot, HelpCircle } from 'lucide-react';
import { ProductImage } from './ProductImage';
import { playNotificationSound } from '../utils/audio';

interface RecommendationSystemProps {
  products: Product[];
  session: UserSession;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  darkMode: boolean;
}

export const RecommendationSystem: React.FC<RecommendationSystemProps> = ({
  products,
  session,
  onSelectProduct,
  onAddToCart,
  darkMode,
}) => {
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'bot'; text: string; products?: Product[] }[]>([
    {
      sender: 'bot',
      text: "Makye (Good day)! I am your DataMart GH Shopping Assistant. Based on your profile and local trends in Accra, Kumasi, and Tamale, I can suggest the finest local commodities. What type of goods are you shopping for today? (e.g., skin hydration, rich ingredients, or Bonwire weaving?)",
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Recommendation builder: score product relevance
  useEffect(() => {
    if (!products.length) return;

    const scored = products.map((product) => {
      let score = 0;

      // 1. Check Category match in purchase history
      const categoryPurchasedCount = session.purchaseHistory.filter(
        (pId) => products.find((p) => p.id === pId)?.category === product.category
      ).length;
      score += categoryPurchasedCount * 4;

      // 2. Check Category match in wishlist
      const categoryWishlistCount = session.wishlist.filter(
        (pId) => products.find((p) => p.id === pId)?.category === product.category
      ).length;
      score += categoryWishlistCount * 3;

      // 3. Search history text matching
      session.searchHistory.forEach((term) => {
        const lowerTerm = term.toLowerCase();
        if (product.name.toLowerCase().includes(lowerTerm)) score += 5;
        if (product.description.toLowerCase().includes(lowerTerm)) score += 3;
        if (product.category.toLowerCase().includes(lowerTerm)) score += 4;
      });

      // 4. Default boost for high rating and featured items
      if (product.isFeatured) score += 2;
      score += product.rating;

      // Deduct score if already purchased (so we recommend new items first!)
      if (session.purchaseHistory.includes(product.id)) {
        score -= 5;
      }

      return { product, score };
    });

    // Sort by descending score and take top 4
    const topScored = scored
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product)
      .slice(0, 4);

    setRecommendedProducts(topScored);
  }, [products, session.searchHistory, session.purchaseHistory, session.wishlist]);

  // Client-side smart conversational model to generate highly context-aware local responses
  const handleAIPromptObj = (prompt: string) => {
    setIsTyping(true);
    playNotificationSound('pop');

    setTimeout(() => {
      const lower = prompt.toLowerCase();
      let responseText = "That's wonderful! We have some great local products for that.";
      let matchedItems: Product[] = [];

      if (lower.includes('mtn') || lower.includes('telecel') || lower.includes('data') || lower.includes('at') || lower.includes('gigabyte') || lower.includes('bundle') || lower.includes('internet')) {
        responseText = "I can definitely help you with high-speed internet connection packages! Check out our premium MTN, Telecel, and AT Ghana high-speed mobile data bundles with instant digital payout.";
        matchedItems = products.filter((p) => p.category === 'Mobile Data Bundle');
      } else if (lower.includes('waec') || lower.includes('wassce') || lower.includes('pin') || lower.includes('checker') || lower.includes('placement') || lower.includes('school') || lower.includes('results')) {
        responseText = "WAEC exams check credentials can be generated and cleared instantly on-screen! We support WASSCE checkers, BECE checkers, and CSSPS school placements with real-time validated serial keys.";
        matchedItems = products.filter((p) => p.category === 'WAEC Exam Pin');
      } else if (lower.includes('ecg') || lower.includes('electricity') || lower.includes('gwcl') || lower.includes('water') || lower.includes('meter') || lower.includes('prepaid') || lower.includes('utility') || lower.includes('bill')) {
        responseText = "To clear your utilities or top up postpaid meters, we generate authentic 20-digit prepayments for the Electricity Company of Ghana (ECG) and settle GWCL invoices instantly.";
        matchedItems = products.filter((p) => p.category === 'Electricity & Water Token');
      } else if (lower.includes('all') || lower.includes('everything') || lower.includes('categories')) {
        responseText = "Certainly! Here are some of our community's top featured utility bills and data recharges on SwiftBill Ghana today:";
        matchedItems = products.filter((p) => p.isFeatured).slice(0, 3);
      } else {
        // General query search text helper
        const searchFiltered = products.filter(
          (p) =>
            p.name.toLowerCase().includes(lower) ||
            p.description.toLowerCase().includes(lower) ||
            p.category.toLowerCase().includes(lower)
        );

        if (searchFiltered.length > 0) {
          responseText = `I found ${searchFiltered.length} matching digital services on SwiftBill Ghana based on your interest:`;
          matchedItems = searchFiltered.slice(0, 3);
        } else {
          responseText = "I'm delighted by your interest! While we specialize in high-speed mobile data, WAEC exam checker PINs, and ECG electricity prepayment tokens, let me share our featured plans currently trending:";
          matchedItems = products.filter((p) => p.isFeatured).slice(0, 3);
        }
      }

      setChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: responseText, products: matchedItems.length > 0 ? matchedItems : undefined },
      ]);
      setIsTyping(false);
      playNotificationSound('chime');
    }, 1200);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg = inputMessage.trim();
    setChatMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInputMessage('');
    handleAIPromptObj(userMsg);
  };

  return (
    <div id="recommendation-sec" className="my-8">
      {/* Dynamic Recommendation Header Card */}
      <div
        className={`p-6 rounded-2xl border ${
          darkMode
            ? 'bg-gradient-to-r from-amber-950/20 via-zinc-900 to-zinc-900 border-zinc-800'
            : 'bg-gradient-to-r from-amber-500/5 via-amber-500/10 to-transparent border-amber-900/10'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-black shadow-md">
              <Sparkles className="w-5 h-5 animate-spin-pulse" />
            </div>
            <div>
              <h2 className={`font-sans font-extrabold text-lg tracking-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Personalized For You
              </h2>
              <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-550'}`}>
                Local products recommended based on your browsing and purchase history.
              </p>
            </div>
          </div>

          <button
            id="open-ai-chat-btn"
            onClick={() => {
              setShowAIChat(true);
              playNotificationSound('pop');
            }}
            className={`cursor-pointer px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm border transition-all ${
              darkMode
                ? 'bg-amber-500 hover:bg-amber-400 text-black border-none'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-800'
            }`}
          >
            <Bot className="w-4 h-4" />
            Ask Smart Assistant
          </button>
        </div>

        {/* Recommended Items Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedProducts.map((prod) => (
            <div
              key={prod.id}
              className={`p-3 rounded-xl border flex gap-3 transition-transform hover:scale-[1.01] ${
                darkMode ? 'bg-zinc-900/60 border-zinc-850 hover:border-zinc-705' : 'bg-white hover:bg-zinc-50 border-zinc-100'
              }`}
            >
              <div className="w-16 h-16 flex-shrink-0">
                <ProductImage imageKey={prod.image} name={prod.name} className="w-full h-full rounded-md" />
              </div>

              <div className="flex flex-col justify-between flex-1 min-w-0">
                <div>
                  <h4
                    onClick={() => {
                      onSelectProduct(prod);
                      playNotificationSound('pop');
                    }}
                    className={`cursor-pointer font-sans font-extrabold text-xs truncate hover:underline ${
                      darkMode ? 'text-zinc-200 hover:text-amber-400' : 'text-zinc-800 hover:text-amber-750'
                    }`}
                  >
                    {prod.name}
                  </h4>
                  <span className={`text-[10px] uppercase font-mono tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    {prod.category}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-extrabold font-mono text-amber-500">
                    GH₵{prod.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => {
                      onAddToCart(prod);
                    }}
                    className={`text-[10px] font-bold px-2 py-1 rounded cursor-pointer transition-colors ${
                      darkMode ? 'bg-zinc-800 text-amber-400 hover:bg-zinc-700' : 'bg-amber-500/10 text-amber-800 hover:bg-amber-500/20'
                    }`}
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Smart AI Shopping Assistant Panel */}
      {showAIChat && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 w-full sm:w-96 h-full sm:h-[460px] flex flex-col rounded-none sm:rounded-2xl shadow-2xl border bg-white dark:bg-zinc-950 dark:border-zinc-800">
          {/* Header */}
          <div className="p-4 flex items-center justify-between border-b bg-zinc-900 border-zinc-800 dark:bg-zinc-900 dark:border-zinc-850 rounded-t-none sm:rounded-t-2xl text-white">
            <div className="flex items-center gap-2">
              <div className="p-1 px-1.5 bg-amber-500 rounded-lg text-black animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold font-sans tracking-wide uppercase text-amber-400">DataMart Assure</h3>
                <p className="text-[10px] text-zinc-400">Ghanaian AI Shopping Buddy</p>
              </div>
            </div>

            <button
              id="close-ai-chat-btn"
              onClick={() => {
                setShowAIChat(false);
                playNotificationSound('pop');
              }}
              className="p-1.5 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Chat scroll content */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-zinc-50/50 dark:bg-zinc-900/10">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-amber-500 text-black font-medium rounded-tr-none'
                      : darkMode
                      ? 'bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800'
                      : 'bg-white text-zinc-800 rounded-tl-none border border-zinc-100 shadow-sm'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Attachment matched products inside chat bubble if any! */}
                  {msg.products && (
                    <div className="mt-3 gap-2 flex flex-col border-t border-dashed border-zinc-200/50 dark:border-zinc-805/50 pt-2.5">
                      {msg.products.map((p) => (
                        <div key={p.id} className="flex gap-2.5 items-center p-1.5 rounded-lg bg-zinc-100/55 dark:bg-zinc-950/50">
                          <div className="w-8 h-8 rounded bg-white dark:bg-zinc-900 flex-shrink-0">
                            <ProductImage imageKey={p.image} name={p.name} className="w-full h-full" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className={`font-bold text-[10px] truncate ${darkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>
                              {p.name}
                            </h5>
                            <span className="text-[9px] font-mono text-amber-500 font-bold">GH₵{p.price.toFixed(2)}</span>
                          </div>
                          <button
                            onClick={() => {
                              onAddToCart(p);
                            }}
                            className="bg-zinc-900 text-white dark:bg-amber-500 dark:text-black py-1 px-2 rounded font-sans font-bold text-[8px] cursor-pointer"
                          >
                            + Buy
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5">
                <div className="bg-amber-500/20 p-2 rounded-xl text-amber-500">
                  <Bot className="w-3.5 h-3.5 animate-bounce" />
                </div>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
          </div>

          {/* Quick suggestions triggers */}
          <div className="px-3 py-1.5 border-t border-dashed flex gap-1.5 overflow-x-auto bg-white dark:bg-zinc-950 border-zinc-100 dark:border-zinc-850">
            <button
              onClick={() => handleAIPromptObj('Suggest high speed MTN or Telecel data bundles')}
              className="text-[9px] whitespace-nowrap bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 border px-2 py-1 rounded-full cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              📶 Mobile Data Bundles
            </button>
            <button
              onClick={() => handleAIPromptObj('Show ECG electricity prepayment tokens')}
              className="text-[9px] whitespace-nowrap bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 border px-2 py-1 rounded-full cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              ⚡ ECG Electricity Prepays
            </button>
            <button
              onClick={() => handleAIPromptObj('Generate WASSCE exam result checker pins')}
              className="text-[9px] whitespace-nowrap bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 border px-2 py-1 rounded-full cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              📝 WAEC Exam Checker Pins
            </button>
            <button
              onClick={() => handleAIPromptObj('Suggest all trending digital recharges')}
              className="text-[9px] whitespace-nowrap bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 border px-2 py-1 rounded-full cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              🚀 All Digital Services
            </button>
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t bg-white dark:bg-zinc-950 border-zinc-100 dark:border-zinc-800 flex gap-2">
            <input
              type="text"
              required
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask for recommendations..."
              className={`flex-1 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 border ${
                darkMode
                  ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-amber-500'
                  : 'bg-zinc-50 border-zinc-200 focus:bg-white'
              }`}
            />
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-black p-2 rounded-xl flex items-center justify-center cursor-pointer transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
