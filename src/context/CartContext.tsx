import React, { createContext, useContext, useState, useEffect } from 'react';
import { CatalogItem } from '../lib/catalog';
import { Coupon, validateAndApplyCoupon, incrementCouponUsage } from '../services/couponService';

export interface CartItem {
  item: CatalogItem;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CatalogItem, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;

  // Coupon state & methods
  appliedCoupon: Coupon | null;
  discountAmount: number;
  applyCoupon: (code: string, cartTotal: number) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
  recordCouponRedemption: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  // Initialize from localStorage on load
  useEffect(() => {
    const saved = localStorage.getItem('hs-aquatics-cart');
    if (saved) {
      try {
        setCartItems(JSON.parse(saved));
      } catch (e) {
        console.error('Error parsing cart items', e);
      }
    }

    const savedCoupon = localStorage.getItem('hs-aquatics-coupon');
    if (savedCoupon) {
      try {
        const parsed = JSON.parse(savedCoupon);
        setAppliedCoupon(parsed.coupon);
        setDiscountAmount(parsed.discountAmount || 0);
      } catch (e) {
        console.error('Error parsing saved coupon', e);
      }
    }
  }, []);

  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('hs-aquatics-cart', JSON.stringify(items));
    window.dispatchEvent(new Event('storage'));
  };

  const addToCart = (item: CatalogItem, quantity: number) => {
    const existingIndex = cartItems.findIndex(cartItem => cartItem.item.id === item.id);
    const updated = [...cartItems];

    if (existingIndex > -1) {
      updated[existingIndex].quantity += quantity;
    } else {
      updated.push({ item, quantity });
    }

    saveCart(updated);
  };

  const removeFromCart = (itemId: string) => {
    const filtered = cartItems.filter(cartItem => cartItem.item.id !== itemId);
    saveCart(filtered);
  };

  const updateQuantity = (itemId: string, delta: number) => {
    const updated = cartItems.map(cartItem => {
      if (cartItem.item.id === itemId) {
        const nextQty = cartItem.quantity + delta;
        return { ...cartItem, quantity: Math.max(1, nextQty) };
      }
      return cartItem;
    });
    saveCart(updated);
  };

  const applyCoupon = async (code: string, cartTotal: number) => {
    const res = await validateAndApplyCoupon(code, cartTotal);
    if (res.success && res.coupon && res.discountAmount !== undefined) {
      setAppliedCoupon(res.coupon);
      setDiscountAmount(res.discountAmount);
      localStorage.setItem(
        'hs-aquatics-coupon',
        JSON.stringify({ coupon: res.coupon, discountAmount: res.discountAmount })
      );
      return { success: true, message: res.message };
    } else {
      return { success: false, message: res.message };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    localStorage.removeItem('hs-aquatics-coupon');
  };

  const recordCouponRedemption = async () => {
    if (appliedCoupon && appliedCoupon.id) {
      await incrementCouponUsage(appliedCoupon.id);
      removeCoupon();
    }
  };

  const clearCart = () => {
    saveCart([]);
    removeCoupon();
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        appliedCoupon,
        discountAmount,
        applyCoupon,
        removeCoupon,
        recordCouponRedemption
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
