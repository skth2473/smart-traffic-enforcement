import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft } from 'lucide-react'
import { getViolations } from '@/app/actions/enforcement'

export default async function ViolationsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  const violations = await getViolations()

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
                <h1 className="text-xl font-bold text-foreground">Violations Log</h1>
                <p className="text-sm text-muted-foreground">Manage traffic violations</p>
              </div>
            </div>
            <Link href="/violations/new">
              <Button className="bg-primary hover:bg-primary/90">
                <AlertTriangle className="h-4 w-4 mr-2" />
                New Violation
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {violations.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="py-12">
              <div className="text-center">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">No violations recorded yet</p>
                <Link href="/violations/new">
                  <Button className="bg-primary hover:bg-primary/90">
                    Create First Violation
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {violations.map((violation) => (
              <Card key={violation.id} className="border-border bg-card hover:bg-card/50 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Violation #{violation.qrCode}</CardTitle>
                      <CardDescription>
                        {new Date(violation.violationDate).toLocaleString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        violation.status === 'pending' ? 'bg-yellow-500/20 text-yellow-300' :
                        violation.status === 'issued' ? 'bg-blue-500/20 text-blue-300' :
                        'bg-green-500/20 text-green-300'
                      }`}>
                        {violation.status?.toUpperCase()}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        violation.severity === 'low' ? 'bg-green-500/20 text-green-300' :
                        violation.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>
                        {violation.severity?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Location</p>
                      <p className="text-foreground font-medium">{violation.location || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Fine Amount</p>
                      <p className="text-foreground font-medium">${violation.fineAmount || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Strike Points</p>
                      <p className="text-foreground font-medium">{violation.strikePoints || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Description</p>
                      <p className="text-foreground font-medium">{violation.description || 'N/A'}</p>
                    </div>
                  </div>
                  {violation.officerNotes && (
                    <div>
                      <p className="text-muted-foreground text-sm">Officer Notes</p>
                      <p className="text-foreground text-sm italic">{violation.officerNotes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
