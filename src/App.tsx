import { useState, useEffect } from 'react';
import { Users, TrendingUp, Plus, ChevronRight, Trophy, Clock, ArrowLeft, X, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from './lib/supabase';

interface AppUser {
  id: string;
  name: string;
}

interface GroupData {
  id: string;
  name: string;
  members: string[];
  activeBets: number;
  recentActivity: string;
  bets: BetData[];
  leaderboard: LeaderboardEntry[];
}

interface BetData {
  id: string;
  type: string;
  title: string;
  description: string;
  wager: number;
  line: string;
  deadline: number;
  settled: boolean;
  correctAnswer: string;
  creator: string;
  creatorId: string;
  participants: Array<{
    name: string;
    choice: string;
    value: string;
  }>;
  winners?: string[];
  closedAgo?: string;
}

interface LeaderboardEntry {
  name: string;
  credits: number;
  winStreak: number;
  loseStreak: number;
}

function LoginScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div style={{
      background: '#0f172a',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(167, 139, 250, 0.3)',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(167, 139, 250, 0.2)'
      }}>
        <div style={{
          fontSize: '36px',
          fontWeight: '700',
          color: '#fff',
          marginBottom: '12px',
          textAlign: 'center',
          letterSpacing: '-1px'
        }}>
          Welcome to SideBet
        </div>
        <div style={{
          fontSize: '16px',
          color: 'rgba(255, 255, 255, 0.6)',
          marginBottom: '32px',
          textAlign: 'center',
          letterSpacing: '0.3px'
        }}>
          Enter your first name to continue
        </div>
        <div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && name.trim()) {
                handleSubmit();
              }
            }}
            placeholder="Your first name"
            autoFocus
            style={{
              width: '100%',
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(167, 139, 250, 0.3)',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '18px',
              color: '#fff',
              outline: 'none',
              marginBottom: '20px',
              letterSpacing: '0.3px'
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={!name.trim()}
            style={{
              width: '100%',
              background: name.trim() ? '#A78BFA' : 'rgba(167, 139, 250, 0.2)',
              border: '1px solid rgba(167, 139, 250, 0.5)',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '18px',
              fontWeight: '600',
              color: '#fff',
              cursor: name.trim() ? 'pointer' : 'not-allowed',
              boxShadow: name.trim() ? '0 0 30px rgba(167, 139, 250, 0.4)' : 'none',
              letterSpacing: '0.5px'
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

function Confetti() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 9999,
      overflow: 'hidden'
    }}>
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            background: ['#A78BFA', '#8B5CF6', '#EC4899', '#F97316', '#10B981'][i % 5],
            left: `${Math.random() * 100}%`,
            top: '-10px',
            animation: `confetti-fall ${2 + Math.random() * 2}s linear forwards`,
            animationDelay: `${Math.random() * 0.5}s`,
            transform: `rotate(${Math.random() * 360}deg)`
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          to {
            top: 100vh;
            transform: translateX(${Math.random() * 200 - 100}px) rotate(${Math.random() * 720}deg);
          }
        }
      `}</style>
    </div>
  );
}

function CountdownTimer({ deadline }: { deadline: number }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const distance = deadline - now;

      if (distance < 0) {
        setTimeLeft('Closed');
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${seconds}s`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  if (timeLeft === 'Closed') {
    return <span>Closed</span>;
  }

  return <span>⏱️ Closes in {timeLeft}</span>;
}

function BetCard({ bet, isActive, onPlaceBet, onSettleBet, onDeleteBet, currentUser }: {
  bet: BetData;
  isActive: boolean;
  onPlaceBet?: (betId: string, choice: string, value?: string) => void;
  onSettleBet?: (betId: string, answer: string) => void;
  onDeleteBet?: (betId: string) => void;
  currentUser: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [guessValue, setGuessValue] = useState('');
  const [settleValue, setSettleValue] = useState('');

  const participants = bet.participants || [];
  const totalPlayers = participants.length;
  const totalPot = totalPlayers * (bet.wager || 0);

  const hasUserBet = participants.some(p => p.name === currentUser);
  const userParticipation = participants.find(p => p.name === currentUser);
  const isCreator = bet.creator === currentUser;
  const userWon = bet.winners && bet.winners.includes(currentUser);
  const userLost = bet.settled && !userWon && hasUserBet;

  const now = new Date().getTime();
  const isBetClosed = now > bet.deadline;
  const canStillBet = isActive && !isBetClosed;

  const yesCount = participants.filter(p => p.choice === 'yes').length;
  const noCount = participants.filter(p => p.choice === 'no').length;
  const yesPercent = totalPlayers > 0 ? Math.round((yesCount / totalPlayers) * 100) : 0;
  const noPercent = totalPlayers > 0 ? Math.round((noCount / totalPlayers) * 100) : 0;

  const overCount = participants.filter(p => p.choice === 'over').length;
  const underCount = participants.filter(p => p.choice === 'under').length;
  const overPercent = totalPlayers > 0 ? Math.round((overCount / totalPlayers) * 100) : 0;
  const underPercent = totalPlayers > 0 ? Math.round((underCount / totalPlayers) * 100) : 0;

  const handleGuessSubmit = () => {
    if (guessValue && !hasUserBet && canStillBet && onPlaceBet) {
      onPlaceBet(bet.id, 'guess', guessValue);
      setGuessValue('');
    }
  };

  const handleSettle = (answer: string) => {
    if ((settleValue || answer) && onSettleBet) {
      onSettleBet(bet.id, answer || settleValue);
      setSettleValue('');
    }
  };

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(167, 139, 250, 0.3)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(167, 139, 250, 0.1)',
      padding: '20px',
      marginBottom: '16px',
      position: 'relative',
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      {userLost && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'rgba(239, 68, 68, 0.2)',
          border: '1px solid rgba(239, 68, 68, 0.5)',
          borderRadius: '8px',
          padding: '6px 12px',
          fontSize: '12px',
          fontWeight: '600',
          color: '#EF4444',
          letterSpacing: '0.5px'
        }}>
          LOST
        </div>
      )}

      <div style={{
        fontSize: '13px',
        color: bet.settled ? '#EF4444' : (isBetClosed ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.7)'),
        marginBottom: '12px',
        fontWeight: bet.settled ? '600' : '500',
        letterSpacing: '0.3px'
      }}>
        {bet.settled ? '🔴 CLOSED' : (isBetClosed ? '🔒 Closed' : <CountdownTimer deadline={bet.deadline} />)}
      </div>

      <div style={{
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '6px',
        color: '#fff',
        letterSpacing: '-0.3px'
      }}>
        {bet.title}
      </div>

      <div style={{
        fontSize: '14px',
        color: 'rgba(255, 255, 255, 0.6)',
        marginBottom: '16px',
        letterSpacing: '0.2px'
      }}>
        {isActive && `Wager: ${bet.wager} credits per player`}
      </div>

      {isActive && totalPlayers > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.15), rgba(139, 92, 246, 0.15))',
          border: '1px solid rgba(167, 139, 250, 0.3)',
          borderRadius: '12px',
          padding: '14px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 0 20px rgba(167, 139, 250, 0.2)'
        }}>
          <div>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginBottom: '4px',
              letterSpacing: '0.3px',
              textTransform: 'uppercase'
            }}>
              Total Pot
            </div>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#A78BFA',
              letterSpacing: '-1px'
            }}>
              {totalPot}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginBottom: '4px',
              letterSpacing: '0.3px',
              textTransform: 'uppercase'
            }}>
              Players In
            </div>
            <div style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#fff',
              letterSpacing: '-1px'
            }}>
              {totalPlayers}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(167, 139, 250, 0.9)',
          fontSize: '13px',
          cursor: 'pointer',
          padding: '4px 0',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontWeight: '500',
          letterSpacing: '0.2px'
        }}
      >
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Details
      </button>

      {expanded && (
        <div style={{
          background: 'rgba(167, 139, 250, 0.05)',
          border: '1px solid rgba(167, 139, 250, 0.2)',
          borderRadius: '12px',
          padding: '12px',
          marginBottom: '12px'
        }}>
          <div style={{
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.5)',
            marginBottom: '6px',
            letterSpacing: '0.3px',
            textTransform: 'uppercase'
          }}>
            Creator
          </div>
          <div style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.8)',
            marginBottom: bet.description ? '12px' : '0',
            letterSpacing: '0.2px'
          }}>
            {bet.creator}
          </div>

          {bet.description && (
            <>
              <div style={{
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.5)',
                marginBottom: '6px',
                letterSpacing: '0.3px',
                textTransform: 'uppercase'
              }}>
                Description
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.7)',
                lineHeight: '1.5',
                letterSpacing: '0.2px'
              }}>
                {bet.description}
              </div>
            </>
          )}
        </div>
      )}

      {isActive && !bet.settled ? (
        <>
          {bet.type === 'yesno' && (
            <>
              {totalPlayers > 0 && (
                <div style={{
                  marginBottom: '12px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  borderRadius: '10px',
                  padding: '12px',
                  border: '1px solid rgba(167, 139, 250, 0.2)'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '0.3px'
                  }}>
                    <div style={{ color: '#8B5CF6' }}>YES {yesPercent}%</div>
                    <div style={{ color: '#EC4899' }}>NO {noPercent}%</div>
                  </div>
                  <div style={{
                    display: 'flex',
                    height: '8px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    background: 'rgba(0, 0, 0, 0.3)'
                  }}>
                    <div style={{
                      width: `${yesPercent}%`,
                      background: 'linear-gradient(90deg, #8B5CF6, #6D28D9)',
                      boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)'
                    }} />
                    <div style={{
                      width: `${noPercent}%`,
                      background: 'linear-gradient(90deg, #EC4899, #DB2777)',
                      boxShadow: '0 0 10px rgba(236, 72, 153, 0.5)'
                    }} />
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '6px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    letterSpacing: '0.3px'
                  }}>
                    <div>{yesCount} votes</div>
                    <div>{noCount} votes</div>
                  </div>
                </div>
              )}

              {canStillBet && (hasUserBet ? (
                <div style={{
                  textAlign: 'center',
                  padding: '14px',
                  background: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '10px',
                  color: '#A78BFA',
                  fontWeight: '600',
                  letterSpacing: '0.3px'
                }}>
                  ✓ You voted {userParticipation?.choice.toUpperCase()}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => onPlaceBet && onPlaceBet(bet.id, 'yes')}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(139, 92, 246, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.4), rgba(109, 40, 217, 0.4))',
                      cursor: 'pointer',
                      boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
                      letterSpacing: '0.5px'
                    }}>
                    YES
                  </button>
                  <button
                    onClick={() => onPlaceBet && onPlaceBet(bet.id, 'no')}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(236, 72, 153, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.4), rgba(219, 39, 119, 0.4))',
                      cursor: 'pointer',
                      boxShadow: '0 0 20px rgba(236, 72, 153, 0.3)',
                      letterSpacing: '0.5px'
                    }}>
                    NO
                  </button>
                </div>
              ))}

              {!canStillBet && hasUserBet && (
                <div style={{
                  textAlign: 'center',
                  padding: '14px',
                  background: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '10px',
                  color: '#A78BFA',
                  fontWeight: '600',
                  letterSpacing: '0.3px'
                }}>
                  ✓ You voted {userParticipation?.choice.toUpperCase()}
                </div>
              )}
            </>
          )}

          {bet.type === 'overunder' && (
            <>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.6)',
                marginBottom: '12px',
                letterSpacing: '0.2px'
              }}>
                Line: {bet.line}
              </div>

              {totalPlayers > 0 && (
                <div style={{
                  marginBottom: '12px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  borderRadius: '10px',
                  padding: '12px',
                  border: '1px solid rgba(167, 139, 250, 0.2)'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '0.3px'
                  }}>
                    <div style={{ color: '#8B5CF6' }}>OVER {overPercent}%</div>
                    <div style={{ color: '#F97316' }}>UNDER {underPercent}%</div>
                  </div>
                  <div style={{
                    display: 'flex',
                    height: '8px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    background: 'rgba(0, 0, 0, 0.3)'
                  }}>
                    <div style={{
                      width: `${overPercent}%`,
                      background: 'linear-gradient(90deg, #8B5CF6, #6D28D9)',
                      boxShadow: '0 0 10px rgba(139, 92, 246, 0.5)'
                    }} />
                    <div style={{
                      width: `${underPercent}%`,
                      background: 'linear-gradient(90deg, #F97316, #EA580C)',
                      boxShadow: '0 0 10px rgba(249, 115, 22, 0.5)'
                    }} />
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '6px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    letterSpacing: '0.3px'
                  }}>
                    <div>{overCount} votes</div>
                    <div>{underCount} votes</div>
                  </div>
                </div>
              )}

              {canStillBet && (hasUserBet ? (
                <div style={{
                  textAlign: 'center',
                  padding: '14px',
                  background: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '10px',
                  color: '#A78BFA',
                  fontWeight: '600',
                  letterSpacing: '0.3px'
                }}>
                  ✓ You voted {userParticipation?.choice.toUpperCase()}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => onPlaceBet && onPlaceBet(bet.id, 'over')}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(167, 139, 250, 0.4)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: 'rgba(167, 139, 250, 0.2)',
                      cursor: 'pointer',
                      boxShadow: '0 0 20px rgba(167, 139, 250, 0.2)',
                      letterSpacing: '0.5px'
                    }}>
                    OVER
                  </button>
                  <button
                    onClick={() => onPlaceBet && onPlaceBet(bet.id, 'under')}
                    style={{
                      flex: 1,
                      border: '1px solid rgba(249, 115, 22, 0.4)',
                      borderRadius: '10px',
                      padding: '14px 12px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: 'rgba(249, 115, 22, 0.2)',
                      cursor: 'pointer',
                      boxShadow: '0 0 20px rgba(249, 115, 22, 0.2)',
                      letterSpacing: '0.5px'
                    }}>
                    UNDER
                  </button>
                </div>
              ))}

              {!canStillBet && hasUserBet && (
                <div style={{
                  textAlign: 'center',
                  padding: '14px',
                  background: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '10px',
                  color: '#A78BFA',
                  fontWeight: '600',
                  letterSpacing: '0.3px'
                }}>
                  ✓ You voted {userParticipation?.choice.toUpperCase()}
                </div>
              )}
            </>
          )}

          {bet.type === 'guess' && (
            <>
              {canStillBet && !hasUserBet && (
                <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                  <input
                    type="number"
                    value={guessValue}
                    onChange={(e) => setGuessValue(e.target.value)}
                    placeholder="Enter guess"
                    style={{
                      flex: 1,
                      border: '1px solid rgba(167, 139, 250, 0.3)',
                      background: 'rgba(15, 23, 42, 0.6)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '15px',
                      outline: 'none',
                      color: '#fff',
                      letterSpacing: '0.3px'
                    }}
                  />
                  <button
                    onClick={handleGuessSubmit}
                    disabled={!guessValue}
                    style={{
                      border: '1px solid rgba(167, 139, 250, 0.5)',
                      borderRadius: '10px',
                      padding: '14px 24px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      background: guessValue ? 'rgba(167, 139, 250, 0.3)' : 'rgba(167, 139, 250, 0.1)',
                      cursor: guessValue ? 'pointer' : 'not-allowed',
                      boxShadow: guessValue ? '0 0 20px rgba(167, 139, 250, 0.3)' : 'none',
                      letterSpacing: '0.5px'
                    }}>
                    Submit
                  </button>
                </div>
              )}

              {hasUserBet && (
                <>
                  <div style={{
                    textAlign: 'center',
                    padding: '14px',
                    background: 'rgba(167, 139, 250, 0.2)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '10px',
                    color: '#A78BFA',
                    fontWeight: '600',
                    marginBottom: '12px',
                    letterSpacing: '0.3px'
                  }}>
                    ✓ Your guess: {userParticipation?.value}
                  </div>

                  {totalPlayers > 0 && (
                    <div style={{
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(167, 139, 250, 0.2)',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: 'rgba(255, 255, 255, 0.8)',
                        marginBottom: '8px',
                        letterSpacing: '0.3px'
                      }}>
                        All Guesses ({totalPlayers}):
                      </div>
                      {participants.map((p, i) => (
                        <div key={i} style={{
                          padding: '6px 0',
                          borderBottom: i < participants.length - 1 ? '1px solid rgba(167, 139, 250, 0.1)' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '13px',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }}>
                          <span>{p.name}</span>
                          <span style={{ fontWeight: '600', color: '#A78BFA' }}>{p.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {isCreator && isBetClosed && !bet.settled && (
            <div style={{
              background: 'rgba(167, 139, 250, 0.1)',
              border: '1px solid rgba(167, 139, 250, 0.3)',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '12px',
              marginTop: '12px'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '12px',
                letterSpacing: '0.2px'
              }}>
                Provide the correct answer:
              </div>

              {(bet.type === 'yesno' || bet.type === 'overunder') ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  {bet.type === 'yesno' && (
                    <>
                      <button
                        onClick={() => handleSettle('yes')}
                        style={{
                          flex: 1,
                          background: 'rgba(139, 92, 246, 0.3)',
                          border: '1px solid rgba(139, 92, 246, 0.5)',
                          borderRadius: '10px',
                          padding: '12px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: 'pointer',
                          letterSpacing: '0.3px'
                        }}
                      >
                        YES
                      </button>
                      <button
                        onClick={() => handleSettle('no')}
                        style={{
                          flex: 1,
                          background: 'rgba(236, 72, 153, 0.3)',
                          border: '1px solid rgba(236, 72, 153, 0.5)',
                          borderRadius: '10px',
                          padding: '12px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: 'pointer',
                          letterSpacing: '0.3px'
                        }}
                      >
                        NO
                      </button>
                    </>
                  )}
                  {bet.type === 'overunder' && (
                    <>
                      <button
                        onClick={() => handleSettle('over')}
                        style={{
                          flex: 1,
                          background: 'rgba(167, 139, 250, 0.3)',
                          border: '1px solid rgba(167, 139, 250, 0.5)',
                          borderRadius: '10px',
                          padding: '12px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: 'pointer',
                          letterSpacing: '0.3px'
                        }}
                      >
                        OVER
                      </button>
                      <button
                        onClick={() => handleSettle('under')}
                        style={{
                          flex: 1,
                          background: 'rgba(249, 115, 22, 0.3)',
                          border: '1px solid rgba(249, 115, 22, 0.5)',
                          borderRadius: '10px',
                          padding: '12px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: 'pointer',
                          letterSpacing: '0.3px'
                        }}
                      >
                        UNDER
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    value={settleValue}
                    onChange={(e) => setSettleValue(e.target.value)}
                    placeholder="Enter correct value"
                    style={{
                      flex: 1,
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(167, 139, 250, 0.3)',
                      borderRadius: '10px',
                      padding: '12px',
                      fontSize: '15px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px'
                    }}
                  />
                  <button
                    onClick={() => handleSettle('')}
                    disabled={!settleValue}
                    style={{
                      background: settleValue ? 'rgba(167, 139, 250, 0.3)' : 'rgba(167, 139, 250, 0.1)',
                      border: '1px solid rgba(167, 139, 250, 0.5)',
                      borderRadius: '10px',
                      padding: '12px 20px',
                      color: '#fff',
                      fontWeight: '600',
                      cursor: settleValue ? 'pointer' : 'not-allowed',
                      letterSpacing: '0.3px'
                    }}
                  >
                    Settle
                  </button>
                </div>
              )}
            </div>
          )}

          {isCreator && !isBetClosed && (
            <button
              onClick={() => onDeleteBet && onDeleteBet(bet.id)}
              style={{
                width: '100%',
                marginTop: '12px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '10px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#EF4444',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              Delete Bet
            </button>
          )}

          {!isBetClosed && (
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.5)',
              marginTop: '12px',
              textAlign: 'center',
              letterSpacing: '0.3px'
            }}>
              💬 Tap for details or comments
            </div>
          )}
        </>
      ) : (
        <>
          {bet.settled && (
            <>
              <div style={{
                textAlign: 'center',
                borderRadius: '10px',
                padding: '14px 0',
                color: '#fff',
                fontWeight: '600',
                background: userWon ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.3))' : 'rgba(107, 114, 128, 0.3)',
                border: `1px solid ${userWon ? 'rgba(16, 185, 129, 0.5)' : 'rgba(107, 114, 128, 0.3)'}`,
                boxShadow: userWon ? '0 0 20px rgba(16, 185, 129, 0.3)' : 'none',
                letterSpacing: '0.3px',
                marginBottom: '12px'
              }}>
                {bet.type === 'yesno' && `Correct Answer: ${bet.correctAnswer.toUpperCase()}`}
                {bet.type === 'overunder' && `Correct Answer: ${bet.correctAnswer.toUpperCase()}`}
                {bet.type === 'guess' && `Correct Answer: ${bet.correctAnswer}`}
              </div>

              {bet.winners && bet.winners.length > 0 && (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '10px',
                  padding: '12px',
                  marginBottom: '12px'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    marginBottom: '6px',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Winners ({bet.winners.length})
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#10B981',
                    fontWeight: '600',
                    letterSpacing: '0.2px'
                  }}>
                    {bet.winners.join(', ')}
                  </div>
                </div>
              )}
            </>
          )}

          <div style={{
            fontSize: '12px',
            color: 'rgba(255, 255, 255, 0.5)',
            marginTop: '12px',
            textAlign: 'center',
            letterSpacing: '0.3px'
          }}>
            Settled {bet.closedAgo}
          </div>
        </>
      )}
    </div>
  );
}

function CreateBetModal({ isOpen, onClose, currentGroup, onCreateBet, currentUser }: {
  isOpen: boolean;
  onClose: () => void;
  currentGroup: string;
  onCreateBet: (betData: any) => void;
  currentUser: string;
}) {
  const [step, setStep] = useState(1);
  const [betType, setBetType] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [wager, setWager] = useState('50');
  const [line, setLine] = useState('');
  const [timeValue, setTimeValue] = useState('24');
  const [timeUnit, setTimeUnit] = useState('hours');
  const [selectedGroups, setSelectedGroups] = useState([currentGroup]);

  const allGroups = ['Degenerate Gamblers', 'ETFU'];

  const resetForm = () => {
    setStep(1);
    setBetType('');
    setTitle('');
    setDescription('');
    setWager('50');
    setLine('');
    setTimeValue('24');
    setTimeUnit('hours');
    setSelectedGroups([currentGroup]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCreate = () => {
    if (!title || (betType === 'overunder' && !line)) return;

    const now = new Date().getTime();
    const multiplier = timeUnit === 'hours' ? 60 * 60 * 1000 : 60 * 1000;
    const deadline = now + (parseInt(timeValue) * multiplier);

    onCreateBet({
      type: betType,
      title,
      description,
      wager: parseInt(wager),
      line,
      deadline,
      creator: currentUser,
      groups: selectedGroups,
      participants: []
    });

    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <div style={{
        background: '#0f172a',
        border: '1px solid rgba(167, 139, 250, 0.3)',
        borderRadius: '20px',
        maxWidth: '500px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(167, 139, 250, 0.2)'
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid rgba(167, 139, 250, 0.2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          background: '#0f172a',
          zIndex: 10
        }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#fff',
            letterSpacing: '-0.5px'
          }}>
            Create New Bet
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'rgba(167, 139, 250, 0.2)',
              border: '1px solid rgba(167, 139, 250, 0.3)',
              borderRadius: '10px',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={20} color="#fff" />
          </button>
        </div>

        <div style={{ padding: '24px' }}>
          {step === 1 && (
            <div>
              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '16px',
                letterSpacing: '0.2px'
              }}>
                Choose Bet Type
              </div>

              {[
                { type: 'yesno', label: 'Yes/No', emoji: '✅', description: 'Simple yes or no question' },
                { type: 'overunder', label: 'Over/Under', emoji: '📊', description: 'Predict above or below a number' },
                { type: 'guess', label: 'Closest Guess', emoji: '🎯', description: 'Guess the exact number' }
              ].map((option) => (
                <button
                  key={option.type}
                  onClick={() => {
                    setBetType(option.type);
                    setStep(2);
                  }}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '14px',
                    padding: '20px',
                    marginBottom: '12px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: '0 0 20px rgba(167, 139, 250, 0.1)'
                  }}
                >
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                    {option.emoji}
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#fff',
                    marginBottom: '4px',
                    letterSpacing: '0.2px'
                  }}>
                    {option.label}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    letterSpacing: '0.2px'
                  }}>
                    {option.description}
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div>
              <button
                onClick={() => setStep(1)}
                style={{
                  background: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  color: '#fff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: '500',
                  letterSpacing: '0.3px'
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#fff',
                marginBottom: '20px',
                letterSpacing: '0.2px'
              }}>
                Bet Details
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Question/Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    betType === 'yesno' ? 'Will Joe be late?' :
                    betType === 'overunder' ? "Baby's Weight" :
                    "Guess the baby's weight"
                  }
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '16px',
                    color: '#fff',
                    outline: 'none',
                    letterSpacing: '0.3px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 240))}
                  placeholder="Add context or details about the bet..."
                  maxLength={240}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '15px',
                    color: '#fff',
                    outline: 'none',
                    minHeight: '80px',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    letterSpacing: '0.3px'
                  }}
                />
                <div style={{
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.5)',
                  marginTop: '6px',
                  textAlign: 'right',
                  letterSpacing: '0.3px'
                }}>
                  {description.length}/240
                </div>
              </div>

              {betType === 'overunder' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    color: 'rgba(255, 255, 255, 0.8)',
                    marginBottom: '8px',
                    fontWeight: '500',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                  }}>
                    Line (Number)
                  </label>
                  <input
                    type="text"
                    value={line}
                    onChange={(e) => setLine(e.target.value)}
                    placeholder="7.5 lbs"
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(167, 139, 250, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px'
                    }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Wager (credits)
                </label>
                <input
                  type="number"
                  value={wager}
                  onChange={(e) => setWager(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '16px',
                    color: '#fff',
                    outline: 'none',
                    letterSpacing: '0.3px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Closes in
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                    style={{
                      flex: 1,
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(167, 139, 250, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      letterSpacing: '0.3px'
                    }}
                  />
                  <select
                    value={timeUnit}
                    onChange={(e) => setTimeUnit(e.target.value)}
                    style={{
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(167, 139, 250, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '16px',
                      color: '#fff',
                      outline: 'none',
                      cursor: 'pointer',
                      letterSpacing: '0.3px',
                      minWidth: '110px'
                    }}
                  >
                    <option value="minutes" style={{ background: '#0f172a' }}>Minutes</option>
                    <option value="hours" style={{ background: '#0f172a' }}>Hours</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  marginBottom: '8px',
                  fontWeight: '500',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}>
                  Post to Groups
                </label>
                {allGroups.map((group) => (
                  <button
                    key={group}
                    onClick={() => {
                      if (selectedGroups.includes(group)) {
                        setSelectedGroups(selectedGroups.filter(g => g !== group));
                      } else {
                        setSelectedGroups([...selectedGroups, group]);
                      }
                    }}
                    style={{
                      width: '100%',
                      background: selectedGroups.includes(group)
                        ? 'rgba(167, 139, 250, 0.3)'
                        : 'rgba(15, 23, 42, 0.6)',
                      border: selectedGroups.includes(group)
                        ? '2px solid #A78BFA'
                        : '1px solid rgba(167, 139, 250, 0.3)',
                      borderRadius: '10px',
                      padding: '14px',
                      marginBottom: '8px',
                      cursor: 'pointer',
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: '500',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      letterSpacing: '0.2px'
                    }}
                  >
                    {group}
                    {selectedGroups.includes(group) && <span>✓</span>}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCreate}
                disabled={!title || (betType === 'overunder' && !line)}
                style={{
                  width: '100%',
                  background: (!title || (betType === 'overunder' && !line))
                    ? 'rgba(167, 139, 250, 0.2)'
                    : '#A78BFA',
                  border: '1px solid rgba(167, 139, 250, 0.5)',
                  borderRadius: '12px',
                  padding: '16px',
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#fff',
                  cursor: (!title || (betType === 'overunder' && !line)) ? 'not-allowed' : 'pointer',
                  boxShadow: '0 0 30px rgba(167, 139, 250, 0.4)',
                  letterSpacing: '0.5px'
                }}
              >
                Create Bet
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HomePageView({ groups, onGroupClick, onCreateBet, currentUser, onLogout }: {
  groups: GroupData[];
  onGroupClick: (group: GroupData) => void;
  onCreateBet: (betData: any) => void;
  currentUser: string;
  onLogout: () => void;
}) {
  const [showCreateBet, setShowCreateBet] = useState(false);

  return (
    <div style={{
      background: '#0f172a',
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '0 auto',
        marginBottom: '32px',
        paddingTop: '20px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '8px'
        }}>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: '40px',
              fontWeight: '700',
              color: '#fff',
              marginBottom: '8px',
              letterSpacing: '-1px'
            }}>
              SideBet
            </div>
            <div style={{
              fontSize: '16px',
              color: 'rgba(255, 255, 255, 0.6)',
              letterSpacing: '0.3px'
            }}>
              Welcome back, {currentUser}!
            </div>
          </div>
          <button
            onClick={onLogout}
            style={{
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '10px',
              padding: '10px 16px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#EF4444',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        <button
          onClick={() => setShowCreateBet(true)}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)',
            border: '1px solid rgba(167, 139, 250, 0.5)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '32px',
            cursor: 'pointer',
            boxShadow: '0 0 40px rgba(167, 139, 250, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '18px',
            fontWeight: '600',
            color: '#fff',
            letterSpacing: '0.5px'
          }}
        >
          <Plus size={24} />
          Create New Bet
        </button>

        <div style={{ marginBottom: '32px' }}>
          <div style={{
            fontSize: '20px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '16px',
            letterSpacing: '0.2px'
          }}>
            Your Groups
          </div>

          {groups.map((group) => {
            const userStats = group.leaderboard.find(u => u.name === currentUser);
            return (
              <div
                key={group.id}
                onClick={() => onGroupClick(group)}
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                  borderRadius: '16px',
                  padding: '24px',
                  marginBottom: '16px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 20px rgba(167, 139, 250, 0.1)'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '20px'
                }}>
                  <div>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '600',
                      color: '#fff',
                      marginBottom: '6px',
                      letterSpacing: '-0.5px'
                    }}>
                      {group.name}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: 'rgba(255, 255, 255, 0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      letterSpacing: '0.2px'
                    }}>
                      <Users size={14} />
                      {group.members.length} members
                    </div>
                  </div>
                  <div style={{
                    background: 'rgba(167, 139, 250, 0.2)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '10px',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ChevronRight size={20} color="#A78BFA" />
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    flex: 1,
                    background: 'rgba(167, 139, 250, 0.1)',
                    border: '1px solid rgba(167, 139, 250, 0.2)',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '700',
                      color: '#fff',
                      letterSpacing: '-0.5px'
                    }}>
                      {group.activeBets}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      marginTop: '4px',
                      letterSpacing: '0.3px'
                    }}>
                      Active Bets
                    </div>
                  </div>
                  <div style={{
                    flex: 1,
                    background: 'rgba(167, 139, 250, 0.1)',
                    border: '1px solid rgba(167, 139, 250, 0.2)',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      fontSize: '24px',
                      fontWeight: '700',
                      color: '#A78BFA',
                      letterSpacing: '-0.5px'
                    }}>
                      {userStats ? userStats.credits : 1000}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.5)',
                      marginTop: '4px',
                      letterSpacing: '0.3px'
                    }}>
                      Your Credits
                    </div>
                  </div>
                </div>

                <div style={{
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  letterSpacing: '0.2px'
                }}>
                  <TrendingUp size={14} />
                  {group.recentActivity}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <CreateBetModal
        isOpen={showCreateBet}
        onClose={() => setShowCreateBet(false)}
        currentGroup={groups[0]?.name || 'Degenerate Gamblers'}
        onCreateBet={onCreateBet}
        currentUser={currentUser}
      />
    </div>
  );
}

function GroupPageView({ group, onBack, onCreateBet, onPlaceBet, onSettleBet, onDeleteBet, currentUser }: {
  group: GroupData;
  onBack: () => void;
  onCreateBet: (betData: any) => void;
  onPlaceBet: (betId: string, choice: string, value?: string) => void;
  onSettleBet: (betId: string, answer: string) => void;
  onDeleteBet: (betId: string) => void;
  currentUser: string;
}) {
  const [showCreateBet, setShowCreateBet] = useState(false);

  const activeBets = (group.bets || []).filter(b => !b.settled);
  const closedBets = (group.bets || []).filter(b => b.settled);

  const sortedLeaderboard = [...(group.leaderboard || [])].sort((a, b) => b.credits - a.credits);

  return (
    <div style={{
      background: '#0f172a',
      fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      minHeight: '100vh',
      paddingBottom: '80px'
    }}>
      <div style={{
        padding: '20px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(167, 139, 250, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <button
          onClick={onBack}
          style={{
            background: 'rgba(167, 139, 250, 0.2)',
            border: '1px solid rgba(167, 139, 250, 0.3)',
            borderRadius: '10px',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={20} color="#fff" />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '4px',
            letterSpacing: '-0.5px'
          }}>
            {group.name}
          </div>
          <div style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.6)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            letterSpacing: '0.2px'
          }}>
            <Users size={16} />
            <span>{group.members.length} members</span>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>

        <div style={{ marginBottom: '40px' }}>
          <div style={{
            fontSize: '22px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            letterSpacing: '0.2px'
          }}>
            <Trophy size={24} />
            Leaderboard
          </div>

          <div style={{
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(167, 139, 250, 0.3)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(167, 139, 250, 0.1)',
            overflow: 'hidden'
          }}>
            {sortedLeaderboard.map((user, index) => (
              <div
                key={user.name}
                style={{
                  padding: '16px 20px',
                  borderBottom: index < sortedLeaderboard.length - 1 ? '1px solid rgba(167, 139, 250, 0.2)' : 'none',
                  background: user.name === currentUser ? 'rgba(167, 139, 250, 0.1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: index === 0 ? 'linear-gradient(135deg, #F59E0B, #D97706)' :
                             index === 1 ? 'linear-gradient(135deg, #9CA3AF, #6B7280)' :
                             index === 2 ? 'linear-gradient(135deg, #CD7F32, #8B4513)' :
                             'rgba(167, 139, 250, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#fff',
                  flexShrink: 0
                }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#fff',
                    marginBottom: '4px',
                    letterSpacing: '0.2px'
                  }}>
                    {user.name}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    letterSpacing: '0.2px'
                  }}>
                    {user.winStreak > 0 && `🔥 ${user.winStreak} win streak`}
                    {user.loseStreak > 0 && `❄️ ${user.loseStreak} loss streak`}
                    {user.winStreak === 0 && user.loseStreak === 0 && '—'}
                  </div>
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#A78BFA',
                  letterSpacing: '-0.5px'
                }}>
                  {user.credits}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <div style={{
            fontSize: '22px',
            fontWeight: '600',
            color: '#fff',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            letterSpacing: '0.2px'
          }}>
            <Clock size={24} />
            Active Bets ({activeBets.length})
          </div>

          {activeBets.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '16px'
            }}>
              No active bets yet. Create one to get started!
            </div>
          ) : (
            activeBets.map(bet => (
              <BetCard
                key={bet.id}
                bet={bet}
                isActive={true}
                onPlaceBet={onPlaceBet}
                onSettleBet={onSettleBet}
                onDeleteBet={onDeleteBet}
                currentUser={currentUser}
              />
            ))
          )}
        </div>

        {closedBets.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <div style={{
              fontSize: '22px',
              fontWeight: '600',
              color: '#fff',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              letterSpacing: '0.2px'
            }}>
              <TrendingUp size={24} />
              Recently Closed ({closedBets.length})
            </div>
            {closedBets.map(bet => (
              <BetCard
                key={bet.id}
                bet={bet}
                isActive={false}
                onSettleBet={onSettleBet}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}
      </div>

      <button
        onClick={() => setShowCreateBet(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          border: '1px solid rgba(167, 139, 250, 0.5)',
          background: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)',
          color: '#fff',
          fontSize: '32px',
          fontWeight: '700',
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(167, 139, 250, 0.5), 0 0 40px rgba(167, 139, 250, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Plus size={28} />
      </button>

      <CreateBetModal
        isOpen={showCreateBet}
        onClose={() => setShowCreateBet(false)}
        currentGroup={group.name}
        onCreateBet={onCreateBet}
        currentUser={currentUser}
      />
    </div>
  );
}

export default function SideBetApp() {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [currentView, setCurrentView] = useState('home');
  const [selectedGroup, setSelectedGroup] = useState<GroupData | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: groupsData } = await supabase
        .from('groups')
        .select('*')
        .order('name');

      if (groupsData) {
        const groupsWithData = await Promise.all(
          groupsData.map(async (g) => {
            const { data: members } = await supabase
              .from('group_members')
              .select(`
                credits,
                win_streak,
                lose_streak,
                users (name)
              `)
              .eq('group_id', g.id);

            const { data: betsData } = await supabase
              .from('bets')
              .select('*')
              .eq('group_id', g.id)
              .order('created_at', { ascending: false });

            const bets: BetData[] = await Promise.all(
              (betsData || []).map(async (bet) => {
                const { data: participants } = await supabase
                  .from('bet_participants')
                  .select(`
                    choice,
                    value,
                    is_winner,
                    users (name)
                  `)
                  .eq('bet_id', bet.id);

                const { data: creatorData } = await supabase
                  .from('users')
                  .select('name')
                  .eq('id', bet.creator_id)
                  .maybeSingle();

                const winners = (participants || [])
                  .filter(p => p.is_winner)
                  .map(p => (p.users as any)?.name || '');

                return {
                  id: bet.id,
                  type: bet.type,
                  title: bet.title,
                  description: bet.description || '',
                  wager: bet.wager,
                  line: bet.line || '',
                  deadline: new Date(bet.deadline).getTime(),
                  settled: bet.settled,
                  correctAnswer: bet.correct_answer || '',
                  creator: creatorData?.name || 'Unknown',
                  creatorId: bet.creator_id,
                  participants: (participants || []).map(p => ({
                    name: (p.users as any)?.name || '',
                    choice: p.choice,
                    value: p.value || ''
                  })),
                  winners: winners.length > 0 ? winners : undefined,
                  closedAgo: bet.settled ? 'just now' : undefined
                };
              })
            );

            const leaderboard: LeaderboardEntry[] = (members || []).map(m => ({
              name: (m.users as any)?.name || '',
              credits: m.credits,
              winStreak: m.win_streak,
              loseStreak: m.lose_streak
            }));

            const activeBets = bets.filter(b => !b.settled).length;

            return {
              id: g.id,
              name: g.name,
              members: leaderboard.map(l => l.name),
              activeBets,
              recentActivity: activeBets > 0 ? `${activeBets} active bet${activeBets !== 1 ? 's' : ''}` : 'No activity yet',
              bets,
              leaderboard
            };
          })
        );

        setGroups(groupsWithData);
      }

      const savedUser = localStorage.getItem('sidebet_currentUser');
      if (savedUser) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('name', savedUser)
          .maybeSingle();

        if (userData) {
          setCurrentUser({ id: userData.id, name: userData.name });
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (username: string) => {
    try {
      let { data: user } = await supabase
        .from('users')
        .select('*')
        .eq('name', username)
        .maybeSingle();

      if (!user) {
        const { data: newUser } = await supabase
          .from('users')
          .insert([{ name: username }])
          .select()
          .single();

        user = newUser;

        if (user) {
          for (const group of groups) {
            await supabase
              .from('group_members')
              .insert([{
                group_id: group.id,
                user_id: user.id,
                credits: 1000,
                win_streak: 0,
                lose_streak: 0
              }]);
          }
        }
      }

      if (user) {
        setCurrentUser({ id: user.id, name: user.name });
        localStorage.setItem('sidebet_currentUser', user.name);
        await loadData();
      }
    } catch (error) {
      console.error('Error logging in:', error);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sidebet_currentUser');
    setCurrentView('home');
    setSelectedGroup(null);
  };

  const handleGroupClick = (group: GroupData) => {
    setSelectedGroup(group);
    setCurrentView('group');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedGroup(null);
    loadData();
  };

  const handleCreateBet = async (betData: any) => {
    if (!currentUser) return;

    try {
      for (const groupName of betData.groups) {
        const group = groups.find(g => g.name === groupName);
        if (!group) continue;

        await supabase
          .from('bets')
          .insert([{
            group_id: group.id,
            creator_id: currentUser.id,
            type: betData.type,
            title: betData.title,
            description: betData.description,
            wager: betData.wager,
            line: betData.line,
            deadline: new Date(betData.deadline).toISOString(),
            settled: false,
            correct_answer: ''
          }]);
      }

      await loadData();
    } catch (error) {
      console.error('Error creating bet:', error);
    }
  };

  const handlePlaceBet = async (betId: string, choice: string, value?: string) => {
    if (!currentUser) return;

    try {
      const { data: participant } = await supabase
        .from('bet_participants')
        .select('*')
        .eq('bet_id', betId)
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (participant) return;

      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      await supabase
        .from('bet_participants')
        .insert([{
          bet_id: betId,
          user_id: currentUser.id,
          choice,
          value: value || '',
          is_winner: false
        }]);

      await supabase
        .from('group_members')
        .update({ credits: supabase.raw('credits - ?', [bet.wager]) })
        .eq('group_id', selectedGroup!.id)
        .eq('user_id', currentUser.id);

      await loadData();
    } catch (error) {
      console.error('Error placing bet:', error);
    }
  };

  const handleSettleBet = async (betId: string, correctAnswer: string) => {
    if (!currentUser) return;

    try {
      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      const { data: participants } = await supabase
        .from('bet_participants')
        .select('*, users(name)')
        .eq('bet_id', betId);

      let winners: any[] = [];

      if (bet.type === 'yesno' || bet.type === 'overunder') {
        winners = (participants || []).filter(p => p.choice === correctAnswer);
      } else if (bet.type === 'guess') {
        const target = parseFloat(correctAnswer);
        let closest = null;
        let minDiff = Infinity;

        (participants || []).forEach(p => {
          const diff = Math.abs(parseFloat(p.value) - target);
          if (diff < minDiff) {
            minDiff = diff;
            closest = p;
          }
        });

        winners = closest ? [closest] : [];
      }

      if (winners.length > 0) {
        const totalPot = (participants?.length || 0) * bet.wager;
        const winnerPayout = totalPot / winners.length;

        for (const winner of winners) {
          await supabase
            .from('bet_participants')
            .update({ is_winner: true })
            .eq('id', winner.id);

          await supabase
            .from('group_members')
            .update({
              credits: supabase.raw('credits + ?', [winnerPayout]),
              win_streak: supabase.raw('win_streak + 1'),
              lose_streak: 0
            })
            .eq('group_id', selectedGroup!.id)
            .eq('user_id', winner.user_id);
        }

        const loserIds = (participants || [])
          .filter(p => !winners.find(w => w.id === p.id))
          .map(p => p.user_id);

        for (const loserId of loserIds) {
          await supabase
            .from('group_members')
            .update({
              win_streak: 0,
              lose_streak: supabase.raw('lose_streak + 1')
            })
            .eq('group_id', selectedGroup!.id)
            .eq('user_id', loserId);
        }

        if (winners.some((w: any) => w.user_id === currentUser.id)) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 3000);
        }
      }

      await supabase
        .from('bets')
        .update({
          settled: true,
          correct_answer: correctAnswer
        })
        .eq('id', betId);

      await loadData();
    } catch (error) {
      console.error('Error settling bet:', error);
    }
  };

  const handleDeleteBet = async (betId: string) => {
    if (!currentUser) return;

    try {
      const bet = selectedGroup?.bets.find(b => b.id === betId);
      if (!bet) return;

      const { data: participants } = await supabase
        .from('bet_participants')
        .select('user_id')
        .eq('bet_id', betId);

      for (const participant of participants || []) {
        await supabase
          .from('group_members')
          .update({ credits: supabase.raw('credits + ?', [bet.wager]) })
          .eq('group_id', selectedGroup!.id)
          .eq('user_id', participant.user_id);
      }

      await supabase
        .from('bets')
        .delete()
        .eq('id', betId);

      await loadData();
    } catch (error) {
      console.error('Error deleting bet:', error);
    }
  };

  if (loading) {
    return (
      <div style={{
        background: '#0f172a',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: '18px'
      }}>
        Loading...
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (currentView === 'group' && selectedGroup) {
    const updatedGroup = groups.find(g => g.id === selectedGroup.id) || selectedGroup;
    return (
      <>
        {showConfetti && <Confetti />}
        <GroupPageView
          group={updatedGroup}
          onBack={handleBackToHome}
          onCreateBet={handleCreateBet}
          onPlaceBet={handlePlaceBet}
          onSettleBet={handleSettleBet}
          onDeleteBet={handleDeleteBet}
          currentUser={currentUser.name}
        />
      </>
    );
  }

  return (
    <>
      {showConfetti && <Confetti />}
      <HomePageView
        groups={groups}
        onGroupClick={handleGroupClick}
        onCreateBet={handleCreateBet}
        currentUser={currentUser.name}
        onLogout={handleLogout}
      />
    </>
  );
}
