import { useState, useCallback, useEffect, useRef } from "react"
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
  priceTypeId: number | null
}

export function ProductSearch({ token, onAddToCart, priceTypeId: _priceTypeId }: ProductSearchProps) {
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Nomenclature[]>([])
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // БАГ ИСПРАВЛЕН: debounce чтобы не спамить API на каждый символ
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const doSearch = useCallback(async (query: string) => {
    setLoading(true)
    setSearched(true)
    setError(null)
    try {
      const data = await fetchNomenclature(token, query)
      setProducts(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки")
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [token])

  // Загружаем все товары при открытии (без поискового запроса)
  useEffect(() => {
    doSearch("")
  }, [doSearch])

  const handleInputChange = (value: string) => {
    setSearch(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      doSearch(value)
    }, 400)
  }

  const handleSearchClick = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    doSearch(search)
  }

  const handleAdd = (product: Nomenclature) => {
    onAddToCart({
      nomenclature: product.id,
      name: product.name,
      price: product.price ?? 0,
      quantity: 1,
      unit: product.unit ?? 796, // 796 = штука (общероссийский классификатор единиц)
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
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>
          <Button variant="outline" onClick={handleSearchClick} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {searched && products.length > 0 && (
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between p-2 rounded-md border hover:bg-muted transition-colors"
              >
                <div className="flex-1 min-w-0 mr-2">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  {product.price !== undefined && (
                    <p className="text-xs text-muted-foreground">{product.price} ₽</p>
                  )}
                </div>
                <Button size="sm" variant="ghost" onClick={() => handleAdd(product)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {searched && products.length === 0 && !loading && !error && (
          <p className="text-sm text-muted-foreground">Товары не найдены</p>
        )}
      </CardContent>
    </Card>
  )
}
