'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import { Brain, Activity, AlertTriangle, Stethoscope, ChevronRight, RotateCcw, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/hooks/use-toast'

interface Symptom {
  id: string
  name: string
  category: string
  is_active: boolean
}

export default function SymptomCheckerPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [severity, setSeverity] = useState('')
  const [duration, setDuration] = useState('')
  const [availableSymptoms, setAvailableSymptoms] = useState<Symptom[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const loadSymptoms = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('symptoms')
          .select('*')
          .eq('is_active', true)
          .order('name')

        if (error) throw error
        
        setAvailableSymptoms((data || []) as unknown as Symptom[])
      } catch (error) {
        console.error('Failed to load symptoms:', error)
        toast({ 
          title: 'Symptom checker unavailable', 
          description: 'Could not load symptom database',
          variant: 'destructive' 
        })
        
        // Fallback to empty state
        setAvailableSymptoms([])
      } finally {
        setLoading(false)
      }
    }

    loadSymptoms()
  }, [supabase])

  const toggleSymptom = (symptom: string) => {
    setSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    )
  }

  const resetChecker = () => {
    setStep(1)
    setSymptoms([])
    setSeverity('')
    setDuration('')
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="bg-blue-100 p-4 rounded-full">
            <Brain className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold">AI Symptom Checker</h1>
        <p className="text-muted-foreground">Describe your symptoms and get preliminary guidance</p>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Step 1: Select Your Symptoms
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-4">
                <div className="h-4 w-48 bg-muted rounded animate-pulse"></div>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <div key={i} className="h-8 w-24 bg-muted rounded-full animate-pulse"></div>
                  ))}
                </div>
              </div>
            ) : availableSymptoms.length === 0 ? (
              <div className="text-center py-8">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No symptoms available</p>
                <p className="text-xs text-muted-foreground mt-1">Symptom database will be populated by administrators</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Select all symptoms that apply:</p>
                <div className="flex flex-wrap gap-2">
                  {availableSymptoms.map((symptom) => (
                    <button
                      key={symptom.id}
                      onClick={() => toggleSymptom(symptom.name)}
                      className={`px-4 py-2 rounded-full border transition-colors ${
                        symptoms.includes(symptom.name)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {symptom.name}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>Other Symptoms (optional)</Label>
              <Input placeholder="Describe any other symptoms..." />
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)} disabled={symptoms.length === 0}>
                Continue
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Step 2: Symptom Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Severity Level</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger>
                  <SelectValue placeholder="How severe are your symptoms?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mild">Mild - Noticeable but not interfering with daily activities</SelectItem>
                  <SelectItem value="moderate">Moderate - Some interference with daily activities</SelectItem>
                  <SelectItem value="severe">Severe - Significant interference, difficult to function</SelectItem>
                  <SelectItem value="extreme">Extreme - Unable to perform daily activities</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue placeholder="How long have you had these symptoms?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hours">Less than 24 hours</SelectItem>
                  <SelectItem value="days">1-3 days</SelectItem>
                  <SelectItem value="week">About a week</SelectItem>
                  <SelectItem value="weeks">Several weeks</SelectItem>
                  <SelectItem value="months">Months or longer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!severity || !duration}>
                Get Assessment
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                AI Assessment Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-semibold text-yellow-800">Important Disclaimer</h3>
                </div>
                <p className="text-sm text-yellow-700">
                  This is not a medical diagnosis. The assessment is for informational purposes only. 
                  Please consult a healthcare professional for proper diagnosis and treatment.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Selected Symptoms:</h3>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map((symptom) => (
                    <span key={symptom} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Possible Conditions:</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Common Cold</p>
                      <p className="text-sm text-muted-foreground">Viral upper respiratory infection</p>
                    </div>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">High Match</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Seasonal Allergies</p>
                      <p className="text-sm text-muted-foreground">Allergic rhinitis</p>
                    </div>
                    <span className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Moderate Match</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Influenza</p>
                      <p className="text-sm text-muted-foreground">Viral infection</p>
                    </div>
                    <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded">Low Match</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Recommendations:</h3>
                <div className="bg-blue-50 p-4 rounded-lg space-y-2">
                  <p className="text-sm text-blue-800">• Rest and stay hydrated</p>
                  <p className="text-sm text-blue-800">• Monitor your symptoms for 48 hours</p>
                  <p className="text-sm text-blue-800">• Consider over-the-counter pain relief if needed</p>
                  <p className="text-sm text-blue-800">• Schedule a doctor visit if symptoms worsen</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={resetChecker}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Start Over
                </Button>
                <Button onClick={() => router.push('/appointments')}>Book Appointment</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
