/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Review } from '../types';
import { ProductImage } from './ProductImage';
import { Star, Heart, Share2, ShoppingCart, MessageSquare, ChevronDown, ChevronUp, Copy, Send, Check } from 'lucide-react';
import { playNotificationSound } from '../utils/audio';

interface ProductCardProps {
  product: Product;
  isInWishlist: boolean;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
  onAddReview: (productId: string, rating: number, comment: string, reviewerName: string) => void;
  darkMode: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isInWishlist,
  onToggleWishlist,
  onAddToCart,
  onAddReview,
  darkMode,
}) => {
  const [showReviews, setShowReviews] = useState(false);
  const [showShareTooltip, setShowShareTooltip] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // New review form states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [newReviewerName, setNewReviewerName] = useState('');
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Handle sharing action
  const handleShare = (platform: string) => {
    const shareUrl = `${window.location.host}/?product=${product.id}`;
    const text = `Check out this amazing local Ghanaian product on DataMart GH: ${product.name}! Only GH₵${product.price.toFixed(2)}`;

    if (platform === 'copy') {
      navigator.clipboard.writeText(`${text} - Get it here: https://${shareUrl}`);
      setCopiedLink(true);
      playNotificationSound('pop');
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      let url = '';
      if (platform === 'whatsapp') {
        url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' https://' + shareUrl)}`;
      } else if (platform === 'twitter') {
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://' + shareUrl)}`;
      } else if (platform === 'facebook') {
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://' + shareUrl)}`;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
      playNotificationSound('pop');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewerName.trim() || !newComment.trim()) return;

    onAddReview(product.id, newRating, newComment.trim(), newReviewerName.trim());
    playNotificationSound('success');

    // Reset fields
    setNewComment('');
    setNewReviewerName('');
    setNewRating(5);
  };

  const getStockBadgeColor = () => {
    if (product.stock === 0) return 'bg-red-500/15 text-red-500';
    if (product.stock < 5) return 'bg-amber-500/15 text-amber-600 animate-pulse';
    return 'bg-emerald-500/10 text-emerald-600';
  };

  return (
    <div
      id={`prod-card-${product.id}`}
      className={`group flex flex-col h-full rounded-2xl border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg ${
        darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'
      }`}
    >
      {/* Product Image Stage */}
      <div className="relative overflow-hidden p-3 h-52">
        <ProductImage imageKey={product.image} name={product.name} className="w-full h-full rounded-xl transition-transform duration-500 group-hover:scale-[1.03]" />

        {/* Wishlist Button Overlay */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={() => {
            onToggleWishlist();
            playNotificationSound('pop');
          }}
          className={`absolute top-5 right-5 p-2 rounded-full cursor-pointer transition-all border shadow-sm backdrop-blur-md ${
            isInWishlist
              ? 'bg-rose-50 border-rose-100 text-rose-500 scale-110'
              : darkMode
              ? 'bg-zinc-800/80 border-zinc-700 text-zinc-400 hover:text-rose-500'
              : 'bg-white/90 border-zinc-200 text-zinc-500 hover:text-rose-500'
          }`}
          aria-label="Add to Wishlist"
        >
          <Heart className="w-4 h-4" fill={isInWishlist ? 'currentColor' : 'none'} />
        </button>

        {/* Category Tag Overlay */}
        <span
          className={`absolute bottom-5 left-5 text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full shadow-sm ${
            darkMode ? 'bg-zinc-800/90 text-amber-400' : 'bg-amber-500/10 text-amber-800'
          }`}
        >
          {product.category}
        </span>
      </div>

      {/* Product Content Core */}
      <div className="flex flex-col flex-1 p-4 pt-1">
        {/* Title and Rating metrics */}
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mt-1 mb-2">
            <div className="flex text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3 h-3 ${
                    star <= Math.round(product.rating) ? 'fill-amber-500 text-amber-500' : 'text-zinc-300'
                  }`}
                />
              ))}
            </div>
            <span className={`text-[11px] font-mono tracking-tight ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              ({product.reviews.length} {product.reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          <h3 className={`font-sans font-bold text-base leading-snug line-clamp-2 ${darkMode ? 'text-zinc-100' : 'text-zinc-850'}`}>
            {product.name}
          </h3>

          <p className={`mt-2 text-xs line-clamp-3 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-650'}`}>
            {product.description}
          </p>
        </div>

        {/* Pricing / Stock row */}
        <div className="mt-4 flex items-center justify-between pb-3 border-b border-dashed border-zinc-100 dark:border-zinc-800">
          <div className="flex flex-col">
            <span className={`text-xs uppercase tracking-wider font-mono ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Price
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className={`font-sans font-extrabold text-lg ${darkMode ? 'text-amber-400' : 'text-amber-650'}`}>
                GH₵{product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className={`text-xs line-through ${darkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  GH₵{product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <span className={`font-mono text-[10px] tracking-wider uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Service Status
            </span>
            <div className={`mt-0.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600`}>
              Instant Credit
            </div>
          </div>
        </div>

        {/* Call to action panel */}
        <div className="mt-4 grid grid-cols-5 gap-2">
          {/* Quick Share action */}
          <div className="relative col-span-1">
            <button
              id={`share-btn-${product.id}`}
              onClick={() => {
                setShowShareTooltip(!showShareTooltip);
                playNotificationSound('pop');
              }}
              className={`w-full py-2.5 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-zinc-850 hover:bg-zinc-800 border-zinc-700 text-zinc-300'
                  : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-600'
              }`}
              title="Share Product"
              aria-label="Share product"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Micro Share menu */}
            {showShareTooltip && (
              <div
                className={`absolute bottom-12 left-0 z-40 w-44 rounded-xl shadow-xl border p-2 flex flex-col gap-1 transition-all ${
                  darkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'
                }`}
              >
                <div className="px-2 py-1 text-[9px] font-mono uppercase tracking-wider opacity-50 border-b border-zinc-100 dark:border-zinc-800/50 mb-1">
                  Share Item
                </div>
                <button
                  onClick={() => handleShare('copy')}
                  className="w-full text-left text-xs px-2 py-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5"><Copy className="w-3.5 h-3.5 text-zinc-400" /> {copiedLink ? 'Copied!' : 'Copy Link'}</span>
                  {copiedLink && <Check className="w-3.5 h-3.5 text-emerald-500 animate-bounce" />}
                </button>
                <button
                  onClick={() => handleShare('whatsapp')}
                  className="w-full text-left text-xs px-2 py-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-emerald-500" /> WhatsApp
                </button>
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-full text-left text-xs px-2 py-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center gap-1.5"
                >
                  <span className="font-extrabold text-cyan-400 text-xs text-center w-3.5">X</span> Twitter
                </button>
              </div>
            )}
          </div>

          {/* Quick Review toggler */}
          <button
            id={`toggle-reviews-btn-${product.id}`}
            onClick={() => {
              setShowReviews(!showReviews);
              playNotificationSound('pop');
            }}
            className={`col-span-1 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
              showReviews
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                : darkMode
                ? 'bg-zinc-850 hover:bg-zinc-800 border-zinc-700 text-zinc-300'
                : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-600'
            }`}
            title="Read Reviews"
            aria-label="View product reviews"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Add to Cart Core */}
          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={onAddToCart}
            className={`col-span-3 py-2.5 rounded-xl font-sans font-bold text-sm tracking-wide gap-2 flex items-center justify-center cursor-pointer transition-all ${
              darkMode
                ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md active:scale-95'
                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-700/10 active:scale-95'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            Purchase Package
          </button>
        </div>

        {/* Expanded Reviews and Feeback Panel */}
        {showReviews && (
          <div className="mt-4 pt-4 border-t border-dashed border-zinc-100 dark:border-zinc-800 animate-fadeIn">
            <h4 className={`text-xs font-mono uppercase tracking-wider flex items-center justify-between mb-3 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              <span>Reviews</span>
              <button onClick={() => setShowReviews(false)} className="text-[10px] text-amber-500 lowercase flex items-center gap-0.5 hover:underline">
                Collapse <ChevronUp className="w-3 h-3" />
              </button>
            </h4>

            {/* List existing reviews */}
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1 mb-4">
              {product.reviews.length === 0 ? (
                <p className={`text-xs italic ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>No reviews left yet. Be the first!</p>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className={`p-2.5 rounded-lg border text-xs leading-relaxed ${darkMode ? 'bg-zinc-950/60 border-zinc-850' : 'bg-zinc-50/50 border-zinc-100'}`}>
                    <div className="flex items-center justify-between font-bold">
                      <span className={darkMode ? 'text-zinc-300' : 'text-zinc-800'}>{rev.user}</span>
                      <span className={`text-[9px] font-normal ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{rev.date}</span>
                    </div>
                    {/* Stars */}
                    <div className="flex text-amber-500 my-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-2.5 h-2.5 ${s <= rev.rating ? 'fill-amber-500 text-amber-500' : 'text-zinc-300'}`} />
                      ))}
                    </div>
                    <p className={`mt-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Submit new review form */}
            <form onSubmit={handleReviewSubmit} className={`p-3 rounded-xl border ${darkMode ? 'bg-zinc-950/40 border-zinc-850' : 'bg-amber-50/20 border-amber-900/5'}`}>
              <div className="text-[11px] font-bold text-amber-500 mb-2 uppercase tracking-wide">Write a Review</div>

              {/* Reviewer Name */}
              <input
                type="text"
                placeholder="Your Name"
                required
                value={newReviewerName}
                onChange={(e) => setNewReviewerName(e.target.value)}
                className={`w-full p-2 mb-2 rounded-lg border text-xs focus:outline-none focus:ring-1 ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-amber-500 focus:ring-amber-500'
                    : 'bg-white border-zinc-200 text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                }`}
              />

              {/* Dynamic Interactive Star Selector */}
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Rating:</span>
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => {
                        setNewRating(star);
                        playNotificationSound('pop');
                      }}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-0.5 cursor-pointer transform hover:scale-125 transition-transform"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= (hoverRating ?? newRating) ? 'fill-amber-500 text-amber-500' : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Input */}
              <textarea
                placeholder="Share your experience about the product..."
                required
                rows={2}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className={`w-full p-2 mb-2 rounded-lg border text-xs focus:outline-none focus:ring-1 ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-amber-500 focus:ring-amber-500'
                    : 'bg-white border-zinc-200 text-zinc-800 focus:border-amber-500 focus:ring-amber-500'
                }`}
              />

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-1.5 font-sans font-bold text-xs rounded-lg cursor-pointer bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white transition-colors"
              >
                Submit Review
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
