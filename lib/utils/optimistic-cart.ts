import type { CartView } from "../../models/cart";

export type OptimisticCartAction =
  | {
      type: "quantity";
      itemId: string;
      quantity: number;
    }
  | {
      type: "remove";
      itemId: string;
    };

export function optimisticCartReducer(
  cart: CartView | null,
  action: OptimisticCartAction,
): CartView | null {
  if (!cart) {
    return cart;
  }

  const currentItem = cart.items.find(
    (item) => item.productId === action.itemId,
  );

  if (!currentItem) {
    return cart;
  }

  if (
    action.type === "quantity" &&
    (!Number.isSafeInteger(action.quantity) ||
      action.quantity < 1 ||
      action.quantity === currentItem.quantity)
  ) {
    return cart;
  }

  const items =
    action.type === "remove"
      ? cart.items.filter((item) => item.productId !== action.itemId)
      : cart.items.map((item) =>
          item.productId === action.itemId
            ? { ...item, quantity: action.quantity }
            : item,
        );

  return {
    ...cart,
    items,
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
  };
}
