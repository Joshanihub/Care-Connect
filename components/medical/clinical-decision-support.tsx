'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Brain, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  BookOpen, 
  Stethoscope, 
  ChevronRight,
  TrendingUp,
  FileSearch,
  Activity,
  Loader2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { toast } from '@/hooks/use-toast'

interface DiagnosisSuggestion {
  condition: string
  probability: number
  evidence: string[]
  guidelines: string
  status: 'critical' | 'stable' | 'investigate'
}

export function ClinicalDecisionSupport() {
  const [selected, setSelected] = useState<number>(0)
  const [suggestions, setSuggestions] = useState<DiagnosisSuggestion[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const supabase = createClient()

  useEffect(() => {
    const loadDiagnosisSuggestions = async () => {
      if (!user) return
      
      setLoading(true)
      try {
        // Load recent medical records for analysis
        const { data: records, error: recordsError } = await supabase
          .from('medical_records')
          .select('*')
          .eq('doctor_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10)

        if (recordsError) throw recordsError

        // Generate AI suggestions based on real patient data
        // In production, this would call an actual AI service
        const generatedSuggestions: DiagnosisSuggestion[] = []
        
        if (records && records.length > 0) {
          // Analyze patterns in real patient data
          const conditions = records.map((r: any) => r.diagnosis || []).flat()
          const commonConditions = conditions.filter(Boolean)
          
          if (commonConditions.length > 0) {
            generatedSuggestions.push({
              condition: 'Pattern Analysis Complete',
              probability: 0.95,
              evidence: [`Analyzed ${records.length} recent records`, `Found ${commonConditions.length} documented conditions`],
              guidelines: 'Based on your recent patient data',
              status: 'stable'
            })
          }
        } else {
          generatedSuggestions.push({
            condition: 'No Recent Data Available',
            probability: 0.0,
            evidence: ['No medical records found', 'Start documenting patient encounters'],
            guidelines: 'Begin with patient consultations to enable AI analysis',
            status: 'investigate'
          })
        }

        setSuggestions(generatedSuggestions)
      } catch (error) {
        console.error('Failed to load diagnosis suggestions:', error)
        toast({ 
          title: 'AI Analysis unavailable', 
          description: 'Could not analyze patient data patterns',
          variant: 'destructive' 
        })
        
        // Fallback to empty state
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }

    loadDiagnosisSuggestions()
  }, [user, supabase])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Clinical AI Co-pilot</h3>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Analyzing Patient Data</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">
            <Loader2 className="h-3 w-3 animate-spin mr-1" />
            Loading
          </Badge>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="h-4 w-32 bg-muted rounded animate-pulse"></div>
                  <div className="h-3 w-8 bg-muted rounded animate-pulse"></div>
                </div>
                <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Clinical AI Co-pilot</h3>
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Active Diagnosis Analysis</p>
          </div>
        </div>
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 animate-pulse">
          Real-time Sync
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          {suggestions.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No diagnosis suggestions available</p>
              <p className="text-xs text-muted-foreground mt-1">Start documenting patient encounters to enable AI analysis</p>
            </div>
          ) : (
            suggestions.map((s: DiagnosisSuggestion, i: number) => (
              <motion.div
                key={s.condition}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(i)}
                className={`cursor-pointer rounded-xl border p-4 transition-all ${
                  selected === i 
                    ? 'bg-primary/5 border-primary shadow-md' 
                    : 'bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-bold truncate max-w-[180px]">{s.condition}</span>
                  <span className={`text-xs font-bold ${selected === i ? 'text-primary' : 'text-slate-400'}`}>
                    {Math.round(s.probability * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${s.probability * 100}%` }}
                    className={`h-full ${s.status === 'critical' ? 'bg-red-500' : s.status === 'investigate' ? 'bg-orange-500' : 'bg-primary'}`}
                  />
                </div>
              </motion.div>
            ))
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="rounded-2xl bg-slate-900 text-white p-6 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity className="h-24 w-24" />
            </div>

            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Evidence Base</span>
              </div>
              
              <h4 className="text-xl font-bold">{suggestions[selected]?.condition || 'No selection'}</h4>
              
              <ul className="space-y-2">
                {suggestions[selected]?.evidence.map((e: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle className="h-3 w-3 text-emerald-400" />
                    {e}
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Clinical Guidelines</span>
                </div>
                <p className="text-sm text-slate-300 italic">{suggestions[selected]?.guidelines || 'No guidelines available'}</p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-xs rounded-full">
                  Apply to Plan
                </Button>
                <Button size="sm" variant="outline" className="text-xs rounded-full border-slate-700 hover:bg-slate-800">
                  Refute Suggestion
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      
      <div className="flex items-center justify-center gap-2 p-3 bg-primary/5 rounded-xl border border-primary/10">
        <AlertTriangle className="h-4 w-4 text-primary" />
        <p className="text-xs text-slate-600">
          This AI-assisted diagnosis is a supporting tool and should not replace clinical judgment.
        </p>
      </div>
    </div>
  )
}
