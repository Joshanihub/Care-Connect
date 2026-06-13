import { NextResponse } from 'next/server'
import { searchCache } from '@/lib/cache/search-cache'

// Global medical facility categories with multi-language support
const MEDICAL_CATEGORIES = {
  emergency: ['hospital', 'emergency room', 'trauma center', 'urgencia', 'notfall', 'urgence'],
  clinic: ['clinic', 'medical center', 'health center', 'clinica', 'klinik', 'clinique'],
  pharmacy: ['pharmacy', 'drugstore', 'chemist', 'farmacia', 'apotheke', 'pharmacie'],
  dental: ['dentist', 'dental clinic', 'dental care', 'dentista', 'zahnarzt', 'dentiste'],
  mental: ['psychiatrist', 'mental health', 'therapy', 'psiquiatra', 'psychiater', 'psychiatre'],
  specialized: ['cardiology', 'pediatrics', 'orthopedics', 'cardiologia', 'pädiatrie', 'cardiologie'],
  testing: ['lab testing', 'diagnostic center', 'laboratory', 'laboratorio', 'labor', 'laboratoire'],
  telemedicine: ['telemedicine', 'virtual care', 'online doctor', 'telemedicina', 'telemedizin', 'télémédecine']
}

// Global data providers with regional strengths
const PROVIDERS = {
  mapbox: {
    name: 'Mapbox',
    baseUrl: 'https://api.mapbox.com',
    token: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
    strengths: ['Americas', 'Europe', 'Oceania'],
    searchTypes: {
      poi: 'search/searchbox/v1/forward',
      geocoding: 'geocoding/v5/mapbox.places'
    }
  },
  openstreetmap: {
    name: 'OpenStreetMap',
    baseUrl: 'https://nominatim.openstreetmap.org',
    strengths: ['Global', 'Europe', 'Asia'],
    rateLimit: 1000 // requests per hour
  },
  google: {
    name: 'Google Places',
    baseUrl: 'https://maps.googleapis.com/maps/api',
    token: process.env.GOOGLE_PLACES_API_KEY,
    strengths: ['Global', 'North America', 'Asia'],
    searchTypes: {
      places: 'place/textsearch/json',
      geocoding: 'geocode/json'
    }
  },
  here: {
    name: 'HERE Maps',
    baseUrl: 'https://discover.search.hereapi.com/v1',
    token: process.env.HERE_API_KEY,
    strengths: ['Europe', 'Asia', 'Middle East'],
    searchTypes: {
      discover: 'discover'
    }
  }
}

// Detect if query is medical-related
function isMedicalQuery(query: string): boolean {
  const medicalTerms = Object.values(MEDICAL_CATEGORIES).flat()
  return medicalTerms.some(term => 
    query.toLowerCase().includes(term.toLowerCase())
  )
}

// Enhance medical queries by adding medical context for facility searches
// NOTE: This should ONLY be called AFTER geocoding, not before
function enhanceMedicalQuery(query: string, language: string = 'en') {
  const lowerQuery = query.toLowerCase().trim()
  
  // Basic medical term translations (only add if not already medical)
  const medicalTerms = ['hospital', 'clinic', 'medical', 'health', 'care', 'doctor', 'pharmacy', 'emergency']
  const hasMedicalTerm = medicalTerms.some(term => lowerQuery.includes(term))
  
  // Only add medical context if it's not already medical
  if (!hasMedicalTerm && lowerQuery.length >= 2) {
    return `${query} medical hospital clinic healthcare`
  }
  
  return query.trim()
}

// Search Mapbox with medical context
async function searchMapbox(query: string, proximity?: string, types: string = 'poi,place,address') {
  const provider = PROVIDERS.mapbox
  if (!provider.token) return null

  try {
    // Use broader search types to find medical facilities anywhere
    // proximity will bias results toward the geocoded location
    const searchTypes = 'poi,place,address'
    
    const url = `https://api.mapbox.com/search/searchbox/v1/forward?q=${encodeURIComponent(query)}&access_token=${provider.token}&limit=25&types=${searchTypes}${proximity ? `&proximity=${proximity}` : ''}`
    
    const cachedResponse = await searchCache.get(url)
    if (cachedResponse) return cachedResponse

    const response = await fetch(url, {
      headers: { 'Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    })
    
    if (!response.ok) return null
    const data = await response.json()
    
    await searchCache.set(query, proximity, {
      provider: provider.name,
      features: data.features || [],
      attribution: ' Mapbox'
    })

    return {
      provider: provider.name,
      features: data.features || [],
      attribution: ' Mapbox'
    }
  } catch (error) {
    console.error('Mapbox search error:', error)
    return null
  }
}

// Search OpenStreetMap (Overpass API for medical facilities)
async function searchOpenStreetMap(query: string, lat?: number, lon?: number) {
  const provider = PROVIDERS.openstreetmap
  
  try {
    // Use Overpass API for medical facilities
    const overpassQuery = `
      [out:json][timeout:10];
      (
        node["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${lat ? `around:50000,${lat},${lon}` : ''});
        way["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${lat ? `around:50000,${lat},${lon}` : ''});
        relation["amenity"~"hospital|clinic|pharmacy|doctors|dentist"](${lat ? `around:50000,${lat},${lon}` : ''});
      );
      out body;
    `
    
    const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`, {
      headers: { 'User-Agent': 'CareConnect/1.0' },
      signal: AbortSignal.timeout(8000) // 8 second timeout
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
        provider: provider.name,
        features,
        attribution: ' OpenStreetMap contributors'
      }
    }
    
    return null
  } catch (error) {
    console.error('OpenStreetMap search error:', error)
    return null
  }
}

// Search Google Places (if API key available)
async function searchGooglePlaces(query: string, lat?: number, lon?: number) {
  const provider = PROVIDERS.google
  if (!provider.token) return null

  try {
    const location = lat && lon ? `&location=${lat},${lon}&radius=50000` : ''
    const url = `${provider.baseUrl}/${provider.searchTypes.places}?query=${encodeURIComponent(query)}${location}&key=${provider.token}`
    
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000) // 5 second timeout
    })
    if (!response.ok) return null
    const data = await response.json()
    
    const features = data.results?.map((place: any) => ({
      id: place.place_id,
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [place.geometry.location.lng, place.geometry.location.lat]
      },
      properties: {
        name: place.name,
        address: place.formatted_address,
        phone: place.formatted_phone_number || 'Contact facility',
        rating: place.rating,
        category: place.types?.[0] || 'Medical Facility'
      },
      center: [place.geometry.location.lng, place.geometry.location.lat],
      text: place.name,
      place_name: place.formatted_address
    })) || []
    
    return {
      provider: provider.name,
      features,
      attribution: '© Google Maps'
    }
  } catch (error) {
    console.error('Google Places search error:', error)
    return null
  }
}

// Geocode a location using Mapbox Geocoding API
async function geocodeLocation(query: string): Promise<{ lat: number; lon: number } | null> {
  const provider = PROVIDERS.mapbox
  if (!provider.token) return null

  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${provider.token}&limit=1&types=place,country,region`
    
    const response = await fetch(url, {
      headers: { 'Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' },
      signal: AbortSignal.timeout(3000) // 3 second timeout
    })
    
    if (!response.ok) return null
    const data = await response.json()
    
    if (data.features && data.features.length > 0) {
      const [lon, lat] = data.features[0].center
      return { lat, lon }
    }
    
    return null
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}

// Main search function with fallback strategy
async function searchGlobalMedicalFacilities(
  query: string, 
  proximity?: string,
  language: string = 'en'
) {
  // Check cache first
  const cacheKey = `${query.toLowerCase().trim()}:${proximity || 'global'}`
  const cachedResults = await searchCache.get(query, proximity)
  if (cachedResults) {
    return cachedResults
  }

  // Parse proximity if provided (user's current location)
  let lat: number | undefined, lon: number | undefined
  let searchQuery = query
  let locationDetected = false
  
  // STEP 1: Try to geocode query to see if it's a location (city, country, etc.)
  // This enables "search for Paris" to find anything IN Paris
  if (query.length >= 2) {
    const geocoded = await geocodeLocation(query)
    if (geocoded) {
      lat = geocoded.lat
      lon = geocoded.lon
      locationDetected = true
      // Keep original query - let users search for anything (restaurants, gas stations, etc.)
    }
  }
  
  // STEP 2: If no location detected, use user's current location
  if (!locationDetected && proximity) {
    const [lng, lat_val] = proximity.split(',').map(Number)
    lat = lat_val
    lon = lng
    locationDetected = true
    // Keep original query - search for what the user typed near them
    // (e.g., "kenyatta" will search for places named Kenyatta near user)
  }
  
  // Build proximity string from geocoded coordinates (format: lon,lat for Mapbox)
  const geocodedProximity = lon && lat ? `${lon},${lat}` : undefined
  
  // PARALLEL SEARCH: Run all providers simultaneously
  const mapboxProximity = geocodedProximity || proximity
  const searchPromises = [
    searchMapbox(searchQuery, mapboxProximity),
    searchOpenStreetMap(searchQuery, lat, lon),
    searchGooglePlaces(searchQuery, lat, lon)
  ]
  
  // Wait for all searches to complete (with individual timeouts)
  const searchResults = await Promise.allSettled(searchPromises)
  const results: any[] = []
  
  // Process results and only keep successful ones
  searchResults.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      results.push(result.value)
    }
  })
  
  // Calculate distance between two coordinates in km using Haversine formula
  function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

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
  
  // Calculate and add distance to each feature for display purposes
  // Don't filter by distance - show all results like Google Maps
  if (lat && lon) {
    finalFeatures.forEach((feature: any) => {
      const [featureLon, featureLat] = feature.geometry.coordinates
      const distance = calculateDistance(lat, lon, featureLat, featureLon)
      feature.properties = feature.properties || {}
      feature.properties.distanceKm = Math.round(distance * 10) / 10
    })
  }
  
  // Sort by distance if we have a reference point (closest first)
  if (lat && lon) {
    finalFeatures.sort((a: any, b: any) => {
      return (a.properties?.distanceKm || 999999) - (b.properties?.distanceKm || 999999)
    })
  }
  
  const finalResults = {
    type: 'FeatureCollection',
    features: finalFeatures,
    providers: results.map(r => r.provider).filter(Boolean),
    attributions: results.map(r => r.attribution).filter(Boolean),
    query: searchQuery,
    originalQuery: query,
    language
  }
  
  // Cache the final results
  await searchCache.set(query, proximity, finalResults)
  
  return finalResults
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('query') || 'medical clinic'
  const proximity = searchParams.get('proximity')
  const language = searchParams.get('language') || 'en'
  const category = searchParams.get('category')
  
  try {
    // If category is specified, add it to the query
    const finalQuery = category ? `${query} ${category}` : query
    
    const results = await searchGlobalMedicalFacilities(finalQuery, proximity || undefined, language) as {
      features: any[]
      providers: any[]
      attributions: any[]
    }
    
    if (results.features.length === 0) {
      return NextResponse.json({
        type: 'FeatureCollection',
        features: [],
        providers: [],
        attributions: [],
        query: finalQuery,
        originalQuery: query,
        language,
        suggestions: [
          'Try a city name like "Paris", "Tokyo", or "London"',
          'Check your spelling',
          'Try searching in a different language',
          'Be more specific - try "restaurant in Paris" or "hotel in Dubai"',
          'Try a broader category like "cafe", "gas station", or "pharmacy"'
        ]
      })
    }
    
    return NextResponse.json(results)
  } catch (error) {
    console.error('Global search error:', error)
    return NextResponse.json({ 
      error: 'Search service temporarily unavailable',
      message: 'We are experiencing technical difficulties. Please try again in a few minutes.'
    }, { status: 500 })
  }
}
