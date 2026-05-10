export interface Contragent {
  id: number
  name: string
  phone: string
  phone_code?: string
  contragent_type?: string
  cashbox?: number
  email?: string | null
}

export interface Warehouse {
  id: number
  name: string
  description?: string
  type?: string
  status?: boolean
}

export interface Paybox {
  id: number
  name: string
  balance?: number
  organization_id?: number | null
}

export interface Organization {
  id: number
  short_name: string
  full_name: string | null
  work_name: string | null
  type: string
}

export interface PriceType {
  id: number
  name: string
}

export interface NomenclaturePrice {
  price_type_id: number
  price: number
}

export interface Nomenclature {
  id: number
  name: string
  unit: number | null
  unit_name?: string
  prices: NomenclaturePrice[] | null
  type?: string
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
  warehouse: number
  contragent: number
  paybox: number
  organization: number
  status: boolean
  paid_rubles: number
  paid_lt: number
}
