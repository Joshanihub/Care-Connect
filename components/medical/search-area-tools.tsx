'use client'

import { useState, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Search, 
  MapPin, 
  Navigation, 
  Circle, 
  Square, 
  Edit3, 
  X,
  Check,
  Ruler
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import mapboxgl from 'mapbox-gl'
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css'
import MapboxDraw from '@mapbox/mapbox-gl-draw'

interface SearchArea {
  type: 'radius' | 'polygon' | 'custom'
  center?: [number, number]
  radius?: number
  coordinates?: [number, number][]
  bounds?: [[number, number], [number, number]]
}

interface SearchAreaToolsProps {
  map: mapboxgl.Map | null
  onAreaChange: (area: SearchArea | null) => void
  onSearchInArea: () => void
}

export function SearchAreaTools({ map, onAreaChange, onSearchInArea }: SearchAreaToolsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchMode, setSearchMode] = useState<'radius' | 'polygon' | 'bounds'>('radius')
  const [radius, setRadius] = useState(5) // km
  const [currentArea, setCurrentArea] = useState<SearchArea | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const drawRef = useRef<MapboxDraw | null>(null)

  // Initialize drawing tools
  const initializeDraw = useCallback(() => {
    if (!map || drawRef.current) return

    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true
      },
      defaultMode: 'draw_polygon'
    })

    map.addControl(draw)
    drawRef.current = draw

    map.on('draw.create', handleDrawCreate)
    map.on('draw.delete', handleDrawDelete)
    map.on('draw.update', handleDrawUpdate)
  }, [map])

  const handleDrawCreate = (e: any) => {
    const { features } = e
    if (features.length > 0) {
      const feature = features[0]
      if (feature.geometry.type === 'Polygon') {
        const coordinates = feature.geometry.coordinates[0] as [number, number][]
        const area: SearchArea = {
          type: 'polygon',
          coordinates
        }
        setCurrentArea(area)
        onAreaChange(area)
      }
    }
  }

  const handleDrawDelete = () => {
    setCurrentArea(null)
    onAreaChange(null)
  }

  const handleDrawUpdate = (e: any) => {
    const { features } = e
    if (features.length > 0) {
      const feature = features[0]
      if (feature.geometry.type === 'Polygon') {
        const coordinates = feature.geometry.coordinates[0] as [number, number][]
        const area: SearchArea = {
          type: 'polygon',
          coordinates
        }
        setCurrentArea(area)
        onAreaChange(area)
      }
    }
  }

  // Draw radius circle on map
  const drawRadiusCircle = useCallback((center: [number, number], radiusKm: number) => {
    if (!map) return

    // Remove existing circle if any
    if (map.getLayer('search-radius')) {
      map.removeLayer('search-radius')
      map.removeSource('search-radius')
    }

    // Convert radius in km to degrees (approximate)
    const radiusDegrees = radiusKm / 111.32

    // Create circle points
    const points: [number, number][] = []
    for (let i = 0; i <= 64; i++) {
      const angle = (i * 2 * Math.PI) / 64
      const lat = center[1] + radiusDegrees * Math.cos(angle)
      const lng = center[0] + radiusDegrees * Math.cos(center[1] * Math.PI / 180) * Math.sin(angle)
      points.push([lng, lat])
    }

    map.addSource('search-radius', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [points]
        },
        properties: {}
      }
    })

    map.addLayer({
      id: 'search-radius',
      type: 'fill',
      source: 'search-radius',
      layout: {},
      paint: {
        'fill-color': '#3B82F6',
        'fill-opacity': 0.2
      }
    })

    map.addLayer({
      id: 'search-radius-outline',
      type: 'line',
      source: 'search-radius',
      layout: {},
      paint: {
        'line-color': '#3B82F6',
        'line-width': 2,
        'line-opacity': 0.8
      }
    })
  }, [map])

  // Handle radius-based search
  const handleRadiusSearch = useCallback(() => {
    if (!map) return

    // Get map center or user location
    const center = map.getCenter().toArray() as [number, number]
    
    const area: SearchArea = {
      type: 'radius',
      center,
      radius
    }

    setCurrentArea(area)
    onAreaChange(area)
    drawRadiusCircle(center, radius)
  }, [map, radius, drawRadiusCircle])

  // Handle polygon drawing
  const handlePolygonDraw = useCallback(() => {
    if (!map) return

    if (!drawRef.current) {
      initializeDraw()
    }

    setIsDrawing(true)
    if (drawRef.current) {
      drawRef.current.changeMode('draw_polygon')
    }
  }, [map, initializeDraw])

  // Clear search area
  const clearSearchArea = useCallback(() => {
    if (map) {
      // Remove radius circle
      if (map.getLayer('search-radius')) {
        map.removeLayer('search-radius')
        map.removeSource('search-radius')
      }
      if (map.getLayer('search-radius-outline')) {
        map.removeLayer('search-radius-outline')
      }

      // Clear drawing
      if (drawRef.current) {
        drawRef.current.deleteAll()
      }
    }

    setCurrentArea(null)
    onAreaChange(null)
    setIsDrawing(false)
  }, [map, onAreaChange])

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (map && drawRef.current) {
      map.removeControl(drawRef.current)
      drawRef.current = null
    }
  }, [map])

  return (
    <div className="absolute top-20 right-4 z-10">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white/90 backdrop-blur shadow-lg border-white/20"
      >
        <Search className="h-4 w-4 mr-2" />
        Search Area
        <Ruler className="h-4 w-4 ml-2" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute top-12 right-0 w-80"
          >
            <Card className="bg-white/95 backdrop-blur shadow-xl border-white/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Ruler className="h-5 w-5" />
                  Define Search Area
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search Mode Selection */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Search Mode</Label>
                  <Select value={searchMode} onValueChange={(value: any) => setSearchMode(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="radius">
                        <div className="flex items-center gap-2">
                          <Circle className="h-4 w-4" />
                          Radius Search
                        </div>
                      </SelectItem>
                      <SelectItem value="polygon">
                        <div className="flex items-center gap-2">
                          <Edit3 className="h-4 w-4" />
                          Custom Polygon
                        </div>
                      </SelectItem>
                      <SelectItem value="bounds">
                        <div className="flex items-center gap-2">
                          <Square className="h-4 w-4" />
                          Map Bounds
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Radius Options */}
                {searchMode === 'radius' && (
                  <div>
                    <Label htmlFor="radius" className="text-sm font-medium mb-2 block">
                      Search Radius: {radius} km
                    </Label>
                    <Input
                      id="radius"
                      type="range"
                      min="1"
                      max="50"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>1 km</span>
                      <span>50 km</span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-2">
                  {searchMode === 'radius' && (
                    <Button 
                      onClick={handleRadiusSearch}
                      className="w-full"
                      disabled={!map}
                    >
                      <Circle className="h-4 w-4 mr-2" />
                      Set Radius Search Area
                    </Button>
                  )}

                  {searchMode === 'polygon' && (
                    <Button 
                      onClick={handlePolygonDraw}
                      className="w-full"
                      disabled={!map || isDrawing}
                    >
                      <Edit3 className="h-4 w-4 mr-2" />
                      {isDrawing ? 'Drawing...' : 'Draw Custom Area'}
                    </Button>
                  )}

                  {searchMode === 'bounds' && (
                    <Button 
                      onClick={() => {
                        if (map) {
                          const bounds = map.getBounds()
                          const area: SearchArea = {
                            type: 'custom',
                            bounds: [
                              [bounds!.getSouthWest().lng, bounds!.getSouthWest().lat],
                              [bounds!.getNorthEast().lng, bounds!.getNorthEast().lat]
                            ]
                          }
                          setCurrentArea(area)
                          onAreaChange(area)
                        }
                      }}
                      className="w-full"
                      disabled={!map}
                    >
                      <Square className="h-4 w-4 mr-2" />
                      Use Current Map View
                    </Button>
                  )}

                  {currentArea && (
                    <Button 
                      onClick={onSearchInArea}
                      className="w-full"
                      variant="default"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      Search in This Area
                    </Button>
                  )}

                  {currentArea && (
                    <Button 
                      onClick={clearSearchArea}
                      className="w-full"
                      variant="outline"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear Search Area
                    </Button>
                  )}
                </div>

                {/* Current Area Status */}
                {currentArea && (
                  <div className="pt-3 border-t">
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className="text-xs">
                        <Check className="h-3 w-3 mr-1" />
                        Search Area Defined
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {currentArea.type === 'radius' && `Radius: ${currentArea.radius}km from center`}
                      {currentArea.type === 'polygon' && 'Custom polygon area'}
                      {currentArea.type === 'custom' && 'Map bounds area'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
