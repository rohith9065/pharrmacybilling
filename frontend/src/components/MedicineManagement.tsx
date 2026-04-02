import { useState, useEffect } from "react"
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Search, Trash2, AlertTriangle, Package, FileText } from "lucide-react"
import { apiGet, apiPost, apiDelete } from "@/lib/api"

// ✅ ADDED
import jsPDF from "jspdf"
import "jspdf-autotable"
import QRCode from "qrcode"

interface Medicine {
  id: string
  name: string
  category: string
  price: number
  stock: number
  minStock: number
  expiryDate: string | null
}

export default function MedicineManagement() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [newMedicine, setNewMedicine] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    minStock: "",
    expiryDate: ""
  })

  /** Load Medicines */
  const loadMedicines = async () => {
    const data = await apiGet("/medicines")
    setMedicines(data)
  }

  useEffect(() => {
    loadMedicines()
  }, [])

  /** Add Medicine */
  const handleAddMedicine = async () => {
    if (!newMedicine.name || !newMedicine.category || !newMedicine.price) {
      alert("Please fill required fields")
      return
    }

    const body = {
      name: newMedicine.name,
      category: newMedicine.category,
      price: Number(newMedicine.price),
      stock: Number(newMedicine.stock || 0),
      minStock: Number(newMedicine.minStock || 0),
      expiryDate: newMedicine.expiryDate || null
    }

    try {
      const added = await apiPost("/medicines", body)
      setMedicines([...medicines, added])
      setIsAddDialogOpen(false)
    } catch (err) {
      alert("Failed to add medicine")
    }
  }

  /** Delete Medicine */
  const handleDeleteMedicine = async (id: string) => {
    if (!confirm("Delete this medicine?")) return
    await apiDelete(`/medicines/${id}`)
    setMedicines(medicines.filter(m => m.id !== id))
  }

  // ✅ ADDED: Generate Invoice PDF with QR
  const generateInvoicePDF = async (medicine: Medicine) => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text("Pharmacy Invoice", 14, 20)

    doc.setFontSize(12)
    doc.text(`Medicine Name: ${medicine.name}`, 14, 35)
    doc.text(`Category: ${medicine.category}`, 14, 43)
    doc.text(`Price: ₹${medicine.price}`, 14, 51)

    // QR URL (backend route)
    const qrUrl = `http://localhost:5000/medicine-info/${medicine.id}`
    const qrImage = await QRCode.toDataURL(qrUrl)

    doc.text("Scan QR for Medicine Usage & Safety Info", 14, 65)
    doc.addImage(qrImage, "PNG", 14, 70, 40, 40)

    doc.save(`Invoice-${medicine.id}.pdf`)
  }

  const filtered = medicines.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const lowStock = medicines.filter(m => m.stock <= m.minStock)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Medicine Inventory</h2>
          <p className="text-muted-foreground">Manage medicines and stock</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary-gradient">
              <Plus className="mr-2 h-4 w-4" /> Add Medicine
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Medicine</DialogTitle>
              <DialogDescription>Enter medicine details</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>Name</Label>
                <Input value={newMedicine.name}
                  onChange={e => setNewMedicine({ ...newMedicine, name: e.target.value })} />
              </div>

              <div>
                <Label>Category</Label>
                <Select
                  value={newMedicine.category}
                  onValueChange={v => setNewMedicine({ ...newMedicine, category: v })}
                >
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tablet">Tablet</SelectItem>
                    <SelectItem value="Capsule">Capsule</SelectItem>
                    <SelectItem value="Syrup">Syrup</SelectItem>
                    <SelectItem value="Injection">Injection</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Price</Label>
                  <Input type="number"
                    value={newMedicine.price}
                    onChange={e => setNewMedicine({ ...newMedicine, price: e.target.value })} />
                </div>
                <div>
                  <Label>Stock</Label>
                  <Input type="number"
                    value={newMedicine.stock}
                    onChange={e => setNewMedicine({ ...newMedicine, stock: e.target.value })} />
                </div>
                <div>
                  <Label>Min Stock</Label>
                  <Input type="number"
                    value={newMedicine.minStock}
                    onChange={e => setNewMedicine({ ...newMedicine, minStock: e.target.value })} />
                </div>
              </div>

              <div>
                <Label>Expiry Date</Label>
                <Input type="date"
                  value={newMedicine.expiryDate}
                  onChange={e => setNewMedicine({ ...newMedicine, expiryDate: e.target.value })} />
              </div>

              <Button className="w-full bg-primary-gradient" onClick={handleAddMedicine}>
                Save Medicine
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Alerts */}
      {lowStock.length > 0 && (
        <Alert className="border-destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{lowStock.length} medicines are low in stock</AlertDescription>
        </Alert>
      )}

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" /> Inventory
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4" />
            <Input placeholder="Search..." value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)} />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.map(m => (
                <TableRow key={m.id}>
                  <TableCell><Badge variant="outline">{m.id}</Badge></TableCell>
                  <TableCell>{m.name}</TableCell>
                  <TableCell>{m.category}</TableCell>
                  <TableCell>₹{m.price}</TableCell>
                  <TableCell>{m.stock}</TableCell>
                  <TableCell>
                    {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : "-"}
                  </TableCell>
                  <TableCell className="flex gap-2">
                    <Button size="sm" variant="outline"
                      onClick={() => generateInvoicePDF(m)}>
                      <FileText className="h-4 w-4" />
                    </Button>

                    <Button variant="ghost" size="sm"
                      onClick={() => handleDeleteMedicine(m.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
