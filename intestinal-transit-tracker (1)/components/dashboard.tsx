"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MealLogger } from "./meal-logger"
import { BowelMovementLogger } from "./bowel-movement-logger"
import { AnalysisPanel } from "./analysis-panel"
import { HealthIndicators } from "./health-indicators"
import { CurrentStatus } from "./current-status"
import { ThemeToggle } from "./theme-toggle"
import { Droplet } from "lucide-react"
import { PersonalProfile } from "./personal-profile"

interface Meal {
  id: string
  time: Date
  type: "breakfast" | "lunch" | "dinner" | "snack"
  description: string
  fiberContent: "low" | "medium" | "high"
}

interface BowelMovement {
  id: string
  time: Date
  consistency: "hard" | "normal" | "soft" | "loose"
  notes: string
}

export function Dashboard() {
  const [meals, setMeals] = useState<Meal[]>([])
  const [bowelMovements, setBowelMovements] = useState<BowelMovement[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const theme = localStorage.getItem("theme")
    if (theme === "dark") {
      document.documentElement.classList.add("dark")
    } else if (!theme) {
      // Check system preference
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        document.documentElement.classList.add("dark")
      }
    }
  }, [])

  // Carregar dados do localStorage
  useEffect(() => {
    const savedMeals = localStorage.getItem("meals")
    const savedBowelMovements = localStorage.getItem("bowelMovements")

    if (savedMeals) {
      const parsedMeals = JSON.parse(savedMeals).map((m: any) => ({
        ...m,
        time: new Date(m.time),
      }))
      setMeals(parsedMeals)
    }

    if (savedBowelMovements) {
      const parsedMovements = JSON.parse(savedBowelMovements).map((m: any) => ({
        ...m,
        time: new Date(m.time),
      }))
      setBowelMovements(parsedMovements)
    }
  }, [])

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem("meals", JSON.stringify(meals))
  }, [meals])

  useEffect(() => {
    localStorage.setItem("bowelMovements", JSON.stringify(bowelMovements))
  }, [bowelMovements])

  const addMeal = (meal: Omit<Meal, "id">) => {
    setMeals([...meals, { ...meal, id: Date.now().toString() }])
  }

  const addBowelMovement = (movement: Omit<BowelMovement, "id">) => {
    setBowelMovements([...bowelMovements, { ...movement, id: Date.now().toString() }])
  }

  const clearAllData = () => {
    if (confirm("Deseja realmente limpar todos os dados? Esta ação não pode ser desfeita.")) {
      setMeals([])
      setBowelMovements([])
      localStorage.removeItem("meals")
      localStorage.removeItem("bowelMovements")
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-slate-950 dark:to-slate-900">
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-cyan-200 dark:bg-cyan-900">
                  <Droplet className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">Water Clean</h1>
              </div>
              <p className="text-lg text-slate-600 dark:text-slate-300">
                Monitor inteligente do trânsito intestinal para sua saúde e bem-estar
              </p>
            </div>
            <ThemeToggle />
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue="status" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-5 bg-cyan-100 dark:bg-slate-800">
              <TabsTrigger value="status" className="dark:data-[state=active]:bg-cyan-700">
                Status Atual
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="dark:data-[state=active]:bg-cyan-700">
                Painel
              </TabsTrigger>
              <TabsTrigger value="logs" className="dark:data-[state=active]:bg-cyan-700">
                Registros
              </TabsTrigger>
              <TabsTrigger value="analysis" className="dark:data-[state=active]:bg-cyan-700">
                Análise
              </TabsTrigger>
              <TabsTrigger value="profile" className="dark:data-[state=active]:bg-cyan-700">
                Perfil
              </TabsTrigger>
            </TabsList>

            <TabsContent value="status" className="space-y-6">
              <CurrentStatus meals={meals} bowelMovements={bowelMovements} />
            </TabsContent>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <HealthIndicators meals={meals} bowelMovements={bowelMovements} />

              <div className="grid md:grid-cols-2 gap-6">
                <MealLogger onAddMeal={addMeal} recentMeals={meals.slice(-5)} />
                <BowelMovementLogger onAddMovement={addBowelMovement} recentMovements={bowelMovements.slice(-5)} />
              </div>
            </TabsContent>

            {/* Logs Tab */}
            <TabsContent value="logs" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Histórico de Refeições</CardTitle>
                    <CardDescription>Últimas {Math.min(meals.length, 10)} refeições</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {meals.length === 0 ? (
                        <p className="text-slate-500 dark:text-slate-400">Nenhuma refeição registrada</p>
                      ) : (
                        meals
                          .slice()
                          .reverse()
                          .slice(0, 10)
                          .map((meal) => (
                            <div
                              key={meal.id}
                              className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-3 last:border-b-0"
                            >
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white capitalize">{meal.type}</p>
                                <p className="text-sm text-slate-600 dark:text-slate-400">{meal.description}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                                  Fibra: {meal.fiberContent}
                                </p>
                              </div>
                              <p className="text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap ml-4">
                                {new Date(meal.time).toLocaleTimeString("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          ))
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Histórico de Evacuações</CardTitle>
                    <CardDescription>Últimas {Math.min(bowelMovements.length, 10)} evacuações</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {bowelMovements.length === 0 ? (
                        <p className="text-slate-500 dark:text-slate-400">Nenhuma evacuação registrada</p>
                      ) : (
                        bowelMovements
                          .slice()
                          .reverse()
                          .slice(0, 10)
                          .map((movement) => (
                            <div
                              key={movement.id}
                              className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-3 last:border-b-0"
                            >
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white capitalize">
                                  Consistência: {movement.consistency}
                                </p>
                                {movement.notes && (
                                  <p className="text-sm text-slate-600 dark:text-slate-400">{movement.notes}</p>
                                )}
                              </div>
                              <p className="text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap ml-4">
                                {new Date(movement.time).toLocaleTimeString("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Analysis Tab */}
            <TabsContent value="analysis">
              <AnalysisPanel meals={meals} bowelMovements={bowelMovements} />
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <PersonalProfile />
            </TabsContent>
          </Tabs>

          {/* Clear Data Button */}
          <div className="mt-8 flex justify-center">
            <Button
              variant="outline"
              onClick={clearAllData}
              className="text-destructive hover:text-destructive bg-transparent dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Limpar Todos os Dados
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
