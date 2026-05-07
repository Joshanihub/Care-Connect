'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { toast } from '@/hooks/use-toast'
import { Search, Book, Phone, Mail, MessageSquare, Video, FileText, LifeBuoy, ExternalLink } from 'lucide-react'

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const faqs = [
    {
      question: 'How do I book an appointment?',
      answer: 'You can book an appointment by navigating to the Appointments section and clicking "Book Appointment". Select your preferred doctor, date, and time slot. You\'ll receive a confirmation email once your appointment is scheduled.'
    },
    {
      question: 'How do I access my medical records?',
      answer: 'Your medical records are available in the Medical Records section. You can view all your visit history, lab results, prescriptions, and imaging reports. You can also download or print your records for personal use.'
    },
    {
      question: 'How do video consultations work?',
      answer: 'Video consultations allow you to meet with your doctor remotely. When it\'s time for your appointment, click "Join Video Call" in the Telemedicine section. Ensure you have a stable internet connection and a working camera/microphone.'
    },
    {
      question: 'How do I refill my prescription?',
      answer: 'Go to the Prescriptions section and find the medication you need refilled. Click "Request Refill" and your pharmacist will process the request. You\'ll be notified when it\'s ready for pickup.'
    },
    {
      question: 'What should I do if I forget my password?',
      answer: 'Click "Forgot Password" on the login page. Enter your email address and we\'ll send you a password reset link. Follow the instructions in the email to create a new password.'
    },
    {
      question: 'How do I update my personal information?',
      answer: 'Navigate to Profile Settings where you can update your contact information, address, and other personal details. Remember to save your changes before leaving the page.'
    }
  ]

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
          <Accordion type="single" collapsible className="w-full">
            {filteredFaqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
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
