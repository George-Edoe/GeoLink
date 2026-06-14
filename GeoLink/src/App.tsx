/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { INITIAL_PRODUCTS, CATEGORIES } from './data/initialProducts';
import { Product, CartItem, Order, Notification, UserSession, OrderStatus } from './types';
import { ProductCard } from './components/ProductCard';
import { RecommendationSystem } from './components/RecommendationSystem';
import { AuthSystem } from './components/AuthSystem';
import { Tracker } from './components/Tracker';
import { VendorDashboard } from './components/VendorDashboard';
import { AdminAnalytics } from './components/AdminAnalytics';
import { CartDrawer } from './components/CartDrawer';
import { playNotificationSound } from './utils/audio';
import { 
  collection, 
  setDoc, 
  doc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  db, 
  handleFirestoreError, 
  OperationType 
} from './utils/firebase';
import {
  ShoppingBag,
  Bell,
  Moon,
  Sun,
  ShieldAlert,
  Menu,
  X,
  Compass,
  Store,
  Archive,
  LineChart,
  Heart,
  Search,
  CheckCircle2,
  Lock,
  MessageSquareOff
} from 'lucide-react';

export default function App() {
  // Global States loading with intelligent localStorage caching
  const [products, setProducts] = useState<Product[]>(() => {
    const cached = localStorage.getItem('datamart_products');
    return cached ? JSON.parse(cached) : INITIAL_PRODUCTS;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const cached = localStorage.getItem('datamart_cart');
    return cached ? JSON.parse(cached) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const cached = localStorage.getItem('datamart_orders');
    if (cached) return JSON.parse(cached);

    // Default Seed Order to ensure the real-time tracker starts with immediate, beautiful active items!
    const defaultTrackerOrder: Order = {
      id: 'order-seed-001',
      trackingNumber: 'DMG-804291',
      date: new Date().toLocaleDateString('en-GB'),
      items: [
        { product: INITIAL_PRODUCTS[0], quantity: 1 }
      ],
      totalAmount: 155.00,
      paymentMethod: 'Digital Wallet',
      paymentProvider: 'MTN Mobile Money',
      status: 'packing',
      recipientName: 'George Edoe',
      recipientPhone: '0544123982',
      locationLabel: 'Ghana Telecom Gateway Node',
      mfaVerifiedAtCheckout: true,
      trackerSteps: [
        { status: 'pending', label: 'Payment Validated & Confirmed', location: '192.168.1.1', timestamp: 'Yesterday, 10:14', completed: true, info: 'Transaction authorized safely via local mobile banking network.' },
        { status: 'confirmed', label: 'Authorized Network Access', location: '10.0.0.4', timestamp: 'Yesterday, 11:30', completed: true, info: 'Link established with carrier core database.' },
        { status: 'packing', label: 'Utility Credentials Sync', location: '10.0.2.19', timestamp: 'Today, 09:15', completed: true, info: 'Token ledger request checked and validated.' },
        { status: 'dispatched', label: 'Token Broadcast Transmit', location: '172.16.8.210', timestamp: 'Pending broadcast', completed: false, info: 'Transmitting final megabyte package credit directly to handset line.' },
        { status: 'delivered', label: 'Service Node Status Resolved', location: 'Client Ledger Sync', timestamp: 'Pending delivery', completed: false, info: 'Fulfillment confirmation.' }
      ]
    };
    return [defaultTrackerOrder];
  });

  const [session, setSession] = useState<UserSession>(() => {
    const cached = localStorage.getItem('datamart_session');
    return cached ? JSON.parse(cached) : {
      isLoggedIn: false,
      name: 'Guest Shopper',
      email: '',
      phone: '',
      mfaEnabled: false,
      mfaSecret: '',
      mfaVerified: false,
      searchHistory: [],
      purchaseHistory: [],
      wishlist: []
    };
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const cached = localStorage.getItem('datamart_notifications');
    if (cached) return JSON.parse(cached);

    // Seed alerts
    return [
      {
        id: 'noti-001',
        title: '🔒 2FA Security Tip',
        message: 'Activate Multi-Factor Authenticator (MFA) in your Account profile to protect digital wallets.',
        timestamp: 'Just now',
        read: false,
        type: 'system'
      },
      {
        id: 'noti-002',
        title: '⭐ Local Produce Alert',
        message: 'Tema premium cocoa powder batch yields this morning are high. Premium chocolate notes available.',
        timestamp: '2 hours ago',
        read: false,
        type: 'inventory_alert'
      }
    ];
  });

  // UI Navigation states
  const [currentView, setCurrentView] = useState<'shop' | 'tracker' | 'vendor' | 'admin' | 'auth'>('shop');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(() => {
    const cached = localStorage.getItem('datamart_dark');
    return cached ? JSON.parse(cached) === 'true' : false;
  });

  // UI Panels states
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  // Sync cache changes on trigger
  useEffect(() => {
    localStorage.setItem('datamart_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('datamart_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('datamart_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('datamart_session', JSON.stringify(session));
  }, [session]);

  useEffect(() => {
    localStorage.setItem('datamart_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Real-time Firestore Listeners to sync catalog and purchases in the cloud
  useEffect(() => {
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        // Automatically seed products if Firestore database is empty
        INITIAL_PRODUCTS.forEach(async (p) => {
          try {
            await setDoc(doc(db, 'products', p.id), p);
          } catch (err) {
            console.error("Error seeding initial product catalog to Firestore:", err);
          }
        });
      } else {
        const loaded: Product[] = [];
        snapshot.forEach((doc) => {
          loaded.push(doc.data() as Product);
        });
        setProducts(loaded);
      }
    }, (error) => {
      console.error("Firestore products stream read error:", error);
    });

    const unsubscribeOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      if (snapshot.empty) {
        // Seed initial order tracker log
        const defaultTrackerOrder: Order = {
          id: 'order-seed-001',
          trackingNumber: 'DMG-804291',
          date: new Date().toLocaleDateString('en-GB'),
          items: [
            { product: INITIAL_PRODUCTS[0], quantity: 1 }
          ],
          totalAmount: 155.00,
          paymentMethod: 'Digital Wallet',
          paymentProvider: 'MTN Mobile Money',
          status: 'packing',
          recipientName: 'George Edoe',
          recipientPhone: '0544123982',
          locationLabel: 'Ghana Telecom Gateway Node',
          mfaVerifiedAtCheckout: true,
          trackerSteps: [
            { status: 'pending', label: 'Payment Validated & Confirmed', location: '192.168.1.1', timestamp: 'Yesterday, 10:14', completed: true, info: 'Transaction authorized safely via local mobile banking network.' },
            { status: 'confirmed', label: 'Authorized Network Access', location: '10.0.0.4', timestamp: 'Yesterday, 11:30', completed: true, info: 'Link established with carrier core database.' },
            { status: 'packing', label: 'Utility Credentials Sync', location: '10.0.2.19', timestamp: 'Today, 09:15', completed: true, info: 'Token ledger request checked and validated.' },
            { status: 'dispatched', label: 'Token Broadcast Transmit', location: '172.16.8.210', timestamp: 'Pending broadcast', completed: false, info: 'Transmitting final megabyte package credit directly to handset line.' },
            { status: 'delivered', label: 'Service Node Status Resolved', location: 'Client Ledger Sync', timestamp: 'Pending delivery', completed: false, info: 'Fulfillment confirmation.' }
          ]
        };
        setDoc(doc(db, 'orders', defaultTrackerOrder.id), defaultTrackerOrder).catch(err => {
          console.error("Error seeding primary order tracker record:", err);
        });
      } else {
        const loaded: Order[] = [];
        snapshot.forEach((doc) => {
          loaded.push(doc.data() as Order);
        });
        setOrders(loaded);
      }
    }, (error) => {
      console.error("Firestore orders stream read error:", error);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('datamart_dark', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Core Shopping Actions
  const handleToggleWishlist = (productId: string) => {
    const isWish = session.wishlist.includes(productId);
    const updatedWishlist = isWish
      ? session.wishlist.filter((id) => id !== productId)
      : [...session.wishlist, productId];

    // Trigger history logs if newly added to wishlist
    let updatedSearchHistory = [...session.searchHistory];
    if (!isWish) {
      const matchProduct = products.find((p) => p.id === productId);
      if (matchProduct && !updatedSearchHistory.includes(matchProduct.category)) {
        updatedSearchHistory.push(matchProduct.category);
      }
    }

    setSession((prev) => ({
      ...prev,
      wishlist: updatedWishlist,
      searchHistory: updatedSearchHistory
    }));
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) {
      playNotificationSound('alert');
      return;
    }

    setCartItems((prev) => {
      const matchIdx = prev.findIndex((item) => item.product.id === product.id);
      if (matchIdx > -1) {
        const copy = [...prev];
        copy[matchIdx].quantity = Math.min(product.stock, copy[matchIdx].quantity + 1);
        return copy;
      }
      return [...prev, { product, quantity: 1 }];
    });

    playNotificationSound('pop');
    // Open drawer automatically for fluent micro UX feedback
    setShowCartDrawer(true);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    playNotificationSound('pop');
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  // Checkout completes
  const handleCompleteCheckout = async (newOrder: Order) => {
    // 1. Persist the order to Firestore
    try {
      await setDoc(doc(db, 'orders', newOrder.id), {
        ...newOrder,
        userId: session.email || 'guest'
      });
      console.log('Order successfully synced and stored in Firestore:', newOrder.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${newOrder.id}`);
    }

    // 2. Deduct inventory stocks dynamically in Firestore
    for (const item of newOrder.items) {
      const p = products.find((prod) => prod.id === item.product.id);
      if (p) {
        const updatedProd = { ...p, stock: Math.max(0, p.stock - item.quantity) };
        try {
          await setDoc(doc(db, 'products', p.id), updatedProd);
          console.log('Synchronized updated product catalog stock to Firestore:', p.id);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `products/${p.id}`);
        }
      }
    }

    // 3. Update session purchase profile history for scoring context
    const purchasedIds = newOrder.items.map((it) => it.product.id);
    setSession((prev) => ({
      ...prev,
      purchaseHistory: [...prev.purchaseHistory, ...purchasedIds]
    }));

    // 4. Send low stock warnings to system notifications if stocking dipped
    newOrder.items.forEach((it) => {
      const p = products.find((prod) => prod.id === it.product.id);
      if (p && p.stock - it.quantity < 5) {
        const alertTitle = `⚠️ Low Stock warning: ${p.name}`;
        const alertMsg = `Commodity stock levels declined to ${p.stock - it.quantity} units. Restocking request dispatched.`;
        setNotifications((prevNoti) => [
          {
            id: `noti-low-${Math.random()}`,
            title: alertTitle,
            message: alertMsg,
            timestamp: 'Just now',
            read: false,
            type: 'inventory_alert'
          },
          ...prevNoti
        ]);
        playNotificationSound('alert');
      }
    });

    playNotificationSound('success');
  };

  // Reviews integration adding feedback dynamically inside Firestore
  const handleAddReview = async (productId: string, rating: number, comment: string, reviewerName: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    const freshReview = {
      id: `rev-new-${Math.floor(Math.random() * 10000)}`,
      user: reviewerName,
      rating,
      comment,
      date: new Date().toLocaleDateString('en-GB')
    };
    const nextReviews = [freshReview, ...prod.reviews];
    const sum = nextReviews.reduce((sum, r) => sum + r.rating, 0);
    const updatedProd: Product = { 
      ...prod, 
      reviews: nextReviews, 
      rating: parseFloat((sum / nextReviews.length).toFixed(1)) 
    };

    try {
      await setDoc(doc(db, 'products', productId), updatedProd);
      console.log('Synchronized added product review to Firestore:', productId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
    }
  };

  // Vendor Dashboard additions / deletions inside Firestore
  const handleVendorAddProduct = async (newProd: Omit<Product, 'reviews' | 'rating' | 'originalStock'>) => {
    const formatted: Product = {
      ...newProd,
      reviews: [],
      rating: 5.0,
      originalStock: newProd.stock
    };
    try {
      await setDoc(doc(db, 'products', formatted.id), formatted);
      console.log('Successfully created product on Firestore:', formatted.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${formatted.id}`);
    }
  };

  const handleVendorUpdateProduct = async (productId: string, updatedFields: Partial<Product>) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const updatedProd = { ...prod, ...updatedFields };
    try {
      await setDoc(doc(db, 'products', productId), updatedProd);
      console.log('Successfully updated product on Firestore:', productId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
    }
  };

  const handleVendorDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      console.log('Successfully deleted product from Firestore:', productId);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  // Tracking milestone updater trigger
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const o = orders.find((ord) => ord.id === orderId);
    if (!o) return;

    const sequence: OrderStatus[] = ['pending', 'confirmed', 'packing', 'dispatched', 'delivered'];
    const activeIndex = sequence.indexOf(newStatus);
    const nextSteps = o.trackerSteps.map((step) => {
      const stepIdx = sequence.indexOf(step.status);
      return {
        ...step,
        completed: stepIdx <= activeIndex,
        timestamp: stepIdx <= activeIndex && step.timestamp.includes('Pending') ? new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : step.timestamp
      };
    });

    const updatedOrder = { ...o, status: newStatus, trackerSteps: nextSteps };
    try {
      await setDoc(doc(db, 'orders', orderId), updatedOrder);
      console.log('Successfully updated order status in Firestore:', orderId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const handleAddCustomNotification = (title: string, message: string, type: 'order_status' | 'inventory_alert') => {
    setNotifications((prev) => [
      {
        id: `noti-custom-${Math.random()}`,
        title,
        message,
        timestamp: 'Just now',
        read: false,
        type
      },
      ...prev
    ]);
  };

  // Clear unread notifications markers
  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    playNotificationSound('pop');
  };

  // Filter products matching search keywords and selected categories tags
  const filteredProductsPool = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category.toLowerCase().includes(selectedCategory.toLowerCase());
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-stone-50 text-zinc-800'
    }`}>
      
      {/* Dynamic Global Top Security Header Banner */}
      <div className="bg-amber-600 text-black py-1.5 px-4 text-center text-[10px] font-mono font-extrabold tracking-widest flex items-center justify-center gap-2 select-none shadow-sm shadow-amber-600/10">
        <Lock className="w-3.5 h-3.5" />
        <span>SECURE DATA TRANSMISSION (STB-2FA) IS ACTIVE ● REAL-TIME GATEWAY MONITORING</span>
        {session.mfaEnabled ? (
          <span className="bg-black text-amber-400 px-2 py-0.5 rounded text-[8px] tracking-normal font-sans font-bold uppercase animate-pulse">2FA Secured</span>
        ) : (
          <button
            onClick={() => {
              setCurrentView('auth');
              playNotificationSound('pop');
            }}
            className="hover:underline underline-offset-2 ml-2 cursor-pointer text-white bg-black px-1.5 py-0.5 rounded text-[8px] font-sans"
          >
            Setup 2FA Protection
          </button>
        )}
      </div>

      {/* Primary Desktop Navigation Bar */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-all ${
        darkMode ? 'bg-zinc-950/90 border-zinc-850 text-zinc-100' : 'bg-white/95 border-zinc-200 text-zinc-800'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo Identity */}
          <div
            onClick={() => {
              setCurrentView('shop');
              playNotificationSound('pop');
            }}
            className="flex items-center gap-2 cursor-pointer group shrink-0"
          >
            <div className="p-2 bg-gradient-to-br from-amber-600 to-amber-500 rounded-xl text-black shadow-md shadow-amber-600/20 grid place-items-center group-hover:scale-105 transition-transform duration-300">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="font-sans font-extrabold text-base tracking-tight select-none">GeoLink <strong className="text-amber-500 font-extrabold font-serif">Ghana</strong></span>
              <p className="text-[8px] font-mono uppercase tracking-widest leading-none text-zinc-400">OFFICIAL UTILITY PORTAL</p>
            </div>
          </div>

          {/* Core Menu Tabs (Desktop sizes) */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => { setCurrentView('shop'); playNotificationSound('pop'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
                currentView === 'shop'
                  ? darkMode ? 'bg-amber-500 text-black' : 'bg-neutral-900 text-white'
                  : 'text-zinc-500 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/45'
              }`}
            >
              <Store className="w-4 h-4" /> Market Shop
            </button>
            <button
              id="tracker-tab-btn"
              onClick={() => { setCurrentView('tracker'); playNotificationSound('pop'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
                currentView === 'tracker'
                  ? darkMode ? 'bg-amber-500 text-black' : 'bg-neutral-900 text-white'
                  : 'text-zinc-500 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/45'
              }`}
            >
              <Compass className="w-4 h-4" /> Track Order
            </button>
            <button
              id="vendor-tab-btn"
              onClick={() => { setCurrentView('vendor'); playNotificationSound('pop'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
                currentView === 'vendor'
                  ? darkMode ? 'bg-amber-500 text-black' : 'bg-neutral-900 text-white'
                  : 'text-zinc-500 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/45'
              }`}
            >
              <Archive className="w-4 h-4" /> Vendor Hub
            </button>
            <button
              id="admin-tab-btn"
              onClick={() => { setCurrentView('admin'); playNotificationSound('pop'); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-sans flex items-center gap-1.5 transition-all cursor-pointer ${
                currentView === 'admin'
                  ? darkMode ? 'bg-amber-500 text-black' : 'bg-neutral-900 text-white'
                  : 'text-zinc-500 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/45'
              }`}
            >
              <LineChart className="w-4 h-4" /> Analytics Ledger
            </button>
          </nav>

          {/* Right Action Widgets Panels */}
          <div className="flex items-center gap-2">
            
            {/* Quick Dark Mode Toggle */}
            <button
              id="dark-mode-toggle"
              onClick={() => {
                setDarkMode(!darkMode);
                playNotificationSound('pop');
              }}
              className="p-2 rounded-xl transition-colors shrink-0 shadow-sm border border-zinc-100 hover:bg-zinc-50 hover:text-amber-500 dark:border-zinc-850 dark:hover:bg-zinc-900 cursor-pointer text-zinc-500 dark:text-zinc-400"
              aria-label="Toggle theme mode"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Account Icon Portal */}
            <button
              onClick={() => {
                setCurrentView('auth');
                playNotificationSound('pop');
              }}
              className={`p-2.5 rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm border transition-all ${
                currentView === 'auth'
                  ? 'bg-amber-500 text-black border-none'
                  : darkMode
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-650'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="hidden sm:inline">{session.isLoggedIn ? session.name : 'Sign In'}</span>
            </button>

            {/* Notifications Bell and Panel */}
            <div className="relative shrink-0">
              <button
                id="notifications-bell"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  playNotificationSound('pop');
                }}
                className="p-2 rounded-xl transition-colors border border-zinc-100 hover:bg-zinc-50 dark:border-zinc-850 dark:hover:bg-zinc-900 cursor-pointer relative text-zinc-500 dark:text-zinc-400"
                aria-label="Toggle notifications panel"
              >
                <Bell className="w-4.5 h-4.5 animate-swing" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[8px] font-bold font-mono h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Float Notifications window drawer */}
              {showNotifications && (
                <div className={`absolute right-0 mt-3 z-50 w-72 rounded-2xl shadow-2xl border p-4 transition-all ${
                  darkMode ? 'bg-zinc-950 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-805'
                }`} id="noti-panel">
                  <div className="flex items-center justify-between border-b pb-2.5 dark:border-zinc-800 mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-60">System Notifications</span>
                    <button
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[9px] text-amber-500 font-bold hover:underline cursor-pointer"
                    >
                      Clear Unread
                    </button>
                  </div>

                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs italic text-center text-zinc-400 uppercase tracking-wide py-4">No new system alerts.</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-2 rounded-lg border text-[11px] leading-relaxed relative ${
                          !n.read ? 'bg-amber-500/5 border-amber-500/20' : darkMode ? 'bg-zinc-900/40 border-zinc-850' : 'bg-zinc-50 border-zinc-100'
                        }`}>
                          <div className="flex justify-between items-start font-bold">
                            <span>{n.title}</span>
                            <span className="text-[8px] font-normal opacity-55">{n.timestamp}</span>
                          </div>
                          <p className="mt-1 opacity-80">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Shopping Bag trigger drawer */}
            <button
              id="shopping-cart-drawer-trigger"
              onClick={() => {
                setShowCartDrawer(true);
                playNotificationSound('pop');
              }}
              className="p-2 rounded-xl transition-colors border border-amber-500/10 hover:bg-amber-500/5 cursor-pointer text-amber-500 relative shrink-0"
              aria-label="View shopping bag"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-black text-[8px] font-extrabold font-mono h-4 w-4 rounded-full flex items-center justify-center animate-pulse">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* Mobile Nav Drawer toggle */}
            <button
              onClick={() => setShowMobileNav(!showMobileNav)}
              className="md:hidden p-2 rounded-xl border border-zinc-100 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-850 dark:hover:bg-zinc-900 cursor-pointer"
            >
              {showMobileNav ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
            </button>

          </div>

        </div>

        {/* Dynamic Mobile Nav Overlay menu list */}
        {showMobileNav && (
          <div className="md:hidden border-t py-3.5 px-4 flex flex-col gap-2.5 bg-white dark:bg-zinc-950 dark:border-zinc-850 animate-fadeIn" id="mobile-nav-panel">
            <button
              onClick={() => { setCurrentView('shop'); setShowMobileNav(false); playNotificationSound('pop'); }}
              className={`p-2.5 text-xs font-bold font-sans flex items-center gap-2 rounded-xl transition-colors ${
                currentView === 'shop' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Store className="w-4.5 h-4.5 text-amber-500" /> Market Shop
            </button>
            <button
              onClick={() => { setCurrentView('tracker'); setShowMobileNav(false); playNotificationSound('pop'); }}
              className={`p-2.5 text-xs font-bold font-sans flex items-center gap-2 rounded-xl transition-colors ${
                currentView === 'tracker' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Compass className="w-4.5 h-4.5 text-amber-500" /> Track Order
            </button>
            <button
              onClick={() => { setCurrentView('vendor'); setShowMobileNav(false); playNotificationSound('pop'); }}
              className={`p-2.5 text-xs font-bold font-sans flex items-center gap-2 rounded-xl transition-colors ${
                currentView === 'vendor' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/50'
              }`}
            >
              <Archive className="w-4.5 h-4.5 text-amber-500" /> Vendor Hub
            </button>
            <button
              onClick={() => { setCurrentView('admin'); setShowMobileNav(false); playNotificationSound('pop'); }}
              className={`p-2.5 text-xs font-bold font-sans flex items-center gap-2 rounded-xl transition-colors ${
                currentView === 'admin' ? 'bg-amber-500 text-black' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900/50'
              }`}
            >
              <LineChart className="w-4.5 h-4.5 text-amber-505" /> Analytics Ledger
            </button>
          </div>
        )}
      </header>

      {/* Main Core Section Wrapper Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 select-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {/* View 1: Authentic Market Shop */}
            {currentView === 'shop' && (
              <div className="space-y-6">
                
                {/* Hero Banner Grid Card */}
                <div className={`p-6 sm:p-10 rounded-3xl border ${
                  darkMode
                    ? 'bg-gradient-to-br from-amber-950/25 via-zinc-900 to-zinc-900 border-zinc-850'
                    : 'bg-gradient-to-br from-amber-600/10 via-amber-200/5 to-transparent border-amber-900/10'
                }`}>
                  <div className="max-w-2xl space-y-3.5">
                    <span className="block text-[11px] font-mono uppercase bg-amber-500 text-black px-2.5 py-1 rounded-full w-fit font-extrabold tracking-wider">
                      🇬🇭 National Digital Utility Gateway
                    </span>
                    <h1 className={`font-serif font-black text-2xl sm:text-4xl tracking-tight leading-none ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                      Ghana’s Smartest Credit <strong className="text-amber-550 border-b-4 border-amber-500/25 italic font-bold">Billing Hub</strong>
                    </h1>
                    <p className={`text-xs sm:text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      Buy MTN, Telecel, and AT Ghana mobile data bundles, WAEC exams checker PINs, and ECG electricity prepayment tokens directly via secure checkout.
                    </p>

                    {/* Integrated Search and Category filter bars */}
                    <div className="pt-2 flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          placeholder="Search telecom bundles, exam PINs, utility vendors..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            // Set search tracking metrics for scoring recommendations context!
                            if (e.target.value.length > 2) {
                              setSession((prev) => {
                                const history = [...prev.searchHistory];
                                if (!history.includes(e.target.value)) history.push(e.target.value);
                                return { ...prev, searchHistory: history };
                              });
                            }
                          }}
                          className={`w-full p-3 pl-10 text-xs rounded-xl focus:outline-none border focus:ring-1 focus:ring-amber-500 ${
                            darkMode
                              ? 'bg-zinc-80 w-full border-zinc-800 text-zinc-100 focus:border-amber-500'
                              : 'bg-white border-zinc-200 text-zinc-800 focus:border-amber-500 focus:bg-white'
                          }`}
                        />
                        <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-zinc-400" />
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-3 px-1 hover:text-rose-500 text-zinc-400"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Categories tabs strip Selector */}
                <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-hide select-none">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        playNotificationSound('pop');
                      }}
                      className={`px-3.5 py-2 whitespace-nowrap text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                        selectedCategory === cat.slug
                          ? 'bg-amber-500 text-black border-none shadow-md shadow-amber-500/10'
                          : darkMode
                          ? 'bg-zinc-90 w-full border-zinc-850 text-zinc-400 hover:border-zinc-700'
                          : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                      }`}
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>

                {/* Smart Client Personalization Recommendation Panel */}
                <RecommendationSystem
                  products={products}
                  session={session}
                  onSelectProduct={(p) => setSearchQuery(p.name)}
                  onAddToCart={handleAddToCart}
                  darkMode={darkMode}
                />

                {/* Catalog Core Grid display */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className={`font-sans font-extrabold text-base tracking-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                      Available Local Goods ({filteredProductsPool.length})
                    </h3>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-xs text-amber-500 hover:underline"
                      >
                        Reset Search Filters
                      </button>
                    )}
                  </div>

                  {filteredProductsPool.length === 0 ? (
                    <div className="text-center py-20 border border-dashed rounded-3xl opacity-60">
                      <MessageSquareOff className="w-12 h-12 mx-auto text-zinc-450 animate-pulse mb-2" />
                      <p className="text-xs font-bold">No registered commodities match your filtering vectors.</p>
                      <p className="text-[10px] mt-0.5">Try searching for simple parameters like "shea" or "Kente".</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
                      {filteredProductsPool.map((prod) => (
                        <div key={prod.id}>
                          <ProductCard
                            product={prod}
                            isInWishlist={session.wishlist.includes(prod.id)}
                            onToggleWishlist={() => handleToggleWishlist(prod.id)}
                            onAddToCart={() => handleAddToCart(prod)}
                            onAddReview={handleAddReview}
                            darkMode={darkMode}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* View 2: Real-time order tracking map-style */}
            {currentView === 'tracker' && (
              <Tracker
                orders={orders}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onSendNotification={handleAddCustomNotification}
                darkMode={darkMode}
              />
            )}

            {/* View 3: Robust Vendor Inventory console */}
            {currentView === 'vendor' && (
              <VendorDashboard
                products={products}
                onAddProduct={handleVendorAddProduct}
                onUpdateProduct={handleVendorUpdateProduct}
                onDeleteProduct={handleVendorDeleteProduct}
                darkMode={darkMode}
              />
            )}

            {/* View 4: Admin Analytics report generation ledgers */}
            {currentView === 'admin' && (
              <AdminAnalytics
                orders={orders}
                products={products}
                darkMode={darkMode}
              />
            )}

            {/* View 5: Secure Multi-Factor Authentication setups */}
            {currentView === 'auth' && (
              <AuthSystem
                session={session}
                onUpdateSession={(val) => setSession((prev) => ({ ...prev, ...val }))}
                darkMode={darkMode}
              />
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Shopping Bag sliding Drawer panel */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            onClick={() => setShowCartDrawer(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer transition-opacity"
          />

          <CartDrawer
            cartItems={cartItems}
            onRemoveItem={handleRemoveFromCart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onClearCart={() => setCartItems([])}
            onCompleteCheckout={handleCompleteCheckout}
            darkMode={darkMode}
            onClose={() => setShowCartDrawer(false)}
            session={session}
          />
        </div>
      )}

      {/* Persistent global Cocoa-theme Footer */}
      <footer className={`border-t py-8 mt-12 transition-all select-none ${
        darkMode ? 'bg-zinc-950/60 border-zinc-850 text-zinc-500' : 'bg-white border-zinc-200 text-zinc-400'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="text-xs font-serif font-black tracking-wide text-amber-500">DATAMART GH COOPERATIVE</p>
          <p className="text-[10px] leading-relaxed max-w-sm mx-auto opacity-75">
            Registered as an open sandbox local e-commerce showcase modeling mobile-responsive digital transactions across sub-Saharan gateways.
          </p>
          <div className="text-[9px] font-mono opacity-50 space-x-4">
            <span>Version: 3.1.25</span>
            <span>●</span>
            <span>Accra Central, Greater Accra</span>
            <span>●</span>
            <span>Ghana Cedis (GH₵)</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
