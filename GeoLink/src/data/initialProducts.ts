/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-data-mtn-10gb',
    name: 'MTN Non-Expiry Super Bundle (10GB)',
    category: 'Mobile Data Bundle',
    price: 45.00,
    originalPrice: 50.00,
    description: 'High-speed 4G/5G non-expiry mobile data bundle credited directly to any registered MTN Ghana SIM card. Instantly active immediately following successful wallet verification.',
    image: 'mtn_logo',
    stock: 9999,
    originalStock: 10000,
    rating: 4.8,
    vendorId: 'telecom-mtn',
    isFeatured: true,
    reviews: [
      { id: 'rev-d101', user: 'Emmanuel Mensah', rating: 5, comment: 'Credited in less than 5 seconds after Paystack verification. Excellent!', date: '2026-06-12' },
      { id: 'rev-d102', user: 'Sylvia Osei', rating: 5, comment: 'Real non-expiry MTN bundle, very reliable speed.', date: '2026-06-14' }
    ]
  },
  {
    id: 'prod-data-mtn-30gb',
    name: 'MTN Non-Expiry Extra Bundle (35GB)',
    category: 'Mobile Data Bundle',
    price: 120.00,
    originalPrice: 140.00,
    description: 'Premium massive 35GB non-expiry mobile data bundle. Sells with an additional 5% bonus data for night-time browsing. Prefilled recipient phone receives transaction receipt.',
    image: 'mtn_logo',
    stock: 9995,
    originalStock: 10000,
    rating: 4.9,
    vendorId: 'telecom-mtn',
    isFeatured: true,
    reviews: [
      { id: 'rev-d201', user: 'George Amoako', rating: 5, comment: 'Best value for remote working. The bonus is great for downloading files.', date: '2026-06-10' }
    ]
  },
  {
    id: 'prod-data-telecel-15gb',
    name: 'Telecel Bossu Premium Data (15GB)',
    category: 'Mobile Data Bundle',
    price: 40.00,
    originalPrice: 48.00,
    description: 'High priority 4G LTE Telecel Ghana (formerly Vodafone) Bossu data bundle. Valid for 30 consecutive days with full access coverage to all network nodes across Ghana.',
    image: 'telecel_logo',
    stock: 9989,
    originalStock: 10000,
    rating: 4.7,
    vendorId: 'telecom-telecel',
    isFeatured: true,
    reviews: [
      { id: 'rev-d301', user: 'Bernice Duah', rating: 4, comment: 'Very straightforward. Activated the Bossu package for my mom instantly.', date: '2026-06-05' }
    ]
  },
  {
    id: 'prod-data-at-25gb',
    name: 'AT Big Time Non-Expiry (25GB)',
    category: 'Mobile Data Bundle',
    price: 60.00,
    originalPrice: 70.00,
    description: 'AT Ghana (AirtelTigo) Big Time non-expiry data package. Experience fast internet stability across urban centers. Best for bufferless streaming and online learning portals.',
    image: 'at_logo',
    stock: 9998,
    originalStock: 10000,
    rating: 4.6,
    vendorId: 'telecom-at',
    isFeatured: false,
    reviews: [
      { id: 'rev-d401', user: 'Kwabena Appiah', rating: 5, comment: 'Cheapest per gigabyte option on the market. Prompt automated system dispatch.', date: '2026-06-13' }
    ]
  },
  {
    id: 'prod-pin-wassce',
    name: 'WAEC WASSCE Results Checker Pin',
    category: 'WAEC Exam Pin',
    price: 25.00,
    originalPrice: 28.00,
    description: 'Official WAEC Results Checker Pin. Enables candidate access to the official WAEC online checking ledger for WASSCE. Serial number & pin generated instantly upon payment confirmation.',
    image: 'waec_logo',
    stock: 856,
    originalStock: 1000,
    rating: 4.9,
    vendorId: 'council-waec',
    isFeatured: true,
    reviews: [
      { id: 'rev-p101', user: 'Dr. Evelyn Mensah', rating: 5, comment: 'Perfect. Instantly displayed the code. I didn’t need to stand in long queues.', date: '2026-06-11' },
      { id: 'rev-p102', user: 'Amos Gyamfi', rating: 5, comment: 'Pin worked properly on the official WAEC portal. High safety rating.', date: '2026-06-14' }
    ]
  },
  {
    id: 'prod-pin-bece',
    name: 'WAEC BECE Results Checker Pin',
    category: 'WAEC Exam Pin',
    price: 20.00,
    originalPrice: 22.00,
    description: 'Authentic WAEC exam portal checking token specifically serialized for Junior High School BECE results verification. Safe database processing guaranteed.',
    image: 'waec_logo',
    stock: 934,
    originalStock: 1000,
    rating: 4.7,
    vendorId: 'council-waec',
    isFeatured: false,
    reviews: []
  },
  {
    id: 'prod-pin-placement',
    name: 'CSSPS School Placement Checker Pin',
    category: 'WAEC Exam Pin',
    price: 18.00,
    originalPrice: 20.00,
    description: 'Official Senior High School Placement Checker voucher (CSSPS). Easily verify high school selections. Delivers immediate code details on checkout dashboard.',
    image: 'shs_logo',
    stock: 750,
    originalStock: 1000,
    rating: 4.8,
    vendorId: 'council-waec',
    isFeatured: true,
    reviews: [
      { id: 'rev-p301', user: 'Mawuli Gbeho', rating: 5, comment: 'Instant delivery. The codes are perfectly formatted. Checked my ward’s placement easily.', date: '2026-06-08' }
    ]
  },
  {
    id: 'prod-bill-ecg-token',
    name: 'ECG Smart Prepayment Credit Voucher',
    category: 'Electricity & Water Token',
    price: 100.00,
    description: 'Electricity Company of Ghana (ECG) smart meter token recharge credit. Your customized 20-digit token is generated by our secure linkage system and logged immediately.',
    image: 'ecg_logo',
    stock: 9999,
    originalStock: 10000,
    rating: 4.5,
    vendorId: 'utility-ecg',
    isFeatured: true,
    reviews: [
      { id: 'rev-b101', user: 'Daniel Kojo', rating: 4, comment: 'My smart meter accepted the 20-digit token smoothly. Very convenient.', date: '2026-06-14' }
    ]
  },
  {
    id: 'prod-bill-gwcl',
    name: 'GWCL Water Postpaid Connection Bill',
    category: 'Electricity & Water Token',
    price: 50.00,
    description: 'Ghana Water Company Limited (GWCL) invoice clearance settlement voucher. Easily clear home or business tap bills securely with receipt documentation.',
    image: 'gwcl_logo',
    stock: 9999,
    originalStock: 10000,
    rating: 4.4,
    vendorId: 'utility-gwcl',
    isFeatured: false,
    reviews: []
  }
];

export const CATEGORIES = [
  { id: 'all', name: 'All Services', slug: 'all', icon: 'Cpu' },
  { id: 'data', name: 'Mobile Data Bundles', slug: 'Mobile Data Bundle', icon: 'Smartphone' },
  { id: 'pins', name: 'WAEC Exam Pins', slug: 'WAEC Exam Pin', icon: 'Award' },
  { id: 'bills', name: 'Electricity & Water Tokens', slug: 'Electricity & Water Token', icon: 'Zap' }
];
