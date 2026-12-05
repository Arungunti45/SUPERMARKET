/**
 * Validates product fields before adding or updating inventory.
 * Returns an error message string, or null if valid.
 */
export function validateProductInput(
  { productname, productCategory, productQuantity, productActualPrice, productSellingPrice, ProductExpiry },
  { allowZeroQty = false, requireFutureExpiry = false } = {}
) {
  const name = String(productname || "").trim();
  if (name.length < 2) {
    return "Product name must be at least 2 characters";
  }
  if (!/^[a-zA-Z][a-zA-Z0-9\s&.,'()-]*$/.test(name)) {
    return "Product name must start with a letter and contain valid text (not only numbers)";
  }
  if (!productCategory) {
    return "Please select a product category";
  }

  const qty = Number(productQuantity);
  if (!Number.isFinite(qty) || (allowZeroQty ? qty < 0 : qty <= 0)) {
    return allowZeroQty
      ? "Stock quantity cannot be negative"
      : "Stock quantity must be greater than 0";
  }

  const actual = Number(productActualPrice);
  const selling = Number(productSellingPrice);
  if (!Number.isFinite(actual) || actual <= 0 || !Number.isFinite(selling) || selling <= 0) {
    return "MRP / Actual Price and Selling Price must be greater than 0";
  }
  if (selling < actual) {
    return "Selling Price should not be less than MRP / Actual Price";
  }

  if (!ProductExpiry) {
    return "Please select an expiry date";
  }
  if (requireFutureExpiry) {
    const expiryDate = new Date(ProductExpiry);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(expiryDate.getTime()) || expiryDate < today) {
      return "Expiry date cannot be in the past";
    }
  }

  return null;
}

/**
 * Validates store and owner names.
 * Returns an error message string, or null if valid.
 */
export function validateStoreInfo(storeName, ownerName) {
  const store = String(storeName || "").trim();
  const owner = String(ownerName || "").trim();
  if (store.length < 2) {
    return "Store Name must be at least 2 characters";
  }
  if (!/^[a-zA-Z][a-zA-Z0-9\s&.,'()-]*$/.test(store)) {
    return "Store Name must start with a letter and contain valid text";
  }
  if (owner.length < 2) {
    return "Owner Name must be at least 2 characters";
  }
  if (!/^[a-zA-Z\s.'-]+$/.test(owner)) {
    return "Owner Name should contain only letters and spaces";
  }
  return null;
}
