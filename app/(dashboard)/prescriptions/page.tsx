'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { Pill, Search, Plus, Calendar, User, AlertTriangle, CheckCircle, Printer, QrCode } from 'lucide-react'

export default function PrescriptionsPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const prescriptions = [
    { id: 1, patient: 'John Smith', medication: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', prescribedBy: 'Dr. Sarah Johnson', date: '2026-05-07', expiry: '2026-08-07', status: 'active', quantity: '90 tablets' },
    { id: 2, patient: 'Emily Johnson', medication: 'Amoxicillin', dosage: '500mg', frequency: 'Three times daily', prescribedBy: 'Dr. Michael Chen', date: '2026-05-05', expiry: '2026-05-19', status: 'active', quantity: '21 capsules' },
    { id: 3, patient: 'Robert Davis', medication: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily at bedtime', prescribedBy: 'Dr. Emily Davis', date: '2026-04-28', expiry: '2026-07-28', status: 'active', quantity: '90 tablets' },
    { id: 4, patient: 'Lisa Wilson', medication: 'Ibuprofen', dosage: '400mg', frequency: 'As needed', prescribedBy: 'Dr. James Wilson', date: '2026-04-20', expiry: '2026-05-20', status: 'completed', quantity: '30 tablets' },
    { id: 5, patient: 'Michael Brown', medication: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals', prescribedBy: 'Dr. Sarah Johnson', date: '2026-04-15', expiry: '2026-07-15', status: 'active', quantity: '180 tablets' },
  ]

  const filteredPrescriptions = prescriptions.filter(rx => 
    rx.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rx.medication.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rx.prescribedBy.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Prescriptions</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Prescription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Prescription</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient Name</Label>
                <Input placeholder="Select patient" />
              </div>
              <div className="space-y-2">
                <Label>Medication Name</Label>
                <Input placeholder="Enter medication" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Dosage</Label>
                  <Input placeholder="e.g., 10mg" />
                </div>
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input placeholder="e.g., 90 tablets" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="once-daily">Once daily</SelectItem>
                    <SelectItem value="twice-daily">Twice daily</SelectItem>
                    <SelectItem value="three-times">Three times daily</SelectItem>
                    <SelectItem value="four-times">Four times daily</SelectItem>
                    <SelectItem value="as-needed">As needed</SelectItem>
                    <SelectItem value="bedtime">At bedtime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Instructions</Label>
                <textarea className="w-full border rounded-md p-2 min-h-[80px]" placeholder="Special instructions..." />
              </div>
              <div className="space-y-2">
                <Label>Duration (days)</Label>
                <Input type="number" placeholder="90" />
              </div>
              <Button className="w-full" onClick={() => toast({ title: 'Prescription Created', description: 'New prescription saved successfully.' })}>Create Prescription</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search prescriptions..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-4">
        {filteredPrescriptions.map((rx) => (
          <Card key={rx.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-full ${rx.status === 'active' ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <Pill className={`h-5 w-5 ${rx.status === 'active' ? 'text-green-600' : 'text-gray-600'}`} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{rx.medication} {rx.dosage}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        rx.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {rx.status === 'active' ? 'Active' : 'Completed'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center">
                      <User className="h-3 w-3 mr-1" /> {rx.patient}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center">
                      <Calendar className="h-3 w-3 mr-1" /> Prescribed: {rx.date} | Expires: {rx.expiry}
                    </p>
                    <div className="flex items-center space-x-4 mt-2">
                      <p className="text-sm"><strong>Frequency:</strong> {rx.frequency}</p>
                      <p className="text-sm"><strong>Quantity:</strong> {rx.quantity}</p>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'QR Code', description: 'QR code generated for pharmacy scan.' })}>
                    <QrCode className="h-4 w-4 mr-1" />
                    QR
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Print', description: 'Prescription sent to printer.' })}>
                    <Printer className="h-4 w-4 mr-1" />
                    Print
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
