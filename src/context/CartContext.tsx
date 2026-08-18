import React, { createContext, useContext, useState, useEffect } from 'react';
import { CatalogItem } from '../lib/catalog';
import { Coupon, validateAndApplyCoupon, incrementCouponUsage } from '../services/couponService';

export interface CartItem {
  item: CatalogItem;
  quantity: number;
  selectedSize?: string;
  size?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CatalogItem, quantity: number, selectedSize?: string) => void;
  removeFromCart: (itemId: string, selectedSize?: string) => void;
  updateQuantity: (itemId: string, delta: number, selectedSize?: string) => void;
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

  // Initialize from localStorage on load & listen for storage events across tabs
  useEffect(() => {
    const loadSavedCart = () => {
      const saved = localStorage.getItem('hs-aquatics-cart');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            // Sanitize items
            const sanitized = parsed.map((ci: any) => ({
              ...ci,
              item: {
                ...ci.item,
                price: Number(ci.item?.price) || 0,
                offerPrice: ci.item?.offerPrice ? Number(ci.item.offerPrice) : undefined
              },
              quantity: Math.max(1, Number(ci.quantity) || 1),
              selectedSize: ci.selectedSize || ci.size || ci.item?.selectedSize || ci.item?.size || undefined,
              size: ci.selectedSize || ci.size || ci.item?.selectedSize || ci.item?.size || undefined
            }));
            setCartItems(sanitized);
          }
        } catch (e) {
          console.error('Error parsing cart items', e);
        }
      }

      const savedCoupon = localStorage.getItem('hs-aquatics-coupon');
      if (savedCoupon) {
        try {
          const parsed = JSON.parse(savedCoupon);
          setAppliedCoupon(parsed.coupon);
          setDiscountAmount(Number(parsed.discountAmount) || 0);
        } catch (e) {
          console.error('Error parsing saved coupon', e);
        }
      }
    };

    loadSavedCart();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'hs-aquatics-cart' || e.key === 'hs-aquatics-coupon' || !e.key) {
        loadSavedCart();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('hs-aquatics-cart', JSON.stringify(items));
    window.dispatchEvent(new Event('storage'));
  };

  const addToCart = (item: CatalogItem, quantity: number, selectedSize?: string) => {
    const sizeVal = selectedSize ? selectedSize.trim() : (item.selectedSize ? item.selectedSize.trim() : undefined);
    const existingIndex = cartItems.findIndex(
      cartItem => cartItem.item.id === item.id && (cartItem.selectedSize || cartItem.size || undefined) === sizeVal
    );
    const updated = [...cartItems];

    if (existingIndex > -1) {
      updated[existingIndex].quantity += quantity;
    } else {
      updated.push({
        item: { ...item, selectedSize: sizeVal },
        quantity,
        selectedSize: sizeVal,
        size: sizeVal
      });
    }

    saveCart(updated);
  };

  const removeFromCart = (itemId: string, selectedSize?: string) => {
    const sizeVal = selectedSize ? selectedSize.trim() : undefined;
    const filtered = cartItems.filter(cartItem => {
      if (cartItem.item.id !== itemId) return true;
      if (sizeVal !== undefined) {
        return (cartItem.selectedSize || cartItem.size || undefined) !== sizeVal;
      }
      return false;
    });
    saveCart(filtered);
  };

  const updateQuantity = (itemId: string, delta: number, selectedSize?: string) => {
    const sizeVal = selectedSize ? selectedSize.trim() : undefined;
    const updated = cartItems.map(cartItem => {
      const isMatch = cartItem.item.id === itemId &&
        (sizeVal === undefined || (cartItem.selectedSize || cartItem.size || undefined) === sizeVal);
      if (isMatch) {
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
