import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function HomePage() {
  const session = await getSession()

  // If user is logged in, redirect to tasks
  if (session?.email) {
    redirect("/tasks")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Todo App</h1>
          <Link href="/login">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="text-center max-w-2xl">
          <h2 className="text-5xl font-bold text-foreground mb-4">Manage Your Tasks</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Stay organized and productive with our simple and intuitive Todo App. Create, track, and complete your tasks
            effortlessly.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link href="/login?mode=signup">
              <Button variant="outline" size="lg">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
