'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/auth-context'
import { Calendar, CheckCircle, CreditCard, DollarSign, Plus, Receipt } from 'lucide-react'
import { SubscriptionManager } from '@/components/subscriptions/subscription-manager'

export default function BillingPage() {
  const supabase = createClient()
  const { user, profile } = useAuth()
  const [payments, setPayments] = useState<any[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ amount: '', payment_method: 'card', status: 'pending' })

  const loadPayments = async () => {
    if (!user) return
    setLoading(true)
    
    // Timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database request timeout')), 30000)
    )
    
    try {
      let query = supabase.from('payments').select('*').order('created_at', { ascending: false })
      if (profile?.role === 'patient') query = query.eq('patient_id', user.id)
      if (profile?.organization_id && profile.role !== 'patient') query = query.eq('organization_id', profile.organization_id)
      
      const result = await Promise.race([query, timeoutPromise]) as any
      if (result.error) throw result.error
      
      setPayments(result.data || [])
    } catch (error) {
      console.error('Failed to load payments:', error)
      if (!(error as Error).message.includes('timeout')) {
        toast({ title: 'Could not load payments', description: (error as Error).message, variant: 'destructive' })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayments()
  }, [user?.id, profile?.role, profile?.organization_id])

  const totals = useMemo(() => {
    const paid = payments.filter((payment) => ['paid', 'succeeded', 'completed'].includes(payment.status))
    const pending = payments.filter((payment) => payment.status === 'pending')
    return {
      paid: paid.reduce((sum, payment) => sum + Number(payment.patient_paid || payment.amount || 0), 0),
      pending: pending.reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
      insurance: payments.reduce((sum, payment) => sum + Number(payment.insurance_covered || 0), 0),
    }
  }, [payments])

  const createPayment = async () => {
    const amount = Number(form.amount)
    if (!amount || amount <= 0) {
      toast({ title: 'Invalid amount', description: 'Enter a positive payment amount.', variant: 'destructive' })
      return
    }
    const { error } = await supabase.from('payments').insert({
      patient_id: profile?.role === 'patient' ? user?.id : null,
      organization_id: profile?.organization_id,
      amount,
      patient_paid: form.status === 'completed' ? amount : null,
      payment_method: form.payment_method,
      status: form.status,
      currency: 'usd',
    })
    if (error) {
      toast({ title: 'Payment save failed', description: error.message, variant: 'destructive' })
      return
    }
    toast({ title: 'Payment recorded', description: 'The payment row was saved to Supabase.' })
    setOpen(false)
    await loadPayments()
  }

  const renderPayments = (rows: any[]) => (
    <div className="space-y-4">
      {rows.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No payments found.</CardContent></Card>}
      {rows.map((payment) => (
        <div key={payment.id} className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded bg-sky-100 p-3"><Receipt className="h-5 w-5 text-sky-700" /></div>
            <div>
              <p className="font-medium">{payment.payment_method || 'Payment'} · {payment.currency?.toUpperCase()}</p>
              <p className="text-sm text-muted-foreground"><Calendar className="mr-1 inline h-3 w-3" />{new Date(payment.created_at).toLocaleDateString()}</p>
              {payment.receipt_url && <a className="text-sm text-sky-700" href={payment.receipt_url} target="_blank" rel="noreferrer">View receipt</a>}
            </div>
          </div>
          <div className="text-left md:text-right">
            <p className="font-semibold">${Number(payment.amount || 0).toFixed(2)}</p>
            <Badge variant={['paid', 'succeeded', 'completed'].includes(payment.status) ? 'default' : 'outline'}>{payment.status}</Badge>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-bold">Billing & Payments</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Record Payment</Button></DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Amount</Label><Input type="number" min="0" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></div>
              <div className="space-y-2"><Label>Payment Method</Label><Input value={form.payment_method} onChange={(event) => setForm({ ...form, payment_method: event.target.value })} /></div>
              <Button className="w-full" onClick={createPayment}>Save Payment</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="subscription" className="space-y-4">
        <TabsList>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>
        
        <TabsContent value="subscription">
          <SubscriptionManager />
        </TabsContent>
        
        <TabsContent value="transactions">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle><DollarSign className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${totals.pending.toFixed(2)}</div></CardContent></Card>
              <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Paid</CardTitle><CheckCircle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${totals.paid.toFixed(2)}</div></CardContent></Card>
              <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Insurance Covered</CardTitle><CreditCard className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${totals.insurance.toFixed(2)}</div></CardContent></Card>
            </div>

            <Card>
              <CardHeader><CardTitle>Transaction History</CardTitle></CardHeader>
              <CardContent>
                <Tabs defaultValue="all" className="space-y-4">
                  <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="paid">Paid</TabsTrigger><TabsTrigger value="pending">Pending</TabsTrigger></TabsList>
                  <TabsContent value="all">{loading ? 'Loading payments...' : renderPayments(payments)}</TabsContent>
                  <TabsContent value="paid">{renderPayments(payments.filter((payment) => ['paid', 'succeeded', 'completed'].includes(payment.status)))}</TabsContent>
                  <TabsContent value="pending">{renderPayments(payments.filter((payment) => payment.status === 'pending'))}</TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
