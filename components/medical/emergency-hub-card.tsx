'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  AlertTriangle, 
  Clock, 
  Phone, 
  Navigation, 
  Activity,
  Ambulance,
  Hospital,
  Timer,
  MapPin
} from 'lucide-react'
import { motion } from 'framer-motion'

interface EmergencyFacility {
  id: string
  name: string
  address: string
  coordinates: [number, number]
  phone: string
  traumaLevel: 'I' | 'II' | 'III' | 'IV'
  erWaitTime: number // minutes
  erCapacity: number // percentage
  distance?: string
  specialties: string[]
  isOpen24Hours: boolean
  lastUpdated: string
}

interface EmergencyHubCardProps {
  facilities: EmergencyFacility[]
  userLocation?: [number, number]
  onSelectFacility: (facility: EmergencyFacility) => void
}

export function EmergencyHubCard({ facilities, userLocation, onSelectFacility }: EmergencyHubCardProps) {
  const [selectedFacility, setSelectedFacility] = useState<EmergencyFacility | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Get wait time color based on minutes
  const getWaitTimeColor = (waitTime: number) => {
    if (waitTime < 30) return 'text-green-600 bg-green-50'
    if (waitTime < 60) return 'text-yellow-600 bg-yellow-50'
    if (waitTime < 120) return 'text-orange-600 bg-orange-50'
    return 'text-red-600 bg-red-50'
  }

  // Get capacity color based on percentage
  const getCapacityColor = (capacity: number) => {
    if (capacity < 50) return 'bg-green-500'
    if (capacity < 75) return 'bg-yellow-500'
    if (capacity < 90) return 'bg-orange-500'
    return 'bg-red-500'
  }

  // Get trauma level badge color
  const getTraumaLevelColor = (level: string) => {
    switch (level) {
      case 'I': return 'bg-red-100 text-red-800 border-red-200'
      case 'II': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'III': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'IV': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    // Simulate API call to refresh wait times
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsLoading(false)
  }

  const handleCallEmergency = () => {
    window.location.href = 'tel:911'
  }

  const handleCallFacility = (phone: string) => {
    window.location.href = `tel:${phone}`
  }

  return (
    <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl flex items-center gap-2 text-red-800">
            <Ambulance className="h-6 w-6" />
            Emergency Hubs
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {facilities.length} Facilities
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={handleRefresh}
              disabled={isLoading}
              className="h-8"
            >
              <Timer className={`h-3 w-3 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
        <p className="text-sm text-red-700">
          Real-time ER wait times and trauma center information
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Emergency Call Button */}
        <div className="bg-red-600 text-white rounded-lg p-4 text-center">
          <Button
            onClick={handleCallEmergency}
            className="w-full bg-white text-red-600 hover:bg-red-50"
            size="lg"
          >
            <AlertTriangle className="h-5 w-5 mr-2" />
            Call 911 - Emergency
          </Button>
        </div>

        {/* Facilities List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {facilities.map((facility, index) => (
            <motion.div
              key={facility.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                selectedFacility?.id === facility.id 
                  ? 'border-red-300 bg-red-50' 
                  : 'border-gray-200 bg-white hover:border-red-200'
              }`}
              onClick={() => {
                setSelectedFacility(facility)
                onSelectFacility(facility)
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Hospital className="h-4 w-4 text-red-600" />
                    {facility.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={getTraumaLevelColor(facility.traumaLevel)}>
                      Level {facility.traumaLevel} Trauma
                    </Badge>
                    {facility.isOpen24Hours && (
                      <Badge variant="outline" className="text-xs">
                        24/7
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${getWaitTimeColor(facility.erWaitTime).split(' ')[0]}`}>
                    {facility.erWaitTime}m
                  </div>
                  <div className="text-xs text-gray-500">ER Wait</div>
                </div>
              </div>

              {/* Capacity Indicator */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-600">ER Capacity</span>
                  <span className="font-medium">{facility.erCapacity}%</span>
                </div>
                <Progress 
                  value={facility.erCapacity} 
                  className="h-2"
                />
              </div>

              {/* Address and Distance */}
              <div className="flex items-start gap-3 text-sm text-gray-600 mb-3">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div>{facility.address}</div>
                  {facility.distance && (
                    <div className="text-xs text-red-600 font-medium">
                      {facility.distance} away
                    </div>
                  )}
                </div>
              </div>

              {/* Specialties */}
              {facility.specialties.length > 0 && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {facility.specialties.slice(0, 3).map((specialty, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                    {facility.specialties.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{facility.specialties.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCallFacility(facility.phone)
                  }}
                  className="flex-1"
                >
                  <Phone className="h-3 w-3 mr-1" />
                  Call
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    // Open in maps
                    window.open(`https://maps.google.com/?q=${facility.coordinates[1]},${facility.coordinates[0]}`)
                  }}
                  className="flex-1"
                >
                  <Navigation className="h-3 w-3 mr-1" />
                  Directions
                </Button>
              </div>

              {/* Last Updated */}
              <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Updated {facility.lastUpdated}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Legend */}
        <div className="border-t pt-3">
          <div className="text-xs font-medium text-gray-700 mb-2">Wait Time Guide:</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>&lt; 30 min (Good)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>30-60 min (Moderate)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>1-2 hours (Busy)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>&gt; 2 hours (Very Busy)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
