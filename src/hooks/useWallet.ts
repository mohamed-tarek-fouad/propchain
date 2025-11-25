import { useState, useEffect, useCallback } from 'react';
import { EthereumProvider, WalletConnectionState, WalletConnectionResult } from '../types';

declare const window: EthereumProvider;

const DISCONNECT_FLAG_KEY = 'wallet_disconnected';

export const useWallet = () => {
  const [state, setState] = useState<WalletConnectionState>({
    isConnected: false,
    address: null,
    isConnecting: false,
    error: null,
  });

  // Check if MetaMask is installed
  const isMetaMaskInstalled = (): boolean => {
    return typeof window !== 'undefined' && 
           typeof window.ethereum !== 'undefined' && 
           window.ethereum.isMetaMask === true;
  };

  // Truncate wallet address for display
  const truncateAddress = (address: string): string => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Handle account changes
  const handleAccountsChanged = useCallback((...args: unknown[]) => {
    const accounts = args[0] as string[];
    if (accounts.length === 0) {
      // User disconnected their account - mark as explicitly disconnected
      localStorage.setItem(DISCONNECT_FLAG_KEY, 'true');
      setState({
        isConnected: false,
        address: null,
        isConnecting: false,
        error: null,
      });
    } else {
      // User switched accounts
      setState(prev => ({
        ...prev,
        address: accounts[0],
      }));
    }
  }, []);

  // Handle chain changes
  const handleChainChanged = useCallback(() => {
    // Reload the page when chain changes
    window.location.reload();
  }, []);

  // Check if already connected
  const checkConnection = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      return;
    }

    // Don't auto-reconnect if user explicitly disconnected
    const wasDisconnected = localStorage.getItem(DISCONNECT_FLAG_KEY) === 'true';
    if (wasDisconnected) {
      return;
    }

    try {
      const accounts = await window.ethereum!.request({
        method: 'eth_accounts',
      }) as string[];

      if (accounts.length > 0) {
        setState({
          isConnected: true,
          address: accounts[0],
          isConnecting: false,
          error: null,
        });
        // Set up account change listener
        window.ethereum!.on('accountsChanged', handleAccountsChanged);
        window.ethereum!.on('chainChanged', handleChainChanged);
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  }, [handleAccountsChanged, handleChainChanged]);

  // Connect to MetaMask
  const connect = useCallback(async (): Promise<WalletConnectionResult> => {
    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    // Check if MetaMask is installed
    if (!isMetaMaskInstalled()) {
      const error = 'MetaMask is not installed. Please install MetaMask to continue.';
      setState({
        isConnected: false,
        address: null,
        isConnecting: false,
        error,
      });
      return {
        success: false,
        error,
      };
    }

    try {
      // Request account access
      const accounts = await window.ethereum!.request({
        method: 'eth_requestAccounts',
      }) as string[];

      if (accounts.length > 0) {
        const address = accounts[0];
        setState({
          isConnected: true,
          address,
          isConnecting: false,
          error: null,
        });

        // Clear disconnect flag since user is connecting
        localStorage.removeItem(DISCONNECT_FLAG_KEY);

        // Set up account change listener
        window.ethereum!.on('accountsChanged', handleAccountsChanged);
        window.ethereum!.on('chainChanged', handleChainChanged);

        return {
          success: true,
          address,
        };
      } else {
        const error = 'No accounts found. Please unlock your MetaMask wallet.';
        setState({
          isConnected: false,
          address: null,
          isConnecting: false,
          error,
        });
        return {
          success: false,
          error,
        };
      }
    } catch (error: unknown) {
      let errorMessage = 'Failed to connect wallet. Please try again.';

      if (error && typeof error === 'object' && 'code' in error) {
        const errorCode = (error as { code: number }).code;
        
        // User rejected the request
        if (errorCode === 4001) {
          errorMessage = 'Connection request rejected. Please try again when ready.';
        } else if (errorCode === -32002) {
          errorMessage = 'Connection request already pending. Please check MetaMask.';
        } else if (errorCode === -32602) {
          errorMessage = 'Invalid parameters. Please try again.';
        } else if (errorCode === -32603) {
          errorMessage = 'Internal error occurred. Please try again.';
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setState({
        isConnected: false,
        address: null,
        isConnecting: false,
        error: errorMessage,
      });

      return {
        success: false,
        error: errorMessage,
      };
    }
  }, [handleAccountsChanged, handleChainChanged]);

  // Disconnect wallet
  const disconnect = useCallback(() => {
    if (isMetaMaskInstalled() && window.ethereum) {
      // Remove event listeners
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    }

    // Mark as explicitly disconnected to prevent auto-reconnect on refresh
    localStorage.setItem(DISCONNECT_FLAG_KEY, 'true');

    setState({
      isConnected: false,
      address: null,
      isConnecting: false,
      error: null,
    });
  }, [handleAccountsChanged, handleChainChanged]);

  // Check connection on mount
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  // Cleanup listeners on unmount
  useEffect(() => {
    return () => {
      if (isMetaMaskInstalled() && window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [handleAccountsChanged, handleChainChanged]);

  return {
    ...state,
    connect,
    disconnect,
    isMetaMaskInstalled,
    truncateAddress,
  };
};

