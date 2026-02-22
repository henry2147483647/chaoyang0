import React from 'react';
import { motion } from 'motion/react';
import { Card as CardType, Suit } from '../types';

interface CardProps {
  card: CardType;
  isFaceUp?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  isPlayable?: boolean;
}

const SuitIcon = ({ suit, className }: { suit: Suit; className?: string }) => {
  switch (suit) {
    case Suit.HEARTS: return <span className={`text-red-500 ${className}`}>♥</span>;
    case Suit.DIAMONDS: return <span className={`text-red-500 ${className}`}>♦</span>;
    case Suit.CLUBS: return <span className={`text-zinc-900 ${className}`}>♣</span>;
    case Suit.SPADES: return <span className={`text-zinc-900 ${className}`}>♠</span>;
    default: return null;
  }
};

export const Card: React.FC<CardProps> = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  disabled, 
  className = "",
  isPlayable = false
}) => {
  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      whileHover={isFaceUp && !disabled && isPlayable ? { y: -20, scale: 1.05 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        relative w-24 h-36 sm:w-28 sm:h-40 rounded-xl shadow-lg cursor-pointer
        transition-shadow duration-200
        ${isFaceUp ? 'bg-white' : 'bg-indigo-900'}
        ${isPlayable && isFaceUp ? 'ring-4 ring-emerald-400 shadow-emerald-200/50' : 'ring-1 ring-black/10'}
        ${disabled ? 'cursor-not-allowed opacity-80' : ''}
        ${className}
      `}
    >
      {isFaceUp ? (
        <div className="flex flex-col h-full p-2 select-none">
          <div className="flex justify-between items-start">
            <div className="flex flex-col items-center">
              <span className={`text-lg font-bold leading-none ${card.suit === Suit.HEARTS || card.suit === Suit.DIAMONDS ? 'text-red-500' : 'text-zinc-900'}`}>
                {card.rank}
              </span>
              <SuitIcon suit={card.suit} className="text-sm" />
            </div>
          </div>
          
          <div className="flex-grow flex items-center justify-center">
            <SuitIcon suit={card.suit} className="text-4xl" />
          </div>
          
          <div className="flex justify-end items-end rotate-180">
            <div className="flex flex-col items-center">
              <span className={`text-lg font-bold leading-none ${card.suit === Suit.HEARTS || card.suit === Suit.DIAMONDS ? 'text-red-500' : 'text-zinc-900'}`}>
                {card.rank}
              </span>
              <SuitIcon suit={card.suit} className="text-sm" />
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full h-full rounded-xl flex items-center justify-center p-2">
          <div className="w-full h-full border-2 border-white/20 rounded-lg flex items-center justify-center overflow-hidden">
             <div className="opacity-20 transform rotate-45 scale-150">
                <div className="grid grid-cols-4 gap-2">
                   {Array.from({length: 16}).map((_, i) => (
                      <div key={i} className="w-4 h-4 bg-white rounded-full" />
                   ))}
                </div>
             </div>
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white/40 font-bold text-xl tracking-widest uppercase">Tina</span>
             </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
