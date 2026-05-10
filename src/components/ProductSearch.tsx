import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Package, Search, Loader2, Plus } from "lucide-react"
import { fetchNomenclature } from "@/api"
import type { Nomenclature, CartItem } from "@/types"

interface ProductSearchProps {
  token: string
  onAddToCart: (item: CartItem) => void
}

function getPrice(product: Nomenclature): number {
  if (product.prices && product.prices.length > 0) {
    return product.prices[0].price
  }
  return 0
}

export function ProductSearch({ token, onAddToCart }: ProductSearchProps) {
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Nomenclature[]>([])
  const [searched, setSearched] = useState(false)

  const handleSearch = useCallback(async () => {
    setLoading(true)
    setSearched(true)
    try {
      const data = await fetchNomenclature(token, search.trim())
      setProducts(data)
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [token, search])

  const handleAdd = (product: Nomenclature) => {
    onAddToCart({
      nomenclature: product.id,
      name: product.name,
      price: getPrice(product),
      quantity: 1,
      unit: product.unit ?? 116,
      discount: 0,
      sum_discounted: 0,
    })
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Package className="h-4 w-4" />
          4. Товары
        </CardTitle>
        <CardDescription>Поиск и добавление номенклатуры</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="product-search" className="sr-only">Поиск товара</Label>
            <Input
              id="product-search"
              placeholder="Поиск товара..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button variant="outline" onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {searched && products.length > 0 && (
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {products.map((product) => {
              const price = getPrice(product)
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-2 rounded-md border hover:bg-muted transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    {price > 0 && (
                      <p className="text-xs text-muted-foreground">{price} ₽</p>
                    )}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => handleAdd(product)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        )}

        {searched && products.length === 0 && !loading && (
          <p className="text-sm text-muted-foreground">Товары не найдены</p>
        )}
      </CardContent>
    </Card>
  )
}
