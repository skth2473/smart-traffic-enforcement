'use client'

import { useState } from 'react'
import { redirect, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { createViolation, searchDrivers, searchVehicles } from '@/app/actions/enforcement'

export default function NewViolationPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [driverSearch, setDriverSearch] = useState('')
  const [vehicleSearch, setVehicleSearch] = useState('')
  const [drivers, setDrivers] = useState<any[]>([])
  const [vehicles, setVehicles] = useState<any[]>([])
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    location: '',
    violationDate: new Date().toISOString().split('T')[0],
    description: '',
    fineAmount: '',
    strikePoints: '',
    severity: 'medium',
    officerNotes: '',
    categoryId: '',
  })

  const handleDriverSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setDriverSearch(query)
    if (query.length > 2) {
      try {
        const results = await searchDrivers(query)
        setDrivers(results)
      } catch (err) {
        console.error('Search failed:', err)
      }
    } else {
      setDrivers([])
    }
  }

  const handleVehicleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setVehicleSearch(query)
    if (query.length > 2) {
      try {
        const results = await searchVehicles(query)
        setVehicles(results)
      } catch (err) {
        console.error('Search failed:', err)
      }
    } else {
      setVehicles([])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!selectedDriver || !selectedVehicle || !formData.categoryId) {
      setError('Please select driver, vehicle, and violation category')
      return
    }

    setIsLoading(true)
    try {
      await createViolation({
        driverId: selectedDriver,
        vehicleId: selectedVehicle,
        categoryId: formData.categoryId,
        violationDate: formData.violationDate,
        location: formData.location,
        description: formData.description,
        fineAmount: formData.fineAmount ? parseInt(formData.fineAmount) : undefined,
        strikePoints: formData.strikePoints ? parseInt(formData.strikePoints) : undefined,
        severity: formData.severity,
        officerNotes: formData.officerNotes,
      })
      router.push('/violations')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to create violation')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <Link href="/violations">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-foreground">Issue New Violation</h1>
              <p className="text-sm text-muted-foreground">Record a traffic violation</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/50 text-destructive text-sm">
                  {error}
                </div>
              )}

              {/* Driver Selection */}
              <div className="space-y-2">
                <Label htmlFor="driver" className="text-foreground">
                  Driver *
                </Label>
                <Input
                  id="driver"
                  type="text"
                  placeholder="Search driver by name or license number"
                  value={driverSearch}
                  onChange={handleDriverSearch}
                  className="border-border bg-input text-foreground"
                />
                {drivers.length > 0 && (
                  <div className="border border-border rounded-lg max-h-48 overflow-y-auto bg-input">
                    {drivers.map((driver) => (
                      <button
                        key={driver.id}
                        type="button"
                        onClick={() => {
                          setSelectedDriver(driver.id)
                          setDriverSearch(`${driver.firstName} ${driver.lastName}`)
                          setDrivers([])
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-card/50 border-b border-border last:border-b-0 text-foreground transition-colors"
                      >
                        <p className="font-medium">
                          {driver.firstName} {driver.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          License: {driver.licenseNumber}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
                {selectedDriver && (
                  <p className="text-xs text-green-400">Driver selected ✓</p>
                )}
              </div>

              {/* Vehicle Selection */}
              <div className="space-y-2">
                <Label htmlFor="vehicle" className="text-foreground">
                  Vehicle *
                </Label>
                <Input
                  id="vehicle"
                  type="text"
                  placeholder="Search vehicle by license plate or make/model"
                  value={vehicleSearch}
                  onChange={handleVehicleSearch}
                  className="border-border bg-input text-foreground"
                />
                {vehicles.length > 0 && (
                  <div className="border border-border rounded-lg max-h-48 overflow-y-auto bg-input">
                    {vehicles.map((vehicle) => (
                      <button
                        key={vehicle.id}
                        type="button"
                        onClick={() => {
                          setSelectedVehicle(vehicle.id)
                          setVehicleSearch(`${vehicle.licensePlate}`)
                          setVehicles([])
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-card/50 border-b border-border last:border-b-0 text-foreground transition-colors"
                      >
                        <p className="font-medium">
                          {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {vehicle.color} • {vehicle.year}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
                {selectedVehicle && (
                  <p className="text-xs text-green-400">Vehicle selected ✓</p>
                )}
              </div>

              {/* Violation Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-foreground">
                  Violation Category *
                </Label>
                <Input
                  id="category"
                  type="text"
                  placeholder="Enter violation category or code"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="border-border bg-input text-foreground"
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location" className="text-foreground">
                  Location
                </Label>
                <Input
                  id="location"
                  type="text"
                  placeholder="Intersection or street address"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="border-border bg-input text-foreground"
                />
              </div>

              {/* Violation Date */}
              <div className="space-y-2">
                <Label htmlFor="date" className="text-foreground">
                  Violation Date
                </Label>
                <Input
                  id="date"
                  type="datetime-local"
                  value={formData.violationDate}
                  onChange={(e) => setFormData({ ...formData, violationDate: e.target.value })}
                  className="border-border bg-input text-foreground"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-foreground">
                  Description
                </Label>
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Describe the violation..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border bg-input text-foreground resize-none"
                />
              </div>

              {/* Fine Amount */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fine" className="text-foreground">
                    Fine Amount ($)
                  </Label>
                  <Input
                    id="fine"
                    type="number"
                    placeholder="0"
                    value={formData.fineAmount}
                    onChange={(e) => setFormData({ ...formData, fineAmount: e.target.value })}
                    className="border-border bg-input text-foreground"
                  />
                </div>

                {/* Strike Points */}
                <div className="space-y-2">
                  <Label htmlFor="points" className="text-foreground">
                    Strike Points
                  </Label>
                  <Input
                    id="points"
                    type="number"
                    placeholder="0"
                    value={formData.strikePoints}
                    onChange={(e) => setFormData({ ...formData, strikePoints: e.target.value })}
                    className="border-border bg-input text-foreground"
                  />
                </div>
              </div>

              {/* Severity */}
              <div className="space-y-2">
                <Label htmlFor="severity" className="text-foreground">
                  Severity
                </Label>
                <select
                  id="severity"
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border bg-input text-foreground"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {/* Officer Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-foreground">
                  Officer Notes
                </Label>
                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Additional notes..."
                  value={formData.officerNotes}
                  onChange={(e) => setFormData({ ...formData, officerNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border bg-input text-foreground resize-none"
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  {isLoading ? 'Creating...' : 'Create Violation'}
                </Button>
                <Link href="/violations" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
