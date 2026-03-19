export const EVENT_TYPES = {
  PRODUCT_CREATED: 'product.created',
  PRODUCT_UPDATED: 'product.updated',
  INVENTORY_STOCK_CHANGED: 'inventory.stock_changed',
  CART_ITEM_ADDED: 'cart.item_added',
  CART_ITEM_REMOVED: 'cart.item_removed',
  CHECKOUT_COMPLETED: 'checkout.completed',
  ORDER_CREATED: 'order.created',
  ORDER_CONFIRMED: 'order.confirmed',
  PAYMENT_COMPLETED: 'payment.transaction.completed',
} as const;

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];
