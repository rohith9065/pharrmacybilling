import { useEffect, useState } from "react"
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Calendar, User, Pill, Plus } from "lucide-react"
import { apiGet, apiPost, apiPut } from "@/lib/api"

/* ---------------- Types ---------------- */

interface Customer {
  id: string
  name: string
}

interface Medicine {
  id: string
  name: string
  price: number
}

interface Subscription {
  id: string
  customerId: string
  customer?: Customer
  medicines: { id: string; qty: number }[]
  frequency: string
  nextDelivery: string
  status: string
  amount: number
}

/* ---------------- Component ---------------- */

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [medicines, setMedicines] = useState<Medicine[]>([])

  const [loadingSubs, setLoadingSubs] = useState(true)
  const [loadingCustomers, setLoadingCustomers] = useState(true)

  const [dialogOpen, setDialogOpen] = useState(false)

  const [newSub, setNewSub] = useState({
    customerId: "",
    medicines: [] as { id: string; qty: number }[],
    frequency: "30"
  })

  /* ---------- Load subscriptions ---------- */
  const loadSubscriptions = async () => {
    try {
      setLoadingSubs(true)
      const data = await apiGet("/subscriptions")
      setSubscriptions(data || [])
    } catch (err) {
      console.error("Subscriptions fetch error:", err)
      setSubscriptions([])
    } finally {
      setLoadingSubs(false)
    }
  }

  /* ---------- Load customers ---------- */
  const loadCustomers = async () => {
    try {
      setLoadingCustomers(true)
      const data = await apiGet("/customers")
      console.log("CUSTOMERS FROM API:", data) // 🔍 DEBUG
      setCustomers(data || [])
    } catch (err) {
      console.error("Customers fetch error:", err)
      setCustomers([])
    } finally {
      setLoadingCustomers(false)
    }
  }

  /* ---------- Load medicines ---------- */
  const loadMedicines = async () => {
    try {
      const data = await apiGet("/medicines")
      setMedicines(data || [])
    } catch (err) {
      console.error("Medicines fetch error:", err)
      setMedicines([])
    }
  }

  useEffect(() => {
    loadSubscriptions()
    loadCustomers()
    loadMedicines()
  }, [])

  /* ---------- Open dialog ---------- */
  const openDialog = () => {
    setDialogOpen(true)
  }

  /* ---------- Create subscription ---------- */
  const createSubscription = async () => {
    if (!newSub.customerId || newSub.medicines.length === 0) {
      alert("Select customer and medicines")
      return
    }

    try {
      await apiPost("/subscriptions", newSub)
      setDialogOpen(false)
      setNewSub({ customerId: "", medicines: [], frequency: "30" })
      loadSubscriptions()
    } catch (err) {
      console.error("Create subscription error:", err)
      alert("Failed to create subscription")
    }
  }

  /* ---------- Pause / Resume ---------- */
  const toggleStatus = async (sub: Subscription) => {
    const status = sub.status === "Active" ? "Paused" : "Active"
    try {
      await apiPut(`/subscriptions/${sub.id}/status`, { status })
      loadSubscriptions()
    } catch (err) {
      console.error("Status update error:", err)
    }
  }

  /* ---------- Status Badge ---------- */
  const statusBadge = (s: string) =>
    s === "Active"
      ? <Badge className="bg-success text-success-foreground">Active</Badge>
      : <Badge variant="outline">Paused</Badge>

  /* ---------------- Render ---------------- */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Subscription Management</h2>
          <p className="text-muted-foreground">
            Automated medicine refill plans
          </p>
        </div>

        <Button className="bg-primary-gradient" onClick={openDialog}>
          <Plus className="mr-2 h-4 w-4" />
          New Subscription
        </Button>
      </div>

      {/* ---------- Dialog ---------- */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Subscription</DialogTitle>
            <DialogDescription>
              Select customer, medicines and frequency
            </DialogDescription>
          </DialogHeader>

          {/* Customer */}
          <Label>Customer</Label>

          {loadingCustomers ? (
            <p className="text-sm text-muted-foreground">
              Loading customers...
            </p>
          ) : customers.length === 0 ? (
            <p className="text-sm text-destructive">
              No customers found. Please add customers first.
            </p>
          ) : (
            <select
              className="w-full border p-2 rounded"
              value={newSub.customerId}
              onChange={(e) =>
                setNewSub({ ...newSub, customerId: e.target.value })
              }
            >
              <option value="">Select customer</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          {/* Medicine */}
          <Label className="mt-3">Medicine</Label>
          <select
            className="w-full border p-2 rounded"
            onChange={(e) => {
              if (!e.target.value) return
              setNewSub({
                ...newSub,
                medicines: [...newSub.medicines, { id: e.target.value, qty: 1 }]
              })
            }}
          >
            <option value="">Select medicine</option>
            {medicines.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} – ₹{m.price}
              </option>
            ))}
          </select>

          {/* Frequency */}
          <Label className="mt-3">Frequency</Label>
          <select
            className="w-full border p-2 rounded"
            value={newSub.frequency}
            onChange={(e) =>
              setNewSub({ ...newSub, frequency: e.target.value })
            }
          >
            <option value="15">Every 15 days</option>
            <option value="30">Every 30 days</option>
            <option value="60">Every 60 days</option>
          </select>

          <Button
            className="w-full mt-4 bg-primary-gradient"
            onClick={createSubscription}
            disabled={loadingCustomers || customers.length === 0}
          >
            Create Subscription
          </Button>
        </DialogContent>
      </Dialog>

      {/* ---------- Table ---------- */}
      <Card>
        <CardHeader>
          <CardTitle>All Subscriptions</CardTitle>
          <CardDescription>Active and paused plans</CardDescription>
        </CardHeader>

        <CardContent>
          {loadingSubs ? (
            <p>Loading subscriptions...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Medicines</TableHead>
                  <TableHead>Next Delivery</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {subscriptions.map(sub => (
                  <TableRow key={sub.id}>
                    <TableCell>{sub.id}</TableCell>

                    <TableCell className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {sub.customer?.name || sub.customerId}
                    </TableCell>

                    <TableCell>
                      {sub.medicines.map((m, i) => (
                        <div key={i}>{m.id} × {m.qty}</div>
                      ))}
                    </TableCell>

                    <TableCell>
                      {new Date(sub.nextDelivery).toLocaleDateString()}
                    </TableCell>

                    <TableCell>{statusBadge(sub.status)}</TableCell>

                    <TableCell>₹{sub.amount}</TableCell>

                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleStatus(sub)}
                      >
                        {sub.status === "Active" ? "Pause" : "Resume"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {subscriptions.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground"
                    >
                      No subscriptions found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
