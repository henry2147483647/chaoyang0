import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useCrazyEights } from './useCrazyEights';
import { Card } from './components/Card';
import { Suit, Rank } from './types';
import { isValidMove } from './utils';
import { Trophy, RotateCcw, Info, ChevronUp } from 'lucide-react';

export default function App() {
  const { state, playCard, drawCard, selectWildSuit, resetGame } = useCrazyEights();
  const topCard = state.discardPile[state.discardPile.length - 1];

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-emerald-500/30 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-white/5 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-white font-bold text-xl">8</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Tina's Crazy Eights</h1>
            <p className="text-xs text-slate-400 uppercase tracking-widest">Tina疯狂 8 点</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <div className={`w-2 h-2 rounded-full ${state.currentTurn === 'player' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-xs font-medium uppercase tracking-wider">
              {state.currentTurn === 'player' ? "Your Turn" : "AI Thinking..."}
            </span>
          </div>
          <button 
            onClick={resetGame}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
            title="Reset Game"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-grow relative flex flex-col items-center justify-between p-4 sm:p-8 overflow-hidden">
        
        {/* AI Hand */}
        <div className="w-full flex justify-center pt-4">
          <div className="relative h-40 flex justify-center items-center">
            {state.aiHand.map((card, index) => (
              <div 
                key={card.id}
                className="absolute transition-all duration-300"
                style={{ 
                  transform: `translateX(${(index - (state.aiHand.length - 1) / 2) * 30}px) rotate(${(index - (state.aiHand.length - 1) / 2) * 5}deg)`,
                  zIndex: index
                }}
              >
                <Card card={card} isFaceUp={false} disabled className="shadow-2xl" />
              </div>
            ))}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/40 px-4 py-1 rounded-full border border-white/10 backdrop-blur-sm">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">AI: {state.aiHand.length} cards</span>
            </div>
          </div>
        </div>

        {/* Center Area: Deck & Discard */}
        <div className="flex items-center gap-8 sm:gap-16 my-8">
          {/* Draw Pile */}
          <div className="relative group">
            <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              {state.deck.length > 0 ? (
                <div 
                  onClick={() => state.currentTurn === 'player' && state.status === 'playing' && drawCard('player')}
                  className={`cursor-pointer transform transition-transform hover:scale-105 active:scale-95 ${state.currentTurn !== 'player' ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
                >
                  {/* Stack effect */}
                  <div className="absolute top-1 left-1 w-full h-full bg-indigo-950 rounded-xl border border-white/5" />
                  <div className="absolute top-0.5 left-0.5 w-full h-full bg-indigo-900 rounded-xl border border-white/10" />
                  <Card card={state.deck[0]} isFaceUp={false} className="relative z-10" />
                  
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Draw ({state.deck.length})</span>
                  </div>
                </div>
              ) : (
                <div className="w-24 h-36 sm:w-28 sm:h-40 rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Empty</span>
                </div>
              )}
            </div>
          </div>

          {/* Discard Pile */}
          <div className="relative">
             <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full" />
             <AnimatePresence mode="popLayout">
                <motion.div
                  key={topCard.id}
                  initial={{ scale: 1.5, rotate: 45, opacity: 0, x: -100 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1, x: 0 }}
                  transition={{ type: 'spring', damping: 15 }}
                  className="relative z-10"
                >
                  <Card card={topCard} disabled />
                  
                  {state.wildSuit && (
                    <div className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center border-4 border-emerald-500 z-20 animate-bounce">
                       <span className={`text-2xl ${state.wildSuit === Suit.HEARTS || state.wildSuit === Suit.DIAMONDS ? 'text-red-500' : 'text-zinc-900'}`}>
                          {state.wildSuit === Suit.HEARTS ? '♥' : state.wildSuit === Suit.DIAMONDS ? '♦' : state.wildSuit === Suit.CLUBS ? '♣' : '♠'}
                       </span>
                    </div>
                  )}
                </motion.div>
             </AnimatePresence>
             <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Discard</span>
             </div>
          </div>
        </div>

        {/* Player Hand */}
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-4 pb-8">
          <div className="flex items-center gap-2 mb-2">
            <ChevronUp size={16} className="text-emerald-400 animate-bounce" />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Your Hand</span>
          </div>
          
          <div className="relative h-48 w-full flex justify-center items-end px-12">
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              {state.playerHand.map((card, index) => {
                const playable = state.currentTurn === 'player' && state.status === 'playing' && isValidMove(card, topCard, state.wildSuit);
                return (
                  <Card 
                    key={card.id}
                    card={card}
                    isPlayable={playable}
                    onClick={() => playable && playCard(card, 'player')}
                    disabled={state.currentTurn !== 'player' || state.status !== 'playing'}
                    className="hover:z-50"
                  />
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {/* Suit Selection Modal */}
        {state.status === 'selecting_suit' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-900 border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center"
            >
              <h2 className="text-2xl font-bold mb-2">Wild 8!</h2>
              <p className="text-slate-400 text-sm mb-8">Choose the next suit to play</p>
              
              <div className="grid grid-cols-2 gap-4">
                {[Suit.HEARTS, Suit.DIAMONDS, Suit.CLUBS, Suit.SPADES].map(suit => (
                  <button
                    key={suit}
                    onClick={() => selectWildSuit(suit)}
                    className="group relative h-24 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95"
                  >
                    <span className={`text-4xl mb-1 ${suit === Suit.HEARTS || suit === Suit.DIAMONDS ? 'text-red-500' : 'text-white'}`}>
                      {suit === Suit.HEARTS ? '♥' : suit === Suit.DIAMONDS ? '♦' : suit === Suit.CLUBS ? '♣' : '♠'}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 group-hover:text-slate-300">
                      {suit}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Game Over Modal */}
        {(state.status === 'player_won' || state.status === 'ai_won') && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-slate-900 border border-emerald-500/30 p-12 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center relative overflow-hidden"
            >
              {/* Decorative background */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
              
              <div className="mb-6 inline-flex p-4 bg-emerald-500/10 rounded-full text-emerald-400">
                <Trophy size={48} />
              </div>
              
              <h2 className="text-4xl font-black mb-2 tracking-tight">
                {state.status === 'player_won' ? "VICTORY!" : "DEFEAT"}
              </h2>
              <p className="text-slate-400 mb-10">
                {state.status === 'player_won' 
                  ? "You've cleared all your cards. Masterfully played!" 
                  : "The AI was faster this time. Want a rematch?"}
              </p>
              
              <button
                onClick={resetGame}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} />
                PLAY AGAIN
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Status Bar */}
      <footer className="p-4 bg-black/40 border-t border-white/5 backdrop-blur-md flex justify-between items-center">
        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Online</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Info size={12} />
            <span>Standard Rules</span>
          </div>
        </div>
        
        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          v1.0.4 • Crafted by Tina
        </div>
      </footer>
    </div>
  );
}
