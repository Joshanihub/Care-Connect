'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'
import { FlaskConical, AlertTriangle, CheckCircle, Clock, Users, FileText, Microscope } from 'lucide-react'

export default function LabTechnicianDashboard() {
  const [tests, setTests] = useState([
    { id: 1, name: 'Sarah Miller - Blood Test', ordered: 'Dr. Sarah Johnson', priority: 'STAT', status: 'pending' },
    { id: 2, name: 'John Smith - Urinalysis', ordered: 'Dr. Michael Chen', priority: 'High', status: 'pending' },
    { id: 3, name: 'Emily Johnson - Lipid Panel', ordered: 'Dr. Emily Davis', priority: 'Normal', status: 'pending' },
  ])

  const processTest = (id: number) => {
    setTests(tests.map(t => t.id === id ? { ...t, status: 'processing' } : t))
    toast({ title: 'Test Processing', description: 'Sample is now being processed.' })
  }
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Lab Technician Dashboard</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => toast({ title: 'Test Queue', description: 'Viewing full test queue.' })}>View Queue</Button>
          <Button onClick={() => toast({ title: 'Process Sample', description: 'Scan sample to begin processing.' })}>Process Sample</Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tests</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">5 urgent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32</div>
            <p className="text-xs text-muted-foreground">+8 from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Results</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Awaiting review</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Turnaround</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.5 hrs</div>
            <p className="text-xs text-muted-foreground">Within SLA</p>
          </CardContent>
        </Card>
      </div>

      {/* Test Queue */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Test Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
              <div className="flex items-center space-x-4">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-medium">Sarah Miller - Blood Test</p>
                  <p className="text-sm text-muted-foreground">Ordered by: Dr. Sarah Johnson | Priority: STAT</p>
                  <p className="text-sm text-muted-foreground">Tests: CBC, BMP, Cardiac Enzymes</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">STAT</span>
                <Button size="sm" onClick={() => processTest(1)}>Process Now</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
              <div className="flex items-center space-x-4">
                <FlaskConical className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="font-medium">John Smith - Urinalysis</p>
                  <p className="text-sm text-muted-foreground">Ordered by: Dr. Michael Chen | Priority: High</p>
                  <p className="text-sm text-muted-foreground">Tests: UA, Culture & Sensitivity</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">High</span>
                <Button size="sm" onClick={() => processTest(2)}>Process</Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <FlaskConical className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">Emily Johnson - Lipid Panel</p>
                  <p className="text-sm text-muted-foreground">Ordered by: Dr. Emily Davis | Priority: Normal</p>
                  <p className="text-sm text-muted-foreground">Tests: Lipid Panel, HbA1c</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Normal</span>
                <Button size="sm" variant="outline" onClick={() => processTest(3)}>Queue</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Equipment & Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Microscope className="h-5 w-5" />
              Equipment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium">Hematology Analyzer</p>
                  <p className="text-sm text-muted-foreground">Last calibrated: Today 8:00 AM</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-700">Operational</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium">Chemistry Analyzer</p>
                  <p className="text-sm text-muted-foreground">Last calibrated: Today 8:30 AM</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-700">Operational</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <p className="font-medium">Centrifuge #2</p>
                  <p className="text-sm text-muted-foreground">Maintenance due in 2 days</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-yellow-700">Maintenance Due</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Recent Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Robert Davis - Blood Work</p>
                  <p className="text-sm text-muted-foreground">Completed: 10:30 AM | All normal</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Lab Results', description: 'Opening result details...' })}>View</Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="font-medium">Lisa Wilson - CBC</p>
                  <p className="text-sm text-muted-foreground">Completed: 11:00 AM | Abnormal WBC</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Lab Results', description: 'Opening result details...' })}>View</Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Michael Brown - Lipid Panel</p>
                  <p className="text-sm text-muted-foreground">Completed: 11:45 AM | Elevated LDL</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Lab Results', description: 'Opening result details...' })}>View</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
