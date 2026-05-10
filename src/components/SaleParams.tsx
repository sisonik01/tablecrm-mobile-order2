import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Settings } from "lucide-react"
import type { Warehouse, Paybox, Organization, PriceType } from "@/types"

interface SaleParamsProps {
  organizations: Organization[]
  payboxes: Paybox[]
  warehouses: Warehouse[]
  priceTypes: PriceType[]
  selectedOrg: number | null
  selectedPaybox: number | null
  selectedWarehouse: number | null
  selectedPriceType: number | null
  onSelectOrg: (id: number) => void
  onSelectPaybox: (id: number) => void
  onSelectWarehouse: (id: number) => void
  onSelectPriceType: (id: number) => void
}

function getOrgName(org: Organization): string {
  return org.short_name || org.full_name || org.work_name || `#${org.id}`
}

export function SaleParams({
  organizations,
  payboxes,
  warehouses,
  priceTypes,
  selectedOrg,
  selectedPaybox,
  selectedWarehouse,
  selectedPriceType,
  onSelectOrg,
  onSelectPaybox,
  onSelectWarehouse,
  onSelectPriceType,
}: SaleParamsProps) {
  const orgLabel = selectedOrg ? getOrgName(organizations.find(o => o.id === selectedOrg)!) : undefined
  const payboxLabel = selectedPaybox ? payboxes.find(p => p.id === selectedPaybox)?.name : undefined
  const warehouseLabel = selectedWarehouse ? warehouses.find(w => w.id === selectedWarehouse)?.name : undefined
  const priceTypeLabel = selectedPriceType ? priceTypes.find(p => p.id === selectedPriceType)?.name : undefined

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Settings className="h-4 w-4" />
          3. Параметры продажи
        </CardTitle>
        <CardDescription>Счёт, организация, склад и тип цены</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Организация</Label>
          <Select
            value={selectedOrg?.toString() ?? ""}
            onValueChange={(v) => onSelectOrg(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите организацию">
                {orgLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {organizations.map((org) => (
                <SelectItem key={org.id} value={org.id.toString()}>
                  {getOrgName(org)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Счёт</Label>
          <Select
            value={selectedPaybox?.toString() ?? ""}
            onValueChange={(v) => onSelectPaybox(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите счёт">
                {payboxLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {payboxes.map((pb) => (
                <SelectItem key={pb.id} value={pb.id.toString()}>
                  {pb.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Склад</Label>
          <Select
            value={selectedWarehouse?.toString() ?? ""}
            onValueChange={(v) => onSelectWarehouse(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите склад">
                {warehouseLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {warehouses.map((wh) => (
                <SelectItem key={wh.id} value={wh.id.toString()}>
                  {wh.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Тип цены</Label>
          <Select
            value={selectedPriceType?.toString() ?? ""}
            onValueChange={(v) => onSelectPriceType(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите тип цены">
                {priceTypeLabel}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {priceTypes.map((pt) => (
                <SelectItem key={pt.id} value={pt.id.toString()}>
                  {pt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}
