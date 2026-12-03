"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ApiResponse } from "../../models/api-response";
import type { CartView } from "../../models/cart";
import {
  addCartItemAction,
  loadCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "../../app/actions/cart";

type CartContextValue = {
  cart: CartView | null;
  isOpen: boolean;
  isBusy: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addItem: (productId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
};

type CartOperation = () => Promise<ApiResponse<CartView | null>>;

const CartContext = createContext<CartContextValue | null>(null);

export default function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartView | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(false);
  const requestVersionRef = useRef(0);
  const mutationRef = useRef(false);

  const execute = useCallback(
    async (operation: CartOperation, isMutation = false): Promise<void> => {
      // Prevent overlapping cart mutations.
      if (mutationRef.current) {
        return;
      }

      if (isMutation) {
        mutationRef.current = true;
      }

      const requestVersion = ++requestVersionRef.current;

      setIsBusy(true);
      setError(null);

      try {
        const result = await operation();

        // A late read must not overwrite a newer mutation result.
        if (
          !mountedRef.current ||
          requestVersion !== requestVersionRef.current
        ) {
          return;
        }

        if (result.success) {
          setCart(result.data);
        } else {
          setError(result.error.message);
        }
      } catch {
        if (
          mountedRef.current &&
          requestVersion === requestVersionRef.current
        ) {
          setError(
            "The request could not be confirmed. Reload the cart before trying again.",
          );
        }
      } finally {
        if (isMutation) {
          mutationRef.current = false;
        }

        if (
          mountedRef.current &&
          requestVersion === requestVersionRef.current
        ) {
          setIsBusy(false);
        }
      }
    },
    [],
  );

  const refreshCart = useCallback(() => execute(loadCartAction), [execute]);

  useEffect(() => {
    mountedRef.current = true;

    void refreshCart();

    return () => {
      mountedRef.current = false;
      requestVersionRef.current += 1;
    };
  }, [refreshCart]);

  function openCart() {
    setIsOpen(true);
  }

  function closeCart() {
    setIsOpen(false);
  }

  function addItem(productId: string, quantity: number): Promise<void> {
    openCart();

    return execute(() => addCartItemAction(productId, quantity), true);
  }

  function updateItem(itemId: string, quantity: number): Promise<void> {
    return execute(() => updateCartItemAction(itemId, quantity), true);
  }

  function removeItem(itemId: string): Promise<void> {
    return execute(() => removeCartItemAction(itemId), true);
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        isBusy,
        error,
        openCart,
        closeCart,
        refreshCart,
        addItem,
        updateItem,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }

  return context;
}
