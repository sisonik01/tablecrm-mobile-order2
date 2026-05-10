import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Phone, Search, Loader2, User, X } from "lucide-react"
import { fetchContragents } from "@/api"
import type { Contragent } from "@/types"

interface ClientSearchProps {
  token: string
  selectedClient: Contragent | null
  onSelectClient: (client: Contragent) => void
  onClearClient: () => void
}

export function ClientSearch({ token, selectedClient, onSelectClient, onClearClient }: ClientSearchProps) {
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Contragent[]>([])
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!phone.trim()) return
    setLoading(true)
    setSearched(true)
    setError(null)
    try {
      const data = await fetchContragents(token, phone.trim())
      setResults(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка поиска")
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (client: Contragent) => {
    onSelectClient(client)
    setResults([])
    setSearched(false)
    setPhone(client.phone ?? "")
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Phone className="h-4 w-4" />
          2. Клиент
        </CardTitle>
        <CardDescription>Поиск клиента по телефону (необязательно)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="phone" className="sr-only">Телефон</Label>
            <Input
              id="phone"
              placeholder="Телефон"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button variant="outline" onClick={handleSearch} disabled={loading || !phone.trim()}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {searched && results.length > 0 && (
          <div className="space-y-2">
            {results.map((client) => (
              <div
                key={client.id}
                className={`flex items-center gap-2 p-2 rounded-md border cursor-pointer transition-colors ${
                  selectedClient?.id === client.id ? "border-primary bg-primary/5" : "hover:bg-muted"
                }`}
                onClick={() => handleSelect(client)}
              >
                <User className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{client.name}</p>
                  <p className="text-xs text-muted-foreground">{client.phone}</p>
                </div>
                {client.loyality_card_id && (
                  <Badge variant="secondary" className="text-xs">Карта</Badge>
                )}
              </div>
            ))}
          </div>
        )}

        {searched && results.length === 0 && !loading && !error && (
          <p className="text-sm text-muted-foreground">Клиенты не найдены</p>
        )}

        {selectedClient && (
          <div className="flex items-center justify-between p-2 rounded-md bg-primary/5 border border-primary">
            <div className="flex items-center gap-2 min-w-0">
              <User className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{selectedClient.name}</p>
                <p className="text-xs text-muted-foreground">{selectedClient.phone}</p>
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={onClearClient}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
