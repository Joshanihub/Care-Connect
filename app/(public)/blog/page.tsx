import { Metadata } from 'next'
import { Calendar, User, Clock, ArrowRight, Heart, Brain, Shield } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Blog - CareConnect',
  description: 'Insights, updates, and thought leadership on healthcare technology, telemedicine, and digital health.',
}

export default function BlogPage() {
  const featuredPost = {
    title: 'The Future of Telemedicine: Trends Shaping Healthcare in 2024',
    excerpt: 'Explore how AI, remote monitoring, and virtual care are revolutionizing patient-provider interactions and improving healthcare accessibility.',
    author: 'Dr. Sarah Chen',
    date: '2024-01-15',
    readTime: '8 min read',
    category: 'Telemedicine',
    image: '/blog/telemedicine-future.jpg',
    featured: true
  }

  const posts = [
    {
      title: 'HIPAA Compliance in the Digital Age: What Healthcare Providers Need to Know',
      excerpt: 'Understanding and implementing HIPAA requirements for modern healthcare technology platforms and telehealth services.',
      author: 'Michael Rodriguez',
      date: '2024-01-12',
      readTime: '6 min read',
      category: 'Compliance',
      icon: Shield
    },
    {
      title: 'AI in Healthcare: Transforming Patient Care with Intelligent Systems',
      excerpt: 'How artificial intelligence is improving diagnostic accuracy, treatment planning, and patient outcomes in modern healthcare.',
      author: 'Emily Watson',
      date: '2024-01-10',
      readTime: '10 min read',
      category: 'Innovation',
      icon: Brain
    },
    {
      title: 'Patient Engagement Strategies for the Digital Healthcare Era',
      excerpt: 'Effective strategies to keep patients engaged in their care journey using digital tools and personalized communication.',
      author: 'Dr. James Liu',
      date: '2024-01-08',
      readTime: '7 min read',
      category: 'Patient Care',
      icon: Heart
 },
    {
      title: 'Implementing Electronic Health Records: Best Practices and Common Pitfalls',
      excerpt: 'A comprehensive guide to successfully transitioning to digital health records while maintaining workflow efficiency.',
      author: 'Sarah Thompson',
      date: '2024-01-05',
      readTime: '9 min read',
      category: 'Technology',
      icon: Shield
    },
    {
      title: 'The Role of Data Analytics in Modern Healthcare Management',
      excerpt: 'How healthcare organizations are leveraging data analytics to improve patient outcomes and operational efficiency.',
      author: 'David Park',
      date: '2024-01-03',
      readTime: '5 min read',
      category: 'Analytics',
      icon: Brain
    },
    {
      title: 'Cybersecurity in Healthcare: Protecting Patient Data in 2024',
      excerpt: 'Essential security measures and best practices for protecting sensitive healthcare information from cyber threats.',
      author: 'Alex Chen',
      date: '2024-01-01',
      readTime: '8 min read',
      category: 'Security',
      icon: Shield
    }
  ]

  const categories = [
    { name: 'All Posts', count: 24 },
    { name: 'Telemedicine', count: 8 },
    { name: 'Innovation', count: 6 },
    { name: 'Compliance', count: 4 },
    { name: 'Patient Care', count: 3 },
    { name: 'Technology', count: 3 }
  ]

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            CareConnect Blog
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Insights, innovations, and industry updates from the forefront of healthcare technology.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-4">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Featured Post */}
            <div className="mb-12">
              <div className="p-8 rounded-2xl border bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                    Featured
                  </span>
                  <span className="text-sm text-muted-foreground">{featuredPost.category}</span>
                </div>
                <h2 className="text-3xl font-bold mb-4">{featuredPost.title}</h2>
                <p className="text-lg text-muted-foreground mb-6">{featuredPost.excerpt}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {featuredPost.author}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {featuredPost.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {featuredPost.readTime}
                    </div>
                  </div>
                  <button className="flex items-center gap-2 text-primary hover:underline">
                    Read More
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Posts */}
            <div>
              <h2 className="text-2xl font-bold mb-8">Recent Posts</h2>
              <div className="grid gap-8">
                {posts.map((post) => {
                  const Icon = post.icon
                  return (
                    <article key={post.title} className="p-6 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex gap-6">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm text-primary font-medium">{post.category}</span>
                            <span className="text-sm text-muted-foreground">•</span>
                            <span className="text-sm text-muted-foreground">{post.date}</span>
                          </div>
                          <h3 className="text-xl font-semibold mb-2">{post.title}</h3>
                          <p className="text-muted-foreground mb-4">{post.excerpt}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                {post.author}
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                {post.readTime}
                              </div>
                            </div>
                            <button className="flex items-center gap-2 text-primary hover:underline text-sm">
                              Read More
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Categories */}
            <div className="p-6 rounded-lg border mb-8">
              <h3 className="text-lg font-semibold mb-4">Categories</h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.name}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <span className="text-sm font-medium">{category.name}</span>
                    <span className="text-sm text-muted-foreground">{category.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div className="p-6 rounded-lg border bg-gradient-to-br from-primary/5 to-accent/5">
              <h3 className="text-lg font-semibold mb-2">Stay Updated</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Get the latest insights on healthcare technology delivered to your inbox.
              </p>
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <button className="px-8 py-3 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors rounded-lg">
            Load More Posts
          </button>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
