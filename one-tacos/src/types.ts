export interface CustomTacoOptions {
  size: 'M' | 'L' | 'XL' | 'XXL';
  meats: string[];
  sauces: string[];
  gratinOption?: {
    cheese: 'Cheddar' | 'Raclette' | 'Emmental' | 'Mozza';
    toffeePrefixTopping?: string; // e.g. "Bacon Fumé", "Lardons", "Oignons Caramelisés", "Poulet fumé"
  };
  extras: string[]; // custom ton plus options
}

export type MenuItemType = 
  | 'custom_taco' 
  | 'signature_taco' 
  | 'farmer_taco' 
  | 'bol' 
  | 'a_partager' 
  | 'frites' 
  | 'megatacos' 
  | 'tacos_kids' 
  | 'dessert' 
  | 'boisson';

export interface CartItem {
  id: string;
  type: MenuItemType;
  name: string;
  categoryName: string;
  basePrice: number;
  totalPrice: number;
  quantity: number;
  customizationDescription?: string;
  customDetails?: {
    size?: string;
    meats?: string[];
    sauces?: string[];
    gratin?: string;
    gratinGarniture?: string;
    extras?: string[];
  };
}

export interface OrderItem {
  name: string;
  category: string;
  price: number;
  quantity: number;
  details?: string;
}

export interface Order {
  id?: string;
  tableNumber: string;
  status: 'pending' | 'preparing' | 'completed' | 'cancelled';
  timestamp: number;
  total: number;
  items: OrderItem[];
  customerNote?: string;
}

export interface TacoSizeOption {
  id: 'M' | 'L' | 'XL' | 'XXL';
  label: string;
  meatCount: number;
  price: number;
}

export interface ExtraTopping {
  name: string;
  price: number;
  category: 'plus_0.50' | 'plus_0.90';
}
