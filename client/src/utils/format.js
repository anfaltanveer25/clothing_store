export const DELIVERY_FEE = 200; // must match the server's DELIVERY_FEE

export const formatPrice = (n) => `Rs. ${Number(n).toLocaleString('en-PK')}`;

export const CATEGORIES = [
  { value: 'eastern-stitched', label: 'Eastern Stitched' },
  { value: 'eastern-unstitched', label: 'Eastern Unstitched' },
  { value: 'western-stitched', label: 'Western Stitched' },
];

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label || value;

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });