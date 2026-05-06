'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Client, Profile } from '@/types'

interface Props {
  clients: Client[]
  profile: Profile
}

export function ClientsClient({ clients: initialClients, profile }: Props) {
  const [clients, setClients] = useState(initialClients)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [brandColor, setBrandColor] = useState('#2563EB')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const clientLimit = profile.plan === 'free' ? 2 : profile.plan === 'solo' ? 10 : -1
  const canAddMore = clientLimit === -1 || clients.length < clientLimit

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!canAddMore) return
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('clients')
      .insert({ name, industry: industry || null, brand_color: brandColor })
      .select()
      .single()

    if (error) {
      setError(error.message)
    } else {
      setClients(prev => [data as Client, ...prev])
      setName('')
      setIndustry('')
      setBrandColor('#2563EB')
      setShowForm(false)
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this client? Reports will not be deleted.')) return
    await supabase.from('clients').delete().eq('id', id)
    setClients(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className="p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
            <p className="text-gray-500 mt-1">
              {clients.length} of {clientLimit === -1 ? '∞' : clientLimit} clients
            </p>
          </div>
          {canAddMore ? (
            <Button onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Client'}
            </Button>
          ) : (
            <Button asChild variant="outline">
              <a href="/pricing">Upgrade to add more</a>
            </Button>
          )}
        </div>

        {showForm && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <form onSubmit={handleCreate} className="space-y-4">
                <h3 className="font-semibold text-gray-900">New Client</h3>
                {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="client-name">Client name *</Label>
                    <Input
                      id="client-name"
                      placeholder="Acme Corp"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="industry">Industry</Label>
                    <Input
                      id="industry"
                      placeholder="e-commerce, SaaS, local..."
                      value={industry}
                      onChange={e => setIndustry(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="brand-color">Brand color</Label>
                  <div className="flex items-center gap-3">
                    <input
                      id="brand-color"
                      type="color"
                      value={brandColor}
                      onChange={e => setBrandColor(e.target.value)}
                      className="h-10 w-16 rounded border border-gray-300 cursor-pointer"
                    />
                    <Input
                      value={brandColor}
                      onChange={e => setBrandColor(e.target.value)}
                      className="w-32"
                      placeholder="#2563EB"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" loading={loading}>Save client</Button>
                  <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {clients.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg mb-2">No clients yet</p>
            <p className="text-sm">Add your first client to start generating reports</p>
          </div>
        ) : (
          <div className="space-y-3">
            {clients.map(client => (
              <Card key={client.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: client.brand_color }}
                    >
                      {client.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      {client.industry && (
                        <Badge variant="secondary" className="mt-1">{client.industry}</Badge>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(client.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    title="Delete client"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
