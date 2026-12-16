import React from 'react';
import {
  Car,
  Coffee,
  Fuel,
  Headphones,
  Laptop,
  Monitor,
  Mouse,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Utensils,
} from 'lucide-react';
import { ReceiptCategory, WarrantyCategory } from '../types';

export function CategoryIcon({
  category,
  merchant = '',
  className = 'w-5 h-5',
}: {
  category: ReceiptCategory;
  merchant?: string;
  className?: string;
}) {
  const lower = merchant.toLowerCase();
  if (lower.includes('coffee') || lower.includes('zus') || lower.includes('kopi')) {
    return <Coffee className={className} />;
  }
  if (lower.includes('grab') || lower.includes('uber')) {
    return <Car className={className} />;
  }
  if (lower.includes('petronas') || lower.includes('shell')) {
    return <Fuel className={className} />;
  }
  switch (category) {
    case 'Makanan':
      return <Utensils className={className} />;
    case 'Pengangkutan':
      return <Fuel className={className} />;
    case 'Barang Dapur':
      return <ShoppingCart className={className} />;
    case 'Lain-lain':
      return <ShoppingBag className={className} />;
    default:
      return <ReceiptText className={className} />;
  }
}

export function getCategoryIconBoxStyle(category: ReceiptCategory): string {
  switch (category) {
    case 'Makanan':
      return 'bg-[#ff4799]/15 border-[#ff4799]/35 text-[#ffb0c9]';
    case 'Pengangkutan':
      return 'bg-[#00dbe9]/15 border-[#00dbe9]/35 text-[#00dbe9]';
    case 'Barang Dapur':
      return 'bg-[#c55002]/20 border-[#ffb694]/35 text-[#ffb694]';
    case 'Lain-lain':
      return 'bg-[#363244]/80 border-[#a98891]/40 text-[#ffb0c9]';
  }
}

export function WarrantyIcon({
  productName,
  category,
  className = 'w-5 h-5',
}: {
  productName: string;
  category: WarrantyCategory;
  className?: string;
}) {
  const lower = productName.toLowerCase();
  if (lower.includes('airpods') || lower.includes('sony') || lower.includes('head')) {
    return <Headphones className={className} />;
  }
  if (lower.includes('monitor') || lower.includes('tv') || lower.includes('skrin')) {
    return <Monitor className={className} />;
  }
  if (lower.includes('mouse') || lower.includes('tetikus')) {
    return <Mouse className={className} />;
  }
  if (lower.includes('laptop') || lower.includes('macbook')) {
    return <Laptop className={className} />;
  }
  switch (category) {
    case 'Elektronik':
      return <Headphones className={className} />;
    case 'Perkakasan Rumah':
      return <Monitor className={className} />;
    case 'Gajet':
      return <Smartphone className={className} />;
    default:
      return <ShoppingBag className={className} />;
  }
}
