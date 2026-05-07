'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/hooks/use-toast'
import { FileText, Search, Plus, Calendar, User, Stethoscope, Pill, FlaskConical, Download } from 'lucide-react'

export default function MedicalRecordsPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const records = [
    { id: 1, patient: 'John Smith', date: '2026-05-07', type: 'Visit', doctor: 'Dr. Sarah Johnson', diagnosis: 'Hypertension', notes: 'Blood pressure elevated. Started on medication.', department: 'General Practice' },
    { id: 2, patient: 'Emily Johnson', date: '2026-05-05', type: 'Lab Results', doctor: 'Dr. Michael Chen', diagnosis: 'Normal', notes: 'All blood work within normal ranges.', department: 'Pediatrics' },
    { id: 3, patient: 'Robert Davis', date: '2026-04-28', type: 'Prescription', doctor: 'Dr. Emily Davis', diagnosis: 'High Cholesterol', notes: 'Prescribed statin medication. Follow-up in 3 months.', department: 'Cardiology' },
    { id: 4, patient: 'Lisa Wilson', date: '2026-04-20', type: 'Visit', doctor: 'Dr. James Wilson', diagnosis: 'Sprained Ankle', notes: 'RICE protocol recommended. Pain medication prescribed.', department: 'Emergency' },
    { id: 5, patient: 'Michael Brown', date: '2026-04-15', type: 'Lab Results', doctor: 'Dr. Sarah Johnson', diagnosis: 'Diabetes Type 2', notes: 'HbA1c levels elevated. Lifestyle changes recommended.', department: 'General Practice' },
  ]

  const filteredRecords = records.filter(record => 
    record.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Medical Records</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Medical Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient Name</Label>
                <Input placeholder="Enter patient name" />
              </div>
              <div className="space-y-2">
                <Label>Record Type</Label>
                <select className="w-full border rounded-md p-2">
                  <option>Visit</option>
                  <option>Lab Results</option>
                  <option>Prescription</option>
                  <option>Imaging</option>
                  <option>Surgery</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Input placeholder="Doctor name" />
              </div>
              <div className="space-y-2">
                <Label>Diagnosis</Label>
                <Input placeholder="Primary diagnosis" />
              </div>
              <div className="space-y-2">
                <Label>Clinical Notes</Label>
                <textarea className="w-full border rounded-md p-2 min-h-[100px]" placeholder="Detailed notes..." />
              </div>
              <Button className="w-full" onClick={() => toast({ title: 'Record Saved', description: 'Medical record added successfully.' })}>Save Record</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search records by patient, doctor, or diagnosis..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Records</TabsTrigger>
          <TabsTrigger value="visits">Visits</TabsTrigger>
          <TabsTrigger value="labs">Lab Results</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {filteredRecords.map((record) => (
            <Card key={record.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-full ${
                      record.type === 'Visit' ? 'bg-blue-100' : 
                      record.type === 'Lab Results' ? 'bg-green-100' : 
                      record.type === 'Prescription' ? 'bg-purple-100' : 'bg-gray-100'
                    }`}>
                      {record.type === 'Visit' ? <Stethoscope className="h-5 w-5 text-blue-600" /> :
                       record.type === 'Lab Results' ? <FlaskConical className="h-5 w-5 text-green-600" /> :
                       record.type === 'Prescription' ? <Pill className="h-5 w-5 text-purple-600" /> :
                       <FileText className="h-5 w-5 text-gray-600" />}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{record.patient}</h3>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">{record.type}</span>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center">
                        <User className="h-3 w-3 mr-1" /> {record.doctor}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center">
                        <Calendar className="h-3 w-3 mr-1" /> {record.date}
                      </p>
                      <p className="text-sm font-medium mt-1">{record.diagnosis}</p>
                      <p className="text-sm text-muted-foreground">{record.notes}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Exported', description: 'Medical record exported as PDF.' })}>
                    <Download className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="visits" className="space-y-4">
          {filteredRecords.filter(r => r.type === 'Visit').map((record) => (
            <Card key={record.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <Stethoscope className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{record.patient}</h3>
                      <p className="text-sm text-muted-foreground">{record.doctor}</p>
                      <p className="text-sm text-muted-foreground">{record.date}</p>
                      <p className="text-sm font-medium mt-1">{record.diagnosis}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Record Details', description: 'Opening full record details...' })}>View Details</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="labs" className="space-y-4">
          {filteredRecords.filter(r => r.type === 'Lab Results').map((record) => (
            <Card key={record.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-green-100 p-3 rounded-full">
                      <FlaskConical className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{record.patient}</h3>
                      <p className="text-sm text-muted-foreground">{record.doctor}</p>
                      <p className="text-sm text-muted-foreground">{record.date}</p>
                      <p className="text-sm font-medium mt-1">{record.diagnosis}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Lab Results', description: 'Loading lab result details...' })}>View Results</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="prescriptions" className="space-y-4">
          {filteredRecords.filter(r => r.type === 'Prescription').map((record) => (
            <Card key={record.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="bg-purple-100 p-3 rounded-full">
                      <Pill className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{record.patient}</h3>
                      <p className="text-sm text-muted-foreground">{record.doctor}</p>
                      <p className="text-sm text-muted-foreground">{record.date}</p>
                      <p className="text-sm font-medium mt-1">{record.diagnosis}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Prescription', description: 'Loading prescription details...' })}>View Prescription</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
