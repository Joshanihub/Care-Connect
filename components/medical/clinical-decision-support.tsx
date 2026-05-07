'use client'

import { useState } from 'react'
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
  Activity
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface DiagnosisSuggestion {
  condition: string
  probability: number
  evidence: string[]
  guidelines: string
  status: 'critical' | 'stable' | 'investigate'
}

const SUGGESTIONS: DiagnosisSuggestion[] = [
  {
    condition: 'Acute Decompensated Heart Failure',
    probability: 0.82,
    evidence: ['Elevated BNP', 'Bilateral leg edema', 'Dyspnea on exertion'],
    guidelines: 'ACC/AHA 2022 Guidelines for Management of HF',
    status: 'critical'
  },
  {
    condition: 'Chronic Obstructive Pulmonary Disease',
    probability: 0.45,
    evidence: ['Smoking history', 'Decreased FEV1/FVC', 'Wheezing'],
    guidelines: 'GOLD 2024 Global Strategy',
    status: 'investigate'
  },
  {
    condition: 'Essential Hypertension',
    probability: 0.95,
    evidence: ['Consistent BP > 140/90', 'Left ventricular hypertrophy'],
    guidelines: 'ESC/ESH 2023 Hypertension Guidelines',
    status: 'stable'
  }
]

export function ClinicalDecisionSupport() {
  const [selected, setSelected] = useState<number>(0)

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
          {SUGGESTIONS.map((s, i) => (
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
          ))}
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
              
              <h4 className="text-xl font-bold">{SUGGESTIONS[selected].condition}</h4>
              
              <ul className="space-y-2">
                {SUGGESTIONS[selected].evidence.map((e, i) => (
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
                <p className="text-sm text-slate-300 italic">{SUGGESTIONS[selected].guidelines}</p>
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
