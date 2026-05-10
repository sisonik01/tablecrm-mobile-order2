import type { Contragent, Warehouse, Paybox, Organization, PriceType, Nomenclature, SalePayload } from "@/types"

const BASE_URL = "https://app.tablecrm.com/api/v1"

function extractResult<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  const obj = data as Record<string, unknown>
  if (Array.isArray(obj.result)) return obj.result as T[]
  if (Array.isArray(obj.results)) return obj.results as T[]
  if (Array.isArray(obj.data)) return obj.data as T[]
  return []
}

export async function fetchContragents(token: string, phone: string): Promise<Contragent[]> {
  const res = await fetch(`${BASE_URL}/contragents/?token=${token}&phone=${encodeURIComponent(phone)}`)
  if (!res.ok) throw new Error("Ошибка при поиске клиента")
  const data: unknown = await res.json()
  return extractResult<Contragent>(data)
}

export async function fetchWarehouses(token: string): Promise<Warehouse[]> {
  const res = await fetch(`${BASE_URL}/warehouses/?token=${token}`)
  if (!res.ok) throw new Error("Ошибка загрузки складов")
  const data: unknown = await res.json()
  return extractResult<Warehouse>(data)
}

export async function fetchPayboxes(token: string): Promise<Paybox[]> {
  const res = await fetch(`${BASE_URL}/payboxes/?token=${token}`)
  if (!res.ok) throw new Error("Ошибка загрузки счетов")
  const data: unknown = await res.json()
  return extractResult<Paybox>(data)
}

export async function fetchOrganizations(token: string): Promise<Organization[]> {
  const res = await fetch(`${BASE_URL}/organizations/?token=${token}`)
  if (!res.ok) throw new Error("Ошибка загрузки организаций")
  const data: unknown = await res.json()
  return extractResult<Organization>(data)
}

export async function fetchPriceTypes(token: string): Promise<PriceType[]> {
  const res = await fetch(`${BASE_URL}/price_types/?token=${token}`)
  if (!res.ok) throw new Error("Ошибка загрузки типов цен")
  const data: unknown = await res.json()
  return extractResult<PriceType>(data)
}

export async function fetchNomenclature(token: string, search?: string): Promise<Nomenclature[]> {
  const params = new URLSearchParams({ token })
  if (search) params.append("search", search)
  const res = await fetch(`${BASE_URL}/nomenclature/?${params.toString()}`)
  if (!res.ok) throw new Error("Ошибка загрузки товаров")
  const data: unknown = await res.json()
  return extractResult<Nomenclature>(data)
}

export async function createSale(token: string, payload: SalePayload[]): Promise<unknown> {
  const url = `${BASE_URL}/docs_sales/?token=${token}`

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const error = await res.text()
    throw new Error(`Ошибка создания продажи: ${error}`)
  }
  return res.json()
}
