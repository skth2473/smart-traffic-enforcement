import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Car, ArrowLeft } from 'lucide-react'
import { getVehicles } from '@/app/actions/enforcement'

export default async function VehiclesPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  const vehicles = await getVehicles()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-foreground">Vehicles Database</h1>
                <p className="text-sm text-muted-foreground">Track registered vehicles</p>
              </div>
            </div>
            <Button className="bg-primary hover:bg-primary/90" disabled>
              <Car className="h-4 w-4 mr-2" />
              Add Vehicle (Coming Soon)
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {vehicles.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="py-12">
              <div className="text-center">
                <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">No vehicles in database</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <Card key={vehicle.id} className="border-border bg-card hover:bg-card/50 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    {vehicle.make} {vehicle.model}
                  </CardTitle>
                  <CardDescription>
                    {vehicle.licensePlate} • {vehicle.year || 'Year N/A'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <p className="text-muted-foreground">Color</p>
                    <p className="text-foreground capitalize">{vehicle.color || 'Unknown'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Violations</p>
                      <p className="text-foreground font-bold">{vehicle.violationCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Strike Points</p>
                      <p className="text-foreground font-bold">{vehicle.totalStrikePoints}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      vehicle.riskLevel === 'low' ? 'bg-green-500/20 text-green-300' :
                      vehicle.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {vehicle.riskLevel?.toUpperCase()} RISK
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
