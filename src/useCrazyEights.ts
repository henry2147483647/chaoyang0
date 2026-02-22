import React, { useState, useEffect, useCallback } from 'react';
import { Card as CardType, Suit, GameStatus, GameState, Rank } from './types';
import { createDeck, isValidMove, shuffle } from './utils';

export const useCrazyEights = () => {
  const [state, setState] = useState<GameState>(() => {
    const deck = createDeck();
    const playerHand = deck.splice(0, 8);
    const aiHand = deck.splice(0, 8);
    let firstDiscard = deck.pop()!;
    
    // Ensure first card isn't an 8 for simplicity at start
    while (firstDiscard.rank === Rank.EIGHT) {
      deck.unshift(firstDiscard);
      shuffle(deck);
      firstDiscard = deck.pop()!;
    }

    return {
      deck,
      playerHand,
      aiHand,
      discardPile: [firstDiscard],
      currentTurn: 'player',
      status: 'playing',
      wildSuit: null,
    };
  });

  const [pendingCard, setPendingCard] = useState<CardType | null>(null);

  const checkWin = useCallback((hand: CardType[], player: 'player' | 'ai') => {
    if (hand.length === 0) {
      setState(prev => ({
        ...prev,
        status: player === 'player' ? 'player_won' : 'ai_won'
      }));
      return true;
    }
    return false;
  }, []);

  const playCard = useCallback((card: CardType, player: 'player' | 'ai') => {
    const topCard = state.discardPile[state.discardPile.length - 1];
    
    if (!isValidMove(card, topCard, state.wildSuit)) return;

    if (card.rank === Rank.EIGHT) {
      setPendingCard(card);
      setState(prev => ({ ...prev, status: 'selecting_suit' }));
      return;
    }

    executeMove(card, player, null);
  }, [state.discardPile, state.wildSuit]);

  const executeMove = (card: CardType, player: 'player' | 'ai', selectedSuit: Suit | null) => {
    setState(prev => {
      const hand = player === 'player' ? prev.playerHand : prev.aiHand;
      const newHand = hand.filter(c => c.id !== card.id);
      
      const newState = {
        ...prev,
        [player === 'player' ? 'playerHand' : 'aiHand']: newHand,
        discardPile: [...prev.discardPile, card],
        currentTurn: player === 'player' ? 'ai' : ('player' as 'player' | 'ai'),
        wildSuit: selectedSuit,
        status: 'playing' as GameStatus,
      };

      if (newHand.length === 0) {
        newState.status = player === 'player' ? 'player_won' : 'ai_won';
      }

      return newState;
    });
    setPendingCard(null);
  };

  const selectWildSuit = (suit: Suit) => {
    if (pendingCard) {
      executeMove(pendingCard, 'player', suit);
    }
  };

  const drawCard = useCallback((player: 'player' | 'ai') => {
    setState(prev => {
      if (prev.deck.length === 0) {
        // If deck is empty, skip turn
        return {
          ...prev,
          currentTurn: player === 'player' ? 'ai' : 'player'
        };
      }

      const newDeck = [...prev.deck];
      const drawnCard = newDeck.pop()!;
      const hand = player === 'player' ? prev.playerHand : prev.aiHand;
      const newHand = [...hand, drawnCard];

      return {
        ...prev,
        deck: newDeck,
        [player === 'player' ? 'playerHand' : 'aiHand']: newHand,
        currentTurn: player === 'player' ? 'ai' : 'player',
        wildSuit: null, // Reset wild suit on draw? Usually yes in some variants, or keep it. Let's reset.
      };
    });
  }, []);

  // AI Logic
  useEffect(() => {
    if (state.currentTurn === 'ai' && state.status === 'playing') {
      const timer = setTimeout(() => {
        const topCard = state.discardPile[state.discardPile.length - 1];
        const playableCards = state.aiHand.filter(c => isValidMove(c, topCard, state.wildSuit));

        if (playableCards.length > 0) {
          // AI strategy: play non-8s first, then 8s
          const nonEights = playableCards.filter(c => c.rank !== Rank.EIGHT);
          const cardToPlay = nonEights.length > 0 
            ? nonEights[Math.floor(Math.random() * nonEights.length)]
            : playableCards[0];

          if (cardToPlay.rank === Rank.EIGHT) {
            // AI picks most frequent suit in its hand
            const suitCounts = state.aiHand.reduce((acc, c) => {
              acc[c.suit] = (acc[c.suit] || 0) + 1;
              return acc;
            }, {} as Record<Suit, number>);
            
            const bestSuit = (Object.keys(suitCounts) as Suit[]).sort((a, b) => suitCounts[b] - suitCounts[a])[0] || Suit.SPADES;
            executeMove(cardToPlay, 'ai', bestSuit);
          } else {
            executeMove(cardToPlay, 'ai', null);
          }
        } else {
          drawCard('ai');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.currentTurn, state.status, state.aiHand, state.discardPile, state.wildSuit, drawCard]);

  const resetGame = () => {
    const deck = createDeck();
    const playerHand = deck.splice(0, 8);
    const aiHand = deck.splice(0, 8);
    let firstDiscard = deck.pop()!;
    while (firstDiscard.rank === Rank.EIGHT) {
      deck.unshift(firstDiscard);
      shuffle(deck);
      firstDiscard = deck.pop()!;
    }

    setState({
      deck,
      playerHand,
      aiHand,
      discardPile: [firstDiscard],
      currentTurn: 'player',
      status: 'playing',
      wildSuit: null,
    });
  };

  return {
    state,
    playCard,
    drawCard,
    selectWildSuit,
    resetGame
  };
};
