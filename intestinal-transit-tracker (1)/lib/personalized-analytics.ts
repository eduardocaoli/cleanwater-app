"use client"

interface PersonalizedMetrics {
  avgTransitTime: number
  avgRectEmptyTime: number
  avgEvacuationFrequency: number
  consistencyPattern: Record<string, number>
  dataPoints: number
  hasEnoughData: boolean
}

export function calculatePersonalizedMetrics(meals: any[], bowelMovements: any[]): PersonalizedMetrics {
  const fifteenDaysAgo = new Date()
  fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15)

  const recentBowelMovements = bowelMovements.filter((m) => new Date(m.time).getTime() >= fifteenDaysAgo.getTime())
  const recentMeals = meals.filter((m) => new Date(m.time).getTime() >= fifteenDaysAgo.getTime())

  // Calculate average transit time (meal to bowel movement)
  const transitTimes: number[] = []
  recentMeals.forEach((meal) => {
    const mealTime = new Date(meal.time).getTime()
    const nextMovement = recentBowelMovements.find((m) => new Date(m.time).getTime() > mealTime)

    if (nextMovement) {
      const transitHours = (new Date(nextMovement.time).getTime() - mealTime) / (1000 * 60 * 60)
      transitTimes.push(transitHours)
    }
  })

  // Calculate average time between bowel movements (rect empty time)
  const rectEmptyTimes: number[] = []
  for (let i = 1; i < recentBowelMovements.length; i++) {
    const timeDiff =
      (new Date(recentBowelMovements[i].time).getTime() - new Date(recentBowelMovements[i - 1].time).getTime()) /
      (1000 * 60 * 60)
    rectEmptyTimes.push(timeDiff)
  }

  // Calculate evacuation frequency
  const days = Math.min(15, (Date.now() - fifteenDaysAgo.getTime()) / (1000 * 60 * 60 * 24))
  const evacuationFrequency = days > 0 ? recentBowelMovements.length / days : 0

  // Analyze consistency pattern
  const consistencyPattern: Record<string, number> = {
    hard: 0,
    normal: 0,
    soft: 0,
    loose: 0,
  }

  recentBowelMovements.forEach((m) => {
    if (consistencyPattern[m.consistency] !== undefined) {
      consistencyPattern[m.consistency]++
    }
  })

  const hasEnoughData = recentBowelMovements.length >= 3

  return {
    avgTransitTime: transitTimes.length > 0 ? transitTimes.reduce((a, b) => a + b) / transitTimes.length : 48,
    avgRectEmptyTime: rectEmptyTimes.length > 0 ? rectEmptyTimes.reduce((a, b) => a + b) / rectEmptyTimes.length : 18,
    avgEvacuationFrequency: evacuationFrequency,
    consistencyPattern,
    dataPoints: recentBowelMovements.length,
    hasEnoughData,
  }
}

export function getPersonalizedTimings(metrics: PersonalizedMetrics) {
  if (!metrics.hasEnoughData) {
    // Fallback to standard physiology
    return {
      minRectEmptyTime: 12,
      optimalEmptyTime: 24,
      cautionTime: 72,
      estimatedTransitTime: 48,
      isPersonalized: false,
    }
  }

  // Use 75th and 25th percentiles for safer estimates
  const minRectEmpty = Math.max(6, metrics.avgRectEmptyTime * 0.75)
  const optimalEmpty = metrics.avgRectEmptyTime * 1.25
  const cautionTime = metrics.avgRectEmptyTime * 4

  return {
    minRectEmptyTime: Math.round(minRectEmpty * 10) / 10,
    optimalEmptyTime: Math.round(optimalEmpty * 10) / 10,
    cautionTime: Math.round(cautionTime * 10) / 10,
    estimatedTransitTime: Math.round(metrics.avgTransitTime * 10) / 10,
    isPersonalized: true,
  }
}
