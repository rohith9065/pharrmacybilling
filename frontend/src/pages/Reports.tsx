import { useEffect, useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from "@/components/ui/tabs"
import {
  Calendar,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  Download
} from "lucide-react"
import { apiGet } from "@/lib/api"

export default function Reports() {
  const [summary, setSummary] = useState<any>(null)
  const [upcomingRenewals, setUpcomingRenewals] = useState<any[]>([])
  const [topCustomers, setTopCustomers] = useState<any[]>([])
  const [monthlyRevenue, setMonthlyRevenue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadReports = async () => {
    setLoading(true)
    setError(null)

    try {
      const [summaryRes, renewalsRes, customersRes, revenueRes] = await Promise.all([
        apiGet("/reports/dashboard-summary"),
        apiGet("/reports/upcoming-renewals"),
        apiGet("/reports/top-customers"),
        apiGet("/reports/monthly-revenue")
      ])

      setSummary(summaryRes)
      setUpcomingRenewals(renewalsRes || [])
      setTopCustomers(customersRes || [])
      setMonthlyRevenue(revenueRes || [])
    } catch (err: any) {
      console.error("Reports Load Error:", err)
      setError("Failed to load report data")
    }

    setLoading(false)
  }

  useEffect(() => {
    loadReports()
  }, [])

  const getStatusBadge = (status: string) => {
    return status === "confirmed" ? (
      <Badge className="bg-success text-success-foreground">Confirmed</Badge>
    ) : (
      <Badge className="bg-warning text-warning-foreground">Pending</Badge>
    )
  }

  if (loading) return <p>Loading reports...</p>
  if (error) return <p className="text-destructive">{error}</p>
  if (!summary) return <p>No data available</p>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Reports & Analytics</h2>
          <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
        </div>

        <Button className="bg-primary-gradient">
          <Download className="h-4 w-4 mr-2" />
          Export Reports
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-4">
        {/* Total Revenue Today */}
        <Card>
          <CardHeader className="flex justify-between flex-row items-center">
            <CardTitle className="text-sm">Today's Revenue</CardTitle>
            <DollarSign className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              ₹{(summary.revenueToday || 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Based on completed invoices</p>
          </CardContent>
        </Card>

        {/* Total Customers */}
        <Card>
          <CardHeader className="flex justify-between flex-row items-center">
            <CardTitle className="text-sm">Total Customers</CardTitle>
            <Users className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalCustomers}</div>
          </CardContent>
        </Card>

        {/* Active Subscriptions */}
        <Card>
          <CardHeader className="flex justify-between flex-row items-center">
            <CardTitle className="text-sm">Active Subscriptions</CardTitle>
            <Calendar className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">Auto-generated monthly</p>
          </CardContent>
        </Card>

        {/* Total Medicines */}
        <Card>
          <CardHeader className="flex justify-between flex-row items-center">
            <CardTitle className="text-sm">Medicines in Stock</CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalStock}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="renewals" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full lg:w-[600px]">
          <TabsTrigger value="renewals">Subscription Renewals</TabsTrigger>
          <TabsTrigger value="customers">Top Customers</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
        </TabsList>

        {/* UPCOMING RENEWALS */}
        <TabsContent value="renewals">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" /> Upcoming Subscription Renewals
              </CardTitle>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Renewal</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {upcomingRenewals.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No upcoming renewals
                      </TableCell>
                    </TableRow>
                  )}

                  {upcomingRenewals.map((sub: any) => (
                    <TableRow key={sub.id}>
                      <TableCell>{sub.id}</TableCell>
                      <TableCell>{sub.customer}</TableCell>
                      <TableCell>{sub.medicine}</TableCell>
                      <TableCell>{new Date(sub.renewalDate).toLocaleDateString()}</TableCell>
                      <TableCell>₹{sub.amount}</TableCell>
                      <TableCell>{getStatusBadge(sub.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TOP CUSTOMERS */}
        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <CardTitle>Top Customers</CardTitle>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Visits</TableHead>
                    <TableHead>Subscriptions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {topCustomers.map((c: any, i: number) => (
                    <TableRow key={c.name}>
                      <TableCell>#{i + 1}</TableCell>
                      <TableCell>{c.name}</TableCell>
                      <TableCell className="text-success">₹{c.totalSpent}</TableCell>
                      <TableCell>{c.visits}</TableCell>
                      <TableCell>{c.subscriptions}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* REVENUE TRENDS */}
        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Total Revenue</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {monthlyRevenue.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground">
                        No revenue data found
                      </TableCell>
                    </TableRow>
                  )}

                  {monthlyRevenue.map((row: any) => (
                    <TableRow key={row.month}>
                      <TableCell>{row.month}</TableCell>
                      <TableCell className="text-success">₹{row.revenue}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
