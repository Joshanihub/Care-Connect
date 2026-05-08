import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('query')
  const proximity = searchParams.get('proximity')
  const bbox = searchParams.get('bbox')
  const types = searchParams.get('types') || 'poi,place,address'
  
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  
  if (!token) {
    return NextResponse.json({ error: 'Mapbox token not configured' }, { status: 500 })
  }

  try {
    const proximityQuery = proximity ? `&proximity=${proximity}` : ''
    const bboxQuery = bbox ? `&bbox=${bbox}` : ''
    
    // HYBRID LOGIC: 
    // Use Geocoding API for locations (Place, Country, Region)
    // Use Search Box API for POIs (Clinics, Hospitals)
    const isPOI = types.includes('poi')
    const endpoint = isPOI 
      ? `search/searchbox/v1/forward?q=${encodeURIComponent(query || 'medical')}&types=poi&limit=25`
      : `geocoding/v5/mapbox.places/${encodeURIComponent(query || 'medical')}.json?types=${types}&limit=10`

    const url = `https://api.mapbox.com/${endpoint}&access_token=${token}${proximityQuery}${bboxQuery}`
    
    // We manually add the Referer to satisfy Mapbox URL restrictions
    const response = await fetch(url, {
      headers: {
        'Referer': 'http://localhost:3000'
      }
    })
    
    const data = await response.json()
    
    if (response.status === 403) {
      return NextResponse.json({ 
        error: 'Mapbox Access Denied. Ensure http://localhost:3000 is allowed in your dashboard.',
        details: data
      }, { status: 403 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Mapbox proxy error:', error)
    return NextResponse.json({ error: 'Failed to fetch from Mapbox' }, { status: 500 })
  }
}
