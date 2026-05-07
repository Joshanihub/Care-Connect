// @ts-nocheck
'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { TestTube, Calendar, Clock, User, Eye, Download, CheckCircle, X, FileText, Activity } from 'lucide-react'
import { format } from 'date-fns'
import { Database } from '@/types/database'
import { useUpdateLabOrderStatus } from '@/hooks/use-lab-orders'
import { labTestTypes } from '@/hooks/use-lab-orders'

type LabOrder = Database['public']['Tables']['lab_orders']['Row'] & {
  patient?: Database['public']['Tables']['profiles']['Row']
  doctor?: Database['public']['Tables']['profiles']['Row']
  appointment?: Database['public']['Tables']['appointments']['Row']
}

interface LabOrderListProps {
  orders: LabOrder[]
  userRole?: string
  onOrderClick?: (order: LabOrder) => void
}

const statusColors = {
  ordered: 'bg-yellow-100 text-yellow-800',
  'sample_collected': 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

const statusIcons = {
  ordered: <Clock className="h-4 w-4" />,
  'sample_collected': <CheckCircle className="h-4 w-4" />,
  processing: <Activity className="h-4 w-4" />,
  completed: <CheckCircle className="h-4 w-4" />,
  cancelled: <X className="h-4 w-4" />,
}

export function LabOrderList({ orders, userRole, onOrderClick }: LabOrderListProps) {
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const updateLabOrderStatus = useUpdateLabOrderStatus()

  const handleStatusUpdate = async (orderId: string, status: LabOrder['status']) => {
    try {
      await updateLabOrderStatus.mutateAsync({ id: orderId, status })
    } catch (error) {
      console.error('Failed to update lab order status:', error)
    }
  }

  const handleViewOrder = (order: LabOrder) => {
    setSelectedOrder(order)
    setIsDialogOpen(true)
    onOrderClick?.(order)
  }

  const getTestTypeName = (testType: string) => {
      const test = labTestTypes.find(t => t.value === testType)
      return test?.label || testType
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

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <TestTube className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No lab orders found</h3>
            <p className="text-muted-foreground">
              {userRole === 'patient' 
                ? 'You have no lab orders yet.'
                : 'No lab orders are available for this patient.'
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
        {orders.map((order) => (
          <Card 
            key={order.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleViewOrder(order)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={statusColors[order.status as keyof typeof statusColors]}>
                    {statusIcons[order.status as keyof typeof statusIcons]}
                  </div>
                  <div>
                    <h3 className="font-medium">
                      Lab Order #{order.id.slice(-8)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {getTestTypeName(order.tests?.[0]?.test_type || 'Unknown Test')}
                      {order.tests.length > 1 && (
                        <span className="text-xs text-muted-foreground">
                          +{order.tests.length - 1} more
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={statusColors[order.status as keyof typeof statusColors]}>
                    {order.status.replace('_', ' ')}
                  </Badge>
                  <Badge className={getPriorityColor(order.priority || 'normal')}>
                    {order.priority}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(order.ordered_at), 'MMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Dr. {order.doctor?.first_name} {order.doctor?.last_name}
                  </div>
                  {order.appointment && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {format(new Date(order.appointment.scheduled_at), 'MMM d, h:mm a')}
                    </div>
                  )}
                  {order.completed_at && (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      {format(new Date(order.completed_at), 'MMM d, yyyy')}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Tests Ordered:</span>
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {order.tests?.slice(0, 3).map((test, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {getTestTypeName(test.test_type)}
                      </Badge>
                    ))}
                    {order.tests && order.tests.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{order.tests.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {order.notes && (
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Notes:</span>
                    <p className="mt-1">{order.notes}</p>
                  </div>
                )}

                {order.result_file_url && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span>Results available</span>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4 border-t">
                <div className="flex gap-2">
                  {order.status === 'ordered' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'sample_collected')}
                    >
                      Mark Sample Collected
                    </Button>
                  )}
                  {order.status === 'sample_collected' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'processing')}
                    >
                      Start Processing
                    </Button>
                  )}
                  {order.status === 'processing' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(order.id, 'completed')}
                    >
                      Mark Complete
                    </Button>
                  )}
                </div>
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
              <TestTube className="h-5 w-5" />
              Lab Order Details
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Order ID:</span>
                  <p className="text-muted-foreground">{selectedOrder.id}</p>
                </div>
                <div>
                  <span className="font-medium">Status:</span>
                  <Badge className={statusColors[selectedOrder.status as keyof typeof statusColors]}>
                    {selectedOrder.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <span className="font-medium">Priority:</span>
                  <Badge className={getPriorityColor(selectedOrder.priority || 'normal')}>
                    {selectedOrder.priority}
                  </Badge>
                </div>
                <div>
                  <span className="font-medium">Ordered:</span>
                  <p className="text-muted-foreground">
                    {format(new Date(selectedOrder.ordered_at), 'PPP')}
                  </p>
                </div>
                {selectedOrder.completed_at && (
                  <div>
                    <span className="font-medium">Completed:</span>
                    <p className="text-muted-foreground">
                      {format(new Date(selectedOrder.completed_at), 'PPP')}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium">Patient Information</h4>
                  <div className="text-sm text-gray-600">
                    <p>{selectedOrder.patient?.first_name} {selectedOrder.patient?.last_name}</p>
                    <p>Date of Birth: {selectedOrder.patient?.date_of_birth ? format(new Date(selectedOrder.patient.date_of_birth), 'PPP') : 'Not specified'}</p>
                    <p>Phone: {selectedOrder.patient?.phone || 'No phone number'}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium">Doctor Information</h4>
                  <div className="text-sm text-gray-600">
                    <p>Dr. {selectedOrder.doctor?.first_name} {selectedOrder.doctor?.last_name}</p>
                    <p>License: Not specified</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium">Tests Ordered</h4>
                  <div className="space-y-2">
                    {selectedOrder.tests?.map((test, index) => (
                      <div key={index} className="p-3 border rounded">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{getTestTypeName(test.test_type)}</span>
                          <Badge variant="outline" className="text-xs">
                            {test.test_type}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{test.description}</p>
                        {test.instructions && (
                          <div className="text-sm text-gray-600 mt-1">
                            <span className="font-medium">Instructions:</span>
                            <p>{test.instructions}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div>
                    <h4 className="font-medium">Additional Notes</h4>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{selectedOrder.notes}</p>
                  </div>
                )}

                {selectedOrder.result_file_url && (
                  <div>
                    <h4 className="font-medium">Results</h4>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          window.open(selectedOrder.result_file_url || '', '_blank')
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Results
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Results uploaded on {format(new Date(selectedOrder.completed_at || selectedOrder.ordered_at), 'PPP')}
                      </span>
                    </div>
                  </div>
                )}
                </div>
              </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
