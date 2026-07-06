'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Shield, Copy, Check } from 'lucide-react'
import { useState } from 'react'

const dummyUsers = [
  {
    role: 'RTO Officer',
    name: 'Rajesh Kumar',
    email: 'rto.officer@traffic.gov',
    password: 'RTO@123456',
    description: 'Regional Transport Office Officer - Can view and manage vehicle registrations',
    badge: 'RTO001',
  },
  {
    role: 'Police Hawaldaar',
    name: 'Harjinder Singh',
    email: 'hawaldaar.singh@police.gov',
    password: 'Police@123456',
    description: 'Police Constable - Issues strike points and violations on field',
    badge: 'TP0042',
  },
  {
    role: 'Police Inspector',
    name: 'Dr. Vikram Verma',
    email: 'inspector.verma@police.gov',
    password: 'Inspector@123456',
    description: 'Police Inspector - Reviews and approves violations, manages enforcement',
    badge: 'PI0015',
  },
  {
    role: 'Police Commissioner',
    name: 'Suresh Sharma',
    email: 'head.sharma@police.gov',
    password: 'Commissioner@123456',
    description: 'Police Head/Commissioner - Approves high-value strikes and sets policies',
    badge: 'PC0001',
  },
  {
    role: 'Data Analyst',
    name: 'Amit Patel',
    email: 'viewer.patel@traffic.gov',
    password: 'Viewer@123456',
    description: 'Data Analyst - View-only access to analytics and reports',
    badge: 'DA0089',
  },
]

export default function DemoPage() {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  const copyToClipboard = (text: string, email: string) => {
    navigator.clipboard.writeText(text)
    setCopiedEmail(email)
    setTimeout(() => setCopiedEmail(null), 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary p-2">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">TrafficShield AI</h1>
                <p className="text-sm text-muted-foreground">Demo User Credentials</p>
              </div>
            </div>
            <Link href="/sign-in">
              <Button className="bg-primary hover:bg-primary/90">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Demo User Accounts</h2>
          <p className="text-muted-foreground">
            Below are 5 pre-configured user accounts with different roles. Click the email or password to copy to clipboard, then use them to sign in.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {dummyUsers.map((user) => (
            <Card key={user.email} className="border-border bg-card hover:bg-card/50 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl text-foreground">{user.name}</CardTitle>
                    <CardDescription className="text-base mt-1">{user.role}</CardDescription>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded text-sm font-medium">
                      {user.badge}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{user.description}</p>

                <div className="space-y-3">
                  {/* Email */}
                  <div className="flex items-center justify-between bg-background rounded p-3 border border-border">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Email</p>
                      <p className="text-sm font-mono text-foreground">{user.email}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(user.email, user.email)}
                      className="p-2 hover:bg-card rounded transition-colors"
                      title="Copy email"
                    >
                      {copiedEmail === user.email ? (
                        <Check className="h-4 w-4 text-accent" />
                      ) : (
                        <Copy className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  </div>

                  {/* Password */}
                  <div className="flex items-center justify-between bg-background rounded p-3 border border-border">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Password</p>
                      <p className="text-sm font-mono text-foreground">{user.password}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(user.password, `pwd_${user.email}`)}
                      className="p-2 hover:bg-card rounded transition-colors"
                      title="Copy password"
                    >
                      {copiedEmail === `pwd_${user.email}` ? (
                        <Check className="h-4 w-4 text-accent" />
                      ) : (
                        <Copy className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <Link href="/sign-in">
                    <Button className="w-full bg-primary hover:bg-primary/90">
                      Sign In as {user.name.split(' ')[0]}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Box */}
        <Card className="mt-8 border-border bg-card/50">
          <CardHeader>
            <CardTitle className="text-foreground">How to Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Select any user account above and copy their email and password</p>
            <p>2. Click &quot;Sign In as [Name]&quot; or go to the Sign In page</p>
            <p>3. Paste the email and password into the login form</p>
            <p>4. You&apos;ll be directed to the dashboard with role-appropriate access</p>
            <p>5. Each role has different capabilities and views</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
