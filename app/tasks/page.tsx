import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { UserMenu } from "@/components/user-menu"
import { TasksList } from "@/components/tasks-list"

export default async function TasksPage() {
  const session = await getSession()
  if (!session?.email) {
    redirect("/login")
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Todo App</h1>
          <UserMenu email={session.email} />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <TasksList />
      </div>
    </main>
  )
}
