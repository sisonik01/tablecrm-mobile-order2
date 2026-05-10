import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react"
import type { CartItem } from "@/types"

interface CartProps {
  items: CartItem[]
  onUpdateQuantity: (index: number, quantity: number) => void
  onUpdatePrice: (index: number, price: number) => void
  onUpdateDiscount: (index: number, discount: number) => void
  onRemove: (index: number) => void
}

export function Cart({ items, onUpdateQuantity, onUpdatePrice, onUpdateDiscount, onRemove }: CartProps) {
  const total = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity - item.sum_discounted
    return sum + itemTotal
  }, 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="h-4 w-4" />
          Корзина
        </CardTitle>
        <CardDescription>Количество, цена и сумма по позициям</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Добавьте хотя бы один товар</p>
        ) : (
          <>
            {items.map((item, index) => (
              <div key={`${item.nomenclature}-${index}`} className="space-y-2 p-3 border rounded-md">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate flex-1">{item.name}</p>
                  <Button size="sm" variant="ghost" onClick={() => onRemove(index)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Кол-во</p>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0"
                        onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm w-8 text-center">{item.quantity}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0"
                        onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Цена</p>
                    <Input
                      type="number"
                      className="h-7 text-sm"
                      value={item.price}
                      onChange={(e) => onUpdatePrice(index, Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Скидка</p>
                    <Input
                      type="number"
                      className="h-7 text-sm"
                      value={item.discount}
                      onChange={(e) => {
                        const discount = Number(e.target.value)
                        onUpdateDiscount(index, discount)
                      }}
                    />
                  </div>
                </div>
                <div className="text-right text-sm font-medium">
                  Сумма: {(item.price * item.quantity - item.sum_discounted).toFixed(2)} ₽
                </div>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between items-center font-semibold">
              <span>Итого:</span>
              <span>{total.toFixed(2)} ₽</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
