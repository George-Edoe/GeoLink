/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order, Product } from '../types';
import { BarChart3, Download, TrendingUp, Users, Calendar, Award, FileText, CheckCircle2 } from 'lucide-react';
import { playNotificationSound } from '../utils/audio';

interface AdminAnalyticsProps {
  orders: Order[];
  products: Product[];
  darkMode: boolean;
}

export const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ orders, products, darkMode }) => {
  const [exportSuccessMessage, setExportSuccessMessage] = useState('');

  // 1. Calculate Core Financial Metrics
  const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
  const totalShippedItems = orders.reduce(
    (acc, order) => acc + order.items.reduce((sum, item) => sum + item.quantity, 0),
    0
  );
  const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  // 2. Category Distribution Scoring
  const categorySplit: { [key: string]: number } = {};
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const cat = item.product.category;
      categorySplit[cat] = (categorySplit[cat] || 0) + item.quantity;
    });
  });

  const categories = Object.keys(categorySplit);
  const categoryValues = Object.values(categorySplit);
  const maxCategoryValue = Math.max(...categoryValues, 1);

  // 3. Simulated business metrics exporter (Generates raw downloadable CSV file!)
  const handleExportCSV = (reportType: 'sales' | 'inventory' | 'customers') => {
    playNotificationSound('success');
    let csvContent = "data:text/csv;charset=utf-8,";
    let fileName = '';

    if (reportType === 'sales') {
      fileName = 'DataMart_GH_Sales_Report_2026.csv';
      csvContent += "Order ID,Tracking Number,Date,Recipient,Payment Method,Provider,Status,Amount (GHS)\n";
      orders.forEach((o) => {
        csvContent += `"${o.id}","${o.trackingNumber}","${o.date}","${o.recipientName}","${o.paymentMethod}","${o.paymentProvider}","${o.status}",${o.totalAmount.toFixed(2)}\n`;
      });
    } else if (reportType === 'inventory') {
      fileName = 'DataMart_GH_Inventory_Report_2026.csv';
      csvContent += "Product ID,Product Name,Category,Price (GHS),Initial Stock,Current Stock,Rating,Reviews Count\n";
      products.forEach((p) => {
        csvContent += `"${p.id}","${p.name}","${p.category}",${p.price.toFixed(2)},${p.originalStock},${p.stock},${p.rating},${p.reviews.length}\n`;
      });
    } else if (reportType === 'customers') {
      fileName = 'DataMart_GH_Customer_Audit_Report_2526.csv';
      csvContent += "Audit ID,Timestamp,Event Node,Triggered User,Security Vector,Status\n";
      csvContent += `"AUD-901","2026-06-13 14:20:10","User SignUp Auth","George Doe","EMAIL_VERIFIED","SUCCESS"\n`;
      csvContent += `"AUD-902","2026-06-13 14:21:44","2FA Token Enabled","George Doe","GOOGLE_AUTH_BOUND","SUCCESS"\n`;
      csvContent += `"AUD-903","2026-06-13 14:22:15","MoMo Payment Gateway Auth","George Doe","MTN_OTP_VERIFIED","SUCCESS"\n`;
      csvContent += `"AUD-904","2026-06-13 15:45:00","Vendor Inventory Modification","Gold Coast Merchants Ltd.","TOKEN_AUTH","SUCCESS"\n`;
    }

    // Trigger local download link natively
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", fileName);
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);

    // Trigger flash visual feedback
    setExportSuccessMessage(`Download initiated: ${fileName}`);
    setTimeout(() => setExportSuccessMessage(''), 4000);
  };

  return (
    <div id="analytics-sec-wrapper" className="space-y-6">
      {/* Metrics widgets grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <div className="flex justify-between items-start text-zinc-400">
            <span className="text-[10px] font-mono uppercase font-bold">Total Gross Revenue</span>
            <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-500 rounded text-[9px] font-mono">GH₵</span>
          </div>
          <span className={`text-xl font-sans font-black block mt-2 ${darkMode ? 'text-zinc-100' : 'text-zinc-850'}`}>
            GH₵{totalRevenue.toFixed(2)}
          </span>
          <span className={`text-[10px] block mt-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Cumulative cleared earnings</span>
        </div>

        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <div className="flex justify-between items-start text-zinc-400">
            <span className="text-[10px] font-mono uppercase font-bold">Processed Orders</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <span className={`text-xl font-sans font-black block mt-2 ${darkMode ? 'text-zinc-100' : 'text-zinc-850'}`}>
            {orders.length} Traded
          </span>
          <span className={`text-[10px] block mt-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Across MoMo & digital gateways</span>
        </div>

        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <div className="flex justify-between items-start text-zinc-400">
            <span className="text-[10px] font-mono uppercase font-bold">Average Ticket Value</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <span className={`text-xl font-sans font-black block mt-2 ${darkMode ? 'text-zinc-100' : 'text-zinc-850'}`}>
            GH₵{averageOrderValue.toFixed(2)}
          </span>
          <span className={`text-[10px] block mt-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Basket size average yield</span>
        </div>

        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <div className="flex justify-between items-start text-zinc-400">
            <span className="text-[10px] font-mono uppercase font-bold">Consigned Cargo volume</span>
            <BarChart3 className="w-4 h-4 text-cyan-500" />
          </div>
          <span className={`text-xl font-sans font-black block mt-2 ${darkMode ? 'text-zinc-100' : 'text-zinc-850'}`}>
            {totalShippedItems} Items
          </span>
          <span className={`text-[10px] block mt-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Handloaded provision count</span>
        </div>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Charts & Graphs Panel (Left col) */}
        <div className={`col-span-2 p-6 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-100 text-zinc-800'} shadow-md`}>
          <div className="border-b pb-4 border-dashed border-zinc-100 dark:border-zinc-800 mb-6">
            <h3 className="font-sans font-extrabold text-base tracking-tight flex items-center gap-1.5">
              <BarChart3 className="w-5 h-5 text-amber-500" />
              Category Sales Volume Metrics
            </h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-550'}`}>
              Quantified delivery volumes segmented by categories in southern logistics corridors.
            </p>
          </div>

          {/* SVG Custom Responsive Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-6 px-4 pt-4 border-b border-l border-zinc-200 dark:border-zinc-800 relative">
            
            {/* Horizontal Grid guidelines lines */}
            {[0.25, 0.5, 0.75, 1.0].map((v, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 border-t border-dotted border-zinc-200/50 dark:border-zinc-805/50 z-0 pointer-events-none"
                style={{ bottom: `${v * 100}%` }}
              />
            ))}

            {categories.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs opacity-50 z-10 italic">
                No purchases completed yet to visualize data distributions.
              </div>
            ) : (
              categories.map((cat, idx) => {
                const count = categorySplit[cat];
                const heightPercent = (count / maxCategoryValue) * 80 + 10; // offset heights for beautiful symmetry

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center relative z-10 group cursor-pointer">
                    
                    {/* Hover tooltip metadata */}
                    <div className="absolute -top-12 opacity-0 group-hover:opacity-100 bg-zinc-950 border border-zinc-850 text-white p-2 text-[10px] rounded-lg shadow-xl font-mono text-center pointer-events-none transition-all duration-350 w-28">
                      <span className="block font-bold">{cat}</span>
                      <span className="block text-amber-500 mt-0.5">{count} units sold</span>
                    </div>

                    {/* Bar Pillar */}
                    <div
                      className="w-8 sm:w-14 rounded-t-lg bg-gradient-to-t from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 transition-all duration-500 shadow-md"
                      style={{ height: `${heightPercent}%` }}
                    />

                    {/* Quantity bubble */}
                    <span className="text-[10px] font-bold font-mono text-amber-500 mt-2">{count}</span>

                    {/* Label at bottom */}
                    <span className={`text-[9px] font-sans font-semibold tracking-tight text-center mt-1 truncate w-14 sm:w-20 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      {cat}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-[10px] font-mono justify-end">
            <span className="w-2.5 h-2.5 bg-gradient-to-t from-amber-600 to-amber-400 rounded-sm" />
            <span className="opacity-60">Distribution segment counts (units)</span>
          </div>

        </div>

        {/* Business Reporting Export Control (Right col) */}
        <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-100 text-zinc-800'} shadow-md`}>
          <div className="border-b pb-4 border-dashed border-zinc-100 dark:border-zinc-800 mb-6">
            <h3 className="font-sans font-extrabold text-base tracking-tight flex items-center gap-1.5">
              <FileText className="w-5 h-5 text-amber-500" />
              Reporting & CSV Exporters
            </h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-550'}`}>
              Download detailed business files for internal ledger analysis and tax documentation.
            </p>
          </div>

          {/* Download triggers options */}
          <div className="space-y-3.5 pt-2">
            
            <div
              onClick={() => handleExportCSV('sales')}
              className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md ${
                darkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/40' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              <div>
                <span className="block font-bold text-xs">Primary Sales Ledger</span>
                <span className={`block text-[9px] opacity-65 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Order IDs, total payouts, gateways logs</span>
              </div>
              <Download className="w-4 h-4 text-amber-500" />
            </div>

            <div
              onClick={() => handleExportCSV('inventory')}
              className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md ${
                darkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/40' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              <div>
                <span className="block font-bold text-xs">Commodities Catalog Audit</span>
                <span className={`block text-[9px] opacity-65 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>Stock counts, unit prices, review frequencies</span>
              </div>
              <Download className="w-4 h-4 text-emerald-500" />
            </div>

            <div
              onClick={() => handleExportCSV('customers')}
              className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md ${
                darkMode ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/40' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              <div>
                <span className="block font-bold text-xs">MFA Account Security Log</span>
                <span className={`block text-[9px] opacity-65 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>2FA setups, user logins, access nodes</span>
              </div>
              <Download className="w-4 h-4 text-cyan-500" />
            </div>

            {exportSuccessMessage && (
              <div className="p-3 bg-emerald-500/15 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono rounded-xl flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-4.5 h-4.5" />
                <span>{exportSuccessMessage}</span>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Audit ledger logs table at the bottom */}
      <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-100 text-zinc-800'} shadow-md`}>
        <div className="mb-4">
          <h4 className="font-sans font-bold text-sm tracking-tight">Security Access Audit Logs</h4>
          <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Tamper-proof authorization nodes recorded client-side representing critical gateway milestones.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[10px] font-mono text-left opacity-90">
            <thead>
              <tr className="border-b border-dashed border-zinc-200 dark:border-zinc-800">
                <th className="py-2 opacity-50">Audit ID</th>
                <th className="py-2 opacity-50">Timestamp</th>
                <th className="py-2 opacity-50">Access Point</th>
                <th className="py-2 opacity-50">Authorized User</th>
                <th className="py-2 opacity-50">Vector</th>
                <th className="py-2 text-right opacity-50">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-zinc-100 dark:border-zinc-900/40">
                <td className="py-2.5 font-bold">AUD-901</td>
                <td className="py-2.5 text-zinc-400">2026-06-13 14:20:10</td>
                <td className="py-2.5 text-amber-500">User SignUp Auth</td>
                <td className="py-2.5">George Doe</td>
                <td className="py-2.5"><span className="p-0.5 px-1 bg-zinc-800 text-zinc-300 border rounded">EMAIL_VERIFIED</span></td>
                <td className="py-2.5 text-right text-emerald-500 font-bold">SUCCESS</td>
              </tr>
              <tr className="border-b border-zinc-100 dark:border-zinc-900/40">
                <td className="py-2.5 font-bold">AUD-902</td>
                <td className="py-2.5 text-zinc-400">2026-06-13 14:21:44</td>
                <td className="py-2.5 text-amber-500">2FA Token Bound</td>
                <td className="py-2.5">George Doe</td>
                <td className="py-2.5"><span className="p-0.5 px-1 bg-zinc-800 text-zinc-300 border rounded">GOOGLE_AUTH_BOUND</span></td>
                <td className="py-2.5 text-right text-emerald-500 font-bold">SUCCESS</td>
              </tr>
              <tr className="border-b border-zinc-100 dark:border-zinc-900/40">
                <td className="py-2.5 font-bold">AUD-903</td>
                <td className="py-2.5 text-zinc-400">2026-06-13 14:22:15</td>
                <td className="py-2.5 text-emerald-500">MOMOPAY checkout</td>
                <td className="py-2.5">George Doe</td>
                <td className="py-2.5"><span className="p-0.5 px-1 bg-zinc-800 text-zinc-300 border rounded">MTN_OTP_VERIFIED</span></td>
                <td className="py-2.5 text-right text-emerald-500 font-bold">SUCCESS</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
