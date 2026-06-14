/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product } from '../types';
import { ProductImage } from './ProductImage';
import { Plus, Edit, Trash2, ArrowRight, Layers, AlertCircle, Sparkles, Filter, Check, X, Tag, DollarSign, Archive } from 'lucide-react';
import { playNotificationSound } from '../utils/audio';

interface VendorDashboardProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'reviews' | 'rating' | 'originalStock'>) => void;
  onUpdateProduct: (productId: string, updatedFields: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
  darkMode: boolean;
}

export const VendorDashboard: React.FC<VendorDashboardProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  darkMode,
}) => {
  // Filter states
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Product Modal/Form opens
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Groceries & Provisions');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');

  // Low stock warning limit definition
  const LOW_STOCK_LIMIT = 5;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !stock) return;

    if (editingProductId) {
      // Edit mode
      onUpdateProduct(editingProductId, {
        name,
        category,
        price: parseFloat(price),
        description,
        stock: parseInt(stock),
      });
      playNotificationSound('success');
      setEditingProductId(null);
    } else {
      // Create mode
      const generatedId = `prod-${Math.floor(1000 + Math.random() * 9000)}`;
      // Assign an organic image key based on keywords or default
      let matchedImageKey = 'default';
      const lowercaseName = name.toLowerCase();
      if (lowercaseName.includes('cocoa') || lowercaseName.includes('chocolate')) matchedImageKey = 'cocoa_powder';
      else if (lowercaseName.includes('shea') || lowercaseName.includes('butter')) matchedImageKey = 'shea_butter';
      else if (lowercaseName.includes('kente') || lowercaseName.includes('stole')) matchedImageKey = 'kente_stole';
      else if (lowercaseName.includes('basket') || lowercaseName.includes('bolga')) matchedImageKey = 'bolga_basket';
      else if (lowercaseName.includes('shito') || lowercaseName.includes('sauce') || lowercaseName.includes('pepper')) matchedImageKey = 'shito_sauce';
      else if (lowercaseName.includes('solar') || lowercaseName.includes('powerbank') || lowercaseName.includes('battery')) matchedImageKey = 'solar_powerbank';
      else if (lowercaseName.includes('asanka') || lowercaseName.includes('mortar') || lowercaseName.includes('tapoli')) matchedImageKey = 'asanka';
      else if (lowercaseName.includes('soap') || lowercaseName.includes('citronella')) matchedImageKey = 'citronella_soap';

      onAddProduct({
        id: generatedId,
        name,
        category,
        price: parseFloat(price),
        description,
        stock: parseInt(stock),
        image: matchedImageKey,
        vendorId: 'vendor-001',
      });
      playNotificationSound('success');
    }

    // Reset fields
    setName('');
    setPrice('');
    setStock('');
    setDescription('');
    setShowAddForm(false);
  };

  const handleEditClick = (prod: Product) => {
    setEditingProductId(prod.id);
    setName(prod.name);
    setCategory(prod.category);
    setPrice(prod.price.toString());
    setStock(prod.stock.toString());
    setDescription(prod.description);
    setShowAddForm(true);
    playNotificationSound('pop');
  };

  const handleDeleteClick = (productId: string) => {
    if (confirm('Are you absolute sure you want to remove this product from your DataMart catalog? This cannot be undone.')) {
      onDeleteProduct(productId);
      playNotificationSound('alert');
    }
  };

  // Filter products list
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLowStock = filterLowStockOnly ? prod.stock < LOW_STOCK_LIMIT : true;
    return matchesSearch && matchesLowStock;
  });

  const lowStockItemsCount = products.filter((p) => p.stock < LOW_STOCK_LIMIT).length;

  return (
    <div id="vendor-sec-wrapper" className="space-y-6">
      {/* Overview stats strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <span className="block text-xs font-mono uppercase opacity-55">Total Listed Commodities</span>
          <span className={`text-2xl font-sans font-black block mt-1 ${darkMode ? 'text-zinc-150' : 'text-zinc-850'}`}>{products.length}</span>
        </div>

        <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-zinc-90/60 border-zinc-800' : 'bg-amber-500/5 border-amber-500/15'} shadow-sm`}>
          <span className="block text-xs font-mono uppercase text-amber-500 flex items-center gap-1.5 font-bold">
            <AlertCircle className="w-3.5 h-3.5 animate-pulse" /> Low-Stock Warnings
          </span>
          <span className={`text-2xl font-sans font-black block mt-1 ${lowStockItemsCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {lowStockItemsCount} items
          </span>
        </div>

        <div className={`p-5 rounded-2xl border flex items-center justify-between ${darkMode ? 'bg-zinc-90 w-full border-zinc-800' : 'bg-white border-zinc-100'} shadow-sm`}>
          <div>
            <span className="block text-xs font-mono uppercase opacity-55">Vendor Entity</span>
            <span className="block font-bold mt-1 text-sm text-emerald-500">Gold Coast Merchants Ltd.</span>
          </div>
          <button
            id="add-product-shortcut-btn"
            onClick={() => {
              setEditingProductId(null);
              setName('');
              setPrice('');
              setStock('');
              setDescription('');
              setShowAddForm(true);
              playNotificationSound('pop');
            }}
            className="p-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-xl flex items-center justify-center cursor-pointer shadow-md shadow-amber-500/10"
            title="Create New Product listing"
          >
            <Plus className="w-5 h-5 pointer-events-none" />
          </button>
        </div>
      </div>

      {/* Main inventory display layout */}
      <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-100 text-zinc-800'} shadow-md`}>
        {/* Visual bar header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b pb-4 border-dashed border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="font-sans font-extrabold text-base tracking-tight flex items-center gap-1.5">
              <Archive className="w-5 h-5 text-amber-500" />
              Inventory & Catalog Controller
            </h2>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Modify stock counts, set pricing values in GH₵, or register new organic goods.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`p-2 px-3 rounded-lg text-xs focus:outline-none ${
                darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
              } border`}
            />

            {/* Low stock filter toggle */}
            <button
              id="filter-low-stock-btn"
              onClick={() => {
                setFilterLowStockOnly(!filterLowStockOnly);
                playNotificationSound('pop');
              }}
              className={`px-3 py-2 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                filterLowStockOnly
                  ? 'bg-amber-500 text-black border-none'
                  : darkMode
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-650 hover:bg-zinc-100'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Low Stock Only
            </button>
          </div>
        </div>

        {/* Catalog dynamic items responsive grid */}
        <div className="space-y-3">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-10 opacity-60">
              <Archive className="w-10 h-10 mx-auto text-zinc-400 animate-pulse" />
              <p className="text-xs font-bold mt-2">No matched products found in inventory</p>
              <p className="text-[10px] mt-0.5">Try widening your filters or register a new product.</p>
            </div>
          ) : (
            filteredProducts.map((prod) => {
              const lowStock = prod.stock < LOW_STOCK_LIMIT;
              return (
                <div
                  key={prod.id}
                  className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                    darkMode
                      ? 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/40'
                      : 'bg-zinc-50/50 border-zinc-100 hover:bg-white'
                  }`}
                >
                  {/* Photo / Info */}
                  <div className="flex items-center gap-3 w-full sm:w-auto min-w-0">
                    <div className="w-12 h-12 flex-shrink-0">
                      <ProductImage imageKey={prod.image} name={prod.name} className="w-full h-full rounded" />
                    </div>

                    <div className="min-w-0">
                      <span className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded ${
                        darkMode ? 'bg-zinc-800 text-amber-400' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {prod.category}
                      </span>
                      <h4 className="font-sans font-bold text-xs mt-1 truncate max-w-xs">{prod.name}</h4>
                      <p className={`text-[10px] truncate max-w-sm ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        {prod.description}
                      </p>
                    </div>
                  </div>

                  {/* Stock Metrics and Actions panel */}
                  <div className="flex flex-row items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                    {/* Price and Stock stats info */}
                    <div className="flex items-center gap-6 text-right">
                      <div>
                        <span className="block text-[8px] font-mono uppercase opacity-50">Price</span>
                        <span className="font-bold text-xs text-amber-500 font-mono">GH₵{prod.price.toFixed(2)}</span>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono uppercase opacity-50">Stock level</span>
                        <span className={`font-mono text-xs font-bold ${lowStock ? 'text-rose-500 underline' : 'text-emerald-500'}`}>
                          {prod.stock} left
                        </span>
                        {lowStock && (
                          <span className="block text-[8px] font-semibold text-rose-500 uppercase tracking-widest leading-none animate-pulse">Low stock alarm!</span>
                        )}
                      </div>
                    </div>

                    {/* Edit/Delete Action control group */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditClick(prod)}
                        className={`p-2 rounded-lg cursor-pointer transition-colors ${
                          darkMode ? 'bg-zinc-800 text-amber-400 hover:bg-zinc-700' : 'bg-amber-500/10 text-amber-800 hover:bg-amber-500/20'
                        }`}
                        title="Edit Details"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(prod.id)}
                        className="p-2 rounded-lg cursor-pointer bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pop-up Overlay panel for Add/Edit Form */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl animate-scaleUp ${
              darkMode ? 'bg-zinc-90 w-full border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'
            }`}
          >
            {/* Box Header */}
            <div className="flex items-center justify-between border-b pb-3 mb-4 dark:border-zinc-800">
              <h3 className="font-sans font-extrabold text-base tracking-tight flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-500" />
                {editingProductId ? 'Edit Product Details' : 'Add New Local Product'}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  playNotificationSound('pop');
                }}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5 cursor-pointer" />
              </button>
            </div>

            {/* Form grid */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase font-bold mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fresh Ghana Yam (5kg box)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase font-bold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-xl border ${
                      darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                    }`}
                  >
                    <option>Groceries & Provisions</option>
                    <option>Traditional Crafts</option>
                    <option>Electronics & Gadgets</option>
                    <option>Home & Skincare</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase font-bold mb-1">Price (GH₵)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="95.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-xl focus:outline-none border ${
                      darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase font-bold mb-1">Quantity in Stock</label>
                <input
                  type="number"
                  required
                  placeholder="30"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase font-bold mb-1">Detailed Description</label>
                <textarea
                  placeholder="Sourced from organic farming grounds with secure premium packaging qualities."
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl focus:outline-none border ${
                    darkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                  }`}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className={`px-4 py-2 text-xs rounded-xl cursor-pointer ${
                    darkMode ? 'bg-zinc-800 hover:bg-zinc-750 text-zinc-300' : 'bg-zinc-50 hover:bg-zinc-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs rounded-xl cursor-pointer"
                >
                  {editingProductId ? 'Save changes' : 'Publish listing Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
