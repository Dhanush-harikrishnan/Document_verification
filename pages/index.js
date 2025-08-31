/* eslint-disable @next/next/no-img-element */
import Head from "next/head"
import styles from "../ui/styles/Home.module.css"
import { CertificateSection } from "../ui/components/CertificateSection"

function HomePage() {
  return (
    <div className={styles.container}>
      <Head>
        <title>Certificate Verification System | Internet Computer</title>
        <meta name="description" content="Secure certificate verification using blockchain technology on Internet Computer" />
        <meta name="keywords" content="certificate verification, blockchain, Internet Computer, document authentication, tamper-proof" />
      </Head>
      <main className={styles.main}>
        <CertificateSection />
      </main>
    </div>
  )
}

export default HomePage
