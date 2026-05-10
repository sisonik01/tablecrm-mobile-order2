import { useState, useCallback } from "react"
import { TokenForm } from "@/components/TokenForm"
import { ClientSearch } from "@/components/ClientSearch"
import { SaleParams } from "@/components/SaleParams"
import { ProductSearch } from "@/components/ProductSearch"
import { Cart } from "@/components/Cart"
import { CommentField } from "@/components/CommentField"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import {
  fetchWarehouses,
  fetchPayboxes,
  fetchOrganizations,
  fetchPriceTypes,
  createSale,
} from "@/api"
import type {
  Contragent,
  Warehouse,
  Paybox,
  Organization,
  PriceType,
  CartItem,
  SalePayload,
} from "@/types"

function App() {
  const [token, setToken] = useState("")
  const [isConnected, setIsConnected] = useState(false)

  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [payboxes, setPayboxes] = useState<Paybox[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [priceTypes, setPriceTypes] = useState<PriceType[]>([])

  const [selectedClient, setSelectedClient] = useState<Contragent | null>(null)
  const [selectedOrg, setSelectedOrg] = useState<number | null>(null)
  const [selectedPaybox, setSelectedPaybox] = useState<number | null>(null)
  const [selectedWarehouse, setSelectedWarehouse] = useState<number | null>(null)
  const [selectedPriceType, setSelectedPriceType] = useState<number | null>(null)

  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleConnect = useCallback(async (newToken: string) => {
    try {
      const [wh, pb, org, pt] = await Promise.all([
        fetchWarehouses(newToken),
        fetchPayboxes(newToken),
        fetchOrganizations(newToken),
        fetchPriceTypes(newToken),
      ])
      setWarehouses(wh)
      setPayboxes(pb)
      setOrganizations(org)
      setPriceTypes(pt)
      setToken(newToken)
      setIsConnected(true)
      toast.success("Касса подключена")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка подключения")
      throw err
    }
  }, [])

  const handleAddToCart = useCallback((item: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.findIndex((i) => i.nomenclature === item.nomenclature)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = { ...updated[existing], quantity: updated[existing].quantity + 1 }
        return updated
      }
      return [...prev, item]
    })
  }, [])

  const handleUpdateQuantity = useCallback((index: number, quantity: number) => {
    setCartItems((prev) => {
      const updated = [...prev]
      const item = updated[index]
      // БАГ ИСПРАВЛЕН: пересчитываем sum_discounted при изменении количества
      const sumDiscounted = (item.price * quantity * item.discount) / 100
      updated[index] = { ...item, quantity, sum_discounted: sumDiscounted }
      return updated
    })
  }, [])

  const handleUpdatePrice = useCallback((index: number, price: number) => {
    setCartItems((prev) => {
      const updated = [...prev]
      const item = updated[index]
      // БАГ ИСПРАВЛЕН: пересчитываем sum_discounted при изменении цены
      const sumDiscounted = (price * item.quantity * item.discount) / 100
      updated[index] = { ...item, price, sum_discounted: sumDiscounted }
      return updated
    })
  }, [])

  const handleUpdateDiscount = useCallback((index: number, discount: number) => {
    setCartItems((prev) => {
      const updated = [...prev]
      const item = updated[index]
      // sum_discounted = абсолютная сумма скидки (не итог)
      const sumDiscounted = (item.price * item.quantity * discount) / 100
      updated[index] = { ...item, discount, sum_discounted: sumDiscounted }
      return updated
    })
  }, [])

  const handleRemoveFromCart = useCallback((index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index))
  }, [])

  // БАГ ИСПРАВЛЕН: buildPayload возвращает SalePayload (объект), не массив
  const buildPayload = (conduct: boolean): SalePayload => {
    const total = cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity - item.sum_discounted)
    }, 0)

    const payload: SalePayload = {
      priority: 0,
      dated: Math.floor(Date.now() / 1000),
      // БАГ ИСПРАВЛЕН: operation должна быть корректной строкой
      operation: "sale",
      tax_included: false,
      tax_active: false,
      goods: cartItems.map((item) => ({
        price: item.price,
        quantity: item.quantity,
        unit: item.unit,
        discount: item.discount,
        sum_discounted: item.sum_discounted,
        nomenclature: item.nomenclature,
      })),
      settings: {},
      warehouse: selectedWarehouse!,
      // БАГ ИСПРАВЛЕН: contragent может быть null если клиент не выбран — теперь передаём 0 или реальный id
      contragent: selectedClient?.id ?? 0,
      paybox: selectedPaybox!,
      organization: selectedOrg!,
      status: conduct,
      paid_rubles: total,
      paid_lt: 0,
      comment: comment,
    }

    if (selectedClient?.loyality_card_id) {
      payload.loyality_card_id = selectedClient.loyality_card_id
    }

    if (selectedPriceType) {
      payload.price_type = selectedPriceType
    }

    return payload
  }

  const handleCreateSale = async (conduct: boolean) => {
    if (!selectedOrg || !selectedPaybox || !selectedWarehouse || cartItems.length === 0) {
      toast.error("Заполните все обязательные поля и добавьте товары")
      return
    }
    setSubmitting(true)
    try {
      const payload = buildPayload(conduct)
      await createSale(token, payload, conduct)
      toast.success(conduct ? "Продажа создана и проведена" : "Продажа создана")
      setCartItems([])
      setComment("")
      setSelectedClient(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setSubmitting(false)
    }
  }

  // БАГ ИСПРАВЛЕН: клиент необязателен (contragent=0 допустим), убираем из обязательных
  const isFormValid = selectedOrg && selectedPaybox && selectedWarehouse && cartItems.length > 0

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-md px-4 py-6 space-y-4">
        <div className="text-center space-y-1">
          <p className="text-xs text-muted-foreground">tablecrm.com</p>
          <h1 className="text-xl font-bold">Мобильный заказ</h1>
          <p className="text-sm text-muted-foreground">
            WebApp для создания продажи и проведения в один клик.
          </p>
          {!isConnected && (
            <p className="text-xs text-orange-600 font-medium mt-2">Касса не подключена</p>
          )}
        </div>

        <TokenForm onConnect={handleConnect} isConnected={isConnected} />

        {isConnected && (
          <>
            <ClientSearch
              token={token}
              selectedClient={selectedClient}
              onSelectClient={setSelectedClient}
              onClearClient={() => setSelectedClient(null)}
            />

            <SaleParams
              organizations={organizations}
              payboxes={payboxes}
              warehouses={warehouses}
              priceTypes={priceTypes}
              selectedOrg={selectedOrg}
              selectedPaybox={selectedPaybox}
              selectedWarehouse={selectedWarehouse}
              selectedPriceType={selectedPriceType}
              onSelectOrg={setSelectedOrg}
              onSelectPaybox={setSelectedPaybox}
              onSelectWarehouse={setSelectedWarehouse}
              onSelectPriceType={setSelectedPriceType}
            />

            <ProductSearch token={token} onAddToCart={handleAddToCart} priceTypeId={selectedPriceType} />

            <Cart
              items={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onUpdatePrice={handleUpdatePrice}
              onUpdateDiscount={handleUpdateDiscount}
              onRemove={handleRemoveFromCart}
            />

            <CommentField value={comment} onChange={setComment} />

            <Separator />

            <div className="space-y-2 pb-6">
              <Button
                className="w-full"
                size="lg"
                disabled={!isFormValid || submitting}
                onClick={() => handleCreateSale(false)}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Создать продажу
              </Button>
              <Button
                className="w-full"
                size="lg"
                variant="secondary"
                disabled={!isFormValid || submitting}
                onClick={() => handleCreateSale(true)}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Создать и провести
              </Button>
            </div>
          </>
        )}
      </div>
      <Toaster />
    </div>
  )
}

export default App
