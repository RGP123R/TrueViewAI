"use client"

import { useState } from "react"
import LandingPage from "@/components/landing-page"
import AnalysisDashboard from "@/components/analysis-dashboard"

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [analysisResult, setAnalysisResult] = useState<{
    label: string
    probability: number
    timestamp: string
    fileName: string
    heatmap?: string
  } | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleAnalyze = async (file: File) => {
    setUploadedFile(file)
    setIsAnalyzing(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()

      const result = {
        label: data.label,
        probability: data.probability,
        timestamp: new Date().toISOString(),
        fileName: file.name,
        heatmap: data.heatmap,
      }

      setAnalysisResult(result)
    } catch (error) {
      console.error("Analysis failed:", error)
      alert("Failed to connect to model backend! Please ensure the Flask server is running.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleReset = () => {
    setUploadedFile(null)
    setAnalysisResult(null)
  }

  return (
    <main className="min-h-screen bg-background overflow-hidden">
      {/* Animated background gradient */}
      <div className="fixed inset-0 -z-10 ai-wave opacity-40" />
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {analysisResult ? (
        <AnalysisDashboard result={analysisResult} file={uploadedFile} onReset={handleReset} />
      ) : (
        <LandingPage onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
      )}
    </main>
  )
}
