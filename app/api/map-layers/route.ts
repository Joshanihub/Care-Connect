import { NextResponse } from 'next/server'

// Available Mapbox map styles
export const MAP_STYLES = {
  streets: 'mapbox://styles/mapbox/streets-v12',
  light: 'mapbox://styles/mapbox/light-v11',
  dark: 'mapbox://styles/mapbox/dark-v11',
  satellite: 'mapbox://styles/mapbox/satellite-v9',
  satelliteStreets: 'mapbox://styles/mapbox/satellite-streets-v12',
  outdoors: 'mapbox://styles/mapbox/outdoors-v12'
}

// Available overlay layers
export const OVERLAY_LAYERS = {
  traffic: {
    id: 'traffic',
    type: 'traffic',
    source: 'mapbox://mapbox.mapbox-traffic-v1',
    'source-layer': 'traffic'
  },
  buildings: {
    id: 'buildings',
    type: 'fill-extrusion',
    source: 'composite',
    'source-layer': 'building',
    filter: ['==', 'extrude', 'true'],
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
}

export async function GET() {
  try {
    return NextResponse.json({
      styles: MAP_STYLES,
      overlays: OVERLAY_LAYERS,
      defaultStyle: MAP_STYLES.light,
      defaultOverlays: []
    })
  } catch (error) {
    console.error('Map layers API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch map layers configuration' },
      { status: 500 }
    )
  }
}
