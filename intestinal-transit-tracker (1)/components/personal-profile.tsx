"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"

interface PersonalProfile {
  sex: "male" | "female" | "other" | ""
  sexualOrientation: string
  allergies: string[]
  intolerances: string[]
  otherNotes: string
  medications: string
}

const COMMON_INTOLERANCES = ["Lactose", "Glúten", "Frutose", "Sorbitol", "Soja", "Ovos", "Amendoim"]
const COMMON_ALLERGIES = ["Frutos do mar", "Amendoim", "Castanhas", "Leite", "Ovos", "Soja"]

export function PersonalProfile() {
  const [profile, setProfile] = useState<PersonalProfile>({
    sex: "",
    sexualOrientation: "",
    allergies: [],
    intolerances: [],
    otherNotes: "",
    medications: "",
  })
  const [mounted, setMounted] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [savedMessage, setSavedMessage] = useState("")

  useEffect(() => {
    setMounted(true)
    const savedProfile = localStorage.getItem("waterCleanProfile")
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile))
    }
  }, [])

  const handleSave = () => {
    localStorage.setItem("waterCleanProfile", JSON.stringify(profile))
    setSavedMessage("Perfil salvo com sucesso!")
    setIsEditing(false)
    setTimeout(() => setSavedMessage(""), 3000)
  }

  const handleAddIntolerance = (intolerance: string) => {
    if (!profile.intolerances.includes(intolerance)) {
      setProfile({
        ...profile,
        intolerances: [...profile.intolerances, intolerance],
      })
    }
  }

  const handleRemoveIntolerance = (intolerance: string) => {
    setProfile({
      ...profile,
      intolerances: profile.intolerances.filter((i) => i !== intolerance),
    })
  }

  const handleAddAllergy = (allergy: string) => {
    if (!profile.allergies.includes(allergy)) {
      setProfile({
        ...profile,
        allergies: [...profile.allergies, allergy],
      })
    }
  }

  const handleRemoveAllergy = (allergy: string) => {
    setProfile({
      ...profile,
      allergies: profile.allergies.filter((a) => a !== allergy),
    })
  }

  if (!mounted) return null

  return (
    <div className="space-y-6">
      {savedMessage && (
        <Alert className="bg-green-50 dark:bg-green-950 border-green-300 dark:border-green-700">
          <AlertDescription className="text-green-900 dark:text-green-100">{savedMessage}</AlertDescription>
        </Alert>
      )}

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações Pessoais</CardTitle>
          <CardDescription>Dados que afetam seu trânsito intestinal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isEditing ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Sexo</p>
                <p className="text-lg">
                  {profile.sex ? (
                    <Badge variant="outline">
                      {profile.sex === "male" ? "Masculino" : profile.sex === "female" ? "Feminino" : "Outro"}
                    </Badge>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">Não definido</span>
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Orientação Sexual</p>
                <p className="text-lg">
                  {profile.sexualOrientation ? (
                    <Badge variant="outline">{profile.sexualOrientation}</Badge>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">Não definida</span>
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Medicamentos Contínuos</p>
                <p className="text-slate-700 dark:text-slate-300">{profile.medications || "Nenhum registrado"}</p>
              </div>

              <Button onClick={() => setIsEditing(true)} className="w-full">
                Editar Perfil
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Sexo</label>
                <div className="flex gap-2">
                  {[
                    { value: "male", label: "Masculino" },
                    { value: "female", label: "Feminino" },
                    { value: "other", label: "Outro" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={profile.sex === option.value ? "default" : "outline"}
                      onClick={() => setProfile({ ...profile, sex: option.value as "male" | "female" | "other" })}
                      className="flex-1"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Orientação Sexual</label>
                <input
                  type="text"
                  value={profile.sexualOrientation}
                  onChange={(e) => setProfile({ ...profile, sexualOrientation: e.target.value })}
                  placeholder="Ex: Heterossexual, Bissexual, etc."
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Medicamentos Contínuos</label>
                <textarea
                  value={profile.medications}
                  onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                  placeholder="Liste medicamentos que toma regularmente..."
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                  Salvar
                </Button>
                <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Intolerances */}
      <Card>
        <CardHeader>
          <CardTitle>Intolerâncias Alimentares</CardTitle>
          <CardDescription>Alimentos que afetam seu trânsito intestinal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isEditing ? (
            <div>
              {profile.intolerances.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.intolerances.map((intolerance) => (
                    <Badge
                      key={intolerance}
                      className="bg-orange-200 dark:bg-orange-900 text-orange-900 dark:text-orange-100"
                    >
                      {intolerance}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">Nenhuma intolerância registrada</p>
              )}
              <Button onClick={() => setIsEditing(true)} className="w-full mt-4">
                Editar Intolerâncias
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-3">Selecione intolerâncias conhecidas:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {COMMON_INTOLERANCES.map((intolerance) => (
                    <Button
                      key={intolerance}
                      variant={profile.intolerances.includes(intolerance) ? "default" : "outline"}
                      onClick={() =>
                        profile.intolerances.includes(intolerance)
                          ? handleRemoveIntolerance(intolerance)
                          : handleAddIntolerance(intolerance)
                      }
                      className={profile.intolerances.includes(intolerance) ? "bg-orange-500 hover:bg-orange-600" : ""}
                    >
                      {intolerance}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Outras intolerâncias</label>
                <input
                  type="text"
                  placeholder="Adicione outras intolerâncias (separadas por vírgula)"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget.value.split(",").map((s) => s.trim())
                      input.forEach((item) => {
                        if (item && !profile.intolerances.includes(item)) {
                          handleAddIntolerance(item)
                        }
                      })
                      e.currentTarget.value = ""
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Pressione Enter para adicionar</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                  Salvar
                </Button>
                <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Allergies */}
      <Card>
        <CardHeader>
          <CardTitle>Alergias Alimentares</CardTitle>
          <CardDescription>Alergias que podem afetar sua saúde digestiva</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isEditing ? (
            <div>
              {profile.allergies.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.allergies.map((allergy) => (
                    <Badge key={allergy} className="bg-red-200 dark:bg-red-900 text-red-900 dark:text-red-100">
                      {allergy}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">Nenhuma alergia registrada</p>
              )}
              <Button onClick={() => setIsEditing(true)} className="w-full mt-4">
                Editar Alergias
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-3">Selecione alergias conhecidas:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {COMMON_ALLERGIES.map((allergy) => (
                    <Button
                      key={allergy}
                      variant={profile.allergies.includes(allergy) ? "default" : "outline"}
                      onClick={() =>
                        profile.allergies.includes(allergy) ? handleRemoveAllergy(allergy) : handleAddAllergy(allergy)
                      }
                      className={profile.allergies.includes(allergy) ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                      {allergy}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Outras alergias</label>
                <input
                  type="text"
                  placeholder="Adicione outras alergias (separadas por vírgula)"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget.value.split(",").map((s) => s.trim())
                      input.forEach((item) => {
                        if (item && !profile.allergies.includes(item)) {
                          handleAddAllergy(item)
                        }
                      })
                      e.currentTarget.value = ""
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Pressione Enter para adicionar</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                  Salvar
                </Button>
                <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Notas Adicionais</CardTitle>
          <CardDescription>Qualquer outro fator que afete seu trânsito intestinal</CardDescription>
        </CardHeader>
        <CardContent>
          {!isEditing ? (
            <div>
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {profile.otherNotes || "Nenhuma nota adicionada"}
              </p>
              <Button onClick={() => setIsEditing(true)} className="w-full mt-4">
                Editar Notas
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <textarea
                value={profile.otherNotes}
                onChange={(e) => setProfile({ ...profile, otherNotes: e.target.value })}
                placeholder="Ex: Tomo probióticos regularmente, sou sensível a stress, etc..."
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                rows={4}
              />
              <div className="flex gap-2">
                <Button onClick={handleSave} className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                  Salvar
                </Button>
                <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Privacy Notice */}
      <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-300 dark:border-blue-700">
        <AlertDescription className="text-blue-900 dark:text-blue-100 text-sm">
          <strong>Privacidade:</strong> Todos os seus dados pessoais são armazenados apenas no seu navegador. Nenhuma
          informação é enviada para servidores externos.
        </AlertDescription>
      </Alert>
    </div>
  )
}
