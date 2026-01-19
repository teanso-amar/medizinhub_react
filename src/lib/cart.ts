// lib/cart.ts

const CART_ID_KEY = "magento_guest_cart_id";
const CART_ITEMS_KEY = "magento_guest_cart_items";

export type CartItemMap = {
  [sku: string]: {
    quantity: number; 
  };
};

export function getCartId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CART_ID_KEY);
}

export function setCartId(cartId: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_ID_KEY, cartId);
  window.dispatchEvent(new CustomEvent("cartIdUpdated", { detail: { cartId } }));
}

export function getCartItems(): CartItemMap {
  if (typeof window === "undefined") return {};
  const stored = localStorage.getItem(CART_ITEMS_KEY);
  return stored ? JSON.parse(stored) : {};
}

export function setCartItems(items: CartItemMap) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("cartSyncSuccess", { detail: {} }));
}

export function getCartItem(sku: string) {
  const items = getCartItems();
  return items[sku] || null;
}

// ✅ Updated: Only store quantity
export function updateCartItem(sku: string, quantity: number) {
  const items = getCartItems();
  items[sku] = { quantity };
  setCartItems(items);
}

export function removeCartItem(sku: string) {
  const items = getCartItems();
  delete items[sku];
  setCartItems(items);
}

export function getLocalCartCount(): number {
  const items = getCartItems();
  return Object.keys(items).length;
}

export function clearCart() {clearCart
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_ID_KEY);
  localStorage.removeItem(CART_ITEMS_KEY);
}

export function clearGuestCartId() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_ID_KEY);
}

// ✅ Updated: Sync from backend (no cartItemId)
export function syncCartItemsFromBackend(
  backendItems: Array<{
    id: number;
    quantity: number;
    product: { sku: string };
  }>
) {
  if (typeof window === "undefined") return;

  const items: Record<string, { quantity: number }> = {};

  backendItems.forEach(item => {
    items[item.product.sku] = {
      quantity: item.quantity,
    };
  });

  localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cartSyncSuccess"));
}