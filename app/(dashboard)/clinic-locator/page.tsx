'use client'

import { useState, useEffect } from 'react'
import { ClinicMap } from '@/components/medical/clinic-map'
import { EmergencyHubCard } from '@/components/medical/emergency-hub-card'
import { KioskLocator } from '@/components/medical/kiosk-locator'
import { HomeVisitCoverage } from '@/components/medical/home-visit-coverage'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { Search, Filter, Layers, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { getTimeBasedGreeting, getUserDisplayName } from '@/lib/utils'

interface EmergencyFacility {
  id: string
  name: string
  address: string
  coordinates: [number, number]
  phone: string
  traumaLevel: 'I' | 'II' | 'III' | 'IV'
  erWaitTime: number
  erCapacity: number
  specialties: string[]
  isOpen24Hours: boolean
  lastUpdated: string
  distance?: string
}

export default function ClinicLocatorPage() {
  const { profile } = useAuth()
  const [emergencyFacilities, setEmergencyFacilities] = useState<EmergencyFacility[]>([])
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [isLoadingEmergency, setIsLoadingEmergency] = useState(false)
  const [selectedKiosk, setSelectedKiosk] = useState<any>(null)
  const [loadingStates, setLoadingStates] = useState({
    emergency: false,
    kiosks: false,
    homeVisit: false
  })

  // Fetch emergency facilities data
  useEffect(() => {
    const fetchEmergencyFacilities = async () => {
      setLoadingStates(prev => ({ ...prev, emergency: true }))
      
      // Timeout promise
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Emergency facilities request timeout')), 30000)
      )
      
      try {
        const response = await Promise.race([fetch('/api/emergency/wait-times'), timeoutPromise]) as Response
        if (response.ok) {
          const data = await response.json()
          setEmergencyFacilities(data.facilities || [])
        }
      } catch (error) {
        console.error('Failed to fetch emergency facilities:', error)
        if (!(error as Error).message.includes('timeout')) {
          // Could add toast notification here if needed
        }
      } finally {
        setLoadingStates(prev => ({ ...prev, emergency: false }))
        setIsLoadingEmergency(false)
      }
    }

    fetchEmergencyFacilities()

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUserLocation([longitude, latitude])
        },
        (error) => {
          console.error('Geolocation error:', error)
        }
      )
    }
  }, [])

  const handleSelectEmergencyFacility = (facility: EmergencyFacility) => {
    // This could update the map to show the selected facility
    console.log('Selected emergency facility:', facility)
  }

  const handleSelectKiosk = (kiosk: any) => {
    setSelectedKiosk(kiosk)
    console.log('Selected kiosk:', kiosk)
  }

  const handleBookKiosk = async (kiosk: any) => {
    setLoadingStates(prev => ({ ...prev, kiosks: true }))
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Kiosk booking request timeout')), 30000)
    )
    
    try {
      const response = await Promise.race([fetch('/api/telemedicine/kiosks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kioskId: kiosk.id,
          appointmentTime: new Date().toISOString(),
          duration: 30,
          consultationType: 'general'
        })
      }), timeoutPromise]) as Response

      if (response.ok) {
        const data = await response.json()
        console.log('Kiosk booked:', data)
        // Handle successful booking (show confirmation, etc.)
      }
    } catch (error) {
      console.error('Failed to book kiosk:', error)
      if (!(error as Error).message.includes('timeout')) {
        // Could add toast notification here if needed
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, kiosks: false }))
    }
  }

  const handleRequestHomeVisit = async (visitData: any) => {
    setLoadingStates(prev => ({ ...prev, homeVisit: true }))
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Home visit request timeout')), 30000)
    )
    
    try {
      const response = await Promise.race([fetch('/api/home-visit/coverage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(visitData)
      }), timeoutPromise]) as Response

      if (response.ok) {
        const data = await response.json()
        console.log('Home visit requested:', data)
        // Handle successful request (show confirmation, etc.)
      }
    } catch (error) {
      console.error('Failed to request home visit:', error)
      if (!(error as Error).message.includes('timeout')) {
        // Could add toast notification here if needed
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, homeVisit: false }))
    }
  }

  return (
    <div className="space-y-8 p-6 lg:p-10 animate-in-slide">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">{getTimeBasedGreeting()}, {getUserDisplayName(profile)}</h1>
          <p className="mt-2 text-lg text-muted-foreground">Global Clinic Locator - {emergencyFacilities.length} facilities found</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full">
            <Layers className="mr-2 h-4 w-4" />
            Layer Options
          </Button>
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Search className="mr-2 h-4 w-4" />
            Search Area
          </Button>
        </div>
      </div>

      <Card className="glass-card">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between space-y-0">
          <div>
            <CardTitle>Worldwide Medical Network</CardTitle>
            <CardDescription>Access 10,000+ healthcare facilities across 195 countries with multi-language support.</CardDescription>
          </div>
          <div className="flex items-center gap-2 max-w-xs w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search hospitals, clinics, pharmacies worldwide..." className="pl-9 bg-white/50 border-slate-200 rounded-full h-10" />
            </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ClinicMap />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <EmergencyHubCard
            facilities={emergencyFacilities}
            userLocation={userLocation || undefined}
            onSelectFacility={handleSelectEmergencyFacility}
          />
        </div>
        <div className="md:col-span-1">
          <KioskLocator
            userLocation={userLocation || undefined}
            onSelectKiosk={handleSelectKiosk}
            onBookKiosk={handleBookKiosk}
          />
        </div>
        <div className="md:col-span-1">
          <HomeVisitCoverage
            userLocation={userLocation || undefined}
            onRequestHomeVisit={handleRequestHomeVisit}
          />
        </div>
      </div>
    </div>
  )
}
