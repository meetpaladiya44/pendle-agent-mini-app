"use client";

import { useCallback, useState, useRef, useEffect } from "react";
import { useAccount, useSwitchChain, useChainId, useConnect, useDisconnect } from "wagmi";
import { arbitrum } from "wagmi/chains";
import { Button } from "../Button";

interface GameLevel {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prompts: string[];
  completed: boolean;
  unlocked: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface GameState {
  currentLevel: string;
  completedLevels: string[];
  currentPromptIndex: number;
  score: number;
  streak: number;
}

/**
 * GameTab component provides a gamified learning experience for Pendle Protocol
 */
export function GameTab() {
  // --- Game Data ---
  const gameLevels: GameLevel[] = [
    {
      id: 'basics',
      title: 'Pendle Basics',
      description: 'Learn the fundamentals of yield tokenization',
      difficulty: 'beginner',
      prompts: [
        'What is yield tokenization?',
        'Explain Principal Tokens (PT)',
        'Explain Yield Tokens (YT)',
        'How does Pendle split assets into PT and YT?'
      ],
      completed: false,
      unlocked: true
    },
    {
      id: 'amm',
      title: 'AMM Mechanics',
      description: 'Understand Pendle\'s unique Automated Market Maker',
      difficulty: 'beginner',
      prompts: [
        'How does Pendle\'s AMM differ from Uniswap?',
        'What makes Pendle\'s AMM special for yield products?',
        'Explain time-weighted pricing in Pendle'
      ],
      completed: false,
      unlocked: false
    },
    {
      id: 'trading',
      title: 'Trading Strategies',
      description: 'Master advanced trading strategies with PT and YT',
      difficulty: 'intermediate',
      prompts: [
        'How to hedge yield farming positions?',
        'What is a long PT position?',
        'Explain YT speculation strategy',
        'How to create synthetic fixed-rate positions?'
      ],
      completed: false,
      unlocked: false
    },
    {
      id: 'advanced',
      title: 'Advanced Concepts',
      description: 'Explore complex DeFi strategies and arbitrage',
      difficulty: 'advanced',
      prompts: [
        'Explain PT/YT arbitrage opportunities',
        'How do interest rate expectations affect token prices?',
        'What happens when YT expires?',
        'Advanced hedging strategies for institutional users'
      ],
      completed: false,
      unlocked: false
    }
  ];

  const achievements: Achievement[] = [
    { id: 'first-step', title: 'First Steps', description: 'Complete your first learning prompt', icon: '👶', unlocked: false },
    { id: 'basics-master', title: 'Basics Master', description: 'Complete all beginner levels', icon: '🎓', unlocked: false },
    { id: 'streak-5', title: 'Learning Streak', description: 'Complete 5 prompts in a row', icon: '🔥', unlocked: false },
    { id: 'amm-expert', title: 'AMM Expert', description: 'Master AMM mechanics', icon: '⚡', unlocked: false },
    { id: 'trading-pro', title: 'Trading Pro', description: 'Master trading strategies', icon: '📈', unlocked: false },
    { id: 'pendle-ninja', title: 'Pendle Ninja', description: 'Complete all advanced levels', icon: '🥷', unlocked: false }
  ];

  // --- State ---
  const [gameState, setGameState] = useState<GameState>({
    currentLevel: 'basics',
    completedLevels: [],
    currentPromptIndex: 0,
    score: 0,
    streak: 0
  });
  const [currentResponse, setCurrentResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  // --- Refs ---
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // --- Hooks ---
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending: isChainSwitching } = useSwitchChain();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  // --- Effects ---
  useEffect(() => {
    // Auto-focus the input when component mounts and is ready
    if (inputRef.current && isConnected && chainId === arbitrum.id) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isConnected, chainId]);

  // Update level unlocks based on progress
  useEffect(() => {
    const currentLevelIndex = gameLevels.findIndex(l => l.id === gameState.currentLevel);
    const nextLevel = gameLevels[currentLevelIndex + 1];

    if (nextLevel && !nextLevel.unlocked && gameState.completedLevels.includes(gameState.currentLevel)) {
      // Unlock next level
      nextLevel.unlocked = true;
    }
  }, [gameState.completedLevels, gameState.currentLevel]);

  // --- Helpers ---
  const getCurrentLevel = () => {
    return gameLevels.find(l => l.id === gameState.currentLevel)!;
  };

  const getCurrentPrompt = () => {
    const level = getCurrentLevel();
    return level.prompts[gameState.currentPromptIndex];
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '🌱';
      case 'intermediate': return '🚀';
      case 'advanced': return '💎';
      default: return '🎯';
    }
  };

  const checkAchievements = (newGameState: GameState) => {
    const unlockedAchievements = achievements.filter(achievement => {
      if (achievement.unlocked) return false;

      switch (achievement.id) {
        case 'first-step':
          return newGameState.score > 0;
        case 'basics-master':
          return newGameState.completedLevels.includes('basics');
        case 'streak-5':
          return newGameState.streak >= 5;
        case 'amm-expert':
          return newGameState.completedLevels.includes('amm');
        case 'trading-pro':
          return newGameState.completedLevels.includes('trading');
        case 'pendle-ninja':
          return newGameState.completedLevels.includes('advanced');
        default:
          return false;
      }
    });

    unlockedAchievements.forEach(achievement => {
      achievement.unlocked = true;
      setShowAchievement(achievement.id);
      setTimeout(() => setShowAchievement(null), 3000);
    });
  };

  // --- Handlers ---
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentResponse.trim() || isLoading) return;

    setIsLoading(true);

    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 1500));

      // For now, any response is considered correct in this gamified learning
      // In a real implementation, you might want to check against expected answers
      const isCorrect = true; // Mock correct answer

      if (isCorrect) {
        const newScore = gameState.score + (getCurrentLevel().difficulty === 'beginner' ? 10 :
                          getCurrentLevel().difficulty === 'intermediate' ? 20 : 30);

        const newStreak = gameState.streak + 1;
        const currentLevel = getCurrentLevel();

        let newGameState = {
          ...gameState,
          score: newScore,
          streak: newStreak,
          currentPromptIndex: gameState.currentPromptIndex + 1
        };

        // Check if level is completed
        if (newGameState.currentPromptIndex >= currentLevel.prompts.length) {
          newGameState = {
            ...newGameState,
            currentPromptIndex: 0,
            completedLevels: [...gameState.completedLevels, gameState.currentLevel],
            currentLevel: gameLevels[gameLevels.findIndex(l => l.id === gameState.currentLevel) + 1]?.id || gameState.currentLevel
          };
        }

        setGameState(newGameState);
        checkAchievements(newGameState);
      }

      setCurrentResponse('');

    } catch (error) {
      console.error('Game submission error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentResponse, isLoading, gameState]);

  const handleLevelSelect = (levelId: string) => {
    const level = gameLevels.find(l => l.id === levelId);
    if (level?.unlocked) {
      setGameState(prev => ({
        ...prev,
        currentLevel: levelId,
        currentPromptIndex: 0
      }));
    }
  };

  // --- Render ---
  const currentLevel = getCurrentLevel();
  const currentPrompt = getCurrentPrompt();
  const progress = ((gameState.currentPromptIndex + gameState.completedLevels.length * 4) / (gameLevels.length * 4)) * 100;

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-purple-900/10 dark:via-blue-900/10 dark:to-indigo-900/10 relative overflow-hidden">
      {/* Achievement Notification */}
      {showAchievement && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right duration-500">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-4 rounded-xl shadow-xl border-2 border-yellow-300">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">
                {achievements.find(a => a.id === showAchievement)?.icon}
              </span>
              <div>
                <h3 className="font-bold text-lg">Achievement Unlocked!</h3>
                <p className="text-sm opacity-90">
                  {achievements.find(a => a.id === showAchievement)?.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connection Status Banner */}
      {(!isConnected || chainId !== arbitrum.id) && (
        <div className={`mx-4 mt-2 mb-2 p-4 rounded-2xl border backdrop-blur-sm ${
          !isConnected
            ? 'bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 dark:from-orange-900/20 dark:via-amber-900/20 dark:to-red-900/20 border-orange-200 dark:border-orange-700'
            : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-700'
        }`}>
          <div className="text-center space-y-3">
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

            <div className="space-y-2">
              {!isConnected ? (
                <>
                  <h3 className="text-lg font-bold text-orange-800 dark:text-orange-200">
                    🔐 Connect Your Wallet
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-sm mx-auto">
                    Connect your wallet to start your Pendle learning journey!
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

      {/* Header with Stats */}
      <div className="px-6 pt-4 pb-2">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">🎮 Pendle Learning Quest</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Master yield tokenization through gamified learning</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{gameState.score}</div>
              <div className="text-xs text-gray-500">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{gameState.streak}</div>
              <div className="text-xs text-gray-500">Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{Math.round(progress)}%</div>
              <div className="text-xs text-gray-500">Progress</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
          <div
            className="bg-gradient-to-r from-purple-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden relative" style={{
        marginTop: (!isConnected || chainId !== arbitrum.id) ? '20px' : '0px'
      }}>
        <div className="h-full overflow-y-auto px-6 pb-24 space-y-6">
          {/* Level Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {gameLevels.map((level) => (
              <button
                key={level.id}
                onClick={() => handleLevelSelect(level.id)}
                disabled={!level.unlocked}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  gameState.currentLevel === level.id
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 shadow-lg'
                    : level.unlocked
                    ? 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-300 hover:shadow-md'
                    : 'border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{getDifficultyIcon(level.difficulty)}</span>
                  {level.completed && <span className="text-green-500">✅</span>}
                  {!level.unlocked && <span className="text-gray-400">🔒</span>}
                </div>
                <h3 className="font-semibold text-left mb-1">{level.title}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 text-left mb-2">{level.description}</p>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(level.difficulty)}`}>
                  {level.difficulty}
                </div>
              </button>
            ))}
          </div>

          {/* Current Challenge */}
          {isConnected && chainId === arbitrum.id && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">{getDifficultyIcon(currentLevel.difficulty)}</span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{currentLevel.title}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{currentLevel.description}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentLevel.difficulty)}`}>
                  Question {gameState.currentPromptIndex + 1} of {currentLevel.prompts.length}
                </div>
              </div>

              {/* Current Prompt */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  💡 Learning Challenge
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                  {currentPrompt}
                </p>
              </div>

              {/* Response Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Answer
                  </label>
                  <textarea
                    ref={inputRef}
                    value={currentResponse}
                    onChange={(e) => setCurrentResponse(e.target.value)}
                    placeholder="Explain your understanding of this concept..."
                    disabled={isLoading}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none disabled:opacity-50"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      💎 Earn {currentLevel.difficulty === 'beginner' ? '10' : currentLevel.difficulty === 'intermediate' ? '20' : '30'} points
                    </div>
                    {gameState.streak > 0 && (
                      <div className="text-sm text-orange-600 dark:text-orange-400">
                        🔥 {gameState.streak} streak
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={!currentResponse.trim() || isLoading}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </div>
                    ) : (
                      <>
                        <span>Submit Answer</span>
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Achievements */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">🏆 Achievements</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    achievement.unlocked
                      ? 'border-yellow-300 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{achievement.icon}</span>
                    <div>
                      <h4 className="font-semibold text-sm">{achievement.title}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{achievement.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
