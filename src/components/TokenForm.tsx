import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { KeyRound, Loader2, CheckCircle } from "lucide-react"

interface TokenFormProps {
  onConnect: (token: string) => Promise<void>
  isConnected: boolean
}

export function TokenForm({ onConnect, isConnected }: TokenFormProps) {
  const [token, setToken] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token.trim()) return
    setLoading(true)
    try {
      await onConnect(token.trim())
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4" />
          1. Подключение кассы
        </CardTitle>
        <CardDescription>Введите токен и загрузите справочники</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="token" className="sr-only">Token</Label>
            <Input
              id="token"
              placeholder="Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={isConnected}
            />
          </div>
          <Button type="submit" disabled={loading || isConnected || !token.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isConnected ? (
              <CheckCircle className="h-4 w-4" />
            ) : null}
            {isConnected ? "Подключено" : "Подключить"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
