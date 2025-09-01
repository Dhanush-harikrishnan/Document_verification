import Head from "next/head"
import Link from "next/link"
import { DebugAuth } from "../ui/components/DebugAuth"

export default function DebugPage() {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <Head>
        <title>Debug - Internet Identity | Certificate Verification System</title>
      </Head>
      
      <h1>🔧 Debug Page - Internet Identity</h1>
      <p>Use this page to test Internet Identity authentication functionality</p>
      
      <DebugAuth />
      
      <div style={{ marginTop: "2rem", background: "#fff3cd", padding: "1rem", borderRadius: "8px" }}>
        <h3>📋 Testing Instructions:</h3>
        <ol>
          <li>Click &quot;🔐 Test Login&quot; to open Internet Identity</li>
          <li>Create or use existing Internet Identity</li>
          <li>Check if authentication data appears in debug info</li>
          <li>Test &quot;🔓 Test Logout&quot; to clear session</li>
          <li>Go back to main page and try uploading certificates</li>
        </ol>
      </div>
      
      <div style={{ marginTop: "1rem" }}>
        <Link href="/" style={{ color: "#007bff", textDecoration: "none" }}>
          ← Back to Main Application
        </Link>
      </div>
    </div>
  )
}
