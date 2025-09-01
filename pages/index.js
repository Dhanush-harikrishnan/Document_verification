/* eslint-disable @next/next/no-img-element */
import Head from "next/head"
import { useState } from "react"
import { Navigation } from "../ui/components/Navigation"
import { UploadSection } from "../ui/components/UploadSection"
import { VerificationSection } from "../ui/components/VerificationSection"
import styles from "../ui/styles/Home.module.css"

function HomePage() {
  const [activeTab, setActiveTab] = useState("verify")

  const handleTabChange = (tab) => {
    setActiveTab(tab)
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Certificate Verification System | Internet Computer</title>
        <meta name="description" content="Secure certificate verification using blockchain technology on Internet Computer with Internet Identity authentication" />
        <meta name="keywords" content="certificate verification, blockchain, Internet Computer, document authentication, tamper-proof, Internet Identity" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navigation */}
      <Navigation activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Main Content */}
      <main className={styles.main}>
        <div className={styles.content}>
          {activeTab === "verify" && <VerificationSection />}
          {activeTab === "upload" && <UploadSection />}
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>
            🔐 Powered by{" "}
            <a href="https://internetcomputer.org" target="_blank" rel="noopener noreferrer">
              Internet Computer
            </a>
            {" "}| Secured with{" "}
            <a href="https://identity.ic0.app" target="_blank" rel="noopener noreferrer">
              Internet Identity
            </a>
          </p>
          <p className={styles.disclaimer}>
            All certificates are stored immutably on the blockchain for maximum security and transparency.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
