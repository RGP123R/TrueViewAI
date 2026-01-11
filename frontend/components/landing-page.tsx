"use client"

import type React from "react"

import { motion } from "framer-motion"
import { Upload } from "lucide-react"
import { useRef } from "react"

interface LandingPageProps {
  onAnalyze: (file: File) => void
  isAnalyzing: boolean
}

export default function LandingPage({ onAnalyze, isAnalyzing }: LandingPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onAnalyze(file)
    }
  }

  const handleDragDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      onAnalyze(file)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
      <motion.div
        className="max-w-2xl w-full text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo/Title */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl glass glow-effect mb-6">
            <div className="text-2xl font-bold gradient-text">TV</div>
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.h1 variants={itemVariants} className="text-5xl md:text-6xl font-bold mb-4 gradient-text">
          TrueView AI
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={itemVariants} className="text-xl md:text-2xl text-muted-foreground mb-4">
          Deepfake Detection System
        </motion.p>

        {/* Description */}
        <motion.p variants={itemVariants} className="text-lg text-muted-foreground mb-12 leading-relaxed">
          Ensure content authenticity using AI-powered detection. Upload an image or video to analyze its authenticity
          with advanced machine learning algorithms.
        </motion.p>

        {/* Upload Area */}
        <motion.div
          variants={itemVariants}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDragDrop}
          className="mb-8"
        >
          <div
            className="glass-dark rounded-2xl p-12 border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center justify-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="mb-4"
              >
                <Upload className="w-12 h-12 text-primary group-hover:text-accent transition-colors" />
              </motion.div>
              <p className="text-lg font-semibold text-foreground mb-2">Drop your file here or click to upload</p>
              <p className="text-sm text-muted-foreground">Supports images (JPG, PNG) and videos (MP4, MOV)</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isAnalyzing}
            />
          </div>
        </motion.div>

        {/* Analyze Button */}
        <motion.button
          variants={itemVariants}
          onClick={() => fileInputRef.current?.click()}
          disabled={isAnalyzing}
          className="px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed glow-effect"
        >
          {isAnalyzing ? (
            <span className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
              />
              Analyzing...
            </span>
          ) : (
            "Analyze Now"
          )}
        </motion.button>

        {/* Features */}
        <motion.div variants={itemVariants} className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: "🔍", title: "Advanced Detection", desc: "State-of-the-art AI models" },
            { icon: "⚡", title: "Real-time Analysis", desc: "Instant results" },
            { icon: "🛡️", title: "Secure & Private", desc: "Your data is protected" },
          ].map((feature, i) => (
            <motion.div key={i} whileHover={{ y: -5 }} className="glass rounded-xl p-6 glow-effect">
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
