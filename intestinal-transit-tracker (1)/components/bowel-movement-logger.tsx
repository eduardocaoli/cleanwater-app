"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface BowelMovementLoggerProps {
  onAddMovement: (movement: {
    time: Date
    consistency: "hard" | "normal" | "soft" | "loose"
    notes: string
  }) => void
  recentMovements: any[]
}

export function BowelMovementLogger({ onAddMovement, recentMovements }: BowelMovementLoggerProps) {
  const [consistency, setConsistency] = useState<"hard" | "normal" | "soft" | "loose">("normal")
  const [notes, setNotes] = useState("")
  const [time, setTime] = useState(new Date().toISOString().slice(0, 16))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    onAddMovement({
      consistency,
      notes: notes.trim(),
      time: new Date(time),
    })

    setNotes("")
    setConsistency("normal")
    setTime(new Date().toISOString().slice(0, 16))
  }

  const consistencyInfo: Record<string, string> = {
    hard: "Fezes duras (constipação)",
    normal: "Fezes normais",
    soft: "Fezes macias",
    loose: "Fezes soltas (diarreia)",
  }

  return (
    <Card className="border-green-200 dark:border-green-900">
      <CardHeader>
        <CardTitle className="text-green-600 dark:text-green-400">Registrar Evacuação</CardTitle>
        <CardDescription>Registre informações sobre sua evacuação</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="movement-time">Horário</Label>
            <Input
              id="movement-time"
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="consistency">Consistência das Fezes</Label>
            <Select value={consistency} onValueChange={(val: any) => setConsistency(val)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hard">Duras (constipação)</SelectItem>
                <SelectItem value="normal">Normais</SelectItem>
                <SelectItem value="soft">Macias</SelectItem>
                <SelectItem value="loose">Soltas (diarreia)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500 mt-2">{consistencyInfo[consistency]}</p>
          </div>

          <div>
            <Label htmlFor="notes">Anotações (opcional)</Label>
            <Input
              id="notes"
              placeholder="Ex: Dor, desconforto, etc..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>

          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
            Registrar Evacuação
          </Button>
        </form>

        {recentMovements.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <h4 className="font-semibold text-sm mb-3">Últimas evacuações</h4>
            <div className="space-y-2">
              {recentMovements
                .slice()
                .reverse()
                .map((movement) => (
                  <div key={movement.id} className="text-xs bg-green-50 dark:bg-green-950 p-2 rounded">
                    <p className="font-medium">
                      {new Date(movement.time).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" - "}
                      <span className="capitalize">{movement.consistency}</span>
                    </p>
                    {movement.notes && <p className="text-slate-600 dark:text-slate-400">{movement.notes}</p>}
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
