'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Phone, Clock, Navigation, Search as SearchIcon, Loader2, Globe, Filter, Languages } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/use-toast'
import { LayerControlPanel } from './layer-control-panel'
import { SearchAreaTools } from './search-area-tools'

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
  distance?: string
  rating?: number
  provider?: string
}

export function ClinicMap() {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const markers = useRef<mapboxgl.Marker[]>([])
  
  const [clinics, setClinics] = useState<Clinic[]>([])
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null)
  const [loading, setLoading] = useState(false)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [instantResults, setInstantResults] = useState<Clinic[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [searchProviders, setSearchProviders] = useState<string[]>([])
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [resultsFilter, setResultsFilter] = useState('') // Filter for results list
  const [currentBaseStyle, setCurrentBaseStyle] = useState('mapbox://styles/mapbox/light-v11')
  const [enabledOverlays, setEnabledOverlays] = useState<string[]>([])
  const [searchArea, setSearchArea] = useState<any>(null)
  
  const [tokenStatus, setTokenStatus] = useState<'valid' | 'invalid' | 'missing'>(
    !mapboxgl.accessToken ? 'missing' : 
    mapboxgl.accessToken.startsWith('sk.') ? 'invalid' : 'valid'
  )

  // Medical facility categories for global search
  const medicalCategories = [
    { value: 'all', label: 'All Facilities', icon: '🏥' },
    { value: 'emergency', label: 'Emergency', icon: '🚑' },
    { value: 'clinic', label: 'Clinics', icon: '🏢' },
    { value: 'pharmacy', label: 'Pharmacies', icon: '💊' },
    { value: 'dental', label: 'Dental', icon: '🦷' },
    { value: 'mental', label: 'Mental Health', icon: '🧠' },
    { value: 'specialized', label: 'Specialized', icon: '🏥' },
    { value: 'testing', label: 'Testing Labs', icon: '🔬' },
    { value: 'telemedicine', label: 'Telemedicine', icon: '💻' }
  ]

  // Languages for global search
  const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' }
  ]

  // Debounce search query for instant search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300) // 300ms delay for instant search
    
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Instant search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      performInstantSearch(debouncedQuery)
    } else {
      setInstantResults([])
    }
  }, [debouncedQuery, selectedCategory, selectedLanguage])

  // Function to perform instant search
  const performInstantSearch = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setInstantResults([])
      return
    }
    
    setIsSearching(true)
    try {
      // Allow any search query - restaurants, gas stations, hotels, etc.
      let proximityParam = ''
      
      // Always pass user location to bias results toward user's area if no location specified
      if (userLocation) {
        proximityParam = `&proximity=${userLocation[0]},${userLocation[1]}`
      }
      
      const categoryParam = selectedCategory !== 'all' ? `&category=${selectedCategory}` : ''
      
      const searchUrl = `/api/global-search?query=${encodeURIComponent(query)}${proximityParam}&language=${selectedLanguage}${categoryParam}`
      
      console.log('Search URL:', searchUrl) // Debug log
      
      const response = await fetch(searchUrl)
      
      // Check if response is JSON or HTML error page
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('API returned non-JSON:', text.substring(0, 200))
        throw new Error('Search service unavailable. Please try again.')
      }
      
      const data = await response.json()
      
      console.log('Instant search results:', data) // Debug log
      
      if (!response.ok) {
        throw new Error(data.error || 'Search failed')
      }
      
      // Update instant results - show any place type (restaurants, hotels, gas stations, etc.)
      const instantResults = data.features.length > 0 ? data.features.map((f: any) => ({
        id: f.id || Math.random().toString(36).substr(2, 9),
        name: f.text || f.properties?.name || f.place_name?.split(',')[0] || 'Place',
        address: f.place_name || f.properties?.address || 'Address not available',
        phone: f.properties?.phone || f.properties?.tel || '',
        hours: f.properties?.hours || f.properties?.opening_hours || '',
        coordinates: f.center || f.geometry?.coordinates || [0, 0],
        type: f.properties?.category || f.properties?.amenity || f.properties?.type || 'Place',
        distance: userLocation ? `${(calculateDistance(userLocation, f.center || f.geometry?.coordinates || [0, 0])).toFixed(1)} km` : undefined,
        rating: f.properties?.rating,
        provider: f.provider
      })) : []
      
      setInstantResults(instantResults)
    } catch (err: any) {
      console.error('Instant search error:', err)
      setInstantResults([])
    } finally {
      setIsSearching(false)
    }
  }, [userLocation, selectedCategory, selectedLanguage])

  // Function to search for clinics using Global Search API
  const searchClinics = useCallback(async (proximity?: [number, number], query: string = 'medical clinic') => {
    if (tokenStatus !== 'valid') return
    
    setLoading(true)
    try {
      // Backend handles all geocoding - just pass the query and optional user proximity
      let proximityParam = ''
      
      // Only use provided proximity (user location) if explicitly passed
      if (proximity) {
        proximityParam = `&proximity=${proximity[0]},${proximity[1]}`
      }
      
      const categoryParam = selectedCategory !== 'all' ? `&category=${selectedCategory}` : ''
      
      const searchUrl = `/api/global-search?query=${encodeURIComponent(query)}${proximityParam}&language=${selectedLanguage}${categoryParam}`
      
      console.log('Main search URL:', searchUrl) // Debug log
      
      const response = await fetch(searchUrl)
      
      // Check if response is JSON or HTML error page
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('API returned non-JSON:', text.substring(0, 200))
        throw new Error('Search service unavailable. Please try again.')
      }
      
      const data = await response.json()
      
      console.log('Main search results:', data) // Debug log
      
      // Update search providers info
      setSearchProviders(data.providers || [])
      
      const finalResults = data.features.length > 0 ? data.features.map((f: any) => ({
        id: f.id || Math.random().toString(36).substr(2, 9),
        name: f.text || f.properties?.name || f.place_name?.split(',')[0] || 'Place',
        address: f.place_name || f.properties?.address || 'Address not available',
        phone: f.properties?.phone || f.properties?.tel || '',
        hours: f.properties?.hours || f.properties?.opening_hours || '',
        coordinates: f.center || f.geometry?.coordinates || [0, 0],
        type: f.properties?.category || f.properties?.amenity || f.properties?.type || 'Place',
        distance: proximity ? `${(calculateDistance(proximity, f.center || f.geometry?.coordinates || [0, 0])).toFixed(1)} km` : undefined,
        rating: f.properties?.rating,
        provider: f.provider
      })) : []
      
      setClinics(finalResults)
      
      // Use enhanced map fitting
      fitMapToResults(finalResults)
    } catch (err: any) {
      console.error('Search error:', err)
      toast({
        title: 'Global Search',
        description: err.message || 'Unable to connect to medical facilities database',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [tokenStatus, selectedCategory, selectedLanguage])

  // Enhanced map fitting with Airbnb-style behavior
  const fitMapToResults = useCallback((results: Clinic[]) => {
    if (!map.current || results.length === 0) return

    const validClinics = results.filter(clinic => 
      clinic.coordinates && 
      clinic.coordinates[0] !== 0 && 
      clinic.coordinates[1] !== 0
    )

    if (validClinics.length === 0) return

    if (validClinics.length === 1) {
      // Single result - zoom in closer than default
      map.current.flyTo({
        center: validClinics[0].coordinates,
        zoom: 16, // Closer zoom for single result
        duration: 800,
        essential: true
      })
    } else {
      // Multiple results - calculate optimal bounds with padding
      const bounds = new mapboxgl.LngLatBounds()
      
      validClinics.forEach((clinic) => {
        bounds.extend(clinic.coordinates)
      })

      // Calculate zoom level based on distance between farthest points
      const sw = bounds.getSouthWest()
      const ne = bounds.getNorthEast()
      const distance = sw && ne ? 
        calculateDistance([sw.lng, sw.lat], [ne.lng, ne.lat]) : 0

      // Dynamic zoom based on spread of results
      let zoomLevel = 12
      if (distance < 1) zoomLevel = 14
      else if (distance < 5) zoomLevel = 13
      else if (distance < 20) zoomLevel = 11
      else if (distance < 50) zoomLevel = 10
      else if (distance < 200) zoomLevel = 9
      else zoomLevel = 8

      map.current.fitBounds(bounds, {
        padding: 60, // More padding for better visibility
        maxZoom: zoomLevel,
        duration: 1000
      })
    }
  }, [])

  const updateMarkers = (newClinics: Clinic[]) => {
    if (!map.current) return

    // Clear existing markers
    markers.current.forEach(m => m.remove())
    markers.current = []

    newClinics.forEach((clinic) => {
      // Validate coordinates before adding markers
      if (!clinic.coordinates || clinic.coordinates[0] === 0 || clinic.coordinates[1] === 0) {
        console.warn('Invalid coordinates for clinic:', clinic.name)
        return
      }
      
      const el = document.createElement('div')
      el.className = 'marker'
      el.style.backgroundColor = '#0284c7'
      el.style.width = '24px'
      el.style.height = '24px'
      el.style.borderRadius = '50%'
      el.style.border = '3px solid white'
      el.style.cursor = 'pointer'

      const marker = new mapboxgl.Marker({
        element: el,
        anchor: 'bottom',
        offset: [0, 12]
      })
        .setLngLat(clinic.coordinates)

      // Create popup for clinic
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        className: 'clinic-popup'
      }).setHTML(`
        <div class="p-3 max-w-xs">
          <div class="flex items-start gap-2 mb-2">
            <div class="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MapPin class="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 class="font-bold text-sm">${clinic.name}</h3>
              <p class="text-xs text-gray-600">${clinic.address}</p>
            </div>
          </div>
          <div class="space-y-1 text-xs">
            <div class="flex items-center gap-2">
              <span class="font-medium">Type:</span>
              <span>${clinic.type}</span>
            </div>
            ${clinic.phone ? `
              <div class="flex items-center gap-2">
                <Phone class="h-3 w-3" />
                <span>${clinic.phone}</span>
              </div>
            ` : ''}
            ${clinic.distance ? `
              <div class="flex items-center gap-2">
                <Navigation class="h-3 w-3" />
                <span>${clinic.distance}</span>
              </div>
            ` : ''}
            ${clinic.provider ? `
              <div class="text-xs text-gray-500">
                Data via ${clinic.provider}
              </div>
            ` : ''}
          </div>
        </div>
      `)

      marker.setPopup(popup)

      // Add click event to marker
      marker.getElement().addEventListener('click', () => {
        // Close all other popups
        markers.current.forEach(m => {
          if (m.getPopup()) m.getPopup()?.remove()
        })
        
        // Open popup for this marker
        popup.addTo(map.current!)
        
        // Fly to location with smooth animation
        map.current?.flyTo({
          center: clinic.coordinates,
          zoom: 16,
          essential: true,
          duration: 800
        })
        
        // Scroll to clinic card in sidebar
        const clinicCard = document.getElementById(`clinic-card-${clinic.id}`)
        if (clinicCard) {
          clinicCard.scrollIntoView({ behavior: 'smooth', block: 'center' })
          clinicCard.classList.add('ring-2', 'ring-primary', 'bg-primary/5')
          setTimeout(() => {
            clinicCard.classList.remove('ring-2', 'ring-primary', 'bg-primary/5')
          }, 2000)
        }
      })

      // Hover effects
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'scale(1.2)'
        el.style.zIndex = '10'
      })
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)'
        el.style.zIndex = '1'
      })

      markers.current.push(marker)
    })
  }

  // Initialize Map
  useEffect(() => {
    if (!mapContainer.current || tokenStatus !== 'valid' || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: currentBaseStyle,
      center: [0, 20], // World view initial
      zoom: 1.5,
      attributionControl: false
    })

    // Add navigation control
    map.current.addControl(new mapboxgl.NavigationControl())

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setUserLocation([longitude, latitude])
          
          // Add user location marker
          if (map.current) {
            const userMarker = new mapboxgl.Marker({
              color: '#3B82F6',
              scale: 0.8
            })
              .setLngLat([longitude, latitude])
              .addTo(map.current)
            
            // Auto-search near user location
            searchClinics([longitude, latitude])
          }
        },
        (error) => {
          console.error('Geolocation error:', error)
          toast({
            title: 'Location Access',
            description: 'Unable to get your location. Please enable location services.',
            variant: 'destructive'
          })
        }
      )
    } else {
      // Search for major cities if no geolocation
      searchClinics()
    }
  }, [tokenStatus, searchClinics])

  // Cleanup map on unmount
  useEffect(() => {
    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [tokenStatus, searchClinics])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // If search query is a location (like "Nairobi"), let the API geocode it
    // by not passing proximity, so API will geocode the query location
    // If search query is empty, use current location
    if (!searchQuery.trim()) {
      searchClinics(userLocation || undefined, 'medical clinic')
    } else {
      // Pass empty proximity - API will geocode the query location
      searchClinics(undefined, searchQuery)
    }
  }

  // Layer control handlers
  const handleBaseLayerChange = useCallback((style: string) => {
    if (map.current) {
      map.current.setStyle(style)
      setCurrentBaseStyle(style)
    }
  }, [])

  const handleOverlayToggle = useCallback((overlayId: string, enabled: boolean) => {
    if (!map.current) return

    setEnabledOverlays(prev => {
      const newOverlays = enabled 
        ? [...prev.filter(id => id !== overlayId), overlayId]
        : prev.filter(id => id !== overlayId)

      // Handle traffic overlay
      if (overlayId === 'traffic') {
        if (enabled) {
          map.current!.addLayer({
            id: 'traffic',
            type: 'symbol',
            source: 'mapbox://mapbox.mapbox-traffic-v1',
            'source-layer': 'traffic',
            layout: {
              'icon-image': 'traffic-{type}-{value}',
              'icon-size': 1,
              'text-field': '{congestion}',
              'text-font': ['DIN Offc Pro Regular', 'Arial Unicode MS Regular'],
              'text-size': 12,
              'text-anchor': 'top',
              'text-offset': [0, 0.5]
            },
            paint: {
              'text-color': 'hsl(0, 0%, 0%)',
              'text-halo-color': 'hsl(0, 0%, 100%)',
              'text-halo-width': 1
            }
          })
        } else {
          if (map.current!.getLayer('traffic')) {
            map.current!.removeLayer('traffic')
          }
          if (map.current!.getSource('traffic')) {
            map.current!.removeSource('traffic')
          }
        }
      }

      // Handle 3D buildings overlay
      if (overlayId === 'buildings') {
        if (enabled) {
          map.current!.addLayer({
            id: '3d-buildings',
            source: 'composite',
            'source-layer': 'building',
            filter: ['==', 'extrude', 'true'],
            type: 'fill-extrusion',
            minzoom: 15,
            paint: {
              'fill-extrusion-color': '#aaa',
              'fill-extrusion-height': [
                'interpolate',
                ['linear'],
                ['zoom'],
                15,
                0,
                15.05,
                ['get', 'height']
              ],
              'fill-extrusion-base': [
                'interpolate',
                ['linear'],
                ['zoom'],
                15,
                0,
                15.05,
                ['get', 'min_height']
              ],
              'fill-extrusion-opacity': 0.6
            }
          })
        } else {
          if (map.current!.getLayer('3d-buildings')) {
            map.current!.removeLayer('3d-buildings')
          }
        }
      }

      return newOverlays
    })
  }, [])

  // Search area handlers
  const handleAreaChange = useCallback((area: any) => {
    setSearchArea(area)
  }, [])

  const handleSearchInArea = useCallback(async () => {
    if (!searchArea) return

    setLoading(true)
    try {
      const response = await fetch('/api/search/area', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          area: searchArea,
          query: searchQuery || 'medical clinic',
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          language: selectedLanguage
        })
      })

      if (!response.ok) {
        throw new Error('Area search failed')
      }

      const data = await response.json()
      
      const finalResults = data.features.length > 0 ? data.features.map((f: any) => ({
        id: f.id || Math.random().toString(36).substr(2, 9),
        name: f.properties?.name || 'Medical Facility',
        address: f.properties?.address || 'Address not available',
        phone: f.properties?.phone || '',
        hours: f.properties?.hours || '',
        coordinates: f.geometry?.coordinates || [0, 0],
        type: f.properties?.type || 'Medical Facility',
        distance: f.properties?.distanceKm ? `${f.properties.distanceKm} km` : undefined,
        rating: f.properties?.rating,
        provider: data.providers?.[0] || 'OpenStreetMap'
      })) : []

      setClinics(finalResults)
      updateMarkers(finalResults)
      fitMapToResults(finalResults)

      toast({
        title: 'Area Search Complete',
        description: `Found ${finalResults.length} facilities in defined area`,
      })
    } catch (err: any) {
      console.error('Area search error:', err)
      toast({
        title: 'Search Failed',
        description: 'Unable to search in defined area',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [searchArea, searchQuery, selectedCategory, selectedLanguage, updateMarkers, fitMapToResults])

  // Calculate distance between two points
  const calculateDistance = (point1: [number, number], point2: [number, number]) => {
    const R = 6371 // Earth's radius in km
    const dLat = (point2[1] - point1[1]) * Math.PI / 180
    const dLon = (point2[0] - point1[0]) * Math.PI / 180
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(point1[1] * Math.PI / 180) * Math.cos(point2[1] * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  // Show error state if token is invalid
  if (tokenStatus !== 'valid') {
    return (
      <Card className="flex h-[500px] flex-col items-center justify-center space-y-4 border-dashed bg-slate-50/50">
        <MapPin className="h-12 w-12 text-slate-300" />
        <div className="text-center px-6">
          <h3 className="text-lg font-semibold">
            {tokenStatus === 'invalid' ? 'Invalid Public Token' : 'Mapbox Token Required'}
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            {tokenStatus === 'invalid' 
              ? 'You are using a Secret Token (sk.). Please use a Public Token (pk.) for client-side maps.'
              : 'Please set NEXT_PUBLIC_MAPBOX_TOKEN in your environment variables.'}
          </p>
        </div>
        <Button variant="outline" onClick={() => window.open('https://account.mapbox.com/', '_blank')}>
          {tokenStatus === 'invalid' ? 'Get Public Token' : 'Get Token'}
        </Button>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Search Header */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            {/* Search Input with Instant Results */}
            <div className="relative">
              <Input
                type="text"
                placeholder="Search for medical facilities worldwide..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-lg"
                disabled={tokenStatus !== 'valid'}
              />
            </div>

            {/* Instant Search Results Dropdown - positioned in flow to push filters down */}
            {(searchQuery.trim().length >= 2 || instantResults.length > 0) && (
              <div 
                className="bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto mt-1"
                onClick={(e) => e.stopPropagation()} // Prevent clicks from closing dropdown
                onMouseDown={(e) => e.stopPropagation()} // Prevent clicks from closing dropdown
              >
                  {isSearching ? (
                    <div className="p-4 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Searching...</p>
                    </div>
                  ) : instantResults.length > 0 ? (
                    <>
                      {/* Button to move all recommendations to results */}
                      <div className="p-3 border-b bg-gray-50">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-xs"
                          onClick={() => {
                            // Move all instant results to main results list
                            setClinics(instantResults)
                            setInstantResults([])
                            setSearchQuery('')
                            // Update map markers with all recommendations
                            updateMarkers(instantResults)
                            fitMapToResults(instantResults)
                            toast({
                              title: "Recommendations Added",
                              description: `Added ${instantResults.length} facilities to results`,
                            })
                          }}
                        >
                          <MapPin className="h-3 w-3 mr-1" />
                          Add All {instantResults.length} to Results
                        </Button>
                      </div>
                      {instantResults.map((clinic) => (
                      <div
                        key={clinic.id}
                        className="p-4 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 transition-colors"
                        onClick={() => {
                          setSearchQuery(clinic.name)
                          setInstantResults([])
                          setSelectedClinic(clinic)
                          // Search for all medical facilities near this location using its coordinates
                          // This ensures results sidebar shows all clinics at this location, not just one
                          const clinicLocation: [number, number] = clinic.coordinates
                          searchClinics(clinicLocation, 'medical clinic hospital')
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-sm truncate">{clinic.name}</h4>
                            <p className="text-xs text-gray-600 truncate">{clinic.address}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-xs">{clinic.type}</Badge>
                              {clinic.distance && (
                                <Badge variant="outline" className="text-xs">{clinic.distance}</Badge>
                              )}
                              {clinic.provider && (
                                <span className="text-xs text-gray-500">via {clinic.provider}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    </>
                  ) : searchQuery.trim().length >= 2 ? (
                    <div className="p-4 text-center text-gray-500">
                      <p className="text-sm">No places found for "{searchQuery}"</p>
                      <p className="text-xs mt-1">Try a city name like "Paris" or "Tokyo"</p>
                    </div>
                  ) : null}
              </div>
            )}

            <div className="flex gap-4">
              {/* Category Filter */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Filter className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Category</span>
                </div>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                >
                  {medicalCategories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Language Filter */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Languages className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Language</span>
                </div>
                <select 
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={loading || tokenStatus !== 'valid'}
                className="flex-1"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <SearchIcon className="h-4 w-4 mr-2" />}
                Search Facilities
              </Button>
              
              {/* Use Current Location */}
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (userLocation) {
                    map.current?.flyTo({ center: userLocation, zoom: 12 })
                    searchClinics(userLocation)
                  }
                }}
                className="rounded-full"
              >
                <Navigation className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 relative h-[600px] rounded-2xl overflow-hidden border shadow-inner bg-slate-100 group">
          <div ref={mapContainer} className="absolute inset-0" />
          
          {/* Layer Control Panel */}
          <LayerControlPanel
            onBaseLayerChange={handleBaseLayerChange}
            onOverlayToggle={handleOverlayToggle}
            currentBaseStyle={currentBaseStyle}
            enabledOverlays={enabledOverlays}
          />
          
          {/* Search Area Tools */}
          <SearchAreaTools
            map={map.current}
            onAreaChange={handleAreaChange}
            onSearchInArea={handleSearchInArea}
          />
          
          {/* Global Search Controls */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            {/* Search Providers Info */}
            {searchProviders.length > 0 && (
              <div className="bg-white/90 backdrop-blur rounded-lg shadow-sm p-2 max-w-48">
                <div className="text-xs font-medium mb-1">Data Sources</div>
                <div className="space-y-1">
                  {searchProviders.map(provider => (
                    <div key={provider} className="text-xs text-gray-600">
                      ✓ {provider}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Error/Status Overlay */}
          {tokenStatus === 'valid' && !map.current && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/80 backdrop-blur-sm z-10 p-6 text-center">
              <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm space-y-4 border border-primary/10">
                <Globe className="h-12 w-12 text-primary mx-auto animate-pulse" />
                <h3 className="text-lg font-semibold">Loading Map</h3>
                <p className="text-sm text-muted-foreground">Initializing worldwide medical facility search...</p>
              </div>
            </div>
          )}
        </div>

        {/* Results Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">
                  {clinics.length > 0 ? `Found ${clinics.length} Facilities` : 'Search Results'}
                </h3>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Searching worldwide facilities...</span>
                </div>
              ) : clinics.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No clinics found</h3>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    Try a broader term like "Medical" or a city name.
                  </p>
                </div>
              ) : (
                <>
                  {/* Filter Results Input */}
                  <div className="mb-3">
                    <Input
                      type="text"
                      placeholder="Filter results..."
                      value={resultsFilter}
                      onChange={(e) => setResultsFilter(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {clinics
                      .filter(clinic => 
                        resultsFilter === '' || 
                        clinic.name.toLowerCase().includes(resultsFilter.toLowerCase()) ||
                        clinic.address.toLowerCase().includes(resultsFilter.toLowerCase()) ||
                        clinic.type.toLowerCase().includes(resultsFilter.toLowerCase())
                      )
                      .map((clinic) => (
                    <Card 
                      key={clinic.id} 
                      id={`clinic-card-${clinic.id}`}
                      className={`cursor-pointer transition-all hover:shadow-md hover:scale-[1.02] ${
                        selectedClinic?.id === clinic.id 
                          ? 'ring-2 ring-primary bg-primary/5' 
                          : 'hover:border-primary/20'
                      }`}
                      onClick={() => {
                        setSelectedClinic(clinic)
                        if (map.current && clinic.coordinates) {
                          map.current.flyTo({
                            center: clinic.coordinates,
                            zoom: 16,
                            duration: 800
                          })
                        }
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            selectedClinic?.id === clinic.id 
                              ? 'bg-primary text-white' 
                              : 'bg-primary/10 text-primary'
                          }`}>
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div className="flex-1 pr-4">
                            <h4 className={`font-bold transition-colors text-sm ${
                              selectedClinic?.id === clinic.id ? 'text-primary' : 'text-slate-900'
                            } group-hover:text-primary`}>
                              {clinic.name}
                            </h4>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="secondary" className="text-[10px]">{clinic.type || 'Medical'}</Badge>
                              {clinic.distance && (
                                <Badge variant="outline" className="text-[10px]">{clinic.distance}</Badge>
                              )}
                            </div>
                            <div className="space-y-2 text-sm text-slate-600">
                              <div className="flex items-start gap-2">
                                <Navigation className="h-3 w-3 mt-1 shrink-0" />
                                <span className="line-clamp-2">{clinic.address || 'Address not available'}</span>
                              </div>
                              {clinic.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <span>{clinic.phone}</span>
                                </div>
                              )}
                            </div>
                            <Button 
                              variant={selectedClinic?.id === clinic.id ? "default" : "outline"}
                              className="w-full text-xs h-8 transition-all"
                            >
                              {selectedClinic?.id === clinic.id ? 'Selected' : 'Select Facility'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
