'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Monitor, 
  MapPin, 
  Clock, 
  Phone, 
  Navigation, 
  Video,
  Calendar,
  Users,
  Wifi,
  Camera,
  Shield,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { motion } from 'framer-motion'

interface TelemedicineKiosk {
  id: string
  name: string
  address: string
  coordinates: [number, number]
  phone: string
  operatingHours: {
    monday: string
    tuesday: string
    wednesday: string
    thursday: string
    friday: string
    saturday: string
    sunday: string
  }
  status: 'available' | 'busy' | 'maintenance' | 'offline'
  features: string[]
  distance?: string
  nextAvailableTime?: string
  bookingRequired: boolean
  supportedLanguages: string[]
  accessibilityFeatures: string[]
}

interface KioskLocatorProps {
  userLocation?: [number, number]
  onSelectKiosk: (kiosk: TelemedicineKiosk) => void
  onBookKiosk: (kiosk: TelemedicineKiosk) => void
}

export function KioskLocator({ userLocation, onSelectKiosk, onBookKiosk }: KioskLocatorProps) {
  const [kiosks, setKiosks] = useState<TelemedicineKiosk[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedKiosk, setSelectedKiosk] = useState<TelemedicineKiosk | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchKiosks = async () => {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from('telemedicine_kiosks')
          .select(`
            id,
            name,
            address,
            phone,
            operating_hours,
            status,
            features,
            booking_required,
            supported_languages,
            accessibility_features,
            next_available_time,
            location
          `)
          .eq('is_active', true)
          .order('name')

        if (error) {
          console.error('Error fetching kiosks:', error)
          setKiosks([])
          return
        }

        // Transform database data to component format
        const transformedKiosks: TelemedicineKiosk[] = (data || []).map((kiosk: any) => {
          const coordinates = kiosk.location?.coordinates || [0, 0]
          return {
            id: kiosk.id,
            name: kiosk.name,
            address: kiosk.address,
            coordinates: [coordinates[0], coordinates[1]],
            phone: kiosk.phone || '',
            operatingHours: kiosk.operating_hours || {
              monday: '08:00-18:00',
              tuesday: '08:00-18:00',
              wednesday: '08:00-18:00',
              thursday: '08:00-18:00',
              friday: '08:00-18:00',
              saturday: '09:00-17:00',
              sunday: 'Closed'
            },
            status: kiosk.status,
            features: kiosk.features || [],
            bookingRequired: kiosk.booking_required,
            supportedLanguages: kiosk.supported_languages || [],
            accessibilityFeatures: kiosk.accessibility_features || [],
            nextAvailableTime: kiosk.next_available_time ? 
              new Date(kiosk.next_available_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 
              'Now'
          }
        })

        // Calculate distances if user location is provided
        if (userLocation && transformedKiosks.length > 0) {
          const kiosksWithDistance = transformedKiosks.map(kiosk => {
            const distance = calculateDistance(
              userLocation[1], userLocation[0],
              kiosk.coordinates[1], kiosk.coordinates[0]
            )
            return {
              ...kiosk,
              distance: distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`
            }
          }).sort((a, b) => {
            const distA = parseFloat(a.distance?.replace(/[^0-9.]/g, '') || '999')
            const distB = parseFloat(b.distance?.replace(/[^0-9.]/g, '') || '999')
            return distA - distB
          })
          setKiosks(kiosksWithDistance)
        } else {
          setKiosks(transformedKiosks)
        }
      } catch (error) {
        console.error('Failed to fetch kiosks:', error)
        setKiosks([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchKiosks()
  }, [userLocation])

// Calculate distance between two points in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200'
      case 'busy': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'maintenance': return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'offline': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4" />
      case 'busy': return <Users className="h-4 w-4" />
      case 'maintenance': return <AlertCircle className="h-4 w-4" />
      case 'offline': return <AlertCircle className="h-4 w-4" />
      default: return <Monitor className="h-4 w-4" />
    }
  }

  const filteredKiosks = kiosks.filter(kiosk => {
    const matchesSearch = kiosk.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         kiosk.address.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || kiosk.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleBookKiosk = (kiosk: TelemedicineKiosk) => {
    setSelectedKiosk(kiosk)
    onBookKiosk(kiosk)
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl flex items-center gap-2 text-blue-800">
          <Monitor className="h-6 w-6" />
          Telemedicine Kiosks
        </CardTitle>
        <p className="text-sm text-blue-700">
          Find and book automated clinical booths for virtual consultations
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search and Filter */}
        <div className="space-y-3">
          <div>
            <Label htmlFor="kiosk-search" className="text-sm font-medium">Search Kiosks</Label>
            <Input
              id="kiosk-search"
              placeholder="Search by name or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label className="text-sm font-medium">Status Filter</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Kiosks</SelectItem>
                <SelectItem value="available">Available Now</SelectItem>
                <SelectItem value="busy">Busy</SelectItem>
                <SelectItem value="maintenance">Under Maintenance</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Kiosks List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-8">
              <Monitor className="h-12 w-12 text-blue-300 mx-auto mb-4 animate-pulse" />
              <p className="text-sm text-blue-600">Finding telemedicine kiosks...</p>
              <p className="text-xs text-blue-500 mt-1">Loading from database...</p>
            </div>
          ) : kiosks.length === 0 ? (
            <div className="text-center py-8">
              <Monitor className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-sm text-gray-600">No telemedicine kiosks available</p>
              <p className="text-xs text-gray-500 mt-1">Please contact support to add kiosks in your area</p>
            </div>
          ) : filteredKiosks.length === 0 ? (
            <div className="text-center py-8">
              <Monitor className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-sm text-gray-600">No kiosks found matching your criteria</p>
              <p className="text-xs text-gray-500 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredKiosks.map((kiosk, index) => (
              <motion.div
                key={kiosk.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                  selectedKiosk?.id === kiosk.id 
                    ? 'border-blue-300 bg-blue-50' 
                    : 'border-gray-200 bg-white hover:border-blue-200'
                }`}
                onClick={() => {
                  setSelectedKiosk(kiosk)
                  onSelectKiosk(kiosk)
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Monitor className="h-4 w-4 text-blue-600" />
                      {kiosk.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getStatusColor(kiosk.status)}>
                        {getStatusIcon(kiosk.status)}
                        <span className="ml-1">{kiosk.status}</span>
                      </Badge>
                      {kiosk.nextAvailableTime && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {kiosk.nextAvailableTime}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {kiosk.distance && (
                    <div className="text-right">
                      <div className="text-sm font-medium text-blue-600">{kiosk.distance}</div>
                      <div className="text-xs text-gray-500">away</div>
                    </div>
                  )}
                </div>

                {/* Address */}
                <div className="flex items-start gap-3 text-sm text-gray-600 mb-3">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div>{kiosk.address}</div>
                </div>

                {/* Features */}
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {kiosk.features.slice(0, 3).map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {kiosk.features.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{kiosk.features.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Languages */}
                <div className="mb-3">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Users className="h-3 w-3" />
                    <span>{kiosk.supportedLanguages.join(', ')}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      window.location.href = `tel:${kiosk.phone}`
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
                      window.open(`https://maps.google.com/?q=${kiosk.coordinates[1]},${kiosk.coordinates[0]}`)
                    }}
                    className="flex-1"
                  >
                    <Navigation className="h-3 w-3 mr-1" />
                    Directions
                  </Button>
                  {kiosk.status === 'available' && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleBookKiosk(kiosk)
                      }}
                      className="flex-1"
                    >
                      <Video className="h-3 w-3 mr-1" />
                      {kiosk.bookingRequired ? 'Book' : 'Start'}
                    </Button>
                  )}
                </div>

                {/* Accessibility Features */}
                {kiosk.accessibilityFeatures.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Shield className="h-3 w-3" />
                      <span>{kiosk.accessibilityFeatures.join(', ')}</span>
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>

        {/* Legend */}
        <div className="border-t pt-3">
          <div className="text-xs font-medium text-gray-700 mb-2">Kiosk Features:</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <Video className="h-3 w-3 text-blue-600" />
              <span>Video Consultation</span>
            </div>
            <div className="flex items-center gap-1">
              <Monitor className="h-3 w-3 text-blue-600" />
              <span>Vital Signs</span>
            </div>
            <div className="flex items-center gap-1">
              <Wifi className="h-3 w-3 text-blue-600" />
              <span>High-Speed Internet</span>
            </div>
            <div className="flex items-center gap-1">
              <Camera className="h-3 w-3 text-blue-600" />
              <span>Medical Imaging</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
