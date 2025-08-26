"use client"

import { useState, useEffect } from "react"

export default function ElectricBorderCard() {
  const [isMinting, setIsMinting] = useState(false)
  const [mintStatus, setMintStatus] = useState<string>("")
  const [isWalletConnected, setIsWalletConnected] = useState(false)
  const [isCorrectChain, setIsCorrectChain] = useState(false)
  const [walletAddress, setWalletAddress] = useState<string>("")

  const REQUIRED_CHAIN_ID = "0xc4" // Chain ID 196 in hex

  useEffect(() => {
    checkWalletConnection()

    if (typeof window.ethereum !== "undefined") {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          setIsWalletConnected(false)
          setWalletAddress("")
        } else {
          setIsWalletConnected(true)
          setWalletAddress(accounts[0])
        }
      }

      const handleChainChanged = (chainId: string) => {
        const isCorrect = chainId === REQUIRED_CHAIN_ID
        setIsCorrectChain(isCorrect)
      }

      window.ethereum.on("accountsChanged", handleAccountsChanged)
      window.ethereum.on("chainChanged", handleChainChanged)

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [])

  const checkWalletConnection = async () => {
    if (!window.ethereum) return

    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" })
      const chainId = await window.ethereum.request({ method: "eth_chainId" })

      setIsWalletConnected(accounts.length > 0)
      setWalletAddress(accounts[0] || "")
      setIsCorrectChain(chainId === REQUIRED_CHAIN_ID)
    } catch (error) {
      console.error("Failed to check wallet connection:", error)
    }
  }

  const handleMint = async () => {
    if (!window.ethereum) {
      setMintStatus("Please install MetaMask")
      return
    }

    if (!isWalletConnected) {
      setMintStatus("Please connect your wallet first")
      return
    }

    if (!isCorrectChain) {
      setMintStatus("Please switch to X Layer Mainnet (Chain ID: 196)")
      return
    }

    try {
      setIsMinting(true)
      setMintStatus("Preparing transaction...")

      setMintStatus("Sending transaction...")

      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: walletAddress,
            to: "0xd15F5a965110Eb20ef4B9210335F7A715b0a17B8",
            value: "0x71AFD498D0000", // 0.002 OKB in wei
            gas: "0x99FF9", // 21000 gas limit for simple transfer
          },
        ],
      })

      setMintStatus(`Success! TX: ${txHash.slice(0, 10)}...`)
      setTimeout(() => setMintStatus(""), 5000)
    } catch (error: any) {
      console.error("Mint error:", error)
      setMintStatus(error.message?.includes("rejected") ? "Transaction cancelled" : "Transaction failed")
      setTimeout(() => setMintStatus(""), 5000)
    } finally {
      setIsMinting(false)
    }
  }

  const getMintButtonState = () => {
    if (!isWalletConnected) {
      return { disabled: true, text: "Connect Wallet to Mint" }
    }
    if (!isCorrectChain) {
      return { disabled: true, text: "Wrong Chain - Switch to Chain 196" }
    }
    if (isMinting) {
      return { disabled: true, text: "Minting..." }
    }
    return { disabled: false, text: "Mint" }
  }

  const buttonState = getMintButtonState()

  return (
    <>
      <svg className="svg-container">
        <defs>
          <filter id="turbulent-displace" colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise1" seed="1" />
            <feOffset in="noise1" dx="0" dy="0" result="offsetNoise1">
              <animate attributeName="dy" values="700; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise2" seed="1" />
            <feOffset in="noise2" dx="0" dy="0" result="offsetNoise2">
              <animate attributeName="dy" values="0; -700" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise1" seed="2" />
            <feOffset in="noise1" dx="0" dy="0" result="offsetNoise3">
              <animate attributeName="dx" values="490; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise2" seed="2" />
            <feOffset in="noise2" dx="0" dy="0" result="offsetNoise4">
              <animate attributeName="dx" values="0; -490" dur="6s" repeatCount="indefinite" calcMode="linear" />
            </feOffset>

            <feComposite in="offsetNoise1" in2="offsetNoise2" result="part1" />
            <feComposite in="offsetNoise3" in2="offsetNoise4" result="part2" />
            <feBlend in="part1" in2="part2" mode="color-dodge" result="combinedNoise" />

            <feDisplacementMap
              in="SourceGraphic"
              in2="combinedNoise"
              scale="30"
              xChannelSelector="R"
              yChannelSelector="B"
            />
          </filter>
        </defs>
      </svg>

      <div className="card-container">
        <div className="inner-container">
          <div className="border-outer">
            <div className="main-card"></div>
          </div>
          <div className="glow-layer-1"></div>
          <div className="glow-layer-2"></div>
        </div>

        <div className="overlay-1"></div>
        <div className="overlay-2"></div>
        <div className="background-glow"></div>

        <div className="content-container">
          <div className="content-top">
            <div className="scrollbar-glass">Metallic</div>
            <p className="title">Silver Border</p>
          </div>

          <hr className="divider" />

          <div className="content-bottom">
            <p className="description">In case you&apos;d like to emphasize something with metallic elegance.</p>
            <div className="mint-section">
              <button
                onClick={handleMint}
                disabled={buttonState.disabled}
                className={`mint-button ${buttonState.disabled ? "disabled" : ""}`}
              >
                {buttonState.text}
              </button>
              {mintStatus && <p className="mint-status">{mintStatus}</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
