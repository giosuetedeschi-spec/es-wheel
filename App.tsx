import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CATEGORIES, TURN_DURATION, FEEDBACK_THRESHOLDS } from './constants';
import { Question, Player, GamePhase } from './types';
import allQuestions from './data/questions';
import Wheel from './components/Wheel';
import QuestionModal from './components/QuestionModal';

const App: React.FC = () => {
  // State
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TURN_DURATION);
  const [currentCategory, setCurrentCategory] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<string>>(new Set());
  const [isSpinning, setIsSpinning] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // Replaced setupPlayerCount with name array
  const [setupPlayerNames, setSetupPlayerNames] = useState<string[]>(['Player 1', 'Player 2']);

  const currentPlayer = players[currentPlayerIndex];

  // --- Timer Logic ---
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            setPhase('turn_transition');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  // --- Actions ---

  const handleAddPlayer = () => {
    if (setupPlayerNames.length < 8) {
      setSetupPlayerNames([...setupPlayerNames, `Player ${setupPlayerNames.length + 1}`]);
    }
  };

  const handleRemovePlayer = (index: number) => {
    if (setupPlayerNames.length > 1) {
      const newNames = setupPlayerNames.filter((_, i) => i !== index);
      setSetupPlayerNames(newNames);
    }
  };

  const handleNameChange = (index: number, value: string) => {
    const newNames = [...setupPlayerNames];
    newNames[index] = value;
    setSetupPlayerNames(newNames);
  };

  const startGame = () => {
    const newPlayers: Player[] = setupPlayerNames.map((name, i) => ({
      id: i + 1,
      name: name.trim() || `Player ${i + 1}`,
      score: 0,
    }));
    setPlayers(newPlayers);
    setPhase('instructions');
  };

  const startTurn = () => {
    setPhase('game');
    setTimeLeft(TURN_DURATION);
    setIsTimerRunning(true);
    setCurrentCategory(null);
    setActiveQuestion(null);
    setUsedQuestionIds(new Set()); // Reset questions for the new player/turn
  };

  const resetGame = () => {
    setPhase('setup');
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setTimeLeft(TURN_DURATION);
    setCurrentCategory(null);
    setActiveQuestion(null);
    setUsedQuestionIds(new Set());
    setIsSpinning(false);
    setIsTimerRunning(false);
  };

  const handleSpinClick = () => {
    if (isSpinning || currentCategory || phase !== 'game') return;
    setIsSpinning(true);
  };

  const handleSpinEnd = useCallback((category: string) => {
    // Check if category has any available questions left
    const hasQuestions = allQuestions.some(q => 
      q.category === category && !usedQuestionIds.has(q.id)
    );

    if (!hasQuestions) {
      // Check if ANY questions exist on the board to avoid infinite loop
      const anyQuestionsLeft = allQuestions.some(q => !usedQuestionIds.has(q.id));
      
      if (!anyQuestionsLeft) {
         // Board is cleared
         setIsSpinning(false);
         // You might want to end turn here or just let time run out. 
         // For now, stopping the spin is sufficient.
         return;
      }

      // Automatically spin again if landed on completed category
      setIsSpinning(false);
      // Small delay to visually register the stop before spinning again
      setTimeout(() => {
        setIsSpinning(true);
      }, 500);
      return;
    }

    setIsSpinning(false);
    setCurrentCategory(category);
  }, [usedQuestionIds]);

  const handleQuestionSelect = (points: 1 | 2 | 3) => {
    if (!currentCategory) return;
    
    // Find a question in this category with these points that hasn't been used
    const availableQuestion = allQuestions.find(q => 
      q.category === currentCategory && 
      q.points === points && 
      !usedQuestionIds.has(q.id)
    );

    if (availableQuestion) {
      // Timer continues running while answering
      setActiveQuestion(availableQuestion as Question);
    } else {
      alert("No more questions of this value available!");
    }
  };

  const handleAnswer = (isCorrect: boolean) => {
    if (!activeQuestion) return;

    setUsedQuestionIds(prev => new Set(prev).add(activeQuestion.id));
    
    setPlayers(prevPlayers => {
      const newPlayers = [...prevPlayers];
      const player = { ...newPlayers[currentPlayerIndex] };
      
      if (isCorrect) {
        player.score += activeQuestion.points;
      } else {
        player.score -= activeQuestion.points;
      }
      newPlayers[currentPlayerIndex] = player;
      return newPlayers;
    });
  };

  // Fixed: Wrapped in useCallback to ensure identity stability. 
  // This prevents the QuestionModal's useEffect dependency [onClose] from changing 
  // every time the parent re-renders (e.g. on timer ticks), which was cancelling 
  // and restarting the 3-second closure timeout, causing the modal to never close.
  const handleModalClose = useCallback(() => {
    setActiveQuestion(null);
    setCurrentCategory(null); // Reset wheel for next spin
  }, []);

  const nextPlayer = () => {
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(prev => prev + 1);
      startTurn();
    } else {
      setPhase('game_over');
    }
  };

  // --- Render Helpers ---

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getFeedback = (score: number) => {
    if (score >= FEEDBACK_THRESHOLDS.EXCELLENT) return "¡Increíble! You are a grammar master! Excellent work.";
    if (score >= FEEDBACK_THRESHOLDS.GOOD) return "¡Muy bien! You have a solid grasp of Spanish grammar.";
    if (score >= FEEDBACK_THRESHOLDS.FAIR) return "¡Buen intento! Keep practicing, you're on the right track.";
    return "¡Ánimo! Grammar is tricky. Don't give up and study a bit more!";
  };

  // --- Views ---

  if (phase === 'setup') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-[#F9F7F2]">
        <h1 className="text-5xl font-black text-slate-800 mb-2 tracking-tight">QUESTIONS</h1>
        <h2 className="text-5xl font-black text-cyan-400 mb-8 tracking-tight">WHEEL</h2>
        
        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border-b-4 border-slate-200 animate-in fade-in zoom-in duration-300">
          <div className="flex justify-between items-center mb-4">
            <label className="text-xl font-bold text-slate-700">Players</label>
            <span className="text-sm font-bold text-slate-400">{setupPlayerNames.length} / 8</span>
          </div>
          
          <div className="space-y-3 mb-8 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {setupPlayerNames.map((name, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  placeholder={`Player ${index + 1}`}
                  className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-cyan-400 transition-colors"
                />
                {setupPlayerNames.length > 1 && (
                  <button
                    onClick={() => handleRemovePlayer(index)}
                    className="w-12 rounded-xl bg-red-100 text-red-500 hover:bg-red-200 font-bold transition-colors flex items-center justify-center"
                    aria-label="Remove player"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
             <button 
              onClick={handleAddPlayer}
              disabled={setupPlayerNames.length >= 8}
              className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              + Add Player
            </button>
            <button 
              onClick={startGame}
              className="flex-[2] bg-slate-800 text-white font-bold py-3 rounded-xl hover:bg-slate-700 transition-colors shadow-lg"
            >
              START GAME
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'instructions') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F9F7F2] text-center max-w-4xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-5xl font-bold text-red-500 mb-8">INSTRUCTIONS</h1>
        <p className="text-xl text-slate-700 font-medium mb-4 leading-relaxed">
          Click on the roulette to find out which color to play with.
        </p>
        <p className="text-xl text-slate-700 font-medium mb-4 leading-relaxed">
          Decide if you bet 1, 2, or 3 points. You will add if you guess right and subtract if you guess wrong.
        </p>
        <p className="text-xl text-slate-700 font-medium mb-12 leading-relaxed">
          Answer as many questions as you can before time runs out and don't forget to keep track of the points you earn!
        </p>
        <button 
          onClick={startTurn}
          className="bg-slate-800 text-white text-xl font-bold py-4 px-12 rounded-full hover:bg-slate-700 transition-transform hover:scale-105 shadow-xl"
        >
          UNDERSTOOD!
        </button>
      </div>
    );
  }

  if (phase === 'game') {
    return (
      <div className="flex flex-col h-screen bg-[#F9F7F2] relative animate-in fade-in duration-300">
        {/* Header */}
        <div className="bg-white border-b-2 border-slate-100 p-4 flex justify-between items-center shadow-sm z-20">
          <div className="flex items-center gap-4">
             <div className="bg-slate-800 text-white px-4 py-2 rounded-lg font-bold">
                {currentPlayer.name}
             </div>
             <div className="text-2xl font-bold text-slate-700">
               Score: <span className={currentPlayer.score < 0 ? 'text-red-500' : 'text-green-500'}>{currentPlayer.score}</span>
             </div>
          </div>
          
          <div className="absolute left-1/2 -translate-x-1/2 top-2">
             <div className="bg-slate-800 text-white px-6 py-2 rounded-full font-mono text-2xl font-bold shadow-lg flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
               {formatTime(timeLeft)}
             </div>
          </div>

          <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">
             Round {currentPlayerIndex + 1}/{players.length}
          </div>
        </div>

        {/* Main Game Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
          
          {/* Left: Questions Board */}
          <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-3 gap-4 order-2 lg:order-1">
            {CATEGORIES.map((cat, idx) => {
              const isActive = currentCategory === cat.category;
              const opacityClass = currentCategory && !isActive ? 'opacity-30 blur-[1px]' : 'opacity-100';
              
              return (
                <div key={idx} className={`flex flex-col gap-2 transition-all duration-300 ${opacityClass}`}>
                  <h3 className={`text-center font-bold text-sm uppercase truncate ${cat.textColor}`}>{cat.category}</h3>
                  <div className="flex flex-col gap-2">
                    {[1, 2, 3].map(points => {
                      const qId = allQuestions.find(q => q.category === cat.category && q.points === points && !usedQuestionIds.has(q.id))?.id;
                      const isAvailable = !!qId;
                      
                      return (
                        <button
                          key={points}
                          disabled={!isActive || !isAvailable}
                          onClick={() => handleQuestionSelect(points as 1|2|3)}
                          className={`
                            h-12 rounded-xl font-black text-xl shadow-sm border-b-4 active:border-b-0 active:translate-y-1 transition-all
                            ${isAvailable 
                              ? isActive 
                                ? `${cat.color} text-white border-black/20 hover:brightness-110 cursor-pointer` 
                                : `${cat.color} text-white border-black/10 cursor-not-allowed`
                              : 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'}
                          `}
                        >
                          {isAvailable ? `+${points}` : '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Wheel */}
          <div className="flex flex-col items-center order-1 lg:order-2">
            <div className="relative mb-8">
              <Wheel 
                isSpinning={isSpinning} 
                onSpinEnd={handleSpinEnd} 
                disabled={!!currentCategory} 
              />
              {!currentCategory && !isSpinning && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                  <span className="bg-white/90 backdrop-blur text-slate-800 font-bold px-4 py-2 rounded-full shadow-lg whitespace-nowrap animate-pulse">
                    Spin Me!
                  </span>
                </div>
              )}
            </div>
            
            <button
              onClick={handleSpinClick}
              disabled={isSpinning || !!currentCategory}
              className={`
                px-12 py-4 rounded-full font-black text-2xl uppercase tracking-widest shadow-xl transition-all
                ${isSpinning || !!currentCategory 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                  : 'bg-slate-800 text-white hover:scale-105 hover:bg-slate-700'}
              `}
            >
              {isSpinning ? 'Spinning...' : currentCategory ? 'Choose Question' : 'Spin Wheel'}
            </button>
            
            {currentCategory && (
              <div className="mt-6 text-center animate-in slide-in-from-bottom-4">
                 <p className="text-slate-500 font-bold">Category selected:</p>
                 <p className={`text-3xl font-black ${CATEGORIES.find(c => c.category === currentCategory)?.textColor}`}>
                   {currentCategory}
                 </p>
              </div>
            )}
          </div>
        </div>

        {/* Modal */}
        {activeQuestion && (
          <QuestionModal 
            question={activeQuestion} 
            onAnswer={handleAnswer} 
            onClose={handleModalClose} 
          />
        )}
      </div>
    );
  }

  if (phase === 'turn_transition') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-800 text-white text-center animate-in fade-in zoom-in duration-300">
        <div className="text-6xl mb-4 animate-bounce">⏰</div>
        <h1 className="text-5xl font-bold mb-4">Time's Up!</h1>
        <p className="text-2xl text-slate-300 mb-12">
          {currentPlayer.name} finished with {currentPlayer.score} points.
        </p>
        
        <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-sm max-w-lg w-full mb-12">
           <p className="text-lg mb-2 text-slate-400">Next up:</p>
           {currentPlayerIndex < players.length - 1 ? (
             <h2 className="text-4xl font-bold text-yellow-400">{players[currentPlayerIndex + 1].name}</h2>
           ) : (
             <h2 className="text-4xl font-bold text-yellow-400">Final Results</h2>
           )}
        </div>

        <button 
          onClick={nextPlayer}
          className="bg-green-500 text-white text-xl font-bold py-4 px-12 rounded-full hover:bg-green-600 transition-transform hover:scale-105 shadow-xl border-b-4 border-green-700 active:border-b-0 active:translate-y-1"
        >
          {currentPlayerIndex < players.length - 1 ? "Start Next Turn" : "See Rankings"}
        </button>
      </div>
    );
  }

  if (phase === 'game_over') {
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

    return (
      <div className="flex flex-col items-center min-h-screen p-6 bg-[#F9F7F2] animate-in slide-in-from-bottom-8 duration-500">
        <h1 className="text-5xl font-black text-slate-800 mb-12 mt-8 tracking-tight">RANKING</h1>
        
        <div className="w-full max-w-4xl grid gap-6">
          {sortedPlayers.map((player, index) => (
            <div 
              key={player.id} 
              className={`
                relative bg-white p-6 rounded-3xl shadow-lg border-b-4 flex flex-col md:flex-row items-center gap-6 overflow-hidden
                ${index === 0 ? 'border-yellow-400 order-1 scale-105 z-10' : 'border-slate-200 order-2'}
              `}
            >
              {index === 0 && (
                <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 font-bold px-4 py-1 rounded-bl-xl text-sm animate-pulse">
                  WINNER 👑
                </div>
              )}
              
              <div className={`
                flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center text-3xl font-bold
                ${index === 0 ? 'bg-yellow-100 text-yellow-600' : 
                  index === 1 ? 'bg-slate-100 text-slate-500' : 
                  index === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-300'}
              `}>
                #{index + 1}
              </div>

              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl font-bold text-slate-800">{player.name}</h3>
                <p className="text-slate-500 text-sm mt-1">{getFeedback(player.score)}</p>
              </div>

              <div className="text-4xl font-black text-slate-800">
                {player.score} <span className="text-base font-medium text-slate-400">pts</span>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={resetGame}
          className="mt-12 bg-slate-800 text-white text-lg font-bold py-3 px-8 rounded-xl hover:bg-slate-700 transition-colors shadow-lg hover:shadow-xl"
        >
          Play Again
        </button>
      </div>
    );
  }

  return null;
};

export default App;