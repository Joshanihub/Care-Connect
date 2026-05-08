'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, type Variants } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from '@/hooks/use-toast'
import { useAuth } from '@/contexts/auth-context'
import { 
  Stethoscope, 
  Users, 
  Calendar, 
  Shield, 
  Star, 
  ArrowRight, 
  CheckCircle, 
  Heart, 
  Brain, 
  Activity,
  Zap,
  Lock,
  Globe,
  UserCircle,
  ChevronDown,
  Settings
} from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const { user, profile, loading, signOut } = useAuth()
  
  // Get dashboard path for authenticated users
  const getDashboardPath = () => {
    if (!profile) return '/patient'
    return profile.role === 'patient' ? '/patient' : 
           profile.role === 'doctor' ? '/doctor' : 
           profile.role === 'admin' || profile.role === 'superadmin' ? '/admin' : 
           '/dashboard'
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      toast({ title: 'Signed out', description: 'See you again soon!' })
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to sign out', variant: 'destructive' })
    }
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Stethoscope className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">CareConnect</span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">How it Works</Link>
            <Link href="#security" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Security</Link>
          </div>
          <div className="flex items-center gap-4">
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 animate-pulse flex items-center justify-center">
                  <div className="h-4 w-4 bg-gray-400 dark:bg-gray-500 rounded-full animate-pulse"></div>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">Loading...</span>
              </div>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.first_name || 'User'} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">
                        {profile?.first_name} {profile?.last_name}
                      </p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={getDashboardPath()} className="flex items-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors">
                      <UserCircle className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors">
                      <UserCircle className="h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground transition-colors">
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600 cursor-pointer hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20 transition-colors" onClick={handleSignOut}>
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
                <Link href="/register">
                  <Button size="sm" className="rounded-full px-6">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_50%_50%,var(--color-primary)_0%,transparent_100%)] opacity-[0.03]" />
        <div className="container mx-auto px-4">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="text-center"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm font-medium text-primary">
              <Zap className="h-4 w-4" />
              <span>Next-Gen Healthcare Management</span>
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="mt-8 text-5xl font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
              Healthcare, <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">Finally Intelligent.</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="mx-auto mt-8 max-w-2xl text-xl text-muted-foreground sm:text-2xl">
              CareConnect connects patients, doctors, and clinics in a seamless AI-powered ecosystem. 
              Designed for clinical precision and patient comfort.
            </motion.p>
            
            <motion.div variants={itemVariants} className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="h-14 rounded-full px-10 text-lg shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg" 
                className="h-14 rounded-full px-10 text-lg transition-all hover:bg-muted"
                onClick={() => toast({ title: 'Experience the Future', description: 'Interactive demo is initializing...' })}
              >
                Watch Product Tour
              </Button>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-16 grid grid-cols-2 gap-4 text-sm font-medium text-muted-foreground sm:flex sm:justify-center sm:gap-12">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-accent" />
                <span>HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-accent" />
                <span>Enterprise Security</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-accent" />
                <span>Global Standards</span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-20 relative mx-auto max-w-6xl"
          >
            <div className="glass-card rounded-3xl p-4 overflow-hidden">
              <div className="aspect-[16/9] w-full rounded-2xl bg-gradient-to-br from-muted/50 to-muted flex items-center justify-center relative group overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay group-hover:scale-105 transition-transform duration-700" />
                <div className="relative z-10 text-center">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 backdrop-blur-xl border border-primary/20 text-primary animate-pulse">
                    <Activity className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-bold">Interactive Platform Preview</h3>
                  <p className="mt-2 text-muted-foreground">See how CareConnect automates clinical workflows</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-20 text-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Built for the Next Decade</h2>
            <p className="mt-4 text-xl text-muted-foreground">Every feature is engineered for clinical accuracy and ease of use.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <FeatureCard 
              icon={<Brain className="h-8 w-8" />}
              title="AI Clinical Insights"
              description="Intelligent symptom triage and predictive diagnostics powered by specialized medical AI models."
              delay={0.1}
            />
            <FeatureCard 
              icon={<Users className="h-8 w-8" />}
              title="HD Telemedicine"
              description="Zero-latency video consultations with integrated vital sign monitoring and instant charting."
              delay={0.2}
            />
            <FeatureCard 
              icon={<Calendar className="h-8 w-8" />}
              title="Smart Scheduling"
              description="Self-optimizing calendars that reduce patient wait times by 40% using machine learning."
              delay={0.3}
            />
            <FeatureCard 
              icon={<Heart className="h-8 w-8" />}
              title="Unified Patient Records"
              description="A single source of truth for patient history, accessible across the entire care network securely."
              delay={0.4}
            />
            <FeatureCard 
              icon={<Activity className="h-8 w-8" />}
              title="Real-time Analytics"
              description="Deep visibility into clinical outcomes and operational performance with executive dashboards."
              delay={0.5}
            />
            <FeatureCard 
              icon={<Shield className="h-8 w-8" />}
              title="Advanced Compliance"
              description="Multi-layered encryption and RLS-backed isolation ensuring 100% HIPAA and GDPR compliance."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="container mx-auto px-4 relative z-10">
          <div className="glass-card flex flex-col items-center justify-center rounded-[3rem] bg-primary/5 p-12 text-center border-primary/20 lg:p-24">
            <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Ready to redefine <br />
              <span className="text-primary">your clinical experience?</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
              Join thousands of healthcare professionals who trust CareConnect to power their daily operations.
            </p>
            <div className="mt-12 flex flex-col items-center gap-6 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="h-14 rounded-full px-12 text-lg shadow-xl shadow-primary/30">
                  Join CareConnect Today
                </Button>
              </Link>
              <div className="flex -space-x-4">
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-12 w-12 rounded-full border-4 border-background bg-muted overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="user" />
                  </div>
                ))}
                <div className="flex h-12 items-center justify-center rounded-full bg-muted px-4 text-xs font-bold border-4 border-background">
                  +1.2k Providers
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold">CareConnect</span>
            </div>
            <p className="text-sm text-muted-foreground">© 2026 CareConnect Inc. Built with clinical precision.</p>
            <div className="flex items-center gap-6">
              <Link href="#" className="text-xs text-muted-foreground hover:text-primary">Privacy Policy</Link>
              <Link href="#" className="text-xs text-muted-foreground hover:text-primary">Terms of Service</Link>
              <Link href="#" className="text-xs text-muted-foreground hover:text-primary">HIPAA Statement</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
    >
      <Card className="h-full border-none bg-muted/50 transition-all hover:bg-muted hover:shadow-lg hover:-translate-y-1">
        <CardContent className="p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-background text-primary shadow-sm">
            {icon}
          </div>
          <h3 className="mb-3 text-xl font-bold">{title}</h3>
          <p className="text-muted-foreground leading-relaxed">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

