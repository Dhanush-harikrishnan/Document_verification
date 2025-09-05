import Head from "next/head"
import Link from "next/link"
import { DebugAuth } from "../ui/components/DebugAuth"

export default function DebugPage() {
  return (
    <div className="pageContainer">
      {/* Shared Background Elements */}
      <div className="backgroundGrid"></div>
      <div className="gradientOrb1"></div>
      <div className="gradientOrb2"></div>
      <div className="gradientOrb3"></div>
      <div className="backgroundParticles"></div>
      
      <div className="pageContent">
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <Head>
            <title>Debug - Internet Identity | Certificate Verification System</title>
          </Head>
          
          <h1 style={{ color: 'var(--text-primary)' }}>🔧 Debug Page - Internet Identity</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Use this page to test Internet Identity authentication functionality</p>
          
          <DebugAuth />
          
          <div style={{ 
            marginTop: "2rem", 
            background: "var(--glass-background)", 
            border: "1px solid var(--border-color)",
            padding: "1rem", 
            borderRadius: "var(--radius-lg)",
            backdropFilter: "blur(10px)"
          }}>
            <h3 style={{ color: 'var(--text-primary)' }}>📋 Testing Instructions:</h3>
            <ol style={{ color: 'var(--text-secondary)' }}>
              <li>Click &quot;🔐 Test Login&quot; to open Internet Identity</li>
              <li>Create or use existing Internet Identity</li>
              <li>Check if authentication data appears in debug info</li>
              <li>Test &quot;🔓 Test Logout&quot; to clear session</li>
              <li>Go back to main page and try uploading certificates</li>
            </ol>
          </div>
          
          <div style={{ marginTop: "1rem" }}>
            <Link href="/" style={{ color: "var(--primary-color)", textDecoration: "none" }}>
              ← Back to Main Application
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
