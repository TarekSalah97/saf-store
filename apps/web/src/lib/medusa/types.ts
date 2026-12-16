/** The subset of Medusa store API shapes the storefront uses. */

export type OptionValue = {
  id: string;
  value: string;
  option_id: string | null;
  metadata?: Record<string, unknown> | null;
};

export type ProductOption = {
  id: string;
  title: string;
  values: OptionValue[];
};

export type CalculatedPrice = {
  calculated_amount: number | null;
  original_amount: number | null;
  currency_code: string;
};

export type Variant = {
  id: string;
  title: string | null;
  sku: string | null;
  manage_inventory: boolean;
  allow_backorder: boolean;
  inventory_quantity?: number | null;
  thumbnail?: string | null;
  options: OptionValue[];
  calculated_price?: CalculatedPrice | null;
};

export type Category = {
  id: string;
  name: string;
  handle: string;
  description: string | null;
};

export type Collection = {
  id: string;
  title: string;
  handle: string;
};

export type Product = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  handle: string;
  thumbnail: string | null;
  material: string | null;
  metadata: Record<string, unknown> | null;
  images: { id: string; url: string }[];
  options: ProductOption[];
  variants: Variant[];
  categories?: Category[];
  collection?: Collection | null;
};

export type Region = { id: string; name: string; currency_code: string };

export type LineItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  thumbnail: string | null;
  product_title: string | null;
  product_handle: string | null;
  variant_id: string | null;
  variant_title: string | null;
  variant_sku?: string | null;
};

export type Cart = {
  id: string;
  completed_at?: string | null;
  currency_code: string;
  items: LineItem[];
  item_total: number;
  total: number;
  tax_total: number;
  shipping_total: number;
};

export type ShippingOption = {
  id: string;
  name: string;
  amount: number;
  type?: { label: string; description: string } | null;
};

export type Order = {
  id: string;
  display_id: number;
  email: string | null;
  items: LineItem[];
  item_total: number;
  shipping_total: number;
  total: number;
  shipping_address: {
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    address_1: string | null;
    address_2: string | null;
    city: string | null;
  } | null;
};
