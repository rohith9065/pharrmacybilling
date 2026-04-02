import { useEffect, useState } from "react"
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import { Plus, Trash2, Receipt, Calculator, Send } from "lucide-react"
import { apiGet, apiPost } from "@/lib/api"
import jsPDF from "jspdf"
import QRCode from "qrcode"

interface Customer {
  id: string
  name: string
  phone: string
  email: string
  visits: number
}

interface Medicine {
  id: string
  name: string
  price: number
  stock: number
}

interface BillItem {
  id: string
  medicineId: string
  medicineName: string
  price: number
  quantity: number
  total: number
}

export default function Billing() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const [selectedMedicine, setSelectedMedicine] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [billItems, setBillItems] = useState<BillItem[]>([])

  const TAX_RATE = 8.5

  /** Load customers & medicines */
  const loadInitialData = async () => {
    const [custs, meds] = await Promise.all([
      apiGet("/customers"),
      apiGet("/medicines")
    ])
    setCustomers(custs)
    setMedicines(meds)
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  /** Add medicine to bill */
  const addItemToBill = () => {
    const med = medicines.find(m => m.id === selectedMedicine)
    if (!med) return

    const qty = Number(quantity)

    const item: BillItem = {
      id: Date.now().toString(),
      medicineId: med.id,
      medicineName: med.name,
      price: med.price,
      quantity: qty,
      total: qty * med.price
    }

    setBillItems([...billItems, item])
    setSelectedMedicine("")
    setQuantity("1")
  }

  const removeItemFromBill = (id: string) => {
    setBillItems(billItems.filter(i => i.id !== id))
  }

  /** 🧠 AUTO DISCOUNT LOGIC */
  const getLoyaltyDiscount = () => {
    if (!selectedCustomer) return 0
    if (selectedCustomer.visits >= 10) return 10
    if (selectedCustomer.visits >= 5) return 5
    return 0
  }

  const getBulkDiscount = () => {
    const maxQty = Math.max(...billItems.map(i => i.quantity), 0)
    if (maxQty >= 10) return 7
    if (maxQty >= 5) return 3
    return 0
  }

  const discountRate = Math.max(getLoyaltyDiscount(), getBulkDiscount())

  /** Calculations */
  const subtotal = billItems.reduce((s, i) => s + i.total, 0)
  const discountAmount = (subtotal * discountRate) / 100
  const taxableAmount = subtotal - discountAmount
  const taxAmount = (taxableAmount * TAX_RATE) / 100
  const grandTotal = taxableAmount + taxAmount
  const downloadInvoicePDF = async (invoiceId: string) => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text("Pharmacy Invoice", 14, 20)

    doc.setFontSize(11)
    doc.text(`Invoice ID: ${invoiceId}`, 14, 30)
    doc.text(`Customer: ${selectedCustomer?.name}`, 14, 36)

    let y = 50

    for (const item of billItems) {
      doc.text(
        `${item.medicineName}  x${item.quantity}  ₹${item.total}`,
        14,
        y
      )

      const qrUrl =
        `http://localhost:4000/api/medicines/medicine-info/${item.medicineId}`

      const qrImg = await QRCode.toDataURL(qrUrl)
      doc.addImage(qrImg, "PNG", 150, y - 8, 30, 30)

      y += 35
    }

    doc.text(`Grand Total: ₹${grandTotal.toFixed(2)}`, 14, y + 5)

    const blob = doc.output("blob")
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = `Invoice-${invoiceId}.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    URL.revokeObjectURL(url)
  }

  /** 🔥 Generate invoice (FIXED) */
  const generateInvoice = async () => {
    if (!selectedCustomer) return alert("Select customer")
    if (billItems.length === 0) return alert("Add items")

    try {
      const payload = {
        customerId: selectedCustomer.id,
        items: billItems.map(i => ({
          medicineId: i.medicineId,
          quantity: i.quantity
        }))
      }

      const res = await apiPost("/billing/create", payload)

      await downloadInvoicePDF(res.id)

      // 🔥 REFRESH CUSTOMERS FROM BACKEND
      const updatedCustomers = await apiGet("/customers")
      setCustomers(updatedCustomers)

      // 🔥 UPDATE SELECTED CUSTOMER WITH NEW VISITS
      const updatedCustomer = updatedCustomers.find(
        (c: Customer) => c.id === selectedCustomer.id
      )
      setSelectedCustomer(updatedCustomer || null)

      // clear bill
      setBillItems([])
    } catch (err) {
      console.error("Invoice error:", err)
      alert("Failed to generate invoice")
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Billing & Invoice</h2>
          <p className="text-muted-foreground">
            Smart billing with loyalty-based discounts
          </p>
        </div>

        <Button
          className="bg-primary-gradient"
          disabled={!selectedCustomer || billItems.length === 0}
          onClick={generateInvoice}
        >
          <Send className="mr-2 h-4 w-4" />
          Generate Invoice
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" /> New Bill
              </CardTitle>
              <CardDescription>
                Select customer and add medicines
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Customer */}
              <div>
                <Label>Select Customer</Label>
                <Select
                  onValueChange={(v) => {
                    const c = customers.find(c => c.id === v)
                    setSelectedCustomer(c || null)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} — {c.visits} visits
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedCustomer && (
                  <Badge className="mt-2">
                    Loyalty Discount: {getLoyaltyDiscount()}%
                  </Badge>
                )}
              </div>

              {/* Medicine */}
              <div>
                <Label>Add Medicine</Label>
                <div className="grid grid-cols-3 gap-4">
                  <Select
                    value={selectedMedicine}
                    onValueChange={setSelectedMedicine}
                  >
                    <SelectTrigger className="col-span-2">
                      <SelectValue placeholder="Select medicine" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicines.map(m => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name} – ₹{m.price}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>

                <Button
                  className="w-full bg-primary-gradient mt-2"
                  onClick={addItemToBill}
                  disabled={!selectedMedicine}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Bill
                </Button>
              </div>

              {/* Bill Items */}
              {billItems.length > 0 && (
                <>
                  <Separator />
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {billItems.map(item => (
                        <TableRow key={item.id}>
                          <TableCell>{item.medicineName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>₹{item.price}</TableCell>
                          <TableCell>₹{item.total}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItemFromBill(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" /> Summary
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-success">
              <span>Discount ({discountRate}%)</span>
              <span>-₹{discountAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span>Tax ({TAX_RATE}%)</span>
              <span>₹{taxAmount.toFixed(2)}</span>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">
                ₹{grandTotal.toFixed(2)}
              </span>
            </div>

            <Badge className="w-full justify-center mt-2">
              Auto Discount Applied
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
