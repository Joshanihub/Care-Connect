'use client'

import { ClinicMap } from '@/components/medical/clinic-map'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { Search, Filter, Layers } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function ClinicLocatorPage() {
  return (
    <div className="space-y-8 p-6 lg:p-10 animate-in-slide">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Clinic Locator</h1>
          <p className="mt-2 text-lg text-muted-foreground">Find care facilities and labs near your current location.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full">
            <Layers className="mr-2 h-4 w-4" />
            Layer Options
          </Button>
          <Button className="rounded-full shadow-lg shadow-primary/20">
            <Search className="mr-2 h-4 w-4" />
            Search Area
          </Button>
        </div>
      </div>

      <Card className="glass-card">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between space-y-0">
          <div>
            <CardTitle>Global Network</CardTitle>
            <CardDescription>Over 500+ certified facilities worldwide synced in real-time.</CardDescription>
          </div>
          <div className="flex items-center gap-2 max-w-xs w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="City, Zip or Street..." className="pl-9 bg-white/50 border-slate-200 rounded-full h-10" />
            </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ClinicMap />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="p-6">
            <h4 className="font-bold text-primary mb-2">Emergency Hubs</h4>
            <p className="text-sm text-slate-600">Quickly find Level 1 Trauma centers with real-time ER wait times.</p>
          </CardContent>
        </Card>
        <Card className="bg-accent/5 border-accent/10">
          <CardContent className="p-6">
            <h4 className="font-bold text-accent mb-2">Telemedicine Kiosks</h4>
            <p className="text-sm text-slate-600">Access virtual consultations at nearby automated clinical booths.</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-100">
          <CardContent className="p-6">
            <h4 className="font-bold text-emerald-700 mb-2">Home Visit Coverage</h4>
            <p className="text-sm text-slate-600">Check if your current address is eligible for rapid response home care.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
