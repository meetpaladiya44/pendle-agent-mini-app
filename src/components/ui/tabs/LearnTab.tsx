"use client";

import { useCallback, useState, useRef, useEffect } from "react";
import { useAccount, useSwitchChain, useChainId, useConnect, useDisconnect } from "wagmi";
import { arbitrum } from "wagmi/chains";
import { Button } from "../Button";

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

/**
 * Simplified message bubble component for learning interface
 */
function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2 ${isUser ? 'space-x-reverse' : ''}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg ${
          isUser
            ? 'bg-blue-600'
            : isSystem
            ? 'bg-orange-600'
            : 'bg-gradient-to-br from-purple-500 to-indigo-600'
        }`}>
          {isUser ? (
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          ) : isSystem ? (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          )}
        </div>

        {/* Message Content */}
        <div className={`px-4 py-3 rounded-2xl shadow-lg border ${
          isUser
            ? 'bg-blue-600 text-white border-blue-600 rounded-br-md'
            : isSystem
            ? 'bg-orange-100 dark:bg-orange-900 text-orange-900 dark:text-orange-100 border-orange-200 dark:border-orange-700'
            : 'bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 text-purple-900 dark:text-purple-100 border-purple-200 dark:border-purple-700 rounded-bl-md'
        }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
            {message.content}
          </p>
          <p className={`text-xs mt-2 ${
            isUser ? 'text-blue-100' : isSystem ? 'text-orange-700' : 'text-purple-600'
          }`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * LearnTab component provides gamified learning experience for Pendle protocol
 */
export function LearnTab() {
  // --- State ---
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: `🎓 Welcome to Pendle Learning Hub!

I'm your AI tutor for mastering Pendle Protocol and DeFi concepts! Here you can learn about:

🧩 **Yield Tokenization**
• How Principal Tokens (PT) and Yield Tokens (YT) work
• Trading future yield independently
• Understanding token expiration and redemption

📊 **Pendle Markets**
• Automated Market Maker (AMM) mechanics
• Price discovery for yield instruments
• Market dynamics and arbitrage opportunities

💰 **Practical Scenarios**
• Hedging yield positions
• Speculating on interest rate changes
• Creating structured products

Ask me anything in plain English! For example:
• "Explain how PT and YT work"
• "How does Pendle's AMM differ from Uniswap?"
• "Show me a hedging strategy example"
• "What happens when a YT expires?"`,
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // --- Refs ---
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // --- Hooks ---
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending: isChainSwitching } = useSwitchChain();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  // --- Effects ---
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Auto-focus the input when component mounts and is ready
    if (inputRef.current && isConnected && chainId === arbitrum.id) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isConnected, chainId]);

  // --- Helpers ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (type: ChatMessage['type'], content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type,
      content,
      timestamp: new Date(),
    };
    console.log('Adding message:', newMessage);
    setMessages(prev => [...prev, newMessage]);
  };

  // --- Learning Content Database ---
  const getLearningResponse = (query: string): string => {
    const q = query.toLowerCase();

    // PT and YT explanations
    if (q.includes('pt') && q.includes('yt') || q.includes('principal') && q.includes('yield')) {
      return `🧩 **Principal Tokens (PT) vs Yield Tokens (YT)**

**Principal Tokens (PT):**
• Represents the underlying asset (e.g., stETH) without future yield
• Acquired at a discount, redeemed at face value at maturity
• Similar to zero-coupon bonds - you get your principal back
• Can be traded independently of yield expectations

**Yield Tokens (YT):**
• Represents the future yield generated by the asset
• Earn periodic yield payments but expire worthless at maturity
• Allows speculation on future interest rates
• Enables hedging against yield volatility

**Real-world Example:**
If you deposit $1000 stETH earning 5% APY:
• PT: Worth ~$1000 (principal value)
• YT: Worth ~$50 (annual yield value)

You can trade these separately based on your market outlook!`;
    }

    // AMM explanation
    if (q.includes('amm') || q.includes('automated market maker')) {
      return `📊 **Pendle's AMM vs Traditional AMMs**

**Traditional AMMs (Uniswap, SushiSwap):**
• Trade spot tokens (ETH/USDC)
• Price determined by x*y=k formula
• Impermanent loss from volatility

**Pendle's AMM:**
• Trades yield instruments (PT/YT pairs)
• More complex pricing with time decay
• Designed for yield tokenization products

**Key Innovation:**
• Time-weighted pricing for expiring tokens
• Built-in mechanisms for PT/YT equilibrium
• Specialized for DeFi yield products

This allows sophisticated yield management strategies!`;
    }

    // Hedging strategies
    if (q.includes('hedg') || q.includes('strategy')) {
      return `🛡️ **Yield Hedging Strategies with Pendle**

**Scenario 1: Protecting Yield Farm Position**
You have 100 ETH in a liquidity pool earning 10% APY.

**Hedging Strategy:**
1. Buy YT tokens representing future yield
2. If rates drop, YT value decreases but you earn more from farming
3. If rates rise, YT value increases, offsetting farming losses

**Scenario 2: Speculating on Rate Changes**
• Buy PT + YT = Long position on underlying asset
• Buy PT, Short YT = Bullish on rates (expecting higher yields)
• Buy YT, Short PT = Bearish on rates (expecting lower yields)

**Risk Management:**
• Use YT to hedge against yield volatility
• Create synthetic fixed-rate positions
• Diversify across different protocols and maturities`;
    }

    // Token expiration
    if (q.includes('expir') || q.includes('maturit')) {
      return `⏰ **Token Expiration and Maturity**

**What happens at maturity:**
• YT tokens expire worthless (no value)
• PT tokens can be redeemed 1:1 for underlying asset
• All accrued yield is distributed to YT holders

**Timeline Example:**
Month 1-12: YT earns periodic yield payments
Month 12: YT expires, PT redeems for principal

**Trading Dynamics:**
• YT value decays as maturity approaches
• PT value approaches face value near maturity
• Arbitrage opportunities arise from mispricings

**Best Practices:**
• Don't hold YT through expiration
• Monitor maturity dates carefully
• Plan redemption strategies in advance`;
    }

    // Market dynamics
    if (q.includes('market') || q.includes('price') || q.includes('trading')) {
      return `📈 **Pendle Market Dynamics**

**Price Discovery:**
• PT prices reflect discounted principal value
• YT prices reflect expected future yield
• Market sentiment drives token valuations

**Key Factors:**
• Interest rate expectations
• Protocol risk assessments
• Market volatility and uncertainty
• Maturity timeline (time decay)

**Trading Strategies:**
• **Yield Farming:** Long PT, earn yield from underlying
• **Speculation:** Trade YT based on rate expectations
• **Arbitrage:** Exploit price inefficiencies between PT/YT
• **Hedging:** Use YT to protect against yield volatility

**Real-time Example:**
Current stETH PT (Dec 2024): Trading at 0.95 ETH
Current stETH YT (Dec 2024): Trading at 0.03 ETH

Combined value: ~0.98 ETH (vs 1.0 ETH spot due to yield expectations)`;
    }

    // Default educational response
    return `🤔 Let me help you understand that better!

**I can explain:**
• How Principal Tokens (PT) and Yield Tokens (YT) work
• Pendle's AMM mechanics and market dynamics
• Practical hedging and trading strategies
• Token expiration and maturity processes

**Try asking:**
• "Explain PT and YT tokens"
• "How does Pendle's AMM work?"
• "Show me a hedging strategy"
• "What happens when YT expires?"

What specific aspect of Pendle would you like to explore?`;
  };

  // --- Handlers ---
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    addMessage('user', userMessage);
    setInputValue('');
    setIsLoading(true);

    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get educational response
      const response = getLearningResponse(userMessage);
      addMessage('assistant', response);

    } catch (error) {
      console.error('Learning error:', error);
      addMessage('system', '❌ Sorry, I couldn\'t process your learning request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading]);

  // --- Render ---
  return (
    <div className="flex flex-col h-[calc(100vh-200px)] bg-gradient-to-br from-slate-50 via-white to-purple-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-purple-900/10 relative overflow-hidden">
      {/* Connection Status Banner */}
      {(!isConnected || chainId !== arbitrum.id) && (
        <div className={`mx-4 mt-2 mb-2 p-4 rounded-2xl border backdrop-blur-sm ${
          !isConnected
            ? 'bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 dark:from-orange-900/20 dark:via-amber-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-700'
            : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-700'
        }`}>
          <div className="text-center space-y-3">
            {/* Icon */}
            <div className="flex justify-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${
                !isConnected
                  ? 'bg-gradient-to-br from-orange-400 to-red-500'
                  : 'bg-gradient-to-br from-blue-400 to-indigo-500'
              }`}>
                {!isConnected ? (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m0-4l4-4" />
                  </svg>
                )}
              </div>
            </div>

            {/* Text */}
            <div className="space-y-2">
              {!isConnected ? (
                <>
                  <h3 className="text-lg font-bold text-orange-800 dark:text-orange-200">
                    🔐 Connect Your Wallet
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-sm mx-auto">
                    Connect your wallet to start learning about Pendle and DeFi.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-bold text-blue-800 dark:text-blue-200">
                    🌐 Switch to Arbitrum
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-sm mx-auto">
                    Switch to Arbitrum network to explore Pendle concepts.
                  </p>
                </>
              )}
            </div>

            {/* Action Buttons */}
            {!isConnected ? (
              <div className="flex flex-col sm:flex-row gap-2 justify-center items-center pt-1">
                <Button
                  onClick={() => connect({ connector: connectors[2] })}
                  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                >
                  Connect MetaMask
                </Button>
                <Button
                  onClick={() => connect({ connector: connectors[1] })}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                >
                  Connect Coinbase
                </Button>
              </div>
            ) : (
              <div className="pt-1">
                <Button
                  onClick={() => switchChain({ chainId: arbitrum.id })}
                  disabled={isChainSwitching}
                  isLoading={isChainSwitching}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 text-sm"
                >
                  {isChainSwitching ? 'Switching...' : 'Switch to Arbitrum'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-hidden relative" style={{
        marginTop: (!isConnected || chainId !== arbitrum.id) ? '20px' : '0px'
      }}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(147,51,234,0.05)_1px,transparent_0)] bg-[size:20px_20px]"></div>
        </div>

        {/* Messages Scroll Area */}
        <div className="h-full overflow-y-auto px-4 py-6 pb-24 space-y-6" style={{
          scrollBehavior: 'smooth',
          paddingTop: (!isConnected || chainId !== arbitrum.id) ? '10px' : '24px'
        }}>
          {/* Welcome Message for Empty State */}
          {messages.length <= 1 && (
            <div className="text-center py-8 opacity-60">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-base font-medium">
                Ready to start learning about Pendle!
              </p>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start mb-6 animate-in fade-in duration-200">
              <div className="flex items-end space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-xl">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-700 rounded-2xl rounded-bl-md px-5 py-4 shadow-xl backdrop-blur-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-sm text-purple-700 dark:text-purple-300 font-medium">AI is thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Form */}
      <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 shadow-lg">
        <form onSubmit={handleSubmit} className="flex space-x-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isConnected && chainId === arbitrum.id
                ? "Ask me anything about Pendle... (e.g., 'Explain PT and YT')"
                : "Connect your wallet first to start learning..."
              }
              disabled={isLoading || !isConnected || chainId !== arbitrum.id}
              className="w-full px-5 py-4 pr-12 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 shadow-md transition-all duration-200 text-base font-medium disabled:opacity-50 relative z-10"
              autoComplete="off"
              style={{
                pointerEvents: 'auto',
                cursor: (isLoading || !isConnected || chainId !== arbitrum.id) ? 'not-allowed' : 'text'
              }}
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => setInputValue('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100 z-20"
                style={{
                  color: '#6b7280',
                  pointerEvents: 'auto'
                }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading || !isConnected || chainId !== arbitrum.id}
            className={`px-6 py-4 font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 relative z-10 ${
              !inputValue.trim() || isLoading || !isConnected || chainId !== arbitrum.id
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700 text-white cursor-pointer'
            }`}
            style={{
              pointerEvents: 'auto',
              minWidth: '100px'
            }}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">Thinking...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span className={`text-sm font-medium ${
                  !inputValue.trim() || !isConnected || chainId !== arbitrum.id ? 'text-gray-500' : 'text-white'
                }`}>
                  Learn
                </span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
