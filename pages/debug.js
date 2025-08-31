import React from 'react'

// Test all imports individually
console.log("=== Testing Certificate Service Import ===")

try {
  const service1 = require("../service/certificate-service")
  console.log("Require default:", service1.default)
  console.log("Require named:", service1.certificateService)
} catch (error) {
  console.error("Require error:", error.message)
}

try {
  import("../service/certificate-service").then(module => {
    console.log("Dynamic import default:", module.default)
    console.log("Dynamic import named:", module.certificateService)
  })
} catch (error) {
  console.error("Dynamic import error:", error.message)
}

export default function DebugPage() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Debug Certificate Service Import</h1>
      <p>Check browser console for import test results</p>
    </div>
  )
}
