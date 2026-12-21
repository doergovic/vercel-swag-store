"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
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

import {
  optimisticCartReducer,
  type OptimisticCartAction,
} from "../../lib/utils/optimistic-cart";

type CartMutation = () => Promise<ApiResponse<CartView>>;

type CartContextValue = {
  cart: CartView | null;
  isOpen: boolean;
  isBusy: boolean;
  isOptimistic: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addItem: (productId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export default function CartProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [confirmedCart, setConfirmedCart] = useState<CartView | null>(null);

  const [cart, applyOptimistic] = useOptimistic(
    confirmedCart,
    optimisticCartReducer,
  );

  const [isOpen, setIsOpen] = useState(false);
  const [isReading, setIsReading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isMutationPending, startMutation] = useTransition();

  const mountedRef = useRef(false);
  const requestVersionRef = useRef(0);
  const mutationRef = useRef(false);

  const refreshCart = useCallback(async (): Promise<void> => {
    if (mutationRef.current) {
      return;
    }

    const requestVersion = ++requestVersionRef.current;

    const isCurrent = () =>
      mountedRef.current && requestVersion === requestVersionRef.current;

    setIsReading(true);
    setError(null);

    try {
      const result = await loadCartAction();

      if (!isCurrent()) {
        return;
      }

      if (result.success) {
        setConfirmedCart(result.data);
      } else {
        setError(result.error.message);
      }
    } catch {
      if (isCurrent()) {
        setError("We could not load your cart. Please try again.");
      }
    } finally {
      if (isCurrent()) {
        setIsReading(false);
      }
    }
  }, []);

  const runMutation = useCallback(
    (
      operation: CartMutation,
      optimisticAction?: OptimisticCartAction,
    ): Promise<void> => {
      if (mutationRef.current) {
        return Promise.resolve();
      }

      mutationRef.current = true;

      const requestVersion = ++requestVersionRef.current;

      const isCurrent = () =>
        mountedRef.current && requestVersion === requestVersionRef.current;

      setIsReading(false);
      setError(null);

      // Preserve the existing Promise-returning context methods.
      return new Promise<void>((resolve) => {
        startMutation(async () => {
          try {
            if (optimisticAction) {
              applyOptimistic(optimisticAction);
            }

            const result = await operation();

            if (!isCurrent()) {
              return;
            }

            // Updates after await need their own Transition.
            startMutation(() => {
              if (result.success) {
                setConfirmedCart(result.data);
              } else {
                setError(result.error.message);
              }
            });
          } catch {
            if (isCurrent()) {
              startMutation(() => {
                setError(
                  "We could not confirm the cart update. Reload the cart before trying again.",
                );
              });
            }
          } finally {
            mutationRef.current = false;
            resolve();
          }
        });
      });
    },
    [applyOptimistic, startMutation],
  );

  useEffect(() => {
    mountedRef.current = true;

    if (!mutationRef.current) {
      const requestVersion = ++requestVersionRef.current;

      const isCurrent = () =>
        mountedRef.current && requestVersion === requestVersionRef.current;

      void loadCartAction()
        .then((result) => {
          if (!isCurrent()) {
            return;
          }

          if (result.success) {
            setConfirmedCart(result.data);
          } else {
            setError(result.error.message);
          }
        })
        .catch(() => {
          if (isCurrent()) {
            setError("We could not load your cart. Please try again.");
          }
        })
        .finally(() => {
          if (isCurrent()) {
            setIsReading(false);
          }
        });
    }

    return () => {
      mountedRef.current = false;
      requestVersionRef.current += 1;
    };
  }, []);

  function openCart() {
    setIsOpen(true);
  }

  function closeCart() {
    setIsOpen(false);
  }

  function addItem(productId: string, quantity: number): Promise<void> {
    openCart();

    return runMutation(() => addCartItemAction(productId, quantity));
  }

  function updateItem(itemId: string, quantity: number): Promise<void> {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      setError("Select a valid quantity.");

      return Promise.resolve();
    }

    return runMutation(() => updateCartItemAction(itemId, quantity), {
      type: "quantity",
      itemId,
      quantity,
    });
  }

  function removeItem(itemId: string): Promise<void> {
    return runMutation(() => removeCartItemAction(itemId), {
      type: "remove",
      itemId,
    });
  }

  const isOptimistic = cart !== confirmedCart;

  return (
    <CartContext.Provider
      value={{
        cart,
        isOpen,
        isBusy: isReading || isMutationPending,
        isOptimistic,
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
