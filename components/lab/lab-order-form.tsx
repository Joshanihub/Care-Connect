'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { TestTube, Plus, Trash2, AlertTriangle, Clock, User, Calendar } from 'lucide-react'
import { useCreateLabOrder } from '@/hooks/use-lab-orders'
import { labTestTypes, priorityLevels } from '@/hooks/use-lab-orders'
import { Database } from '@/types/database'

interface LabOrderFormProps {
  patientId: string
  appointmentId?: string
  doctorId?: string
  onSuccess?: () => void
}

interface TestItem {
  test_type: string
  description: string
  instructions: string
}

export function LabOrderForm({ patientId, appointmentId, doctorId, onSuccess }: LabOrderFormProps) {
  const [formData, setFormData] = useState({
    priority: 'normal' as const,
    notes: '',
  })
  const [tests, setTests] = useState<TestItem[]>([
    {
      test_type: '',
      description: '',
      instructions: '',
    }
  ])

  const createLabOrder = useCreateLabOrder()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (tests.some(test => !test.test_type || !test.description)) {
      return
    }

    try {
      await createLabOrder.mutateAsync({
        patient_id: patientId,
        doctor_id: doctorId || '',
        appointment_id: appointmentId || undefined,
        tests: tests as any,
        status: 'ordered',
        priority: formData.priority,
        notes: formData.notes,
        results: {},
        result_file_url: null,
        lab_id: null,
        ordered_at: new Date().toISOString(),
      })

      onSuccess?.()
    } catch (error) {
      console.error('Failed to create lab order:', error)
    }
  }

  const addTest = () => {
    setTests(prev => [
      ...prev,
      {
        test_type: '',
        description: '',
        instructions: '',
      }
    ])
  }

  const removeTest = (index: number) => {
    setTests(prev => prev.filter((_, i) => i !== index))
  }

  const updateTest = (index: number, field: keyof TestItem, value: string) => {
    setTests(prev => 
      prev.map((test, i) => 
        i === index ? { ...test, [field]: value } : test
      )
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'routine':
        return 'bg-green-100 text-green-800'
      case 'urgent':
        return 'bg-orange-100 text-orange-800'
      case 'stat':
        return 'bg-red-100 text-red-800'
      case 'critical':
        return 'bg-red-600 text-white'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="h-5 w-5" />
          Order Lab Tests
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(level.value)}`} />
                        {level.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any additional notes for the lab order..."
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-medium">Lab Tests</Label>
              <Button type="button" onClick={addTest} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Test
              </Button>
            </div>

            {tests.map((test, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium">Test #{index + 1}</h4>
                  {tests.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTest(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Test Type</Label>
                    <Select
                      value={test.test_type}
                      onValueChange={(value) => updateTest(index, 'test_type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select test type" />
                      </SelectTrigger>
                      <SelectContent>
                        {labTestTypes.map((test) => (
                          <SelectItem key={test.value} value={test.value}>
                            {test.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Test Description</Label>
                    <Textarea
                      placeholder="Describe what this test is for..."
                      value={test.description}
                      onChange={(e) => updateTest(index, 'description', e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Special Instructions</Label>
                    <Textarea
                      placeholder="Any special instructions for the lab..."
                      value={test.instructions}
                      onChange={(e) => updateTest(index, 'instructions', e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Lab Order Information</p>
                <p className="mt-1">
                  This lab order will be sent to the designated laboratory for processing.
                  Results will be uploaded once available and you'll be notified.
                </p>
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={createLabOrder.isPending}
          >
            {createLabOrder.isPending ? 'Creating Order...' : 'Order Lab Tests'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
