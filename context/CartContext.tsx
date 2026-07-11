import React, { createContext, useContext, useState, useEffect } from 'react';
import { CatalogItem } from '../src/lib/catalog';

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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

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
  }, []);

  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('hs-aquatics-cart', JSON.stringify(items));
    // Dispatch standard storage event to update other components or listeners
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

  const clearCart = () => {
    saveCart([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart }}>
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
