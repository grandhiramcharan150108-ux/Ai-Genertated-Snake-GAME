import React, { useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';

const GRID_SIZE = 20;
const CANVAS_SIZE = 400; // 20 * 20

type Point = { x: number; y: number };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Mutable game state (to avoid dependency hell in game interval)
  const snake = useRef<Point[]>([{ x: 10, y: 10 }]);
  const direction = useRef<Point>({ x: 0, y: -1 });
  const nextDirection = useRef<Point>({ x: 0, y: -1 });
  const food = useRef<Point>({ x: 5, y: 5 });
  const gameLoop = useRef<number | null>(null);

  // Focus ref for keyboard events
  const containerRef = useRef<HTMLDivElement>(null);

  const spawnFood = () => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food spawned on snake
      const onSnake = snake.current.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!onSnake) break;
    }
    food.current = newFood;
  };

  const resetGame = () => {
    snake.current = [{ x: 10, y: 10 }];
    direction.current = { x: 0, y: -1 };
    nextDirection.current = { x: 0, y: -1 };
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    spawnFood();
    startGameLoop();
    // Auto-focus container to ensure keys work
    containerRef.current?.focus();
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake (Neon Green)
    snake.current.forEach((segment, index) => {
      ctx.shadowBlur = index === 0 ? 15 : 5; // Head glows more
      ctx.shadowColor = '#39ff14';
      ctx.fillStyle = index === 0 ? '#ccffcc' : '#39ff14';
      ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
    });

    // Draw food (Neon Magenta)
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    const radius = Math.floor(GRID_SIZE / 2) - 2;
    const centerX = food.current.x * GRID_SIZE + GRID_SIZE / 2;
    const centerY = food.current.y * GRID_SIZE + GRID_SIZE / 2;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.closePath();

    // Reset shadow for next frame
    ctx.shadowBlur = 0;
  };

  const update = () => {
    if (isGameOver || isPaused) return;

    direction.current = nextDirection.current;
    const head = snake.current[0];
    const newHead = {
      x: head.x + direction.current.x,
      y: head.y + direction.current.y,
    };

    // Collision checks (Walls)
    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      handleGameOver();
      return;
    }

    // Collision checks (Self)
    if (snake.current.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      handleGameOver();
      return;
    }

    snake.current.unshift(newHead);

    // Food check
    if (newHead.x === food.current.x && newHead.y === food.current.y) {
      setScore((s) => s + 10);
      spawnFood();
    } else {
      snake.current.pop();
    }

    // Trigger redraw
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
  };

  const handleGameOver = () => {
    setIsGameOver(true);
    setHighScore((prev) => Math.max(prev, score));
    if (gameLoop.current) clearInterval(gameLoop.current);
  };

  const startGameLoop = () => {
    if (gameLoop.current) clearInterval(gameLoop.current);
    gameLoop.current = window.setInterval(update, 120); // 120ms tick
  };

  useEffect(() => {
    spawnFood();
    startGameLoop();
    containerRef.current?.focus();

    return () => {
      if (gameLoop.current) clearInterval(gameLoop.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync canvas draw when state/paused changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
  }, [isGameOver, isPaused, score]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Prevent default scroll behaviors for arrow keys / space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' && isGameOver) {
      resetGame();
      return;
    }

    if (e.key === ' ') {
      setIsPaused((p) => !p);
      return;
    }

    if (isPaused || isGameOver) return;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (direction.current.y !== 1) nextDirection.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (direction.current.y !== -1) nextDirection.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (direction.current.x !== 1) nextDirection.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (direction.current.x !== -1) nextDirection.current = { x: 1, y: 0 };
        break;
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Scoreboard */}
      <div className="flex justify-between items-center w-full max-w-[400px] bg-zinc-950/80 p-4 rounded-md neon-border-magenta border-opacity-50">
        <div className="flex flex-col">
          <span className="text-magenta-400/70 text-xs font-mono uppercase tracking-widest text-[#ff00ff]">Score</span>
          <span className="text-neon-magenta text-3xl font-bold font-mono">{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-magenta-400/70 flex items-center gap-1 text-xs font-mono uppercase tracking-widest text-[#ff00ff]">
            <Trophy size={12} /> High Score
          </span>
          <span className="text-zinc-300 text-xl font-bold font-mono">{Math.max(score, highScore).toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Window Container */}
      <div 
        ref={containerRef}
        className="relative bg-zinc-950 neon-border-cyan p-[2px] rounded-sm focus:outline-none focus:ring-4 focus:ring-cyan-500/30"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {/* CRT Scanline specific to canvas */}
        <div className="absolute inset-0 pointer-events-none rounded-sm overflow-hidden z-10">
            <div className="w-full h-[5px] bg-cyan-300/10 shadow-[0_0_10px_#00f3ff] animate-[scanlines_4s_linear_infinite]" />
        </div>

        {/* The Grid / Background Pattern */}
        <div 
          className="absolute inset-[2px] pointer-events-none opacity-20 z-0 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)]"
          style={{ backgroundSize: '20px 20px' }}
        />

        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="bg-black/90 block rounded-sm relative z-0"
        />

        {/* Overlay States */}
        {isGameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-20">
            <h2 className="text-neon-magenta text-4xl font-bold mb-2 uppercase tracking-widest">Game Over</h2>
            <p className="text-cyan-400 mb-6 font-mono">Final Score: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-2 border border-[#39ff14] text-[#39ff14] hover:bg-[#39ff14] hover:text-black hover:shadow-[0_0_20px_#39ff14] transition-all font-mono uppercase tracking-wider rounded-sm"
            >
              Play Again
            </button>
          </div>
        )}

        {isPaused && !isGameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-[2px] z-20">
            <h2 className="text-neon-cyan text-3xl font-bold uppercase tracking-[0.3em] font-mono blink-animation animate-pulse">Paused</h2>
          </div>
        )}
      </div>

      <p className="text-zinc-500 font-mono text-sm max-w-[400px] text-center">
        Use <strong className="text-cyan-400">Arrow Keys</strong> or <strong className="text-cyan-400">WASD</strong> to move.<br/>Press <strong className="text-magenta-400 px-1">Space</strong> to Pause/Start.
      </p>
    </div>
  );
}
