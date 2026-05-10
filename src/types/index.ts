export interface Contragent {
  id: number
  name: string
  phone: string
  loyality_card_id?: number
}

export interface Warehouse {
  id: number
  name: string
}

export interface Paybox {
  id: number
  name: string
}

export interface Organization {
  id: number
  name: string
}

export interface PriceType {
  id: number
  name: string
}

export interface Nomenclature {
  id: number
  name: string
  price?: number
  unit?: number
}

export interface CartItem {
  nomenclature: number
  name: string
  price: number
  quantity: number
  unit: number
  discount: number
  sum_discounted: number
}

export interface SalePayload {
  priority: number
  dated: number
  operation: string
  tax_included: boolean
  tax_active: boolean
  goods: {
    price: number
    quantity: number
    unit: number
    discount: number
    sum_discounted: number
    nomenclature: number
  }[]
  settings: Record<string, string>
  loyality_card_id?: number
  // БАГ ИСПРАВЛЕН: добавлены price_type и comment в тип
  price_type?: number
  comment?: string
  warehouse: number
  contragent: number
  paybox: number
  organization: number
  status: boolean
  paid_rubles: number
  paid_lt: number
}
