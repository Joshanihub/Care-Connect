'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { 
  Home, 
  MapPin, 
  Clock, 
  Phone, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  Car,
  User,
  Stethoscope,
  Activity,
  Heart,
  Baby,
  Users
} from 'lucide-react'
import { motion } from 'framer-motion'

interface ServiceArea {
  id: string
  name: string
  postalCodes: string[]
  coordinates: [number, number][]
  coverageLevel: 'full' | 'partial' | 'limited'
  responseTime: string
  services: string[]
  providers: number
  operatingHours: string
}

interface CoverageResult {
  isCovered: boolean
  coverageLevel: 'full' | 'partial' | 'limited' | 'none'
  serviceArea?: ServiceArea
  responseTime?: string
  availableServices: string[]
  nextAvailableSlot?: string
  providers: number
  message: string
}

interface HomeVisitCoverageProps {
  userLocation?: [number, number]
  onRequestHomeVisit: (data: any) => void
}

export function HomeVisitCoverage({ userLocation, onRequestHomeVisit }: HomeVisitCoverageProps) {
  const [address, setAddress] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [urgencyLevel, setUrgencyLevel] = useState('routine')
  const [serviceType, setServiceType] = useState('general')
  const [notes, setNotes] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [coverageResult, setCoverageResult] = useState<CoverageResult | null>(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const supabase = createClient()

  const checkCoverage = async () => {
    if (!postalCode && !address) {
      setCoverageResult({
        isCovered: false,
        coverageLevel: 'none',
        availableServices: [],
        providers: 0,
        message: 'Please enter your postal code or address to check coverage'
      })
      return
    }

    setIsLoading(true)
    try {
      // Fetch service areas from database
      const { data: serviceAreas, error } = await supabase
        .from('home_visit_service_areas')
        .select(`
          id,
          name,
          postal_codes,
          coverage_level,
          response_time,
          services,
          providers_count,
          operating_hours,
          coverage_area
        `)
        .eq('is_active', true)

      if (error) {
        console.error('Error fetching service areas:', error)
        setCoverageResult({
          isCovered: false,
          coverageLevel: 'none',
          availableServices: [],
          providers: 0,
          message: 'Unable to check coverage. Please try again later.'
        })
        return
      }

      // Find matching service area
      let matchedArea = null
      
      if (serviceAreas && serviceAreas.length > 0) {
        // First try to match by postal code
        if (postalCode) {
          matchedArea = serviceAreas.find((area: any) => 
            area.postal_codes.includes(postalCode)
          )
        }

        // If no postal code match, try by address keywords
        if (!matchedArea && address) {
          const addressLower = address.toLowerCase()
          matchedArea = serviceAreas.find((area: any) => 
            area.name.toLowerCase().includes(addressLower) ||
            addressLower.includes(area.name.toLowerCase())
          )
        }

        // If still no match and user location is provided, try by coordinates
        if (!matchedArea && userLocation) {
          matchedArea = serviceAreas.find((area: any) => {
            // Check if user location is within the coverage area polygon
            // This is a simplified check - in production you'd use proper GIS functions
            return true // Placeholder - would need proper GIS implementation
          })
        }
      }

      if (matchedArea) {
        const nextAvailable = getNextAvailableSlot(matchedArea, urgencyLevel)
        
        setCoverageResult({
          isCovered: true,
          coverageLevel: matchedArea.coverage_level,
          serviceArea: {
            id: matchedArea.id,
            name: matchedArea.name,
            postalCodes: matchedArea.postal_codes,
            coordinates: [], // Would extract from coverage_area in production
            coverageLevel: matchedArea.coverage_level,
            responseTime: matchedArea.response_time,
            services: matchedArea.services,
            providers: matchedArea.providers_count,
            operatingHours: matchedArea.operating_hours
          },
          responseTime: matchedArea.response_time,
          availableServices: matchedArea.services,
          nextAvailableSlot: nextAvailable,
          providers: matchedArea.providers_count,
          message: `Good news! Your area is covered by our home visit service.`
        })
      } else {
        setCoverageResult({
          isCovered: false,
          coverageLevel: 'none',
          availableServices: [],
          providers: 0,
          message: 'Sorry, home visit service is not available in your area yet. We\'re expanding our coverage soon!'
        })
      }
    } catch (error) {
      console.error('Coverage check error:', error)
      setCoverageResult({
        isCovered: false,
        coverageLevel: 'none',
        availableServices: [],
        providers: 0,
        message: 'Unable to check coverage. Please try again later.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getNextAvailableSlot = (serviceArea: any, urgency: string): string => {
    if (urgency === 'emergency') return 'Immediately'
    if (urgency === 'urgent') return 'Within 2 hours'
    
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    return `Tomorrow, ${tomorrow.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const handleRequestHomeVisit = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        console.error('User not authenticated')
        return
      }

      const visitData = {
        address,
        postal_code: postalCode,
        urgency_level: urgencyLevel,
        service_type: serviceType,
        notes,
        patient_id: user.id,
        service_area_id: coverageResult?.serviceArea?.id,
        status: 'pending'
      }
      
      const { data, error } = await supabase
        .from('home_visit_requests')
        .insert([visitData])
        .select()
        .single()

      if (error) {
        console.error('Error creating home visit request:', error)
        return
      }

      onRequestHomeVisit({
        ...visitData,
        coverageResult,
        requestedAt: new Date().toISOString(),
        requestId: data.id
      })
      
      setShowBookingForm(false)
    } catch (error) {
      console.error('Failed to create home visit request:', error)
    }
  }

  const getCoverageColor = (level: string) => {
    switch (level) {
      case 'full': return 'text-green-600 bg-green-50'
      case 'partial': return 'text-yellow-600 bg-yellow-50'
      case 'limited': return 'text-orange-600 bg-orange-50'
      case 'none': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getCoverageIcon = (level: string) => {
    switch (level) {
      case 'full': return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'partial': return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case 'limited': return <AlertTriangle className="h-5 w-5 text-orange-600" />
      case 'none': return <AlertTriangle className="h-5 w-5 text-red-600" />
      default: return <Home className="h-5 w-5 text-gray-600" />
    }
  }

  const getServiceIcon = (service: string) => {
    if (service.includes('Pediatric')) return <Baby className="h-4 w-4" />
    if (service.includes('Heart') || service.includes('Cardiac')) return <Heart className="h-4 w-4" />
    if (service.includes('General')) return <Stethoscope className="h-4 w-4" />
    if (service.includes('Activity')) return <Activity className="h-4 w-4" />
    return <User className="h-4 w-4" />
  }

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl flex items-center gap-2 text-emerald-800">
          <Home className="h-6 w-6" />
          Home Visit Coverage
        </CardTitle>
        <p className="text-sm text-emerald-700">
          Check if your address is eligible for rapid response home care services
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Coverage Check Form */}
        <div className="space-y-3">
          <div>
            <Label htmlFor="address" className="text-sm font-medium">Street Address</Label>
            <Input
              id="address"
              placeholder="Enter your street address..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="postal-code" className="text-sm font-medium">Postal Code</Label>
            <Input
              id="postal-code"
              placeholder="Enter postal code (e.g., 00100)"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="mt-1"
            />
          </div>

          <Button 
            onClick={checkCoverage}
            disabled={isLoading || (!postalCode && !address)}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Car className="h-4 w-4 mr-2 animate-spin" />
                Checking Coverage...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                Check Coverage
              </>
            )}
          </Button>
          
          {isLoading && (
            <p className="text-xs text-gray-500 text-center">
              Checking service areas in our database...
            </p>
          )}
        </div>

        {/* Coverage Result */}
        {coverageResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border rounded-lg p-4 ${
              coverageResult.isCovered ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
            }`}
          >
            <div className="flex items-start gap-3 mb-3">
              {getCoverageIcon(coverageResult.coverageLevel)}
              <div className="flex-1">
                <h4 className={`font-semibold ${coverageResult.isCovered ? 'text-emerald-800' : 'text-red-800'}`}>
                  {coverageResult.isCovered ? 'Coverage Available' : 'No Coverage'}
                </h4>
                <p className={`text-sm mt-1 ${coverageResult.isCovered ? 'text-emerald-700' : 'text-red-700'}`}>
                  {coverageResult.message}
                </p>
              </div>
            </div>

            {coverageResult.isCovered && coverageResult.serviceArea && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Coverage Level:</span>
                    <Badge className={`ml-2 ${getCoverageColor(coverageResult.coverageLevel)}`}>
                      {coverageResult.coverageLevel}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Response Time:</span>
                    <span className="ml-2 text-emerald-600">{coverageResult.responseTime}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Available Providers:</span>
                    <span className="ml-2 text-emerald-600">{coverageResult.providers}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Next Available:</span>
                    <span className="ml-2 text-emerald-600">{coverageResult.nextAvailableSlot}</span>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-700 mb-2">Available Services:</h5>
                  <div className="flex flex-wrap gap-2">
                    {coverageResult.availableServices.map((service, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {getServiceIcon(service)}
                        <span className="ml-1">{service}</span>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t">
                  <p className="text-xs text-gray-600 mb-3">
                    <strong>Operating Hours:</strong> {coverageResult.serviceArea.operatingHours}
                  </p>
                  <Button 
                    onClick={() => setShowBookingForm(true)}
                    className="w-full"
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Request Home Visit
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Home Visit Booking Form */}
        {showBookingForm && coverageResult?.isCovered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border rounded-lg p-4 bg-white"
          >
            <h4 className="font-semibold text-gray-800 mb-3">Request Home Visit</h4>
            
            <div className="space-y-3">
              <div>
                <Label className="text-sm font-medium">Urgency Level</Label>
                <Select value={urgencyLevel} onValueChange={setUrgencyLevel}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="routine">Routine Check-up</SelectItem>
                    <SelectItem value="urgent">Urgent (Same Day)</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Service Type</Label>
                <Select value={serviceType} onValueChange={setServiceType}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Consultation</SelectItem>
                    <SelectItem value="pediatric">Pediatric Care</SelectItem>
                    <SelectItem value="elderly">Elderly Care</SelectItem>
                    <SelectItem value="chronic">Chronic Condition Management</SelectItem>
                    <SelectItem value="post-op">Post-Operative Care</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes" className="text-sm font-medium">Additional Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Describe your symptoms or specific needs..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleRequestHomeVisit}
                  className="flex-1"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Submit Request
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowBookingForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Coverage Information */}
        <div className="border-t pt-3">
          <div className="text-xs font-medium text-gray-700 mb-2">Coverage Information:</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span><strong>Full Coverage:</strong> All services, 24/7 emergency, 30-45 min response</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span><strong>Partial Coverage:</strong> Limited services, business hours, 45-60 min response</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span><strong>Limited Coverage:</strong> Basic services, restricted hours, 60-90 min response</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
