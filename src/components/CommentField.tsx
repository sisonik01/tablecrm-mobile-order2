import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { MessageSquare } from "lucide-react"

interface CommentFieldProps {
  value: string
  onChange: (value: string) => void
}

export function CommentField({ value, onChange }: CommentFieldProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare className="h-4 w-4" />
          Комментарий
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Label htmlFor="comment" className="sr-only">Комментарий</Label>
        <textarea
          id="comment"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          placeholder="Добавьте комментарий к заказу..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </CardContent>
    </Card>
  )
}
