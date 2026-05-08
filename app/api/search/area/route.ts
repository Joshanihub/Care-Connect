import { NextResponse } from 'next/server'

interface SearchArea {
  type: 'radius' | 'polygon' | 'custom'
  center?: [number, number]
  radius?: number
  coordinates?: [number, number][]
  bounds?: [[number, number], [number, number]]
}

interface SearchRequest {
  area: SearchArea
  query?: string
  category?: string
  language?: string
}

// Check if a point is within a polygon
function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  const [x, y] = point
  let inside = false

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]

    const intersect = ((yi > y) !== (yj > y))
      && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)
    
    if (intersect) inside = !inside
  }

  return inside
}

// Check if a point is within bounds
function isPointInBounds(point: [number, number], bounds: [[number, number], [number, number]]): boolean {
  const [lng, lat] = point
  const [[minLng, minLat], [maxLng, maxLat]] = bounds
  
  return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat
}

// Calculate distance between two points in km
function calculateDistance(point1: [number, number], point2: [number, number]): number {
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

// Search OpenStreetMap within defined area
async function searchOpenStreetMapInArea(
  query: string, 
  area: SearchArea
): Promise<any> {
  try {
    // For radius search, use Overpass API with around filter
    if (area.type === 'radius' && area.center && area.radius) {
      const [centerLng, centerLat] = area.center
      const radiusMeters = area.radius * 1000 // Convert km to meters
      
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](around:${radiusMeters},${centerLat},${centerLng});
          way["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](around:${radiusMeters},${centerLat},${centerLng});
          relation["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](around:${radiusMeters},${centerLat},${centerLng});
        );
        out body;
      `
      
      const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`, {
        headers: { 'User-Agent': 'CareConnect/1.0' }
      })
      
      if (!response.ok) return null
      const data = await response.json()
      
      if (data.elements && data.elements.length > 0) {
        const features = data.elements.map((element: any) => {
          const tags = element.tags || {}
          const center = element.lat && element.lon ? [element.lon, element.lat] : [0, 0]
          
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: center
            },
            properties: {
              name: tags.name || tags['amenity'] || tags['shop'] || 'Medical Facility',
              address: tags['addr:street'] && tags['addr:housenumber'] && tags['addr:city'] ? 
                `${tags['addr:street']} ${tags['addr:housenumber']}, ${tags['addr:city']}` : 
                tags['addr:street'] || tags['addr:city'] || 'Address not available',
              phone: tags['phone'] || 'Contact facility',
              hours: tags['opening_hours'] || 'Contact facility for hours',
              type: tags['amenity'] || tags['shop'] || 'Medical Facility',
              category: tags['amenity'] || tags['shop'] || 'Medical Facility'
            }
          }
        })
        
        return {
          provider: 'OpenStreetMap',
          features,
          attribution: ' OpenStreetMap contributors'
        }
      }
    }
    
    // For polygon search, get broader area then filter
    if (area.type === 'polygon' && area.coordinates) {
      // Calculate bounding box for initial search
      const lons = area.coordinates.map(coord => coord[0])
      const lats = area.coordinates.map(coord => coord[1])
      const minLat = Math.min(...lats)
      const maxLat = Math.max(...lats)
      const minLon = Math.min(...lons)
      const maxLon = Math.max(...lons)
      
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLon},${maxLat},${maxLon});
          way["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLon},${maxLat},${maxLon});
          relation["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLon},${maxLat},${maxLon});
        );
        out body;
      `
      
      const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`, {
        headers: { 'User-Agent': 'CareConnect/1.0' }
      })
      
      if (!response.ok) return null
      const data = await response.json()
      
      if (data.elements && data.elements.length > 0) {
        const features = data.elements
          .map((element: any) => {
            const tags = element.tags || {}
            const center: [number, number] = element.lat && element.lon ? [element.lon, element.lat] : [0, 0]
            
            // Filter by polygon
            if (!isPointInPolygon(center, area.coordinates!)) {
              return null
            }
            
            return {
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: center
              },
              properties: {
                name: tags.name || tags['amenity'] || tags['shop'] || 'Medical Facility',
                address: tags['addr:street'] && tags['addr:housenumber'] && tags['addr:city'] ? 
                  `${tags['addr:street']} ${tags['addr:housenumber']}, ${tags['addr:city']}` : 
                  tags['addr:street'] || tags['addr:city'] || 'Address not available',
                phone: tags['phone'] || 'Contact facility',
                hours: tags['opening_hours'] || 'Contact facility for hours',
                type: tags['amenity'] || tags['shop'] || 'Medical Facility',
                category: tags['amenity'] || tags['shop'] || 'Medical Facility'
              }
            }
          })
          .filter(Boolean) // Remove null values
        
        return {
          provider: 'OpenStreetMap',
          features,
          attribution: ' OpenStreetMap contributors'
        }
      }
    }
    
    // For bounds search
    if (area.type === 'custom' && area.bounds) {
      const [[minLng, minLat], [maxLng, maxLat]] = area.bounds
      
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLng},${maxLat},${maxLng});
          way["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLng},${maxLat},${maxLng});
          relation["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${minLat},${minLng},${maxLat},${maxLng});
        );
        out body;
      `
      
      const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`, {
        headers: { 'User-Agent': 'CareConnect/1.0' }
      })
      
      if (!response.ok) return null
      const data = await response.json()
      
      if (data.elements && data.elements.length > 0) {
        const features = data.elements.map((element: any) => {
          const tags = element.tags || {}
          const center = element.lat && element.lon ? [element.lon, element.lat] : [0, 0]
          
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: center
            },
            properties: {
              name: tags.name || tags['amenity'] || tags['shop'] || 'Medical Facility',
              address: tags['addr:street'] && tags['addr:housenumber'] && tags['addr:city'] ? 
                `${tags['addr:street']} ${tags['addr:housenumber']}, ${tags['addr:city']}` : 
                tags['addr:street'] || tags['addr:city'] || 'Address not available',
              phone: tags['phone'] || 'Contact facility',
              hours: tags['opening_hours'] || 'Contact facility for hours',
              type: tags['amenity'] || tags['shop'] || 'Medical Facility',
              category: tags['amenity'] || tags['shop'] || 'Medical Facility'
            }
          }
        })
        
        return {
          provider: 'OpenStreetMap',
          features,
          attribution: ' OpenStreetMap contributors'
        }
      }
    }
    
    return null
  } catch (error) {
    console.error('OpenStreetMap area search error:', error)
    return null
  }
}

export async function POST(request: Request) {
  try {
    const body: SearchRequest = await request.json()
    const { area, query = 'medical clinic', category, language = 'en' } = body

    if (!area) {
      return NextResponse.json({ error: 'Search area is required' }, { status: 400 })
    }

    // Enhance query with category if specified
    const finalQuery = category ? `${query} ${category}` : query

    // Search within the defined area
    const osmResult = await searchOpenStreetMapInArea(finalQuery, area)

    const results = []
    if (osmResult) results.push(osmResult)

    // Merge and deduplicate results
    const uniqueFeatures = new Map()
    
    results.forEach((result) => {
      if (!result) return
      
      result.features.forEach((feature: any) => {
        const key = `${feature.geometry.coordinates[0]},${feature.geometry.coordinates[1]}`
        if (!uniqueFeatures.has(key)) {
          uniqueFeatures.set(key, feature)
        }
      })
    })
    
    let finalFeatures = Array.from(uniqueFeatures.values())

    // Calculate distances for radius search
    if (area.type === 'radius' && area.center) {
      finalFeatures.forEach((feature: any) => {
        const [featureLon, featureLat] = feature.geometry.coordinates
        const distance = calculateDistance(area.center!, [featureLon, featureLat])
        feature.properties = feature.properties || {}
        feature.properties.distanceKm = Math.round(distance * 10) / 10
      })
      
      // Sort by distance
      finalFeatures.sort((a: any, b: any) => {
        return (a.properties?.distanceKm || 999999) - (b.properties?.distanceKm || 999999)
      })
    }

    return NextResponse.json({
      type: 'FeatureCollection',
      features: finalFeatures,
      providers: results.map(r => r.provider).filter(Boolean),
      attributions: results.map(r => r.attribution).filter(Boolean),
      query: finalQuery,
      searchArea: area,
      language
    })

  } catch (error) {
    console.error('Area search error:', error)
    return NextResponse.json({ 
      error: 'Area search service temporarily unavailable',
      message: 'We are experiencing technical difficulties. Please try again in a few minutes.'
    }, { status: 500 })
  }
}
