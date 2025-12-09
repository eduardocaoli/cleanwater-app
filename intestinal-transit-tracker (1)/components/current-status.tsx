"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { calculatePersonalizedMetrics, getPersonalizedTimings } from "@/lib/personalized-analytics"

interface CurrentStatusProps {
  meals: any[]
  bowelMovements: any[]
}

export function CurrentStatus({ meals, bowelMovements }: CurrentStatusProps) {
  const getCurrentStatus = () => {
    if (bowelMovements.length === 0) {
      return {
        isClean: null,
        status: "Sem dados",
        emoji: "❓",
        color: "bg-gray-500",
        hoursSince: 0,
        lastTime: null,
        recommendation: "Registre uma evacuação para obter análise do status atual",
        confidence: 0,
        isPersonalized: false,
        timings: {
          minRectEmptyTime: 12,
          optimalEmptyTime: 24,
          cautionTime: 72,
          estimatedTransitTime: 48,
          isPersonalized: false,
        },
      }
    }

    const personalizedMetrics = calculatePersonalizedMetrics(meals, bowelMovements)
    const timings = personalizedMetrics
      ? getPersonalizedTimings(personalizedMetrics)
      : {
          minRectEmptyTime: 12,
          optimalEmptyTime: 24,
          cautionTime: 72,
          estimatedTransitTime: 48,
          isPersonalized: false,
        }

    if (!timings) {
      return {
        isClean: null,
        status: "Erro ao calcular",
        emoji: "❌",
        color: "bg-gray-500",
        hoursSince: 0,
        lastTime: null,
        recommendation: "Não foi possível calcular o status. Registre mais dados.",
        confidence: 0,
        isPersonalized: false,
      }
    }

    const lastMovement = new Date(Math.max(...bowelMovements.map((m) => new Date(m.time).getTime())))
    const now = new Date()
    const hoursSinceLastMovement = (now.getTime() - lastMovement.getTime()) / (1000 * 60 * 60)

    let isClean = false
    let status = ""
    let emoji = ""
    let color = ""
    let confidence = 0
    let recommendation = ""

    if (hoursSinceLastMovement < 2) {
      isClean = false
      status = "AINDA COM FEZES"
      emoji = "🔴"
      color = "bg-red-500"
      confidence = 95
      recommendation = "Seu reto ainda contém resíduos fecais. Aguarde pelo menos 10-12 horas."
    } else if (hoursSinceLastMovement < timings.minRectEmptyTime) {
      isClean = false
      status = "PROVAVELMENTE COM RESÍDUOS"
      emoji = "🟠"
      color = "bg-orange-500"
      confidence = 80
      recommendation = `Aguarde mais ${Math.ceil(timings.minRectEmptyTime - hoursSinceLastMovement)} hora(s) para maior segurança.`
    } else if (hoursSinceLastMovement < timings.optimalEmptyTime) {
      isClean = true
      status = "PROVAVELMENTE LIMPO"
      emoji = "🟢"
      color = "bg-green-500"
      confidence = personalizedMetrics?.hasEnoughData ? 92 : 85
      recommendation = "Seu reto provavelmente está limpo. Este é o período ideal. Mantenha boa higiene."
    } else if (hoursSinceLastMovement < timings.cautionTime) {
      isClean = true
      status = "LIMPO"
      emoji = "🟢"
      color = "bg-green-500"
      confidence = personalizedMetrics?.hasEnoughData ? 88 : 80
      recommendation = "Seu reto está limpo. Considere hidratação adequada e lubrificante."
    } else {
      isClean = true
      status = "MUITO TEMPO SEM EVACUAÇÃO"
      emoji = "🟡"
      color = "bg-yellow-500"
      confidence = 60
      recommendation =
        "Está muito tempo desde a última evacuação. Considere aumentar fibra e água para estimular nova evacuação."
    }

    return {
      isClean,
      status,
      emoji,
      color,
      hoursSince: Math.round(hoursSinceLastMovement * 10) / 10,
      lastTime: lastMovement.toLocaleString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      }),
      recommendation,
      confidence,
      isPersonalized: personalizedMetrics?.hasEnoughData || false,
      timings,
      metrics: personalizedMetrics,
    }
  }

  const getTimeSinceLastMeal = () => {
    if (meals.length === 0) return null

    const lastMeal = new Date(Math.max(...meals.map((m) => new Date(m.time).getTime())))
    const now = new Date()
    const hoursSince = (now.getTime() - lastMeal.getTime()) / (1000 * 60 * 60)

    return {
      time: lastMeal.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      hoursSince: Math.round(hoursSince * 10) / 10,
    }
  }

  const currentStatus = getCurrentStatus()
  const lastMealInfo = getTimeSinceLastMeal()

  const getStatusMessage = () => {
    if (currentStatus.isClean === null) {
      return "Comece a registrar para ver o status"
    }
    if (currentStatus.isClean) {
      return "Reto provavelmente LIMPO"
    }
    return "Reto provavelmente COM FEZES"
  }

  return (
    <div className="space-y-6">
      {/* Main Status Card - Large and Prominent */}
      <Card className={`border-2 ${currentStatus.color} border-opacity-50 shadow-lg`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-3xl">{currentStatus.emoji}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge className={`${currentStatus.color} text-white text-sm py-1 px-3`}>
                Confiança: {currentStatus.confidence}%
              </Badge>
              {currentStatus.isPersonalized && (
                <Badge className="bg-cyan-500 text-white text-sm py-1 px-3">Personalizado</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-5xl font-bold text-center mb-2">
              {currentStatus.isClean === null ? "?" : currentStatus.isClean ? "✓" : "✗"}
            </p>
            <h2 className="text-3xl font-bold text-center mb-2">{currentStatus.status}</h2>
            <p className="text-center text-lg font-semibold text-slate-700 dark:text-slate-300">{getStatusMessage()}</p>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4">
            <p className="text-sm font-semibold mb-2">Último Evento de Evacuação</p>
            <div className="space-y-2">
              <p className="text-2xl font-bold">{currentStatus.hoursSince} horas atrás</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{currentStatus.lastTime}</p>
            </div>
          </div>

          {lastMealInfo && (
            <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
              <p className="text-sm font-semibold mb-2">Última Refeição</p>
              <div className="space-y-1">
                <p className="text-lg font-bold">{lastMealInfo.hoursSince} horas atrás</p>
                <p className="text-sm text-blue-700 dark:text-blue-300">{lastMealInfo.time}</p>
              </div>
            </div>
          )}

          <Alert className={`${currentStatus.color} bg-opacity-10 border-${currentStatus.color.split("-")[1]}-300`}>
            <AlertDescription className="text-sm">
              <strong>Recomendação:</strong> {currentStatus.recommendation}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Timeline Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tabela de Prontidão</CardTitle>
          <CardDescription>
            {currentStatus.isPersonalized
              ? "Baseado em seus últimos 15 dias de dados"
              : "Baseado em fisiologia padrão (registre mais dados)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded border border-red-200 dark:border-red-800">
              <div>
                <p className="font-semibold text-red-900 dark:text-red-100">0-2 horas</p>
                <p className="text-sm text-red-700 dark:text-red-300">Reto com fezes</p>
              </div>
              <span className="text-2xl">🔴</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950 rounded border border-orange-200 dark:border-orange-800">
              <div>
                <p className="font-semibold text-orange-900 dark:text-orange-100">
                  2-{Math.round(currentStatus.timings.minRectEmptyTime)} horas
                </p>
                <p className="text-sm text-orange-700 dark:text-orange-300">Possivelmente com resíduos</p>
              </div>
              <span className="text-2xl">🟠</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950 rounded border border-green-200 dark:border-green-800">
              <div>
                <p className="font-semibold text-green-900 dark:text-green-100">
                  {Math.round(currentStatus.timings.minRectEmptyTime)}-{Math.round(currentStatus.timings.cautionTime)}{" "}
                  horas
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">Reto provavelmente limpo</p>
              </div>
              <span className="text-2xl">🟢</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
              <div>
                <p className="font-semibold text-yellow-900 dark:text-yellow-100">
                  {"> " + Math.round(currentStatus.timings.cautionTime)} horas
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">Muito tempo sem evacuação</p>
              </div>
              <span className="text-2xl">🟡</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personalized Data Info */}
      {currentStatus.isPersonalized && currentStatus.metrics && (
        <Card className="bg-cyan-50 dark:bg-cyan-950 border-cyan-300 dark:border-cyan-700">
          <CardHeader>
            <CardTitle className="text-lg text-cyan-900 dark:text-cyan-100">Seus Dados Personalizados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-cyan-900 dark:text-cyan-100">
            <p>
              <strong>Registros analisados:</strong> {currentStatus.metrics.dataPoints} evacuações nos últimos 15 dias
            </p>
            <p>
              <strong>Tempo médio de trânsito:</strong> {currentStatus.timings.estimatedTransitTime} horas
            </p>
            <p>
              <strong>Tempo médio até reto vazio:</strong> {currentStatus.timings.minRectEmptyTime} horas
            </p>
            <p className="text-xs text-cyan-700 dark:text-cyan-300">
              Com mais dados registrados, as previsões se tornarão ainda mais precisas!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Health Tips */}
      <Card className="bg-slate-50 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="text-lg">Dicas para Garantir Higiene</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex gap-2">
              <span>✓</span>
              <span>Sempre use lubrificante à base de água ou silicone</span>
            </li>
            <li className="flex gap-2">
              <span>✓</span>
              <span>Realize limpeza adequada antes de qualquer atividade</span>
            </li>
            <li className="flex gap-2">
              <span>✓</span>
              <span>Beba bastante água para facilitar evacuações regulares</span>
            </li>
            <li className="flex gap-2">
              <span>✓</span>
              <span>Consuma fibras regularmente para manter trânsito previsível</span>
            </li>
            <li className="flex gap-2">
              <span>✓</span>
              <span>Observe seus padrões individuais - cada pessoa é diferente</span>
            </li>
            <li className="flex gap-2">
              <span>✓</span>
              <span>Em dúvida, espere mais tempo - a segurança vem em primeiro lugar</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Alert className="bg-amber-50 dark:bg-amber-950 border-amber-300 dark:border-amber-700">
        <AlertDescription className="text-amber-900 dark:text-amber-100 text-sm">
          <strong>Aviso Importante:</strong> Este aplicativo fornece estimativas com base em fisiologia intestinal
          {currentStatus.isPersonalized ? " e seus dados pessoais" : " padrão"}. Cada pessoa é única e pode ter
          variações. Esta ferramenta é apenas para orientação geral. Sempre confie em sinais do seu corpo e consulte um
          profissional de saúde se tiver dúvidas.
        </AlertDescription>
      </Alert>
    </div>
  )
}
