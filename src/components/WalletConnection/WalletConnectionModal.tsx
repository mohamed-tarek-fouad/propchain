import React, { useState } from 'react';
import { X, Wallet, AlertCircle, ExternalLink, Loader2 } from 'lucide-react';
import { WalletConnectionResult } from '../../types';

interface WalletConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: () => Promise<WalletConnectionResult>;
  isMetaMaskInstalled: boolean;
  isConnecting: boolean;
  error: string | null;
  onConnectSuccess?: (address: string) => void;
}

export const WalletConnectionModal: React.FC<WalletConnectionModalProps> = ({
  isOpen,
  onClose,
  onConnect,
  isMetaMaskInstalled,
  isConnecting,
  error,
  onConnectSuccess,
}) => {
  const [connectionError, setConnectionError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnectMetaMask = async () => {
    setConnectionError(null);
    const result = await onConnect();

    if (result.success && result.address) {
      onConnectSuccess?.(result.address);
      onClose();
    } else {
      setConnectionError(result.error || 'Failed to connect wallet');
    }
  };

  const handleClose = () => {
    setConnectionError(null);
    onClose();
  };

  const displayError = connectionError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-6 z-10 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Connect Wallet</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
            disabled={isConnecting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <p className="text-gray-600 mb-4">
            Connect your wallet to access NFT properties and blockchain features.
          </p>

          {/* MetaMask Option */}
          {isMetaMaskInstalled ? (
            <button
              onClick={handleConnectMetaMask}
              disabled={isConnecting}
              className="w-full flex items-center space-x-4 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">MetaMask</div>
                <div className="text-sm text-gray-600">Connect using MetaMask wallet</div>
              </div>
              {isConnecting ? (
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              ) : (
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              )}
            </button>
          ) : (
            <div className="p-4 border-2 border-gray-200 rounded-lg bg-gray-50">
              <div className="flex items-start space-x-4">
                <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 mb-2">
                    MetaMask Not Installed
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    Please install MetaMask to connect your wallet.
                  </p>
                  <a
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    <span>Install MetaMask</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {displayError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-red-800 mb-1">
                    Connection Error
                  </div>
                  <div className="text-sm text-red-700">{displayError}</div>
                </div>
              </div>
            </div>
          )}

          {/* Connection Status */}
          {isConnecting && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <div className="text-sm text-blue-800">
                  Connecting to MetaMask...
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            By connecting, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};

