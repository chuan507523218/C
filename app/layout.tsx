import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import WalletConnectButton from "@/components/wallet-connect-button"

export const metadata: Metadata = {
  title: "Silver Electric Border",
  description: "Dramatic silver electric border effect in Next.js",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="fixed top-4 right-4 z-50">
          <WalletConnectButton />
        </div>
        {children}
      </body>
    </html>
  )
}
