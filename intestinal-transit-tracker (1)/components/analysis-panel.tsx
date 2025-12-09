"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { calculatePersonalizedMetrics, getPersonalizedTimings } from "@/lib/personalized-analytics"

interface AnalysisPanelProps {
  meals: any[]
  bowelMovements: any[]
}

export function AnalysisPanel({ meals, bowelMovements }: AnalysisPanelProps) {
  const getDetailedAnalysis = () => {
    if (bowelMovements.length === 0) {
      return {
        status: "Sem dados",
        message: "Registre pelo menos uma evacuação para análise detalhada",
        readinessLevel: 0,
        isPersonalized: false,
      }
    }

    const personalizedMetrics = calculatePersonalizedMetrics(meals, bowelMovements)
    const timings = getPersonalizedTimings(personalizedMetrics)

    const lastMovementTime = new Date(Math.max(...bowelMovements.map((m) => new Date(m.time).getTime())))

    const hoursSinceLastMovement = (new Date().getTime() - lastMovementTime.getTime()) / (1000 * 60 * 60)

    let readinessLevel = 0
    let status = ""
    let message = ""
    let recommendation = ""

    if (hoursSinceLastMovement < 2) {
      status = "🔴 NÃO RECOMENDADO"
      readinessLevel = 5
      message = "Seu reto provavelmente ainda contém fezes. Aguarde mais tempo."
      recommendation = "Espere pelo menos 12 horas após a última evacuação."
    } else if (hoursSinceLastMovement < timings.minRectEmptyTime) {
      status = "🟡 CUIDADO"
      readinessLevel = 30
      message = "Seu reto pode ainda conter resíduos. Considere aguardar mais."
      recommendation = `Espere até completar ${Math.round(timings.minRectEmptyTime)} horas após a última evacuação.`
    } else if (hoursSinceLastMovement < timings.optimalEmptyTime) {
      status = "🟢 RECOMENDADO"
      readinessLevel = 85
      message = "Seu reto provavelmente está vazio ou com poucos resíduos."
      recommendation = "Este é o período ideal. Higiene adequada é importante."
    } else if (hoursSinceLastMovement < timings.cautionTime) {
      status = "🟢 RECOMENDADO"
      readinessLevel = 75
      message = "Seu reto provavelmente está vazio."
      recommendation = "Mantenha higiene adequada. Considere usar lubrificante."
    } else {
      status = "🟡 POSSÍVEL RESSECAMENTO"
      readinessLevel = 50
      message = "Há muito tempo sem evacuação. Considere estimular com fibra ou água."
      recommendation = "Beba mais água e consuma alimentos ricos em fibra."
    }

    return {
      status,
      readinessLevel,
      message,
      recommendation,
      hoursSinceLastMovement: Math.round(hoursSinceLastMovement * 10) / 10,
      lastMovementTime: lastMovementTime.toLocaleString("pt-BR"),
      isPersonalized: personalizedMetrics.hasEnoughData,
      metricsInfo: personalizedMetrics,
      timings,
    }
  }

  const analysis = getDetailedAnalysis()

  const getConsistencyAnalysis = () => {
    if (bowelMovements.length === 0) return null

    const last5 = bowelMovements.slice(-5)
    const consistencyCount: Record<string, number> = {
      hard: 0,
      normal: 0,
      soft: 0,
      loose: 0,
    }

    last5.forEach((m) => {
      consistencyCount[m.consistency]++
    })

    return consistencyCount
  }

  const consistencyData = getConsistencyAnalysis()

  const getTiming = () => {
    if (meals.length < 2) return null

    const mealTimes = meals.map((m) => new Date(m.time).getTime()).sort((a, b) => a - b)
    const intervals: number[] = []

    for (let i = 1; i < mealTimes.length; i++) {
      intervals.push((mealTimes[i] - mealTimes[i - 1]) / (1000 * 60 * 60))
    }

    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length

    return {
      refeições: mealTimes.length,
      intervaloMédio: Math.round(avgInterval * 10) / 10,
      mínimo: Math.round(Math.min(...intervals) * 10) / 10,
      máximo: Math.round(Math.max(...intervals) * 10) / 10,
    }
  }

  const timing = getTiming()

  return (
    <div className="space-y-6">
      {/* Main Status Card */}
      <Card className="border-2 border-slate-300 dark:border-slate-600">
        <CardHeader>
          <CardTitle className="text-2xl">{analysis.status}</CardTitle>
          <CardDescription>
            Análise de prontidão intestinal baseada em
            {analysis.isPersonalized ? " seus dados dos últimos 15 dias" : " fisiologia padrão"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-lg font-semibold mb-2">Situação Atual</p>
            <p className="text-slate-600 dark:text-slate-400 mb-2">{analysis.message}</p>
            <p className="text-sm text-slate-500">
              <strong>Última evacuação:</strong> {analysis.lastMovementTime} ({analysis.hoursSinceLastMovement} horas
              atrás)
            </p>
          </div>

          {/* Readiness Meter */}
          <div>
            <p className="text-sm font-semibold mb-2">Nível de Prontidão</p>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
              <div
                className={`h-full transition-all rounded-full ${
                  analysis.readinessLevel < 30
                    ? "bg-red-500"
                    : analysis.readinessLevel < 70
                      ? "bg-yellow-500"
                      : "bg-green-500"
                }`}
                style={{ width: `${analysis.readinessLevel}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">{analysis.readinessLevel}% de prontidão</p>
          </div>

          <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-300 dark:border-blue-700">
            <AlertDescription className="text-blue-900 dark:text-blue-100">
              <strong>Recomendação:</strong> {analysis.recommendation}
            </AlertDescription>
          </Alert>

          {analysis.isPersonalized && (
            <Alert className="bg-cyan-50 dark:bg-cyan-950 border-cyan-300 dark:border-cyan-700">
              <AlertDescription className="text-cyan-900 dark:text-cyan-100 text-sm">
                <strong>Padrão Personalizado Ativo:</strong> Este app está usando seus dados reais dos últimos 15 dias
                para fazer estimativas mais precisas sobre seu padrão individual.
              </AlertDescription>
            </Alert>
          )}

          <Alert className="bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700">
            <AlertDescription className="text-slate-700 dark:text-slate-300 text-sm">
              <strong>Informação:</strong> Este app usa{" "}
              {analysis.isPersonalized ? "seus dados pessoais de 15 dias" : "fisiologia intestinal padrão"}. Fatores
              pessoais podem variar. Higiene pessoal adequada é essencial. Em caso de dúvida, consulte um profissional
              de saúde.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Additional Analysis Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Consistency Pattern */}
        {consistencyData && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Padrão de Consistência</CardTitle>
              <CardDescription>Últimas 5 evacuações</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "hard", label: "Duras", color: "bg-orange-500" },
                { key: "normal", label: "Normais", color: "bg-green-500" },
                { key: "soft", label: "Macias", color: "bg-yellow-500" },
                { key: "loose", label: "Soltas", color: "bg-red-500" },
              ].map((item) => (
                <div key={item.key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span className="font-semibold">{consistencyData[item.key as keyof typeof consistencyData]}</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${(consistencyData[item.key as keyof typeof consistencyData] / 5) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Meal Timing */}
        {timing && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Padrão de Refeições</CardTitle>
              <CardDescription>Análise de frequência</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Total de Refeições</p>
                <p className="text-2xl font-bold">{timing.refeições}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Intervalo Médio entre Refeições</p>
                <p className="text-2xl font-bold">{timing.intervaloMédio}h</p>
              </div>
              <div className="pt-3 border-t space-y-2 text-sm">
                <p>
                  <strong>Mínimo:</strong> {timing.mínimo}h
                </p>
                <p>
                  <strong>Máximo:</strong> {timing.máximo}h
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Information Card */}
      <Card className="bg-slate-50 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="text-lg">Informações sobre Trânsito Intestinal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <div>
            <p className="font-semibold mb-1">Tempo de Trânsito Normal</p>
            <p>
              {analysis.isPersonalized
                ? `Seu padrão: ${Math.round(analysis.timings.estimatedTransitTime)} horas`
                : "24-72 horas (média de 48 horas)"}
            </p>
          </div>
          <div>
            <p className="font-semibold mb-1">Fatores que Afetam</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Conteúdo de fibra na dieta</li>
              <li>Ingestão de água</li>
              <li>Atividade física</li>
              <li>Estresse e saúde mental</li>
              <li>Medicações</li>
              <li>Variabilidades individuais</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-1">Reto Vazio</p>
            <p>
              {analysis.isPersonalized
                ? `Baseado em seus dados: ${Math.round(analysis.timings.minRectEmptyTime)}-${Math.round(analysis.timings.optimalEmptyTime)} horas após uma evacuação`
                : "12-24 horas após uma evacuação normal"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
