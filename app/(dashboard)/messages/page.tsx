'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from '@/hooks/use-toast'
import { Search, Send, Paperclip, Phone, Video, MoreVertical, Clock } from 'lucide-react'

export default function MessagesPage() {
  const [selectedChat, setSelectedChat] = useState(1)
  const [messageText, setMessageText] = useState('')
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'Dr. Sarah Johnson', content: 'Hello! I wanted to follow up on your recent visit.', time: '10:00 AM', type: 'received' },
    { id: 2, sender: 'You', content: 'Hi Dr. Johnson, thank you for reaching out. I have been feeling much better.', time: '10:05 AM', type: 'sent' },
    { id: 3, sender: 'Dr. Sarah Johnson', content: 'That\'s great to hear! Your test results look good. Let me know if you have any questions.', time: '10:30 AM', type: 'received' },
  ])

  const sendMessage = () => {
    if (!messageText.trim()) return
    setChatMessages([...chatMessages, { id: Date.now(), sender: 'You', content: messageText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), type: 'sent' }])
    setMessageText('')
    toast({ title: 'Message Sent', description: 'Your message has been delivered.' })
  }

  const conversations = [
    { id: 1, name: 'Dr. Sarah Johnson', role: 'Doctor', lastMessage: 'Your test results look good. Let me know if you have any questions.', time: '10:30 AM', unread: 2, online: true },
    { id: 2, name: 'Dr. Michael Chen', role: 'Doctor', lastMessage: 'Please remember to take your medication as prescribed.', time: '9:15 AM', unread: 0, online: false },
    { id: 3, name: 'Nurse Williams', role: 'Nurse', lastMessage: 'Your appointment is confirmed for tomorrow at 2 PM.', time: 'Yesterday', unread: 0, online: true },
    { id: 4, name: 'Lab Services', role: 'Lab', lastMessage: 'Your blood work results are ready for review.', time: 'Yesterday', unread: 1, online: false },
    { id: 5, name: 'Pharmacy', role: 'Pharmacy', lastMessage: 'Your prescription refill is ready for pickup.', time: 'May 5', unread: 0, online: false },
  ]

  const messages = [
    { id: 1, sender: 'Dr. Sarah Johnson', content: 'Hello! I wanted to follow up on your recent visit.', time: '10:00 AM', type: 'received' },
    { id: 2, sender: 'You', content: 'Hi Dr. Johnson, thank you for reaching out. I have been feeling much better.', time: '10:05 AM', type: 'sent' },
    { id: 3, sender: 'Dr. Sarah Johnson', content: 'That\'s great to hear! Your test results look good. Let me know if you have any questions.', time: '10:30 AM', type: 'received' },
  ]

  const selectedConversation = conversations.find(c => c.id === selectedChat)

  return (
    <div className="p-6 h-[calc(100vh-80px)]">
      <h1 className="text-3xl font-bold mb-6">Messages</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Conversations List */}
        <Card className="lg:col-span-1 overflow-hidden">
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search messages..." className="pl-9" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 overflow-y-auto max-h-[500px]">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setSelectedChat(conversation.id)}
                className={`w-full p-3 rounded-lg text-left transition-colors ${
                  selectedChat === conversation.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                } border`}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {conversation.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`font-medium truncate ${conversation.unread > 0 ? 'text-blue-900' : ''}`}>
                        {conversation.name}
                      </p>
                      <span className="text-xs text-muted-foreground">{conversation.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{conversation.role}</p>
                    <p className={`text-sm truncate ${conversation.unread > 0 ? 'font-medium text-blue-900' : 'text-muted-foreground'}`}>
                      {conversation.lastMessage}
                    </p>
                  </div>
                  {conversation.unread > 0 && (
                    <div className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {conversation.unread}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-2 flex flex-col">
          {selectedConversation && (
            <>
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {selectedConversation.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{selectedConversation.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{selectedConversation.online ? 'Online' : 'Offline'}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="ghost" onClick={() => toast({ title: 'Audio Call', description: 'Starting audio call...' })}>
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toast({ title: 'Video Call', description: 'Starting video call...' })}>
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toast({ title: 'Options', description: 'Conversation options menu.' })}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 overflow-y-auto space-y-4 p-4">
                {chatMessages.map((message) => (
                  <div key={message.id} className={`flex ${message.type === 'sent' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-lg ${
                      message.type === 'sent' ? 'bg-blue-600 text-white' : 'bg-gray-100'
                    }`}>
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-1 ${message.type === 'sent' ? 'text-blue-100' : 'text-muted-foreground'}`}>
                        {message.time}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>

              <CardContent className="border-t p-4">
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="ghost" onClick={() => toast({ title: 'Attach File', description: 'File upload dialog opened.' })}>
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Input 
                    placeholder="Type a message..." 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1"
                  />
                  <Button size="sm" disabled={!messageText.trim()} onClick={sendMessage}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
