import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
import { z } from 'zod'
import { cookies } from 'next/headers'
import { Database } from '@/types/database'

const schema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radius: z.number().optional().default(25), // km
  traumaLevel: z.enum(['I', 'II', 'III', 'IV']).optional()
})

interface EmergencyFacility {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  phone: string
  trauma_level: 'I' | 'II' | 'III' | 'IV'
  current_wait_time?: number
  average_wait_time?: number
  max_capacity?: number
  current_capacity?: number
  specialties?: string[]
  is_24_hours?: boolean
  last_updated?: string
}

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

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const { searchParams } = new URL(request.url)
    const parsed = schema.safeParse({
      latitude: searchParams.get('latitude') ? Number(searchParams.get('latitude')) : undefined,
      longitude: searchParams.get('longitude') ? Number(searchParams.get('longitude')) : undefined,
      radius: searchParams.get('radius') ? Number(searchParams.get('radius')) : undefined,
      traumaLevel: searchParams.get('traumaLevel') || undefined
    })

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request parameters', details: parsed.error.errors }, { status: 400 })
    }

    const { latitude, longitude, radius, traumaLevel } = parsed.data

    // Fetch real emergency facilities from database
    let query = (supabase
      .from('emergency_facilities' as any)
      .select('*')
      .eq('is_active', true) as any)

    // Filter by trauma level if specified
    if (traumaLevel) {
      query = query.eq('trauma_level', traumaLevel) as any
    }

    const { data: facilities, error } = await query

    if (error) {
      console.error('Database error fetching emergency facilities:', error)
      return NextResponse.json({ 
        error: 'Failed to fetch emergency facility data',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
    }

    if (!facilities || facilities.length === 0) {
      return NextResponse.json({
        facilities: [],
        metadata: {
          total: 0,
          searchRadius: radius,
          searchLocation: latitude && longitude ? { latitude, longitude } : null,
          traumaLevelFilter: traumaLevel || null,
          lastUpdated: new Date().toISOString()
        }
      })
    }

    // Process facilities with real-time data
    let processedFacilities = facilities.map((facility: any) => ({
      id: facility.id,
      name: facility.name,
      address: facility.address,
      coordinates: [facility.latitude, facility.longitude],
      phone: facility.phone,
      traumaLevel: facility.trauma_level,
      erWaitTime: facility.current_wait_time || facility.average_wait_time || 30,
      erCapacity: facility.current_capacity || facility.max_capacity || 80,
      specialties: facility.specialties || [],
      isOpen24Hours: facility.is_24_hours || false,
      lastUpdated: facility.last_updated ? getRelativeTime(new Date(facility.last_updated)) : 'Unknown'
    }))

    // Filter by radius if location is provided
    if (latitude && longitude) {
      processedFacilities = processedFacilities
        .map((facility: any) => ({
          ...facility,
          distance: calculateDistance(latitude, longitude, facility.coordinates[1], facility.coordinates[0])
        }))
        .filter((facility: any) => facility.distance <= radius)
        .sort((a: any, b: any) => a.distance - b.distance)
    }

    return NextResponse.json({
      facilities: processedFacilities,
      metadata: {
        total: processedFacilities.length,
        searchRadius: radius,
        searchLocation: latitude && longitude ? { latitude, longitude } : null,
        traumaLevelFilter: traumaLevel || null,
        lastUpdated: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Emergency wait times API error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch emergency facility data',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}

// POST endpoint for updating wait times (for hospital integration)
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const body = await request.json()
    const { facilityId, erWaitTime, erCapacity } = body

    if (!facilityId) {
      return NextResponse.json({ error: 'Facility ID is required' }, { status: 400 })
    }

    // Update real facility data in database
    const { data, error } = await (supabase
      .from('emergency_facilities' as any)
      .update({
        current_wait_time: erWaitTime,
        current_capacity: erCapacity,
        last_updated: new Date().toISOString()
      } as any)
      .eq('id', facilityId)
      .select()
      .single() as any)

    if (error) {
      console.error('Database error updating facility:', error)
      return NextResponse.json({ 
        error: 'Failed to update wait times',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
    }

    console.log(`Updated wait times for facility ${facilityId}:`, { erWaitTime, erCapacity })

    return NextResponse.json({
      success: true,
      message: 'Wait times updated successfully',
      facilityId,
      facility: data,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Emergency wait times update error:', error)
    return NextResponse.json({ 
      error: 'Failed to update wait times',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}

// Helper function to get relative time
function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`
  return `${Math.floor(diffMins / 1440)} days ago`
}
