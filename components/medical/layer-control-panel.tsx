'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { 
  Layers, 
  MapPin, 
  Navigation, 
  Car, 
  Building, 
  Trees, 
  Eye,
  EyeOff,
  Settings
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface MapLayer {
  id: string
  name: string
  icon: React.ReactNode
  type: 'base' | 'overlay'
  style?: string
  enabled: boolean
}

interface LayerControlPanelProps {
  onBaseLayerChange: (style: string) => void
  onOverlayToggle: (overlayId: string, enabled: boolean) => void
  currentBaseStyle: string
  enabledOverlays: string[]
}

export function LayerControlPanel({ 
  onBaseLayerChange, 
  onOverlayToggle, 
  currentBaseStyle,
  enabledOverlays 
}: LayerControlPanelProps) {
  const [isOpen, setIsOpen] = useState(false)

  const baseLayers: MapLayer[] = [
    {
      id: 'streets',
      name: 'Streets',
      icon: <Navigation className="h-4 w-4" />,
      type: 'base',
      style: 'mapbox://styles/mapbox/streets-v12',
      enabled: currentBaseStyle === 'mapbox://styles/mapbox/streets-v12'
    },
    {
      id: 'light',
      name: 'Light',
      icon: <Eye className="h-4 w-4" />,
      type: 'base',
      style: 'mapbox://styles/mapbox/light-v11',
      enabled: currentBaseStyle === 'mapbox://styles/mapbox/light-v11'
    },
    {
      id: 'dark',
      name: 'Dark',
      icon: <EyeOff className="h-4 w-4" />,
      type: 'base',
      style: 'mapbox://styles/mapbox/dark-v11',
      enabled: currentBaseStyle === 'mapbox://styles/mapbox/dark-v11'
    },
    {
      id: 'satellite',
      name: 'Satellite',
      icon: <MapPin className="h-4 w-4" />,
      type: 'base',
      style: 'mapbox://styles/mapbox/satellite-v9',
      enabled: currentBaseStyle === 'mapbox://styles/mapbox/satellite-v9'
    },
    {
      id: 'outdoors',
      name: 'Outdoors',
      icon: <Trees className="h-4 w-4" />,
      type: 'base',
      style: 'mapbox://styles/mapbox/outdoors-v12',
      enabled: currentBaseStyle === 'mapbox://styles/mapbox/outdoors-v12'
    }
  ]

  const overlayLayers: MapLayer[] = [
    {
      id: 'traffic',
      name: 'Traffic',
      icon: <Car className="h-4 w-4" />,
      type: 'overlay',
      enabled: enabledOverlays.includes('traffic')
    },
    {
      id: 'buildings',
      name: '3D Buildings',
      icon: <Building className="h-4 w-4" />,
      type: 'overlay',
      enabled: enabledOverlays.includes('buildings')
    }
  ]

  const handleBaseLayerClick = useCallback((layer: MapLayer) => {
    if (layer.style) {
      onBaseLayerChange(layer.style)
    }
  }, [onBaseLayerChange])

  const handleOverlayToggle = useCallback((layer: MapLayer, enabled: boolean) => {
    onOverlayToggle(layer.id, enabled)
  }, [onOverlayToggle])

  return (
    <div className="absolute top-4 right-4 z-10">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white/90 backdrop-blur shadow-lg border-white/20"
      >
        <Layers className="h-4 w-4 mr-2" />
        Layer Options
        <Settings className="h-4 w-4 ml-2" />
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
                  <Layers className="h-5 w-5" />
                  Map Layers
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Base Map Styles */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Base Map Style
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {baseLayers.map((layer) => (
                      <Button
                        key={layer.id}
                        variant={layer.enabled ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleBaseLayerClick(layer)}
                        className="flex items-center gap-2 h-auto p-3 justify-start"
                      >
                        {layer.icon}
                        <span className="text-xs">{layer.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Overlay Layers */}
                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Layers className="h-4 w-4" />
                    Overlays
                  </h4>
                  <div className="space-y-3">
                    {overlayLayers.map((layer) => (
                      <div key={layer.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {layer.icon}
                          <Label htmlFor={`overlay-${layer.id}`} className="text-sm">
                            {layer.name}
                          </Label>
                        </div>
                        <Switch
                          id={`overlay-${layer.id}`}
                          checked={layer.enabled}
                          onCheckedChange={(checked) => handleOverlayToggle(layer, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Active Layers Summary */}
                <div className="pt-3 border-t">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {baseLayers.filter(l => l.enabled).length} Base Layer
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {overlayLayers.filter(l => l.enabled).length} Overlays
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Customize your map view for better navigation and facility discovery.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
