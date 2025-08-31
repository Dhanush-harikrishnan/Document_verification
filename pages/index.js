/* eslint-disable @next/next/no-img-element */
import Head from "next/head"
import styles from "../ui/styles/Home.module.css"
import { ImageSection } from "../ui/components/ImageSection"

function HomePage() {
  return (
    <div className={styles.container}>
      <Head>
        <title>Document Verification System</title>
        <meta name="description" content="Secure document verification using blockchain technology" />
      </Head>
      <main className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            🔐 Document Verification System
          </h1>
          <p className={styles.subtitle}>
            Secure, decentralized document verification powered by Internet Computer
          </p>
        </div>
        <ImageSection />
      </main>
    </div>
  )
}

export default HomePage
