'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { toast } from '@/hooks/use-toast'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Clock, MessageSquare, Search, Send } from 'lucide-react'

type ChatMessage = {
  role: 'user' | 'assistant' | 'clinician'
  content: string
  timestamp: string
}

type Conversation = {
  id: string
  session_id: string | null
  messages: ChatMessage[] | null
  updated_at: string | null
  created_at: string | null
}

export default function MessagesPage() {
  const { user } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [messageText, setMessageText] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const loadConversations = async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('id, session_id, messages, updated_at, created_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false, nullsFirst: false })

    if (error) {
      toast({ title: 'Messages unavailable', description: error.message, variant: 'destructive' })
    } else {
      const rows = (data ?? []) as Conversation[]
      setConversations(rows)
      setSelectedId((current) => current ?? rows[0]?.id ?? null)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadConversations()
  }, [user])

  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId) ?? null
  const filteredConversations = conversations.filter((conversation) => {
    const last = conversation.messages?.at(-1)?.content ?? ''
    return `${conversation.session_id ?? ''} ${last}`.toLowerCase().includes(query.toLowerCase())
  })

  const sendMessage = async () => {
    if (!user || !messageText.trim() || sending) return
    setSending(true)
    const nextMessage: ChatMessage = {
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date().toISOString(),
    }

    if (!selectedConversation) {
      const { data, error } = await supabase
        .from('ai_conversations')
        .insert({
          user_id: user.id,
          session_id: `conversation-${crypto.randomUUID()}`,
          messages: [nextMessage],
          context: { source: 'messages' },
        })
        .select('id, session_id, messages, updated_at, created_at')
        .single()

      if (error) {
        toast({ title: 'Message not sent', description: error.message, variant: 'destructive' })
      } else {
        setConversations([(data as Conversation), ...conversations])
        setSelectedId(data.id)
        setMessageText('')
      }
      setSending(false)
      return
    }

    const nextMessages = [...(selectedConversation.messages ?? []), nextMessage]
    const { error } = await supabase
      .from('ai_conversations')
      .update({ messages: nextMessages, updated_at: new Date().toISOString() })
      .eq('id', selectedConversation.id)

    if (error) {
      toast({ title: 'Message not sent', description: error.message, variant: 'destructive' })
    } else {
      setConversations((items) =>
        items.map((item) => (item.id === selectedConversation.id ? { ...item, messages: nextMessages } : item)),
      )
      setMessageText('')
    }
    setSending(false)
  }

  return (
    <div className="h-[calc(100vh-80px)] p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Messages</h1>
        <Button
          variant="outline"
          onClick={() => {
            setSelectedId(null)
            setMessageText('')
          }}
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          New Conversation
        </Button>
      </div>

      <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-1">
          <CardHeader>
            <CardTitle>Conversations</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages..." className="pl-9" />
            </div>
          </CardHeader>
          <CardContent className="max-h-[520px] space-y-2 overflow-y-auto">
            {loading && <p className="text-sm text-muted-foreground">Loading conversations...</p>}
            {!loading && filteredConversations.length === 0 && (
              <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                No persisted conversations yet. Send a message to create one.
              </div>
            )}
            {filteredConversations.map((conversation) => {
              const lastMessage = conversation.messages?.at(-1)
              const label = conversation.session_id?.replace('conversation-', 'Conversation ') ?? 'Conversation'
              return (
                <button
                  key={conversation.id}
                  onClick={() => setSelectedId(conversation.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selectedId === conversation.id ? 'border-blue-200 bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-blue-100 text-blue-700">CC</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-medium">{label}</p>
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(conversation.updated_at ?? conversation.created_at ?? Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{lastMessage?.content ?? 'No messages yet'}</p>
                    </div>
                  </div>
                </button>
              )
            })}
          </CardContent>
        </Card>

        <Card className="flex flex-col lg:col-span-2">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-blue-100 text-blue-700">CC</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{selectedConversation?.session_id ?? 'New conversation'}</CardTitle>
                  <p className="text-sm text-muted-foreground">Stored in Supabase AI conversation history</p>
                </div>
              </div>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>

          <CardContent className="flex-1 space-y-4 overflow-y-auto p-4">
            {(selectedConversation?.messages ?? []).length === 0 && (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No messages in this conversation yet.
              </div>
            )}
            {(selectedConversation?.messages ?? []).map((message, index) => (
              <div key={`${message.timestamp}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-lg p-3 ${message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
                  <p className="text-sm">{message.content}</p>
                  <p className={`mt-1 text-xs ${message.role === 'user' ? 'text-blue-100' : 'text-muted-foreground'}`}>
                    {new Date(message.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>

          <CardContent className="border-t p-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Type a message..."
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                className="flex-1"
              />
              <Button size="sm" disabled={!messageText.trim() || sending} onClick={sendMessage}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
