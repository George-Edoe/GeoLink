/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { MapPin, Navigation, Compass, Bell, Play, Truck, Package, Check, RefreshCw, Calendar, Clock, DollarSign, Receipt, Download, Eye, X, FileText, Search } from 'lucide-react';
import { playNotificationSound } from '../utils/audio';

interface TrackerProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
  onSendNotification: (title: string, message: string, type: 'order_status' | 'inventory_alert') => void;
  darkMode: boolean;
}

export const Tracker: React.FC<TrackerProps> = ({
  orders,
  onUpdateOrderStatus,
  onSendNotification,
  darkMode,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [historySearch, setHistorySearch] = useState('');
  const [viewingReceiptOrder, setViewingReceiptOrder] = useState<Order | null>(null);

  // Active tracking order references
  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  const filteredOrders = orders.filter((o) => {
    const q = historySearch.toLowerCase();
    return (
      o.trackingNumber.toLowerCase().includes(q) ||
      o.recipientName.toLowerCase().includes(q) ||
      o.recipientPhone.toLowerCase().includes(q) ||
      o.paymentProvider.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (orders.length > 0 && !selectedOrderId) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  // Delivery routes coordinates inside the SVG map schema
  // We trace a route from Tema Harbor (85, 80) -> Accra Spintex (55, 65) -> Airport Residential (35, 45) -> East Legon Residence (20, 25)
  const getDeliveryTruckPosition = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return { x: 85, y: 80, label: 'MTN Telecom Hub' };
      case 'confirmed':
        return { x: 74, y: 72, label: 'National Gateway Clear' };
      case 'packing':
        return { x: 55, y: 65, label: 'ECG Meternet Grid' };
      case 'dispatched':
        return { x: 38, y: 45, label: 'WAEC Central Server' };
      case 'delivered':
        return { x: 20, y: 25, label: 'Receiving Client Node' };
      default:
        return { x: 85, y: 80, label: 'MTN Telecom Hub' };
    }
  };

  const getStepProgressColor = (stepStatus: OrderStatus, currentStatus: OrderStatus) => {
    const sequence: OrderStatus[] = ['pending', 'confirmed', 'packing', 'dispatched', 'delivered'];
    const stepIndex = sequence.indexOf(stepStatus);
    const currentIndex = sequence.indexOf(currentStatus);

    if (stepIndex <= currentIndex) {
      return stepStatus === 'delivered' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-black';
    }
    return darkMode ? 'bg-zinc-800 text-zinc-500 border border-zinc-700' : 'bg-zinc-100 text-zinc-400 border border-zinc-200';
  };

  // Simulate delivery tracking update increments
  const handleSimulateStep = () => {
    if (!activeOrder) return;
    const sequence: OrderStatus[] = ['pending', 'confirmed', 'packing', 'dispatched', 'delivered'];
    const currentIndex = sequence.indexOf(activeOrder.status);

    if (currentIndex < sequence.length - 1) {
      const nextStatus = sequence[currentIndex + 1];
      onUpdateOrderStatus(activeOrder.id, nextStatus);

      // Create descriptive notifications
      let notifyTitle = '';
      let notifyBody = '';

      switch (nextStatus) {
        case 'confirmed':
          notifyTitle = 'Payment Gate Acknowledged 🇬🇭';
          notifyBody = `Your payment for transaction ${activeOrder.trackingNumber} is cleared. Initializing gateway routing.`;
          playNotificationSound('success');
          break;
        case 'packing':
          notifyTitle = 'Security Cleared & Cryptographic Check 🔐';
          notifyBody = `Your credentials for transaction ${activeOrder.trackingNumber} are digitally verified & verified.`;
          playNotificationSound('chime');
          break;
        case 'dispatched':
          notifyTitle = 'Voucher Issued & Broadcasted 🛰️';
          notifyBody = `Secure dispatch router is preparing to transmit credits/tokens to subscriber line: ${activeOrder.recipientPhone}.`;
          playNotificationSound('chime');
          break;
        case 'delivered':
          notifyTitle = 'Credits Transmitted Successfully 🎉';
          notifyBody = `Utility transmission completed for trace ID ${activeOrder.trackingNumber}. Destination node successfully credited/allocated.`;
          playNotificationSound('success');
          break;
      }

      onSendNotification(notifyTitle, notifyBody, 'order_status');
    } else {
      // Loop simulator back to pending
      onUpdateOrderStatus(activeOrder.id, 'pending');
      onSendNotification('Transmission Loop Reset', `Transaction ${activeOrder.trackingNumber} set back to initialized state.`, 'order_status');
      playNotificationSound('alert');
    }
  };

  if (!activeOrder) {
    return (
      <div className={`p-8 rounded-2xl border text-center ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
        <RefreshCw className="w-12 h-12 mx-auto text-amber-500 opacity-60 animate-spin" />
        <h3 className={`font-sans font-bold text-base mt-3 ${darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>No Active Settlement Logs</h3>
        <p className={`text-xs mt-1 max-w-sm mx-auto ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Please order data credit, WAEC exam checker PINs, or ECG electric meter prepay tokens on the utility catalog page to track your real-time processing stream.
        </p>
      </div>
    );
  }

  const truckPos = getDeliveryTruckPosition(activeOrder.status);

  return (
    <div id="tracker-sec-wrapper" className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Side: Steps and Invoice Summary */}
        <div className={`flex-1 p-6 rounded-2xl border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-150' : 'bg-white border-zinc-100 text-zinc-900'} shadow-md`}>
          
          {/* Tracker Selection Selector */}
          <div className="flex items-center justify-between border-b pb-4 border-dashed border-zinc-250 dark:border-zinc-800 mb-4">
            <div>
              <span className={`text-[10px] font-mono uppercase font-bold tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                Active Gateway Transmission Tracker
              </span>
              <h2 className="font-sans font-extrabold text-base tracking-tight flex items-center gap-1.5 mt-0.5">
                <Compass className="w-5 h-5 text-amber-500 animate-spin-pulse" />
                Ledger Sync Trace ID: {activeOrder.trackingNumber}
              </h2>
            </div>

            {orders.length > 1 && (
              <select
                value={selectedOrderId}
                onChange={(e) => {
                  setSelectedOrderId(e.target.value);
                  playNotificationSound('pop');
                }}
                className={`text-xs font-mono font-bold p-1.5 rounded-lg border focus:outline-none ${
                  darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-250' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                }`}
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.trackingNumber} ({o.recipientName})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Quick Invoice Details */}
          <div className={`p-4 rounded-xl mb-4 text-xs grid grid-cols-2 gap-3 sm:grid-cols-4 ${darkMode ? 'bg-zinc-950/50' : 'bg-zinc-50/50'}`}>
            <div>
              <span className="block opacity-60">Subscriber Name</span>
              <span className="font-bold block truncate">{activeOrder.recipientName}</span>
            </div>
            <div>
              <span className="block opacity-60">Payment Account</span>
              <span className="font-bold block truncate">{activeOrder.paymentProvider} ({activeOrder.recipientPhone})</span>
            </div>
            <div>
              <span className="block opacity-60">Fulfillment Cost</span>
              <span className="font-bold block text-amber-500 font-mono">GH₵{activeOrder.totalAmount.toFixed(2)}</span>
            </div>
            <div>
              <span className="block opacity-60">Service Gateway</span>
              <span className="font-bold block text-emerald-500">{activeOrder.locationLabel}</span>
            </div>
          </div>

          {/* Step Timeline Progress Visuals */}
          <div className="space-y-5 pt-2">
            {activeOrder.trackerSteps.map((step, idx) => {
              const sequence: OrderStatus[] = ['pending', 'confirmed', 'packing', 'dispatched', 'delivered'];
              const isCurrent = activeOrder.status === step.status;
              const completed = sequence.indexOf(step.status) <= sequence.indexOf(activeOrder.status);

              return (
                <div key={idx} className="relative flex gap-4 items-start pl-1">
                  {/* Join vertical line */}
                  {idx < activeOrder.trackerSteps.length - 1 && (
                    <div
                      className={`absolute left-4 top-8 bottom-0 w-0.5 -translate-x-1/2 ${
                        completed ? 'bg-amber-500' : 'bg-zinc-200 dark:bg-zinc-805'
                      }`}
                    />
                  )}

                  {/* Icon step */}
                  <div className={`p-2 rounded-full z-10 flex items-center justify-center ${getStepProgressColor(step.status, activeOrder.status)}`}>
                    {step.status === 'delivered' ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span className="text-[10px] font-mono font-bold w-3.5 h-3.5 flex items-center justify-center">{idx + 1}</span>
                    )}
                  </div>

                  {/* Inform */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-sans text-xs font-bold leading-none ${isCurrent ? 'text-amber-500' : darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                        {step.label} {isCurrent && '● (Active Now)'}
                      </h4>
                      <span className={`text-[10px] font-mono ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                        {completed ? step.timestamp : 'Pending'}
                      </span>
                    </div>
                    <p className={`text-[11px] mt-1 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-550'}`}>
                      {step.info}
                    </p>
                    <span className={`inline-block mt-1 text-[9px] font-mono py-0.5 px-2 bg-stone-100 dark:bg-zinc-950 text-stone-500 dark:text-zinc-400 rounded border dark:border-zinc-805`}>
                      ⚙️ Telemetry Server IP: {step.location}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Simulate tracking engine control */}
          <div className="mt-6 pt-4 border-t border-dashed border-zinc-250 dark:border-zinc-800 flex justify-end">
            <button
              id="simulate-delivery-btn"
              onClick={handleSimulateStep}
              className="px-4 py-2 cursor-pointer bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-black font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all select-none"
            >
              <Play className="w-4 h-4 fill-current animate-pulse" />
              Simulate Network Transmission Milestone
            </button>
          </div>

        </div>

        {/* Right Side: Ghana Accra - Tema Vector Map Visualizer */}
        <div className={`flex-1 p-6 rounded-2xl border flex flex-col justify-between ${darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-150' : 'bg-white border-zinc-100 text-zinc-900'} shadow-md`}>
          <div>
            <span className={`text-[10px] font-mono uppercase font-bold tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Interactive Service Distribution Grid
            </span>
            <h3 className="font-sans font-extrabold text-base mt-0.5">National Billing Gateway Sync Map</h3>
          </div>

          {/* Map canvas frame */}
          <div className="relative border dark:border-zinc-800 rounded-xl bg-sky-50 dark:bg-slate-950 overflow-hidden my-4 h-80 flex items-center justify-center">
            {/* SVG Vector Map depicting Greater Accra shipping lanes */}
            <svg className="w-full h-full text-zinc-500 select-none opacity-85" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Oceanic backdrop */}
              <rect y="74" width="100" height="26" fill={darkMode ? '#0C202F' : '#E0F2FE'} />
              
              {/* Tema Port Pier shapes */}
              <path d="M78 74 L82 82 L88 82 L84 74" fill={darkMode ? '#1E293B' : '#CBD5E1'} stroke={darkMode ? '#334155' : '#94A3B8'} strokeWidth="0.5" />
              <path d="M86 74 L90 85 L96 85 L92 74" fill={darkMode ? '#1E293B' : '#CBD5E1'} stroke={darkMode ? '#334155' : '#94A3B8'} strokeWidth="0.5" />

              {/* Coastal shorelines */}
              <path d="M0 74 Q50 78, 100 74" stroke="#00BFFF" strokeWidth="1.5" fill="none" strokeDasharray="2 3" />

              {/* Tema - Accra Highway Road (Heavy Stroke Orange Lane) */}
              <path d="M85 80 L74 72 L55 65 L38 45 L20 25" stroke="#FFA500" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.3" />
              <path d="M85 80 L74 72 L55 65 L38 45 L20 25" stroke="#F59E0B" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" fill="none" />

              {/* Secondary local road lanes */}
              <path d="M0 65 Q30 68, 55 65" stroke={darkMode ? '#334155' : '#94A3B8'} strokeWidth="0.5" strokeDasharray="1 2" fill="none" />
              <path d="M55 65 Q45 50, 20 25" stroke={darkMode ? '#334155' : '#94A3B8'} strokeWidth="0.5" strokeDasharray="1 2" fill="none" />
              <path d="M38 45 Q80 40, 100 35" stroke={darkMode ? '#334155' : '#94A3B8'} strokeWidth="0.5" strokeDasharray="1 2" fill="none" />

              {/* Geographical Landmarks labels */}
              <text x="85" y="72" fontSize="3" fontWeight="bold" fill={darkMode ? '#94A3B8' : '#475569'}>📞 TELECOM CORRIDOR</text>
              <text x="65" y="59" fontSize="3" fontWeight="bold" fill={darkMode ? '#94A3B8' : '#475569'}>⚡ ECG METER SERVER</text>
              <text x="44" y="42" fontSize="3" fontWeight="bold" fill={darkMode ? '#94A3B8' : '#475569'}>📖 WAEC DATABASE</text>
              <text x="12" y="21" fontSize="3" fontWeight="black" fill="#EF4444">📱 RECIPIENT NODE (LIVE)</text>

              {/* Static location ping pins */}
              <circle cx="85" cy="80" r="2" fill="#3B82F6" />
              <circle cx="55" cy="65" r="2" fill="#3B82F6" />
              <circle cx="38" cy="45" r="2" fill="#3B82F6" />
              <circle cx="20" cy="25" r="2" fill="#EF4444 animate-ping" />

              {/* Animated Delivery Truck overlay at the current status spot */}
              <g transform={`translate(${truckPos.x - 3.5}, ${truckPos.y - 3.5})`}>
                <circle cx="3.5" cy="3.5" r="5" fill="#EF4444" opacity="0.18" className="animate-ping" />
                <rect x="0" y="0" width="7" height="7" rx="1.5" fill="#EF4444" stroke="#FFF" strokeWidth="0.75" />
                <path d="M1.5 5 L5.5 5 M3.5 1.5 L3.5 5.5" stroke="#FFF" strokeWidth="0.75" />
              </g>
            </svg>

            {/* Float Overlay current tracking location name badge */}
            <div className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-lg border text-[10px] font-mono shadow-md backdrop-blur-md ${
              darkMode ? 'bg-zinc-950/80 border-zinc-800 text-zinc-200' : 'bg-white/95 border-zinc-200 text-zinc-800'
            }`}>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <span>Node Status: <strong className="text-amber-500 font-bold">{truckPos.label}</strong></span>
              </div>
            </div>
          </div>

          <div className={`p-3 rounded-lg flex items-center gap-2 text-xs leading-relaxed ${darkMode ? 'bg-zinc-950/40 text-zinc-400' : 'bg-blue-50/40 text-blue-800'}`}>
            <MapPin className="w-5 h-5 text-amber-500 flex-shrink-0 animate-bounce" />
            <span>
              This network map visualizes live backend routing loops. Currently broadcasting credits through <strong>Central Ghana Telecom Corridors</strong> with high-speed node clearance.
            </span>
          </div>

        </div>

      </div>

      {/* HISTORY AND RECENT TRANSACTIONS LEDGER */}
      <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-150' : 'bg-white border-zinc-100 text-zinc-900'} shadow-md`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-4">
          <div>
            <span className={`text-[10px] font-mono uppercase font-bold tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Central Ledger Audit
            </span>
            <h3 className="font-sans font-extrabold text-base mt-0.5 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-500 font-extrabold" />
              Ghana National Billing History & Receipts
            </h3>
          </div>
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Filter by trace ID, receiver name, phone..."
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              className={`w-full p-2.5 pl-9 text-xs rounded-xl focus:outline-none border focus:ring-1 focus:ring-amber-500 ${
                darkMode
                  ? 'bg-zinc-950 border-zinc-800 text-zinc-100 focus:border-amber-500'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-800 focus:border-amber-500 focus:bg-white'
              }`}
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
            {historySearch && (
              <button
                onClick={() => setHistorySearch('')}
                className="absolute right-3 top-2.5 px-1 text-zinc-400 hover:text-rose-500"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-10 opacity-60">
            <FileText className="w-10 h-10 mx-auto text-zinc-450 animate-pulse mb-2" />
            <p className="text-xs font-semibold">No recent transactions or orders matched your search criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border dark:border-zinc-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`${darkMode ? 'bg-zinc-950 text-zinc-405' : 'bg-zinc-100 text-zinc-600'} font-mono uppercase text-[9.5px] border-b dark:border-zinc-800`}>
                  <th className="p-3">Reference ID</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Receiver / Account</th>
                  <th className="p-3">Goods Details</th>
                  <th className="p-3">Method</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center opacity-90">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredOrders.map((order) => {
                  const statusColors = {
                    pending: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
                    confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                    packing: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
                    dispatched: 'bg-yellow-500/10 text-yellow-500 border-yellow-550/20',
                    delivered: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                  };
                  return (
                    <tr
                      key={order.id}
                      className={`hover:bg-zinc-100/30 dark:hover:bg-zinc-950/20 transition-colors ${
                        selectedOrderId === order.id ? (darkMode ? 'bg-amber-500/5' : 'bg-amber-500/5') : ''
                      }`}
                    >
                      <td className="p-3 font-mono font-bold text-amber-550">{order.trackingNumber}</td>
                      <td className="p-3 font-mono text-zinc-400">{order.date}</td>
                      <td className="p-3">
                        <div className="font-bold">{order.recipientName}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">{order.recipientPhone}</div>
                      </td>
                      <td className="p-3">
                        <div className="max-w-[170px] truncate" title={order.items.map((it) => `${it.product.name} (x${it.quantity})`).join(', ')}>
                          {order.items.map((it) => `${it.product.name} (x${it.quantity})`).join(', ')}
                        </div>
                      </td>
                      <td className="p-3 font-medium">
                        <span className="text-[10px] bg-zinc-100 dark:bg-zinc-950 px-2 py-0.5 rounded border dark:border-zinc-850">
                          {order.paymentProvider}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-amber-550">
                        GH₵{order.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${statusColors[order.status] || ''} uppercase`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedOrderId(order.id);
                              playNotificationSound('pop');
                              const elem = document.getElementById('tracker-sec-wrapper');
                              if (elem) elem.scrollIntoView({ behavior: 'smooth' });
                            }}
                            title="Track on map"
                            className="p-1 px-2 rounded-lg text-[10px] bg-amber-500 text-black hover:bg-amber-400 font-bold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                          >
                            <Compass className="w-3 h-3" />
                            Track
                          </button>
                          <button
                            onClick={() => {
                              setViewingReceiptOrder(order);
                              playNotificationSound('success');
                            }}
                            title="Generate electronic receipt"
                            className={`p-1.5 rounded-lg border cursor-pointer ${
                              darkMode ? 'hover:bg-zinc-800 border-zinc-700 text-zinc-200' : 'hover:bg-zinc-100 border-zinc-350 text-zinc-650'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAILED ELECTRONIC VOUCHER RECEIPT MODAL */}
      {viewingReceiptOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`relative max-w-md w-full rounded-2xl border p-6 shadow-2xl ${
            darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'
          }`}>
            <button
              onClick={() => setViewingReceiptOrder(null)}
              className={`absolute top-4 right-4 p-1 rounded-full ${
                darkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'
              }`}
            >
              <X className="w-5 h-5 text-zinc-400" />
            </button>

            {/* Receipt details */}
            <div className="text-center space-y-1 pb-4 border-b border-dashed border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-mono font-bold tracking-widest bg-emerald-500/10 text-emerald-550 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase">
                Transaction Voucher Verified
              </span>
              <h4 className="font-serif font-black text-xl tracking-tight mt-2 text-amber-550">
                Ghana Tax Invoicing & Settlement
              </h4>
              <p className="text-[10px] opacity-60">National Digital Utility Platform Node #GHA-CGT</p>
            </div>

            {/* Thermal Slip Content */}
            <div className="py-4 space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-60">Settled Date</span>
                <span className="font-mono font-bold">{viewingReceiptOrder.date}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-60">Invoice Trace ID</span>
                <span className="font-mono font-bold text-amber-500">{viewingReceiptOrder.trackingNumber}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-60">Fulfillment Account</span>
                <span className="font-semibold font-mono">{viewingReceiptOrder.recipientPhone}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-60">Subscriber Profile</span>
                <span className="font-semibold">{viewingReceiptOrder.recipientName}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-60">Billing Mechanism</span>
                <span className="font-mono font-bold uppercase">{viewingReceiptOrder.paymentProvider}</span>
              </div>

              {/* Utility Goods Purchased Breakdown */}
              <div className="border-t border-b border-dashed border-zinc-200 dark:border-zinc-800 py-3.5 my-2">
                <div className="text-[10px] font-mono uppercase tracking-wider mb-2 text-amber-510 font-bold">Utility Purchases</div>
                <div className="space-y-2">
                  {viewingReceiptOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start text-xs">
                      <div>
                        <div className="font-bold">{item.product.name}</div>
                        <div className="text-[10px] opacity-65">Unit Price: GH₵{item.product.price.toFixed(2)}</div>
                      </div>
                      <span className="font-mono font-bold">
                        x{item.quantity} - GH₵{(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* If WAEC Exams Pin or ECG Tokens are present / generated during simulation/checkout */}
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl space-y-2">
                <div className="text-[10px] font-mono text-emerald-500 font-extrabold tracking-wider uppercase flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Issued Utility Credentials / Tokens
                </div>
                
                {viewingReceiptOrder.items.some(i => i.product.category === 'electricity' || i.product.name.toLowerCase().includes('ecg')) ? (
                  <div className="space-y-1">
                    <div className="text-[10px] opacity-65">ECG Prepaid Smart Meter Token Code (Paste in Meter Panel)</div>
                    <div className="text-sm font-mono font-bold tracking-widest bg-zinc-900 border border-zinc-800 p-2 rounded text-center text-amber-400 select-all">
                      {viewingReceiptOrder.ecgTokenCode || "8402-9184-7294-0193-8472"}
                    </div>
                    <div className="text-[9px] opacity-50 flex justify-between">
                      <span>Meter ID: {viewingReceiptOrder.serialNumber || "ECG-SMART-9842"}</span>
                      <span>Charges: GH₵0.80 Excise</span>
                    </div>
                  </div>
                ) : viewingReceiptOrder.items.some(i => i.product.category === 'cards' || i.product.name.toLowerCase().includes('waec')) ? (
                  <div className="space-y-2">
                    <div>
                      <div className="text-[10px] opacity-65 font-sans">WAEC Result Checker Serial Number</div>
                      <div className="text-xs font-mono font-bold bg-zinc-900 border border-zinc-800 p-1.5 rounded text-center text-zinc-100 select-all">
                        {viewingReceiptOrder.serialNumber || "WRC-2026-90428"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] opacity-65 font-sans">Verification Secret Pin</div>
                      <div className="text-xs font-mono font-bold bg-zinc-900 border border-zinc-800 p-1.5 rounded text-center text-amber-400 select-all">
                        {viewingReceiptOrder.verificationPin || "CHECKER-PIN-94285-XE81"}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="text-[10px] opacity-65 font-sans">Dynamic Telecom Airtime/SMS/Data Allocation Receipt Pin</div>
                    <div className="text-sm font-mono font-bold tracking-widest bg-zinc-900 border border-zinc-800 p-2 rounded text-center text-emerald-400 select-all">
                      {viewingReceiptOrder.id.startsWith('order-') ? `TEL-REF-${viewingReceiptOrder.id.slice(6).toUpperCase()}` : `TEL-REF-${viewingReceiptOrder.id.toUpperCase()}`}
                    </div>
                  </div>
                )}
              </div>

              {/* Total Summary Row */}
              <div className="flex justify-between items-center border-t border-dashed border-zinc-250 dark:border-zinc-800 pt-3">
                <span className="font-extrabold text-xs">Ledger Total Paid</span>
                <span className="font-mono text-base font-black text-amber-550">
                  GH₵{viewingReceiptOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Simulated Receipt Footer & Print Command Actions */}
            <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 flex gap-3 text-xs justify-end">
              <button
                onClick={() => setViewingReceiptOrder(null)}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                  darkMode ? 'hover:bg-zinc-800 border-zinc-700 text-zinc-400' : 'hover:bg-zinc-50 border-zinc-300 text-zinc-650'
                }`}
              >
                Close Slip
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
