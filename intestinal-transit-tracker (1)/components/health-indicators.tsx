"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { calculatePersonalizedMetrics, getPersonalizedTimings } from "@/lib/personalized-analytics"

interface HealthIndicatorsProps {
  meals: any[]
  bowelMovements: any[]
}

export function HealthIndicators({ meals, bowelMovements }: HealthIndicatorsProps) {
  // Calcula tempo médio de trânsito (em horas)
  const calculateTransitTime = () => {
    if (meals.length === 0 || bowelMovements.length === 0) return null

    const lastMealTime = new Date(Math.max(...meals.map((m) => new Date(m.time).getTime())))
    const lastMovementTime = new Date(Math.max(...bowelMovements.map((m) => new Date(m.time).getTime())))

    if (lastMealTime > lastMovementTime) return null

    return (lastMovementTime.getTime() - lastMealTime.getTime()) / (1000 * 60 * 60)
  }

  const calculateFiberAverage = () => {
    if (meals.length === 0) return 0

    const fiberScores: Record<string, number> = {
      low: 1,
      medium: 2,
      high: 3,
    }

    const avg = meals.reduce((sum, meal) => sum + fiberScores[meal.fiberContent], 0) / meals.length

    return avg.toFixed(1)
  }

  const getNextClearTime = () => {
    if (bowelMovements.length === 0) return null

    const personalizedMetrics = calculatePersonalizedMetrics(meals, bowelMovements)
    const timings = getPersonalizedTimings(personalizedMetrics)

    const lastMovementTime = new Date(Math.max(...bowelMovements.map((m) => new Date(m.time).getTime())))

    const transitHours = personalizedMetrics.hasEnoughData ? timings.estimatedTransitTime : 48 // fallback to standard if not enough data

    const predictedClearTime = new Date(lastMovementTime.getTime() + transitHours * 60 * 60 * 1000)

    return {
      time: predictedClearTime,
      hoursFromNow: (predictedClearTime.getTime() - new Date().getTime()) / (1000 * 60 * 60),
      isPersonalized: personalizedMetrics.hasEnoughData,
    }
  }

  const transitTime = calculateTransitTime()
  const fiberAvg = calculateFiberAverage()
  const nextClear = getNextClearTime()

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Card 1: Próxima Limpeza */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-300 dark:border-purple-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-purple-900 dark:text-purple-100">Próxima Limpeza Estimada</CardTitle>
        </CardHeader>
        <CardContent>
          {nextClear ? (
            <div>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {Math.max(0, Math.round(nextClear.hoursFromNow))}h
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-300 mt-2">
                {nextClear.time.toLocaleDateString("pt-BR")} às{" "}
                {nextClear.time.toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {nextClear.isPersonalized && (
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">Baseado em seus dados</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-purple-700 dark:text-purple-300">Registre evacuações para calcular</p>
          )}
        </CardContent>
      </Card>

      {/* Card 2: Tempo de Trânsito */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-300 dark:border-blue-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-blue-900 dark:text-blue-100">Tempo de Trânsito</CardTitle>
        </CardHeader>
        <CardContent>
          {transitTime ? (
            <div>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{Math.round(transitTime)}h</p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                {transitTime < 12
                  ? "Rápido - Pode estar vazio"
                  : transitTime < 24
                    ? "Normal"
                    : "Lento - Considere fibra"}
              </p>
            </div>
          ) : (
            <p className="text-sm text-blue-700 dark:text-blue-300">Registre refeições e evacuações</p>
          )}
        </CardContent>
      </Card>

      {/* Card 3: Média de Fibra */}
      <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-300 dark:border-green-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-green-900 dark:text-green-100">Nível de Fibra</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-green-900 dark:text-green-100">{fiberAvg}</p>
          <p className="text-xs text-green-700 dark:text-green-300 mt-2">
            {fiberAvg < 1.5 ? "Baixo" : fiberAvg < 2.5 ? "Moderado" : "Alto"}
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Refeições Registradas */}
      <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-300 dark:border-orange-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-orange-900 dark:text-orange-100">Registros Totais</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
              {meals.length + bowelMovements.length}
            </p>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-2">
              {meals.length} refeições, {bowelMovements.length} evacuações
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
