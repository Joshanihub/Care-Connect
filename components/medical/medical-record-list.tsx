'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { FileText, Calendar, User, Eye, Download, Shield, Clock, Activity, Heart, Pill, Image, TestTube } from 'lucide-react'
import { format } from 'date-fns'
import { Database } from '@/types/database'
import { useMedicalRecord } from '@/hooks/use-medical-records'

type MedicalRecord = Database['public']['Tables']['medical_records']['Row'] & {
  doctor?: Database['public']['Tables']['profiles']['Row']
  patient?: Database['public']['Tables']['profiles']['Row']
  appointment?: Database['public']['Tables']['appointments']['Row']
}

interface MedicalRecordListProps {
  records: MedicalRecord[]
  userRole?: string
  onRecordClick?: (record: MedicalRecord) => void
}

const recordTypeIcons = {
  consultation: <FileText className="h-4 w-4" />,
  lab_result: <TestTube className="h-4 w-4" />,
  imaging: <Image className="h-4 w-4" />,
  prescription: <Pill className="h-4 w-4" />,
  vaccination: <Heart className="h-4 w-4" />,
  surgery: <Activity className="h-4 w-4" />,
  referral: <User className="h-4 w-4" />,
}

const recordTypeColors = {
  consultation: 'bg-blue-100 text-blue-800',
  lab_result: 'bg-green-100 text-green-800',
  imaging: 'bg-purple-100 text-purple-800',
  prescription: 'bg-orange-100 text-orange-800',
  vaccination: 'bg-pink-100 text-pink-800',
  surgery: 'bg-red-100 text-red-800',
  referral: 'bg-indigo-100 text-indigo-800',
}

export function MedicalRecordList({ records, userRole, onRecordClick }: MedicalRecordListProps) {
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleViewRecord = (record: MedicalRecord) => {
    setSelectedRecord(record)
    setIsDialogOpen(true)
    onRecordClick?.(record)
  }

  const getRecordTypeName = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  if (records.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No medical records found</h3>
            <p className="text-muted-foreground">
              {userRole === 'patient' 
                ? 'You have no medical records yet.'
                : 'No medical records are available for this patient.'
              }
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {records.map((record) => (
          <Card 
            key={record.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleViewRecord(record)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={recordTypeColors[record.record_type as keyof typeof recordTypeColors]}>
                    {recordTypeIcons[record.record_type as keyof typeof recordTypeIcons]}
                  </div>
                  <div>
                    <h3 className="font-medium">{record.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {getRecordTypeName(record.record_type)}
                    </p>
                  </div>
                </div>
                {record.is_confidential && (
                  <Shield className="h-4 w-4 text-red-500" />
                )}
              </div>

              <div className="space-y-3">
                {record.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {record.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(record.created_at), 'MMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Dr. {record.doctor?.first_name} {record.doctor?.last_name}
                  </div>
                  {record.appointment && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {format(new Date(record.appointment.scheduled_at), 'MMM d')}
                    </div>
                  )}
                </div>

                {(record.diagnosis && record.diagnosis.length > 0) && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Diagnosis:</p>
                    <div className="flex flex-wrap gap-1">
                      {record.diagnosis.slice(0, 3).map((diagnosis, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {diagnosis}
                        </Badge>
                      ))}
                      {record.diagnosis.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{record.diagnosis.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {(record.icd_10_codes && record.icd_10_codes.length > 0) && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">ICD-10 Codes:</p>
                    <div className="flex flex-wrap gap-1">
                      {record.icd_10_codes.slice(0, 3).map((code, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {code}
                        </Badge>
                      ))}
                      {record.icd_10_codes.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{record.icd_10_codes.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {record.attachments && record.attachments.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Download className="h-4 w-4" />
                    {record.attachments.length} attachment{record.attachments.length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button size="sm" variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedRecord && recordTypeIcons[selectedRecord.record_type as keyof typeof recordTypeIcons]}
              {selectedRecord?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedRecord && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Record Type:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={recordTypeColors[selectedRecord.record_type as keyof typeof recordTypeColors]}>
                      {recordTypeIcons[selectedRecord.record_type as keyof typeof recordTypeIcons]}
                    </div>
                    {getRecordTypeName(selectedRecord.record_type)}
                  </div>
                </div>
                <div>
                  <span className="font-medium">Date:</span>
                  <p className="mt-1">{format(new Date(selectedRecord.created_at), 'PPP')}</p>
                </div>
                <div>
                  <span className="font-medium">Doctor:</span>
                  <p className="mt-1">Dr. {selectedRecord.doctor?.first_name} {selectedRecord.doctor?.last_name}</p>
                </div>
                <div>
                  <span className="font-medium">Confidential:</span>
                  <p className="mt-1">{selectedRecord.is_confidential ? 'Yes' : 'No'}</p>
                </div>
              </div>

              {selectedRecord.description && (
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm text-gray-600">{selectedRecord.description}</p>
                </div>
              )}

              {selectedRecord.findings && (
                <div>
                  <h4 className="font-medium mb-2">Clinical Findings</h4>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedRecord.findings}</p>
                </div>
              )}

              {selectedRecord.diagnosis && selectedRecord.diagnosis.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Diagnosis</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecord.diagnosis.map((diagnosis, index) => (
                      <Badge key={index} variant="secondary">
                        {diagnosis}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedRecord.icd_10_codes && selectedRecord.icd_10_codes.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">ICD-10 Codes</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecord.icd_10_codes.map((code, index) => (
                      <Badge key={index} variant="outline">
                        {code}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedRecord.attachments && selectedRecord.attachments.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Attachments</h4>
                  <div className="space-y-2">
                    {selectedRecord.attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          <span className="text-sm">{(attachment as any).name}</span>
                        </div>
                        <Button size="sm" variant="outline">
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
