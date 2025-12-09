"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface MealLoggerProps {
  onAddMeal: (meal: {
    time: Date
    type: "breakfast" | "lunch" | "dinner" | "snack"
    description: string
    fiberContent: "low" | "medium" | "high"
  }) => void
  recentMeals: any[]
}

export function MealLogger({ onAddMeal, recentMeals }: MealLoggerProps) {
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("breakfast")
  const [description, setDescription] = useState("")
  const [fiberContent, setFiberContent] = useState<"low" | "medium" | "high">("medium")
  const [time, setTime] = useState(new Date().toISOString().slice(0, 16))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim()) return

    onAddMeal({
      type: mealType,
      description: description.trim(),
      fiberContent,
      time: new Date(time),
    })

    setDescription("")
    setFiberContent("medium")
    setTime(new Date().toISOString().slice(0, 16))
  }

  return (
    <Card className="border-blue-200 dark:border-blue-900">
      <CardHeader>
        <CardTitle className="text-blue-600 dark:text-blue-400">Registrar Refeição</CardTitle>
        <CardDescription>Adicione informações sobre sua refeição</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="meal-time">Horário</Label>
            <Input
              id="meal-time"
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="meal-type">Tipo de Refeição</Label>
            <Select value={mealType} onValueChange={(val: any) => setMealType(val)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breakfast">Café da manhã</SelectItem>
                <SelectItem value="lunch">Almoço</SelectItem>
                <SelectItem value="dinner">Jantar</SelectItem>
                <SelectItem value="snack">Lanche</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Descrição da Refeição</Label>
            <Input
              id="description"
              placeholder="Ex: Ovos, arroz, feijão, salada..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="fiber">Conteúdo de Fibra</Label>
            <Select value={fiberContent} onValueChange={(val: any) => setFiberContent(val)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Baixo (pouca fibra)</SelectItem>
                <SelectItem value="medium">Médio (fibra moderada)</SelectItem>
                <SelectItem value="high">Alto (muita fibra)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
            Registrar Refeição
          </Button>
        </form>

        {recentMeals.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <h4 className="font-semibold text-sm mb-3">Últimas refeições</h4>
            <div className="space-y-2">
              {recentMeals
                .slice()
                .reverse()
                .map((meal) => (
                  <div key={meal.id} className="text-xs bg-blue-50 dark:bg-blue-950 p-2 rounded">
                    <p className="font-medium">
                      {new Date(meal.time).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" - "}
                      <span className="capitalize">{meal.type}</span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 truncate">{meal.description}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
