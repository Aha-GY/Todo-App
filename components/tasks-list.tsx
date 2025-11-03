"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { CreateTaskForm } from "@/components/create-task-form"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

interface TasksResponse {
  items: Task[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function TasksList() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const pageSize = 10

  const queryParams = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    ...(search && { q: search }),
  })

  const { data, error, isLoading, mutate } = useSWR<TasksResponse>(`/api/tasks?${queryParams}`, fetcher)

  const handleToggle = useCallback(
    async (taskId: string) => {
      try {
        const response = await fetch(`/api/tasks/${taskId}`, {
          method: "PATCH",
          credentials: "include", // Added to send session cookie with request
        })
        if (response.ok) {
          mutate()
        }
      } catch (err) {
        console.error("Failed to toggle task:", err)
      }
    },
    [mutate],
  )

  const handleTaskCreated = useCallback(() => {
    setPage(1)
    setSearch("")
    mutate()
  }, [mutate])

  const handleSearch = useCallback((value: string) => {
    setSearch(value)
    setPage(1)
  }, [])

  if (error) {
    return (
      <Card className="p-6 text-center">
        <p className="text-destructive">Failed to load tasks</p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <CreateTaskForm onTaskCreated={handleTaskCreated} />

      <Card className="p-4 border border-border">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </Card>

      <div className="space-y-2">
        {isLoading ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading tasks...</p>
          </Card>
        ) : data?.items && data.items.length > 0 ? (
          <>
            {data.items.map((task) => (
              <Card key={task.id} className="p-4 border border-border hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => handleToggle(task.id)}
                    className="h-5 w-5"
                  />
                  <span
                    className={`flex-1 text-sm ${task.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                  >
                    {task.title}
                  </span>
                </div>
              </Card>
            ))}

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {data.page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.min(data.totalPages, page + 1))}
                  disabled={page === data.totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">
              {search ? "No tasks found matching your search." : "No tasks yet. Create one to get started!"}
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
