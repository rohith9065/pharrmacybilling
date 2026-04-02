import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Users,
  Pill,
  Receipt,
  Calendar,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Package
} from "lucide-react"
import { apiGet } from "@/lib/api"

type SummaryResponse = {
  totalCustomers: number
  totalMedicines?: number
  totalStock: number
  revenueToday: number | null
  activeSubscriptions: number
}

type Invoice = {
  id: string
  customerId?: string
  total: number
  createdAt: string
}

type Medicine = {
  id: string
  name: string
  stock: number
  minStock?: number
}

export default function Dashboard() {
  const [summary, setSummary] = useState<SummaryResponse | null>(null)
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([])
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        setError(null)

        const [summaryData, invoicesData, medsData] = await Promise.all([
          apiGet("/reports/dashboard-summary"),
          apiGet("/billing"),
          apiGet("/medicines")
        ])

        setSummary(summaryData)

        // Sort invoices and take latest 5
        const sorted = (invoicesData ?? []).sort(
          (a: Invoice, b: Invoice) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setRecentInvoices(sorted.slice(0, 5))

        setMedicines(medsData ?? [])
      } catch (err: any) {
        console.error("Dashboard Error:", err)
        setError(err.message || "Failed to load dashboard")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  /** Low stock logic */
  const lowStockAlerts = useMemo(() => {
    return medicines
      .filter((m) => m.minStock != null && m.stock < m.minStock)
      .map((m) => ({
        medicine: m.name,
        stock: m.stock,
        minStock: m.minStock!,
        status: m.stock <= m.minStock! / 2 ? "critical" : "low"
      }))
  }, [medicines])

  const currency = (v: number | null | undefined) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(v ?? 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
        <p className="text-muted-foreground">Your live pharmacy insights</p>
      </div>

      {loading && (
        <div className="p-3 bg-muted/50 rounded-lg text-sm">Loading dashboard...</div>
      )}

      {error && (
        <div className="p-3 bg-destructive/20 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Customers */}
        <Card className="hover:shadow-lg transition">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.totalCustomers ?? "—"}</div>
          </CardContent>
        </Card>

        {/* Total Stock */}
        <Card className="hover:shadow-lg transition">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Medicines in Stock</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.totalStock ?? "—"}</div>
            <p className="text-xs text-muted-foreground">
              {lowStockAlerts.length} low stock
            </p>
          </CardContent>
        </Card>

        {/* Today's Revenue */}
        <Card className="hover:shadow-lg transition">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {currency(summary?.revenueToday)}
            </div>
          </CardContent>
        </Card>

        {/* Active Subscriptions */}
        <Card className="hover:shadow-lg transition">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Active Subscriptions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.activeSubscriptions ?? "—"}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity + Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* RECENT INVOICES */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest bills and customer updates</CardDescription>
          </CardHeader>

          <CardContent>
            {recentInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            ) : (
              <div className="space-y-4">
                {recentInvoices.map((inv) => (
                  <div key={inv.id} className="p-3 bg-muted/40 rounded-lg flex justify-between">
                    <div>
                      <p className="font-medium">Invoice #{inv.id}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(inv.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge className="bg-success text-success-foreground">
                      {currency(inv.total)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* STOCK ALERTS */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Stock Alerts
            </CardTitle>
            <CardDescription>Medicines below minimum stock</CardDescription>
          </CardHeader>

          <CardContent>
            {lowStockAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">All stocks look good</p>
            ) : (
              lowStockAlerts.map((alert, idx) => (
                <div key={idx} className="p-3 border rounded-lg mb-3">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium text-sm">{alert.medicine}</p>
                    <Badge
                      variant={alert.status === "critical" ? "destructive" : "secondary"}
                    >
                      {alert.status === "critical" ? "Critical" : "Low"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {alert.stock} units left (Min: {alert.minStock})
                  </p>
                </div>
              ))
            )}

            <Button
              className="w-full mt-3"
              variant="outline"
              onClick={() => (window.location.href = "/medicines")}
            >
              <Package className="h-4 w-4 mr-2" />
              View Inventory
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Frequent shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button className="h-20 bg-primary-gradient flex-col" onClick={() => (window.location.href = "/customers")}>
              <Users className="h-6 w-6 mb-2" />
              Add Customer
            </Button>
            <Button className="h-20 bg-secondary flex-col" onClick={() => (window.location.href = "/medicines")}>
              <Pill className="h-6 w-6 mb-2" />
              Add Medicine
            </Button>
            <Button className="h-20 bg-accent flex-col" onClick={() => (window.location.href = "/billing")}>
              <Receipt className="h-6 w-6 mb-2" />
              Create Bill
            </Button>
            <Button className="h-20 bg-muted flex-col" onClick={() => (window.location.href = "/subscriptions")}>
              <Calendar className="h-6 w-6 mb-2" />
              Manage Subscriptions
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
