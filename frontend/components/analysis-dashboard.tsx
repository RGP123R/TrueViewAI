
"use client"

import { motion } from "framer-motion"
import { Download, ArrowLeft } from "lucide-react"
import { useState } from "react"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"

interface AnalysisDashboardProps {
  result: {
    label: string
    probability: number
    timestamp: string
    fileName: string
    heatmap?: string
  }
  file: File | null
  onReset: () => void
}

export default function AnalysisDashboard({ result, file, onReset }: AnalysisDashboardProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const isFake = result.label === "Fake"
  const fakePercentage = Math.round(result.probability * 100)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  const handleDownloadReport = async () => {
    setIsDownloading(true)
    try {
      const pdf = new jsPDF()
      const pdfContent = document.getElementById('pdf-content')

      if (pdfContent) {
        let canvas;
        try {
          canvas = await html2canvas(pdfContent, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: 'transparent',
            onclone: (clonedDoc: Document) => {
              // Remove all external stylesheets and inline styles to prevent parsing unsupported colors
              const links = clonedDoc.querySelectorAll('link[rel="stylesheet"]');
              links.forEach(link => link.remove());
              const styles = clonedDoc.querySelectorAll('style');
              styles.forEach(style => style.remove());

              // Remove class attributes to avoid Tailwind CSS classes
              const elements = clonedDoc.querySelectorAll('*');
              elements.forEach((el: Element) => {
                el.removeAttribute('class');
                const style = (el as HTMLElement).style;
                if (style) {
                  // Replace lab() and oklch() with a fallback color in inline styles
                  style.cssText = style.cssText.replace(/lab\([^)]+\)/g, 'rgb(128, 128, 128)').replace(/oklch\([^)]+\)/g, 'rgb(128, 128, 128)');
                  // Also replace in individual properties
                  for (let i = 0; i < style.length; i++) {
                    const prop = style[i];
                    const value = style.getPropertyValue(prop);
                    if (value.includes('lab(') || value.includes('oklch(')) {
                      style.setProperty(prop, value.replace(/lab\([^)]+\)/g, 'rgb(128, 128, 128)').replace(/oklch\([^)]+\)/g, 'rgb(128, 128, 128)'));
                    }
                  }
                }
              });
            }
          } as any)
        } catch (error) {
          console.error('html2canvas failed:', error);
          // Fallback: create a simple canvas with text
          const fallbackCanvas = document.createElement('canvas');
          fallbackCanvas.width = 800;
          fallbackCanvas.height = 600;
          const ctx = fallbackCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 800, 600);
            ctx.fillStyle = '#000000';
            ctx.font = '20px Arial';
            ctx.fillText('TrueView AI Report', 20, 40);
            ctx.fillText('PDF generation failed due to color parsing issue.', 20, 80);
            ctx.fillText('Please try again or contact support.', 20, 120);
          }
          canvas = fallbackCanvas;
        }

        const imgData = canvas.toDataURL('image/png')
        const imgWidth = 210
        const pageHeight = 297
        const imgHeight = (canvas.height * imgWidth) / canvas.width

        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight > pageHeight ? pageHeight : imgHeight)
      }

      pdf.save(`trueview-report-${Date.now()}.pdf`)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <>
      {/* Hidden PDF Content */}
      <div id="pdf-content" style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '210mm', height: '297mm', background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%), radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)', fontFamily: 'Inter, sans-serif', padding: '20px', boxSizing: 'border-box', color: '#ffffff', borderRadius: '16px', boxShadow: '0 12px 40px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)', backgroundColor: 'rgba(102, 126, 234, 0.9)' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid rgba(255,255,255,0.3)', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '28px', color: '#ffffff' }}>🔍</div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '600', color: '#ffffff', margin: '0', lineHeight: '1.2' }}>TrueView AI</h1>
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', margin: '4px 0 0 0', fontWeight: '400' }}>Deepfake Detection Report</p>
            </div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>
            <p style={{ margin: '0 0 2px 0', fontWeight: '500' }}>Generated: {new Date(result.timestamp).toLocaleString()}</p>
            <p style={{ margin: '0', fontSize: '10px' }}>AI-Based Media Authenticity Analysis</p>
          </div>
        </div>

        {/* Summary Section */}
        <div style={{ marginBottom: '15px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>Summary</h2>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '12px' }}>
            <div style={{ flex: 1, padding: '8px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.1)' }}>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.8)', margin: '0 0 4px 0' }}>File Name</p>
              <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#ffffff', margin: '0' }}>{result.fileName}</p>
            </div>
            <div style={{ flex: 1, padding: '8px', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', backgroundColor: isFake ? 'rgba(220,38,38,0.2)' : 'rgba(22,163,74,0.2)' }}>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.8)', margin: '0 0 4px 0' }}>Detection Result</p>
              <p style={{ fontSize: '14px', fontWeight: 'bold', color: isFake ? '#fca5a5' : '#86efac', margin: '0' }}>{result.label}</p>
            </div>
          </div>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Fake Probability</span>
              <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{fakePercentage}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${fakePercentage}%`, height: '100%', backgroundColor: isFake ? '#dc2626' : '#16a34a' }}></div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Confidence</span>
              <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{100 - fakePercentage}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${100 - fakePercentage}%`, height: '100%', backgroundColor: '#3b82f6' }}></div>
            </div>
          </div>
        </div>

        {/* Analysis Details */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔬 Analysis Details
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.1)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <tbody>
              <tr style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                <td style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.2)', fontWeight: '600', width: '35%', fontSize: '12px', color: '#ffffff' }}>Model Name</td>
                <td style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.2)', fontSize: '12px', color: '#ffffff', lineHeight: '1.5' }}>TrueViewNetLite Deep Learning CNN</td>
              </tr>
              <tr>
                <td style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.2)', fontWeight: '600', fontSize: '12px', color: '#ffffff' }}>Processing Time</td>
                <td style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.2)', fontSize: '12px', color: '#ffffff', lineHeight: '1.5' }}>~2.3 seconds</td>
              </tr>
              <tr style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                <td style={{ padding: '12px', fontWeight: '600', fontSize: '12px', color: '#ffffff' }}>Analysis Type</td>
                <td style={{ padding: '12px', fontSize: '12px', color: '#ffffff', lineHeight: '1.5' }}>Image/Video Frame Analysis</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Recommendation */}
        <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', marginBottom: '15px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff', margin: '0 0 8px 0' }}>Recommendation</h2>
          <p style={{ fontSize: '12px', color: '#ffffff', margin: '0', lineHeight: '1.4' }}>
            {isFake
              ? "This content shows signs of manipulation. We recommend verifying the source and exercising caution when sharing this content with others."
              : "This content appears to be authentic with no detected signs of manipulation. However, always verify sources independently."}
          </p>
        </div>

        {/* Heatmap Visualization */}
        {result.heatmap && (
          <div style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔥 Heatmap Visualization
            </h2>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '12px' }}>
              <img src={`data:image/png;base64,${result.heatmap}`} alt="Detection heatmap" style={{ maxWidth: '80%', maxHeight: '200px', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 6px 20px rgba(0,0,0,0.3)', border: '2px solid rgba(255,255,255,0.2)' }} />
            </div>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)', textAlign: 'center', lineHeight: '1.5', fontWeight: '400' }}>
              Red areas indicate regions flagged as potentially manipulated. Color intensity: Low → High manipulation likelihood.
            </p>
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.8)', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '8px', marginTop: 'auto' }}>
          Generated by TrueView AI – Explainable Deepfake Detection System
        </div>
      </div>

      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
        <motion.div className="max-w-3xl w-full" variants={containerVariants} initial="hidden" animate="visible">
        {/* Back Button */}
        <motion.button
          variants={itemVariants}
          onClick={onReset}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Upload
        </motion.button>

        {/* Result Card */}
        <motion.div variants={itemVariants} className="glass-dark rounded-2xl p-8 mb-8 glow-effect">
          {/* Result Status */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Detection Result</p>
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-3"
              >
                <span className={`text-4xl font-bold ${isFake ? "text-red-500" : "text-green-500"}`}>
                  {isFake ? "🔴" : "🟢"}
                </span>
                <span className={`text-3xl font-bold ${isFake ? "text-red-500" : "text-green-500"}`}>
                  {result.label}
                </span>
              </motion.div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-2">Confidence</p>
              <p className="text-3xl font-bold text-primary">{100 - fakePercentage}%</p>
            </div>
          </div>

          {/* Probability Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-semibold text-foreground">Fake Probability</p>
              <p className="text-sm font-semibold text-primary">{fakePercentage}%</p>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${fakePercentage}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={`h-full rounded-full ${
                  isFake ? "bg-linear-to-r from-red-500 to-red-600" : "bg-linear-to-r from-green-500 to-green-600"
                }`}
              />
            </div>
          </div>

          {/* Detection Visualization */}
          {result.heatmap && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Detection Visualization</h3>
              <div className="relative inline-block">
                <img
                  src={`data:image/png;base64,${result.heatmap}`}
                  alt="Detection heatmap overlay"
                  className="max-w-md rounded-lg shadow-lg"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  Heatmap Overlay
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Red areas indicate regions flagged as potentially manipulated
              </p>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-2">File Name</p>
              <p className="text-sm font-semibold text-foreground truncate">{result.fileName}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-2">Analysis Time</p>
              <p className="text-sm font-semibold text-foreground">{new Date(result.timestamp).toLocaleTimeString()}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-2">Processing Time</p>
              <p className="text-sm font-semibold text-foreground">~2.3 seconds</p>
            </div>
          </div>
        </motion.div>

        {/* Recommendation */}
        <motion.div variants={itemVariants} className="glass-dark rounded-2xl p-6 mb-8 border-l-4 border-primary">
          <p className="text-sm text-muted-foreground mb-2">Recommendation</p>
          <p className="text-foreground leading-relaxed">
            {isFake
              ? "This content shows signs of manipulation. We recommend verifying the source and exercising caution when sharing this content with others."
              : "This content appears to be authentic with no detected signs of manipulation. However, always verify sources independently."}
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleDownloadReport}
            disabled={isDownloading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-linear-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/50 transition-all disabled:opacity-50 glow-effect"
          >
            <Download className="w-5 h-5" />
            {isDownloading ? "Downloading..." : "Download Report"}
          </button>
          <button
            onClick={onReset}
            className="flex-1 px-6 py-3 glass rounded-xl font-semibold hover:bg-white/20 transition-all"
          >
            Analyze Another
          </button>
        </motion.div>
      </motion.div>
    </div>
    </>
  )
}
