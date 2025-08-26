"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface WalletConnectButtonProps {
  className?: string
}

const REQUIRED_CHAIN_ID = "0xc4" // Chain ID 196 in hex

export default function WalletConnectButton({ className }: WalletConnectButtonProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [address, setAddress] = useState<string>("")
  const [isConnecting, setIsConnecting] = useState(false)
  const [isCorrectChain, setIsCorrectChain] = useState(false)

  const checkChain = async () => {
    if (typeof window.ethereum === "undefined") return false

    try {
      const chainId = await window.ethereum.request({ method: "eth_chainId" })
      const isCorrect = chainId === REQUIRED_CHAIN_ID
      setIsCorrectChain(isCorrect)
      return isCorrect
    } catch (error) {
      console.error("Failed to check chain:", error)
      return false
    }
  }

  const switchToRequiredChain = async () => {
    if (typeof window.ethereum === "undefined") return false

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: REQUIRED_CHAIN_ID }],
      })
      return true
    } catch (error: any) {
      // Chain not added to wallet
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: REQUIRED_CHAIN_ID,
                chainName: "X Layer Mainnet",
                nativeCurrency: {
                  name: "OKB",
                  symbol: "OKB",
                  decimals: 18,
                },
                rpcUrls: ["https://rpc.xlayer.tech"],
                blockExplorerUrls: ["https://www.oklink.com/xlayer"],
              },
            ],
          })
          return true
        } catch (addError) {
          console.error("Failed to add chain:", addError)
          return false
        }
      }
      console.error("Failed to switch chain:", error)
      return false
    }
  }

  useEffect(() => {
    if (typeof window.ethereum !== "undefined") {
      checkChain()

      const handleChainChanged = (chainId: string) => {
        const isCorrect = chainId === REQUIRED_CHAIN_ID
        setIsCorrectChain(isCorrect)
        if (!isCorrect && isConnected) {
          setIsConnected(false)
          setAddress("")
        }
      }

      window.ethereum.on("chainChanged", handleChainChanged)
      return () => window.ethereum.removeListener("chainChanged", handleChainChanged)
    }
  }, [isConnected])

  const connectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      alert("Please install MetaMask or another Web3 wallet!")
      return
    }

    setIsConnecting(true)
    try {
      const chainCorrect = await checkChain()
      if (!chainCorrect) {
        const switched = await switchToRequiredChain()
        if (!switched) {
          alert("Please switch to X Layer Testnet (Chain ID: 196) to continue.")
          setIsConnecting(false)
          return
        }
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      })

      if (accounts.length > 0) {
        setAddress(accounts[0])
        setIsConnected(true)
        setIsCorrectChain(true)
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setIsConnected(false)
    setAddress("")
    setIsCorrectChain(false)
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <div className={className}>
      {!isConnected ? (
        <Button
          onClick={connectWallet}
          disabled={isConnecting}
          className="bg-gradient-to-r from-silver-medium to-silver-bright text-black hover:from-silver-bright hover:to-silver-medium transition-all duration-300 border border-silver-dark/30"
        >
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          {!isCorrectChain && (
            <div className="px-2 py-1 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs">
              Wrong Chain
            </div>
          )}
          <div className="px-3 py-2 bg-gradient-to-r from-silver-dark/20 to-silver-medium/20 border border-silver-medium/30 rounded-md text-silver-bright text-sm">
            {formatAddress(address)}
          </div>
          <Button
            onClick={disconnectWallet}
            variant="outline"
            size="sm"
            className="border-silver-medium/30 text-silver-bright hover:bg-silver-dark/20 bg-transparent"
          >
            Disconnect
          </Button>
        </div>
      )}
    </div>
  )
}

declare global {
  interface Window {
    ethereum?: any
  }
}
