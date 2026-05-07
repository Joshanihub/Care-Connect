'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Phone, Clock, Navigation } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Use environment variable for Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

interface Clinic {
  id: string
  name: string
  address: string
  phone: string
  hours: string
  coordinates: [number, number]
  type: string
}

const SAMPLE_CLINICS: Clinic[] = [
  {
    id: '1',
    name: 'CareConnect Central Hospital',
    address: '123 Medical Plaza, Downtown',
    phone: '+1 (555) 010-8888',
    hours: '24/7 Open',
    coordinates: [-74.006, 40.7128],
    type: 'Hospital',
  },
  {
    id: '2',
    name: 'Deep Sea Family Clinic',
    address: '456 Coral Reef Way, Westside',
    phone: '+1 (555) 010-7777',
    hours: '08:00 AM - 06:00 PM',
    coordinates: [-74.016, 40.7028],
    type: 'Clinic',
  },
  {
    id: '3',
    name: 'Wellness Bay Lab',
    address: '789 Harbor Point, North District',
    phone: '+1 (555) 010-6666',
    hours: '07:00 AM - 04:00 PM',
    coordinates: [-73.996, 40.7228],
    type: 'Lab',
  },
]

export function ClinicMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null)
  const [hasToken, setHasToken] = useState(!!mapboxgl.accessToken)

  useEffect(() => {
    if (!mapContainer.current || !hasToken) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-74.006, 40.7128],
      zoom: 12,
    })

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

    SAMPLE_CLINICS.forEach((clinic) => {
      const el = document.createElement('div')
      el.className = 'marker'
      el.style.backgroundColor = '#0284c7'
      el.style.width = '24px'
      el.style.height = '24px'
      el.style.borderRadius = '50%'
      el.style.border = '3px solid white'
      el.style.cursor = 'pointer'
      el.style.boxShadow = '0 0 10px rgba(0,0,0,0.2)'

      const marker = new mapboxgl.Marker(el)
        .setLngLat(clinic.coordinates)
        .addTo(map.current!)

      el.addEventListener('click', () => {
        setSelectedClinic(clinic)
        map.current?.flyTo({
          center: clinic.coordinates,
          zoom: 14,
          essential: true,
        })
      })
    })

    return () => map.current?.remove()
  }, [hasToken])

  if (!hasToken) {
    return (
      <Card className="flex h-[500px] flex-col items-center justify-center space-y-4 border-dashed bg-slate-50/50">
        <MapPin className="h-12 w-12 text-slate-300" />
        <div className="text-center">
          <h3 className="text-lg font-semibold">Mapbox Token Required</h3>
          <p className="text-sm text-muted-foreground">Please set NEXT_PUBLIC_MAPBOX_TOKEN in your environment variables.</p>
        </div>
        <Button variant="outline" onClick={() => window.open('https://account.mapbox.com/', '_blank')}>
          Get Token
        </Button>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 relative h-[600px] rounded-2xl overflow-hidden border shadow-inner bg-slate-100">
        <div ref={mapContainer} className="absolute inset-0" />
      </div>

      <div className="space-y-4 h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Navigation className="h-5 w-5 text-primary" />
          Nearby Facilities
        </h3>
        
        {SAMPLE_CLINICS.map((clinic) => (
          <Card 
            key={clinic.id} 
            className={`cursor-pointer transition-all hover:border-primary/50 ${selectedClinic?.id === clinic.id ? 'ring-2 ring-primary border-transparent' : ''}`}
            onClick={() => {
              setSelectedClinic(clinic)
              map.current?.flyTo({ center: clinic.coordinates, zoom: 14 })
            }}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900">{clinic.name}</h4>
                  <Badge variant="secondary" className="mt-1">{clinic.type}</Badge>
                </div>
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Navigation className="h-3 w-3" />
                  <span>{clinic.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3" />
                  <span>{clinic.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>{clinic.hours}</span>
                </div>
              </div>

              <Button variant="outline" className="w-full text-xs h-8">Get Directions</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
