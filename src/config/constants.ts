export const DEFAULT_PAGE_LIMIT = 10;
export const STORE_SETTINGS_ID = "store";

// Valid order status transitions
// key = current status, value = allowed next statuses
export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  pending: ["accepted", "rejected"],
  accepted: ["preparing"],
  preparing: ["ready"],
  ready: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
};

export const SRI_LANKA_PHONE_REGEX = /^(\+94|0)[0-9]{9}$/;
