"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Plus } from "lucide-react"

interface CreateTaskFormProps {
  onTaskCreated: () => void
}

export function CreateTaskForm({ onTaskCreated }: CreateTaskFormProps) {
  const [title, setTitle] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Task title cannot be empty")
      return
    }

    if (title.length > 200) {
      setError("Task title must be 200 characters or less")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to create task")
      }

      setTitle("")
      onTaskCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6 border border-border">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            disabled={loading}
            className="flex-1"
          />
          <Button type="submit" disabled={loading || !title.trim()} size="lg">
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {title && <p className="text-xs text-muted-foreground">{title.length}/200 characters</p>}
      </form>
    </Card>
  )
}
