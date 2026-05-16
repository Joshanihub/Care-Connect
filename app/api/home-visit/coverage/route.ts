import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
import { z } from 'zod'
import { cookies } from 'next/headers'

const coverageCheckSchema = z.object({
  address: z.string().optional(),
  postalCode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional()
})

const homeVisitRequestSchema = z.object({
  address: z.string(),
  postalCode: z.string(),
  urgencyLevel: z.enum(['routine', 'urgent', 'emergency']),
  serviceType: z.enum(['general', 'pediatric', 'elderly', 'chronic', 'post-op']),
  notes: z.string().optional(),
  userId: z.string().optional(),
  coverageResult: z.object({
    isCovered: z.boolean(),
    coverageLevel: z.enum(['full', 'partial', 'limited', 'none']),
    serviceArea: z.object({
      id: z.string(),
      name: z.string(),
      responseTime: z.string(),
      operatingHours: z.string()
    }).optional()
  })
})


// GET: Check home visit coverage for an address
export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const { searchParams } = new URL(request.url)
    const parsed = coverageCheckSchema.safeParse({
      address: searchParams.get('address') || undefined,
      postalCode: searchParams.get('postalCode') || undefined,
      latitude: searchParams.get('latitude') ? Number(searchParams.get('latitude')) : undefined,
      longitude: searchParams.get('longitude') ? Number(searchParams.get('longitude')) : undefined
    })

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request parameters', details: parsed.error.errors }, { status: 400 })
    }

    const { address, postalCode, latitude, longitude } = parsed.data

    // Fetch service areas from database
    const { data: serviceAreas, error } = await (supabase
      .from('home_visit_service_areas' as any)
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
      .eq('is_active', true) as any)

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ 
        error: 'Failed to check home visit coverage',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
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

      // If no postal code match, try by coordinates (simplified)
      if (!matchedArea && latitude && longitude) {
        // In production, you'd use proper GIS functions to check if point is within polygon
        matchedArea = serviceAreas.find((area: any) => {
          // Simplified check - would use PostGIS ST_Contains in production
          return true // Placeholder
        })
      }

      // If still no match, try by address keywords
      if (!matchedArea && address) {
        const addressLower = address.toLowerCase()
        matchedArea = serviceAreas.find((area: any) => 
          area.name.toLowerCase().includes(addressLower) ||
          addressLower.includes(area.name.toLowerCase())
        )
      }
    }

    if (matchedArea) {
      const nextAvailable = getNextAvailableSlot(matchedArea, 'routine')
      
      return NextResponse.json({
        isCovered: true,
        coverageLevel: matchedArea.coverage_level,
        serviceArea: {
          id: matchedArea.id,
          name: matchedArea.name,
          responseTime: matchedArea.response_time,
          operatingHours: matchedArea.operating_hours
        },
        responseTime: matchedArea.response_time,
        availableServices: matchedArea.services,
        nextAvailableSlot: nextAvailable,
        providers: matchedArea.providers_count,
        message: `Good news! Your area is covered by our home visit service.`,
        checkedAt: new Date().toISOString()
      })
    } else {
      return NextResponse.json({
        isCovered: false,
        coverageLevel: 'none',
        availableServices: [],
        providers: 0,
        message: 'Sorry, home visit service is not available in your area yet. We\'re expanding our coverage soon!',
        checkedAt: new Date().toISOString()
      })
    }

  } catch (error) {
    console.error('Home visit coverage check error:', error)
    return NextResponse.json({ 
      error: 'Failed to check home visit coverage',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}

// POST: Submit a home visit request
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const body = await request.json()
    const parsed = homeVisitRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request data', details: parsed.error.errors }, { status: 400 })
    }

    const { address, postalCode, urgencyLevel, serviceType, notes, userId, coverageResult } = parsed.data

    // Validate coverage
    if (!coverageResult.isCovered) {
      return NextResponse.json({ 
        error: 'Home visit not available in your area',
        message: 'Sorry, home visit service is not available in your area yet. We\'re expanding our coverage soon!'
      }, { status: 400 })
    }

    // Create home visit request in database
    const visitData = {
      address,
      postal_code: postalCode,
      urgency_level: urgencyLevel,
      service_type: serviceType,
      notes,
      patient_id: userId,
      service_area_id: coverageResult.serviceArea?.id,
      status: 'pending',
      estimated_arrival: getEstimatedArrivalTime(coverageResult.serviceArea!, urgencyLevel)
    }

    const { data: requestRecord, error } = await (supabase
      .from('home_visit_requests' as any)
      .insert([visitData] as any)
      .select()
      .single() as any)

    if (error) {
      console.error('Database error creating home visit request:', error)
      return NextResponse.json({ 
        error: 'Failed to create home visit request',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
    }

    const requestId = `hvr-${requestRecord.id}`
    const estimatedArrival = getEstimatedArrival(coverageResult.serviceArea!, urgencyLevel)
    
    // In a real implementation, this would:
    // 1. Assign available provider based on service type and location
    // 2. Send notifications to patient and provider
    // 3. Handle payment processing

    console.log(`Created home visit request:`, {
      requestId,
      requestRecord,
      requestedAt: new Date().toISOString()
    })

    return NextResponse.json({
      success: true,
      requestId,
      status: 'confirmed',
      estimatedArrival,
      providerInfo: {
        name: 'Assigned provider will be notified',
        contact: 'Provider will contact you within 15 minutes',
        specialties: [serviceType]
      },
      instructions: [
        'Please ensure someone is available at the provided address',
        'Have your ID and insurance information ready',
        'Prepare a quiet, well-lit area for the consultation',
        'Keep your phone nearby for provider coordination',
        'Have any relevant medical records or medications available'
      ],
      whatToExpect: [
        'Provider will call you 15-30 minutes before arrival',
        'Visit typically lasts 30-45 minutes for routine consultations',
        'Provider will bring necessary medical equipment',
        'Payment can be made via cash, card, or insurance',
        'Prescription can be sent to your preferred pharmacy'
      ],
      emergencyContact: {
        phone: '+254-700-000-000',
        message: 'Call if you need to cancel or reschedule your appointment'
      },
      createdAt: new Date().toISOString()
    })

  } catch (error) {
    console.error('Home visit request error:', error)
    return NextResponse.json({ 
      error: 'Failed to create home visit request',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}

function getNextAvailableSlot(serviceArea: any, urgency: string): string {
  if (urgency === 'emergency') return 'Immediately'
  if (urgency === 'urgent') return 'Within 2 hours'
  
  // For routine visits, check operating hours
  const now = new Date()
  const currentHour = now.getHours()
  
  if (serviceArea.operating_hours.includes('24/7')) {
    return 'Today, within 2 hours'
  }
  
  // Parse operating hours (simplified)
  if (serviceArea.operating_hours.includes('8AM-8PM')) {
    if (currentHour >= 8 && currentHour < 20) {
      return 'Today, within 2 hours'
    } else {
      return 'Tomorrow, 8AM'
    }
  }
  
  return 'Tomorrow morning'
}

function getEstimatedArrival(serviceArea: any, urgency: string): string {
  const baseTime = serviceArea.response_time
  
  if (urgency === 'emergency') return '15-30 minutes'
  if (urgency === 'urgent') return baseTime
  
  return baseTime
}

function getEstimatedArrivalTime(serviceArea: any, urgency: string): Date {
  const now = new Date()
  const baseMinutes = urgency === 'emergency' ? 30 : 
                     urgency === 'urgent' ? 60 : 
                     120 // Default for routine
  
  return new Date(now.getTime() + baseMinutes * 60 * 1000)
}
