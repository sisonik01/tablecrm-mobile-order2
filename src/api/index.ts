import type { Contragent, Warehouse, Paybox, Organization, PriceType, Nomenclature, SalePayload } from "@/types"

// БАГ ИСПРАВЛЕН: используем относительный путь — работает через Vite proxy (dev) и Vercel rewrite (prod)
// Это решает CORS — браузер обращается к тому же домену, а не к app.tablecrm.com напрямую
const BASE_URL = "/api/v1"

export async function fetchContragents(token: string, phone: string): Promise<Contragent[]> {
  const params = new URLSearchParams({ token, phone: phone.trim() })
  const res = await fetch(`${BASE_URL}/contragents/?${params.toString()}`)
  if (!res.ok) throw new Error(`Ошибка при поиске клиента: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

export async function fetchWarehouses(token: string): Promise<Warehouse[]> {
  const res = await fetch(`${BASE_URL}/warehouses/?token=${token}`)
  if (!res.ok) throw new Error(`Ошибка загрузки складов: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

export async function fetchPayboxes(token: string): Promise<Paybox[]> {
  const res = await fetch(`${BASE_URL}/payboxes/?token=${token}`)
  if (!res.ok) throw new Error(`Ошибка загрузки счетов: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

export async function fetchOrganizations(token: string): Promise<Organization[]> {
  const res = await fetch(`${BASE_URL}/organizations/?token=${token}`)
  if (!res.ok) throw new Error(`Ошибка загрузки организаций: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

export async function fetchPriceTypes(token: string): Promise<PriceType[]> {
  const res = await fetch(`${BASE_URL}/price_types/?token=${token}`)
  if (!res.ok) throw new Error(`Ошибка загрузки типов цен: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

export async function fetchNomenclature(token: string, search?: string): Promise<Nomenclature[]> {
  const params = new URLSearchParams({ token })
  if (search && search.trim()) params.append("search", search.trim())
  const res = await fetch(`${BASE_URL}/nomenclature/?${params.toString()}`)
  if (!res.ok) throw new Error(`Ошибка загрузки товаров: ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.results ?? data.data ?? []
}

// БАГ ИСПРАВЛЕН: отправляем объект (не массив), убрали лишний Authorization header
export async function createSale(token: string, payload: SalePayload, conduct: boolean = false): Promise<unknown> {
  const url = `${BASE_URL}/docs_sales/?token=${token}`

  const body: SalePayload = conduct
    ? { ...payload, status: true }
    : { ...payload, status: false }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    let errorText = ""
    try {
      const errData = await res.json()
      errorText = JSON.stringify(errData)
    } catch {
      errorText = await res.text()
    }
    throw new Error(`Ошибка ${res.status}: ${errorText}`)
  }

  return res.json()
}
