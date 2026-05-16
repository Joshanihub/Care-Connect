import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
import { z } from 'zod'
import { cookies } from 'next/headers'

const searchSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radius: z.number().optional().default(25), // km
  status: z.enum(['available', 'busy', 'maintenance', 'offline']).optional(),
  features: z.string().optional(),
  language: z.string().optional()
})

const bookingSchema = z.object({
  kioskId: z.string(),
  userId: z.string().optional(),
  appointmentTime: z.string(),
  duration: z.number().optional().default(30), // minutes
  consultationType: z.enum(['general', 'specialist', 'follow-up']).default('general'),
  notes: z.string().optional()
})

interface TelemedicineKiosk {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  coordinates: [number, number]
  phone: string
  operating_hours: Record<string, string>
  status: 'available' | 'busy' | 'maintenance' | 'offline'
  features: string[]
  booking_required: boolean
  supported_languages: string[]
  accessibility_features: string[]
  last_maintenance?: string
  next_maintenance?: string
  is_active: boolean
  distance?: number
}

const MOCK_KIOSKS = [
  {
    id: 'kiosk-001',
    name: 'Nairobi CBD Telehealth Hub',
    address: 'Kenyatta Avenue, Nairobi CBD, Kenya',
    latitude: 36.8219,
    longitude: -1.2921,
    coordinates: [36.8219, -1.2921],
    phone: '+254-20-2250000',
    operating_hours: {
      monday: '06:00-22:00',
      tuesday: '06:00-22:00',
      wednesday: '06:00-22:00',
      thursday: '06:00-22:00',
      friday: '06:00-22:00',
      saturday: '08:00-20:00',
      sunday: '08:00-18:00'
    },
    status: 'available',
    features: ['Video Consultation', 'Vital Signs Monitoring', 'Digital Stethoscope', 'EKG', 'Blood Pressure Monitor'],
    booking_required: false,
    supported_languages: ['English', 'Swahili', 'Kikuyu'],
    accessibility_features: ['Wheelchair Accessible', 'Audio Assistance', 'Large Screen Display'],
    last_maintenance: '2024-01-15',
    next_maintenance: '2024-02-15',
    is_active: true
  },
  {
    id: 'kiosk-002',
    name: 'Westlands Medical Kiosk',
    address: 'Westlands Mall, Nairobi, Kenya',
    latitude: 36.8044,
    longitude: -1.2635,
    coordinates: [36.8044, -1.2635],
    phone: '+254-20-2250001',
    operating_hours: {
      monday: '07:00-21:00',
      tuesday: '07:00-21:00',
      wednesday: '07:00-21:00',
      thursday: '07:00-21:00',
      friday: '07:00-21:00',
      saturday: '09:00-19:00',
      sunday: '09:00-17:00'
    },
    status: 'busy',
    features: ['Video Consultation', 'Vital Signs Monitoring', 'Digital Stethoscope'],
    booking_required: true,
    supported_languages: ['English', 'Swahili'],
    accessibility_features: ['Wheelchair Accessible'],
    last_maintenance: '2024-01-10',
    next_maintenance: '2024-02-10',
    is_active: true
  },
  {
    id: 'kiosk-003',
    name: 'Karen Telemedicine Center',
    address: 'Karen Shopping Centre, Nairobi, Kenya',
    latitude: 36.7354,
    longitude: -1.3176,
    coordinates: [36.7354, -1.3176],
    phone: '+254-20-2250002',
    operating_hours: {
      monday: '08:00-20:00',
      tuesday: '08:00-20:00',
      wednesday: '08:00-20:00',
      thursday: '08:00-20:00',
      friday: '08:00-20:00',
      saturday: '09:00-18:00',
      sunday: '10:00-16:00'
    },
    status: 'available',
    features: ['Video Consultation', 'Vital Signs Monitoring', 'EKG', 'Blood Pressure Monitor', 'Thermometer'],
    booking_required: false,
    supported_languages: ['English', 'Swahili'],
    accessibility_features: ['Wheelchair Accessible', 'Audio Assistance'],
    last_maintenance: '2024-01-20',
    next_maintenance: '2024-02-20',
    is_active: true
  },
  {
    id: 'kiosk-004',
    name: 'Eastlands Health Kiosk',
    address: 'Buruburu Shopping Centre, Nairobi, Kenya',
    latitude: 36.8617,
    longitude: -1.2792,
    coordinates: [36.8617, -1.2792],
    phone: '+254-20-2250003',
    operating_hours: {
      monday: '07:00-19:00',
      tuesday: '07:00-19:00',
      wednesday: '07:00-19:00',
      thursday: '07:00-19:00',
      friday: '07:00-19:00',
      saturday: '08:00-16:00',
      sunday: 'Closed'
    },
    status: 'maintenance',
    features: ['Video Consultation', 'Vital Signs Monitoring'],
    booking_required: true,
    supported_languages: ['English', 'Swahili', 'Kamba'],
    accessibility_features: ['Wheelchair Accessible'],
    last_maintenance: '2024-01-25',
    next_maintenance: '2024-01-30',
    is_active: false
  },
  {
    id: 'kiosk-005',
    name: 'Airport Medical Kiosk',
    address: 'JKIA Terminal 1E, Nairobi, Kenya',
    latitude: 36.9278,
    longitude: -1.3192,
    coordinates: [36.9278, -1.3192],
    phone: '+254-20-2250004',
    operating_hours: {
      monday: '24/7',
      tuesday: '24/7',
      wednesday: '24/7',
      thursday: '24/7',
      friday: '24/7',
      saturday: '24/7',
      sunday: '24/7'
    },
    status: 'available',
    features: ['Video Consultation', 'Vital Signs Monitoring', 'Digital Stethoscope', 'EKG', 'Blood Pressure Monitor', 'Thermometer', 'Pulse Oximeter'],
    booking_required: false,
    supported_languages: ['English', 'Swahili', 'French', 'German', 'Chinese', 'Arabic'],
    accessibility_features: ['Wheelchair Accessible', 'Audio Assistance', 'Multi-language Support'],
    last_maintenance: '2024-01-18',
    next_maintenance: '2024-02-18',
    is_active: true
  }
]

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

// Get next available time for a kiosk
function getNextAvailableTime(kiosk: TelemedicineKiosk): string {
  if (kiosk.status === 'available') return 'Now'
  if (kiosk.status === 'maintenance') return 'Tomorrow 08:00'
  if (kiosk.status === 'offline') return 'Service Restored Soon'
  
  // For busy kiosks, estimate wait time
  const waitTimes = ['15 min', '30 min', '45 min', '1 hour', '2 hours']
  return waitTimes[Math.floor(Math.random() * waitTimes.length)]
}

// GET: Search for telemedicine kiosks
export async function GET(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const { searchParams } = new URL(request.url)
    const parsed = searchSchema.safeParse({
      latitude: searchParams.get('latitude') ? Number(searchParams.get('latitude')) : undefined,
      longitude: searchParams.get('longitude') ? Number(searchParams.get('longitude')) : undefined,
      radius: searchParams.get('radius') ? Number(searchParams.get('radius')) : undefined,
      status: searchParams.get('status') || undefined,
      features: searchParams.get('features') || undefined,
      language: searchParams.get('language') || undefined
    })

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request parameters', details: parsed.error.errors }, { status: 400 })
    }

    const { latitude, longitude, radius, status, features, language } = parsed.data

    // Fetch real kiosks from database
    let query = (supabase
      .from('telemedicine_kiosks' as any)
      .select('*')
      .eq('is_active', true) as any)

    // Filter by status if specified
    if (status) {
      query = query.eq('status', status)
    }

    const { data: kiosks, error } = await query

    if (error) {
      console.error('Database error fetching kiosks:', error)
      return NextResponse.json({ 
        error: 'Failed to fetch telemedicine kiosks',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
    }

    if (!kiosks || kiosks.length === 0) {
      return NextResponse.json({
        kiosks: [],
        metadata: {
          total: 0,
          searchRadius: radius,
          searchLocation: latitude && longitude ? { latitude, longitude } : null,
          statusFilter: status || null,
          lastUpdated: new Date().toISOString()
        }
      })
    }

    // Process kiosks with real data
    let processedKiosks = kiosks.map((kiosk: TelemedicineKiosk) => ({
      id: kiosk.id,
      name: kiosk.name,
      address: kiosk.address,
      coordinates: [kiosk.latitude, kiosk.longitude],
      phone: kiosk.phone,
      operatingHours: kiosk.operating_hours || {},
      status: kiosk.status || 'available',
      features: kiosk.features || [],
      bookingRequired: kiosk.booking_required || false,
      supportedLanguages: kiosk.supported_languages || [],
      accessibilityFeatures: kiosk.accessibility_features || [],
      lastMaintenance: kiosk.last_maintenance,
      nextMaintenance: kiosk.next_maintenance
    }))

    // Filter by radius if location is provided
    if (latitude && longitude) {
      processedKiosks = processedKiosks
        .map((kiosk: TelemedicineKiosk) => ({
          ...kiosk,
          distance: calculateDistance(latitude, longitude, kiosk.coordinates[1], kiosk.coordinates[0])
        }))
        .filter((kiosk: TelemedicineKiosk & { distance?: number }) => kiosk.distance !== undefined && kiosk.distance <= radius)
        .sort((a: TelemedicineKiosk & { distance?: number }, b: TelemedicineKiosk & { distance?: number }) => (a.distance || 0) - (b.distance || 0))
    }
    let filteredKiosks = processedKiosks.filter((kiosk: TelemedicineKiosk) => kiosk.status === status)

    // Filter by features
    if (features) {
      filteredKiosks = filteredKiosks.filter((kiosk: TelemedicineKiosk) => 
        kiosk.accessibility_features.some((f: string) => f.toLowerCase().includes(features.toLowerCase()))
      )
    }

    // Filter by language
    if (language) {
      filteredKiosks = filteredKiosks.filter((kiosk: any) => 
        kiosk.supported_languages.some((l: string) => l.toLowerCase().includes(language.toLowerCase()))
      )
    }

    // Filter by radius if location is provided
    if (latitude && longitude) {
      filteredKiosks = filteredKiosks
        .map((kiosk: TelemedicineKiosk & { distance?: number }) => ({
          ...kiosk,
          distance: calculateDistance(latitude, longitude, kiosk.coordinates[1], kiosk.coordinates[0])
        }))
        .filter((kiosk: TelemedicineKiosk & { distance?: number }) => kiosk.distance !== undefined && kiosk.distance <= radius)
        .sort((a: TelemedicineKiosk & { distance?: number }, b: TelemedicineKiosk & { distance?: number }) => (a.distance || 0) - (b.distance || 0))
    }

    return NextResponse.json({
      kiosks: filteredKiosks,
      metadata: {
        total: filteredKiosks.length,
        searchRadius: radius,
        searchLocation: latitude && longitude ? { latitude, longitude } : null,
        statusFilter: status || null,
        featuresFilter: features || null,
        languageFilter: language || null,
        lastUpdated: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Telemedicine kiosks API error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch telemedicine kiosks',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}

// POST: Book a telemedicine kiosk
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const supabase = await supabaseServer()
    const body = await request.json()
    const parsed = bookingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid booking data', details: parsed.error.errors }, { status: 400 })
    }

    const { kioskId, userId, appointmentTime, duration, consultationType, notes } = parsed.data

    // Check if kiosk exists and is available
    const { data: kiosks, error } = await supabase
      .from('telemedicine_kiosks')
      .select('*')
      .eq('id', kioskId)
      .eq('is_active', true)
      .single()

    if (error || !kiosks) {
      return NextResponse.json({ error: 'Kiosk not found' }, { status: 404 })
    }

    if (kiosks.status !== 'available') {
      return NextResponse.json({ 
        error: 'Kiosk not available', 
        message: `Kiosk status: ${kiosks.status}. Please try again later.` 
      }, { status: 409 })
    }

    // Create booking record in database
    const bookingId = `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const { data: booking, error: bookingError } = await (supabase
      .from('kiosk_bookings' as any)
      .insert({
        kiosk_id: kioskId,
        user_id: userId,
        appointment_time: appointmentTime,
        duration,
        consultation_type: consultationType,
        notes,
        booking_id: bookingId,
        status: 'confirmed',
        created_at: new Date().toISOString()
      } as any)
      .select()
      .single() as any)

    if (bookingError) {
      console.error('Database error creating booking:', bookingError)
      return NextResponse.json({ 
        error: 'Failed to create kiosk booking',
        message: 'We are experiencing technical difficulties. Please try again later.'
      }, { status: 500 })
    }

    console.log(`Created kiosk booking:`, {
      bookingId,
      kioskId,
      userId,
      appointmentTime,
      duration,
      consultationType,
      notes
    })

    return NextResponse.json({
      success: true,
      bookingId,
      kioskId,
      kioskName: kiosks.name,
      appointmentTime,
      duration,
      consultationType,
      status: 'confirmed',
      message: 'Kiosk booking confirmed successfully',
      instructions: [
        'Please arrive 10 minutes before your appointment',
        'Bring your ID and insurance information',
        'Follow the on-screen instructions at the kiosk location',
        'Technical support available at the kiosk location'
      ],
      createdAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('Kiosk booking error:', error)
    return NextResponse.json({ 
      error: 'Failed to create kiosk booking',
      message: 'We are experiencing technical difficulties. Please try again later.'
    }, { status: 500 })
  }
}
