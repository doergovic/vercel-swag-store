import "server-only";

import { loadCartAction } from "../../app/actions/cart";
import CartButton from "./cart-button";

export default function CartButtonLoader() {
  const initialCartPromise = loadCartAction();

  return <CartButton initialCartPromise={initialCartPromise} />;
}
