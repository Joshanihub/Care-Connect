'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { Pill, AlertTriangle, CheckCircle, Clock, Users, Package, TrendingUp } from 'lucide-react'

export default function PharmacistDashboard() {
  const [prescriptions, setPrescriptions] = useState([
    { id: 1, patient: 'John Smith - Rx #12345', med: 'Lisinopril 10mg - 90 tablets', doctor: 'Dr. Sarah Johnson', status: 'pending' },
    { id: 2, patient: 'Emily Johnson - Rx #12346', med: 'Amoxicillin 500mg - 21 capsules', doctor: 'Dr. Michael Chen', status: 'pending' },
    { id: 3, patient: 'Robert Davis - Rx #12347', med: 'Atorvastatin 20mg - 90 tablets', doctor: 'Dr. Emily Davis', status: 'pending' },
  ])

  const dispense = (id: number) => {
    setPrescriptions(prescriptions.map(p => p.id === id ? { ...p, status: 'dispensed' } : p))
    toast({ title: 'Prescription Dispensed', description: 'Medication has been dispensed successfully.' })
  }
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Pharmacist Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast({ title: 'Inventory Report', description: 'Generating inventory report...' })}>Inventory Report</Button>
          <Button onClick={() => toast({ title: 'Dispense', description: 'Scan prescription to dispense.' })}>Dispense Prescription</Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Prescriptions</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">3 urgent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dispensed Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">+5 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Action needed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Wait Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8 min</div>
            <p className="text-xs text-muted-foreground">Within target</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Prescriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Prescriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
              <div className="flex items-center space-x-4">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="font-medium">John Smith - Rx #12345</p>
                  <p className="text-sm text-muted-foreground">Lisinopril 10mg - 90 tablets</p>
                  <p className="text-sm text-muted-foreground">Prescribed by: Dr. Sarah Johnson</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Urgent</span>
                <Button size="sm" onClick={() => dispense(1)}>Dispense</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <Pill className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">Emily Johnson - Rx #12346</p>
                  <p className="text-sm text-muted-foreground">Amoxicillin 500mg - 21 capsules</p>
                  <p className="text-sm text-muted-foreground">Prescribed by: Dr. Michael Chen</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Verified', description: 'Prescription verified by pharmacist.' })}>Verify</Button>
                <Button size="sm" onClick={() => dispense(1)}>Dispense</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <Pill className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">Robert Davis - Rx #12347</p>
                  <p className="text-sm text-muted-foreground">Atorvastatin 20mg - 90 tablets</p>
                  <p className="text-sm text-muted-foreground">Prescribed by: Dr. Emily Davis</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Verified', description: 'Prescription verified by pharmacist.' })}>Verify</Button>
                <Button size="sm" onClick={() => dispense(1)}>Dispense</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory & Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Inventory Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="font-medium text-red-800">Amoxicillin 500mg</p>
                  <p className="text-sm text-red-600">Only 15 units remaining (Min: 50)</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Order Placed', description: 'Restock order submitted to supplier.' })}>Order</Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <p className="font-medium text-yellow-800">Lisinopril 10mg</p>
                  <p className="text-sm text-yellow-600">Only 30 units remaining (Min: 100)</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Order Placed', description: 'Restock order submitted to supplier.' })}>Order</Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <p className="font-medium text-yellow-800">Metformin 500mg</p>
                  <p className="text-sm text-yellow-600">Only 45 units remaining (Min: 80)</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Order Placed', description: 'Restock order submitted to supplier.' })}>Order</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Today's Dispensing Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Total Prescriptions</p>
                  <p className="text-sm text-muted-foreground">28 dispensed</p>
                </div>
                <span className="text-lg font-bold text-green-600">+12%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Average Processing Time</p>
                  <p className="text-sm text-muted-foreground">8 minutes</p>
                </div>
                <span className="text-lg font-bold text-green-600">-2 min</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Patient Satisfaction</p>
                  <p className="text-sm text-muted-foreground">4.8/5.0</p>
                </div>
                <span className="text-lg font-bold text-green-600">+0.3</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
