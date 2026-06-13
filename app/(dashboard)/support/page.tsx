'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { toast } from '@/hooks/use-toast'
import { Search, Book, Phone, Mail, MessageSquare, Video, FileText, LifeBuoy, ExternalLink, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  is_published: boolean
  created_at: string
}

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const loadFAQs = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('help_faqs')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false })

        if (error) throw error
        
        setFaqs((data || []) as FAQ[])
      } catch (error) {
        console.error('Failed to load FAQs:', error)
        toast({ 
          title: 'Help content unavailable', 
          description: 'Could not load help articles',
          variant: 'destructive' 
        })
        
        // Fallback to empty state
        setFaqs([])
      } finally {
        setLoading(false)
      }
    }

    loadFAQs()
  }, [supabase])

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Help Center</h1>
        <p className="text-muted-foreground">Find answers to common questions and get support</p>
      </div>

      {/* Search */}
      <div className="max-w-md mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search for help..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => toast({ title: 'User Guide', description: 'Opening user guide documentation...' })}>
          <CardContent className="p-6 text-center">
            <Book className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">User Guide</h3>
            <p className="text-sm text-muted-foreground">Learn how to use CareConnect</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => toast({ title: 'Video Tutorials', description: 'Opening video tutorial library...' })}>
          <CardContent className="p-6 text-center">
            <Video className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Video Tutorials</h3>
            <p className="text-sm text-muted-foreground">Watch step-by-step guides</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => toast({ title: 'Documentation', description: 'Opening technical documentation...' })}>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Documentation</h3>
            <p className="text-sm text-muted-foreground">Technical documentation</p>
          </CardContent>
        </Card>
      </div>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-3/4 bg-muted rounded animate-pulse"></div>
                  <div className="h-3 w-full bg-muted rounded animate-pulse"></div>
                  <div className="h-3 w-2/3 bg-muted rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : faqs.length === 0 ? (
            <div className="text-center py-8">
              <LifeBuoy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No help articles available</p>
              <p className="text-xs text-muted-foreground mt-1">Help content will be added by administrators</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {filteredFaqs.map((faq) => (
                <AccordionItem key={faq.id} value={`item-${faq.id}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
            </Accordion>
          )}
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Support</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-4 p-4 border rounded-lg">
              <div className="bg-blue-100 p-3 rounded-full">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Phone Support</p>
                <p className="text-sm text-muted-foreground">1-800-CARE-HELP</p>
                <p className="text-xs text-muted-foreground">Mon-Fri 8AM-8PM EST</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 border rounded-lg">
              <div className="bg-green-100 p-3 rounded-full">
                <Mail className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium">Email Support</p>
                <p className="text-sm text-muted-foreground">support@careconnect.com</p>
                <p className="text-xs text-muted-foreground">24-48 hour response</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 border rounded-lg">
              <div className="bg-purple-100 p-3 rounded-full">
                <MessageSquare className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium">Live Chat</p>
                <p className="text-sm text-muted-foreground">Available now</p>
                <p className="text-xs text-muted-foreground">Typical wait: 2 min</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="bg-red-100 p-3 rounded-full">
              <LifeBuoy className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="font-semibold text-red-900">Medical Emergency?</h3>
              <p className="text-sm text-red-700">
                If you are experiencing a medical emergency, please call 911 immediately. 
                Do not use this platform for emergency care.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
