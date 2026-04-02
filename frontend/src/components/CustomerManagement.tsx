import { useState, useEffect } from "react"
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import {
  Tabs, TabsContent, TabsList, TabsTrigger
} from "@/components/ui/tabs"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  Plus, Search, Edit, Trash2, Phone, Mail, MapPin
} from "lucide-react"
import { apiGet, apiPost, apiDelete } from "@/lib/api"

interface Customer {
  id: string
  name: string
  phone: string
  email: string
  address: string
}

export default function CustomerManagement() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: ""
  })

  /** Load customers */
  const loadCustomers = async () => {
    const data = await apiGet("/customers")
    setCustomers(data)
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  /** ADD CUSTOMER (FIXED) */
  const handleAddCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone) {
      alert("Name and phone are required")
      return
    }

    try {
      const added = await apiPost("/customers", newCustomer)

      // 🔥 Update UI immediately
      setCustomers([...customers, added])

      setNewCustomer({
        name: "",
        phone: "",
        email: "",
        address: ""
      })

      setIsAddDialogOpen(false)
    } catch (err) {
      console.error("Add customer failed:", err)
      alert("Failed to add customer")
    }
  }

  /** DELETE */
  const handleDeleteCustomer = async (id: string) => {
    if (!confirm("Delete this customer?")) return
    await apiDelete(`/customers/${id}`)
    setCustomers(customers.filter(c => c.id !== id))
  }

  /** Search */
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Customer Management</h2>
          <p className="text-muted-foreground">Manage customer profiles</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary-gradient">
              <Plus className="mr-2 h-4 w-4" /> Add Customer
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Customer</DialogTitle>
              <DialogDescription>Create a new customer profile</DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div>
                <Label>Name</Label>
                <Input
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                />
              </div>

              <div>
                <Label>Phone</Label>
                <Input
                  value={newCustomer.phone}
                  onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                />
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  value={newCustomer.email}
                  onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })}
                />
              </div>

              <div>
                <Label>Address</Label>
                <Textarea
                  value={newCustomer.address}
                  onChange={e => setNewCustomer({ ...newCustomer, address: e.target.value })}
                />
              </div>

              <Button className="w-full bg-primary-gradient" onClick={handleAddCustomer}>
                Save Customer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex gap-2 items-center">
            <Search className="h-5 w-5" /> Customers
          </CardTitle>
          <CardDescription>Search and manage customers</CardDescription>
        </CardHeader>

        <CardContent>
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="mb-4"
          />

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Address</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredCustomers.map(c => (
                <TableRow key={c.id}>
                  <TableCell><Badge>{c.id}</Badge></TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>
                    <Phone className="inline h-3 w-3 mr-1" />
                    {c.phone}<br />
                    <Mail className="inline h-3 w-3 mr-1" />
                    {c.email}
                  </TableCell>
                  <TableCell>{c.address}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCustomer(c.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {filteredCustomers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No customers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
