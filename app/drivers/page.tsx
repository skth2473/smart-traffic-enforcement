import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Users, ArrowLeft } from 'lucide-react'
import { getDrivers } from '@/app/actions/enforcement'

export default async function DriversPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  const drivers = await getDrivers()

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
                <h1 className="text-xl font-bold text-foreground">Drivers Database</h1>
                <p className="text-sm text-muted-foreground">Manage driver records</p>
              </div>
            </div>
            <Button className="bg-primary hover:bg-primary/90" disabled>
              <Users className="h-4 w-4 mr-2" />
              Add Driver (Coming Soon)
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {drivers.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="py-12">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">No drivers in database</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {drivers.map((driver) => (
              <Card key={driver.id} className="border-border bg-card hover:bg-card/50 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    {driver.firstName} {driver.lastName}
                  </CardTitle>
                  <CardDescription>
                    License: {driver.licenseNumber}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <p className="text-muted-foreground">Contact</p>
                    <p className="text-foreground">{driver.email || driver.phone || 'N/A'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Violations</p>
                      <p className="text-foreground font-bold">{driver.violationCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Strike Points</p>
                      <p className="text-foreground font-bold">{driver.totalStrikePoints}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      driver.riskLevel === 'low' ? 'bg-green-500/20 text-green-300' :
                      driver.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>
                      {driver.riskLevel?.toUpperCase()} RISK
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
