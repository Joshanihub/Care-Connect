'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { CalendarIcon, FileText, Upload, X, Plus, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { useCreateMedicalRecord } from '@/hooks/use-medical-records'
import { Database } from '@/types/database'

interface MedicalRecordFormProps {
  patientId: string
  appointmentId?: string
  onSuccess?: () => void
}

const recordTypes = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'lab_result', label: 'Lab Result' },
  { value: 'imaging', label: 'Imaging' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'vaccination', label: 'Vaccination' },
  { value: 'surgery', label: 'Surgery' },
  { value: 'referral', label: 'Referral' },
] as const

export function MedicalRecordForm({ patientId, appointmentId, onSuccess }: MedicalRecordFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    findings: '',
    diagnosis: [] as string[],
    icd_10_codes: [] as string[],
    record_type: 'consultation' as const,
    is_confidential: false,
  })
  const [attachments, setAttachments] = useState<File[]>([])
  const [diagnosisInput, setDiagnosisInput] = useState('')
  const [icdInput, setIcdInput] = useState('')

  const createMedicalRecord = useCreateMedicalRecord()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await createMedicalRecord.mutateAsync({
        patient_id: patientId,
        appointment_id: appointmentId,
        title: formData.title,
        description: formData.description,
        findings: formData.findings,
        diagnosis: formData.diagnosis,
        icd_10_codes: formData.icd_10_codes,
        record_type: formData.record_type,
        is_confidential: formData.is_confidential,
        attachments: attachments.map(file => ({
          name: file.name,
          type: file.type,
          size: file.size,
          url: URL.createObjectURL(file),
        })),
      })

      onSuccess?.()
    } catch (error) {
      console.error('Failed to create medical record:', error)
    }
  }

  const addDiagnosis = () => {
    if (diagnosisInput.trim()) {
      setFormData(prev => ({
        ...prev,
        diagnosis: [...prev.diagnosis, diagnosisInput.trim()]
      }))
      setDiagnosisInput('')
    }
  }

  const removeDiagnosis = (index: number) => {
    setFormData(prev => ({
      ...prev,
      diagnosis: prev.diagnosis.filter((_, i) => i !== index)
    }))
  }

  const addIcdCode = () => {
    if (icdInput.trim()) {
      setFormData(prev => ({
        ...prev,
        icd_10_codes: [...prev.icd_10_codes, icdInput.trim()]
      }))
      setIcdInput('')
    }
  }

  const removeIcdCode = (index: number) => {
    setFormData(prev => ({
      ...prev,
      icd_10_codes: prev.icd_10_codes.filter((_, i) => i !== index)
    }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setAttachments(prev => [...prev, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Create Medical Record
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Record Title</Label>
              <Input
                id="title"
                placeholder="e.g., Annual Physical Examination"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Record Type</Label>
              <Select
                value={formData.record_type}
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, record_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {recordTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the record..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="findings">Clinical Findings</Label>
            <Textarea
              id="findings"
              placeholder="Detailed clinical findings and observations..."
              value={formData.findings}
              onChange={(e) => setFormData(prev => ({ ...prev, findings: e.target.value }))}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>Diagnosis</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add diagnosis..."
                value={diagnosisInput}
                onChange={(e) => setDiagnosisInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDiagnosis())}
              />
              <Button type="button" onClick={addDiagnosis} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.diagnosis.map((diagnosis, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {diagnosis}
                  <button
                    type="button"
                    onClick={() => removeDiagnosis(index)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>ICD-10 Codes</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add ICD-10 code..."
                value={icdInput}
                onChange={(e) => setIcdInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIcdCode())}
              />
              <Button type="button" onClick={addIcdCode} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.icd_10_codes.map((code, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1">
                  {code}
                  <button
                    type="button"
                    onClick={() => removeIcdCode(index)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Attachments</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <div className="text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 mb-2">
                  Upload files (PDF, images, documents)
                </p>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Choose Files
                </label>
              </div>
              {attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm truncate flex-1">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="confidential"
              checked={formData.is_confidential}
              onChange={(e) => setFormData(prev => ({ ...prev, is_confidential: e.target.checked }))}
              className="rounded"
            />
            <Label htmlFor="confidential">Mark as confidential</Label>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={createMedicalRecord.isPending}
          >
            {createMedicalRecord.isPending ? 'Creating...' : 'Create Medical Record'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
