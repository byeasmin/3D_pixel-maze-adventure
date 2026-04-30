import React, { Suspense, useState } from "react";
import { GameScene } from "./components/GameScene";
import { useGameStore } from "./store/useGameStore";
import { HelpCircle, X, Play } from "lucide-react";
import { initAudio, playClick } from "./utils/audioManager";
import { Minimap } from "./components/Minimap";

type ScreenState = "home" | "instructions" | "game";

function App() {
  const isComplete = useGameStore((state) => state.isComplete);
  const playAgain = useGameStore((state) => state.playAgain);

  const [screen, setScreen] = useState<ScreenState>("home");

  const handleStartClick = () => {
    playClick(); // Might not work if audio not initialized, but fine
    setScreen("instructions");
  };

  const handleLetsGo = async () => {
    await initAudio();
    playClick();
    setScreen("game");
  };

  const handlePlayAgain = () => {
    playClick();
    playAgain();
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-black font-sans relative">
      <div className="absolute inset-0">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center text-white text-xl font-bold uppercase tracking-widest">
              Loading...
            </div>
          }
        >
          <GameScene />
        </Suspense>
      </div>

      {/* Home Screen */}
      {screen === "home" && (
        <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center z-30 p-4 backdrop-blur-md">
          <div className="text-center mb-16 relative">
            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FCE83A] to-[#D82800] uppercase tracking-widest leading-tight drop-shadow-[0_0_30px_rgba(216,40,0,0.6)] mb-6">
              3D Pixel
              <br />
              Maze
              <br />
              Adventure
            </h1>
            <p className="text-white/60 text-lg md:text-xl tracking-[0.3em] uppercase">
              Explore • Survive • Escape
            </p>
          </div>

          <button
            className="group relative px-12 py-5 bg-[#D82800] text-white text-2xl font-black tracking-widest uppercase hover:bg-white hover:text-[#D82800] transition-all duration-300 cursor-pointer border-4 border-[#D82800] active:scale-95 shadow-[0_0_40px_rgba(216,40,0,0.4)] flex items-center gap-4"
            onClick={handleStartClick}
          >
            <Play className="w-8 h-8 fill-current" />
            Start Game
          </button>
        </div>
      )}

      {/* Game HUD and Overlays */}
      {screen === "game" && !isComplete && <Minimap />}

      {/* Floating Help Button */}
      {screen === "game" && !isComplete && (
        <button
          onClick={() => setScreen("instructions")}
          className="absolute top-6 right-6 bg-black/60 border-2 border-white/50 text-white p-2 hover:bg-black/80 hover:border-white transition-all cursor-pointer z-10"
          title="How to Play"
        >
          <HelpCircle size={24} />
        </button>
      )}

      {/* Instructions Overlay */}
      {screen === "instructions" && !isComplete && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 p-4 backdrop-blur-sm">
          <div className="border-4 border-white bg-black p-8 max-w-[500px] w-full relative shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            <button
              onClick={() => {
                if (isComplete) return; // Prevent closing if won
                // If audio isn't init, they must click let's go. We'll just let them close if they are already in game
                playClick();
                setScreen("game");
              }}
              className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X size={24} />
            </button>

            <h2 className="text-2xl font-bold text-[#FCE83A] uppercase tracking-widest mb-8 text-center border-b-2 border-white/20 pb-4">
              How to Play
            </h2>

            <div className="space-y-6 text-white mb-10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/10 border-2 border-white flex items-center justify-center font-bold shrink-0">
                  W
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#FCE83A] mb-1">
                    Movement
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Use <span className="font-bold text-white">W, A, S, D</span>{" "}
                    or the{" "}
                    <span className="font-bold text-white">Arrow Keys</span> to
                    move your red character through the maze.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/10 border-2 border-white flex items-center justify-center font-bold shrink-0">
                  🖱️
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#FCE83A] mb-1">
                    Camera
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    <span className="font-bold text-white">Click & Drag</span>{" "}
                    the mouse to rotate the camera around your character.{" "}
                    <span className="font-bold text-white">Scroll</span> to zoom
                    in and out.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#FCE83A]/20 border-2 border-[#FCE83A] flex items-center justify-center shrink-0">
                  <div className="w-4 h-4 bg-[#FCE83A]"></div>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#FCE83A] mb-1">
                    Goal
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Navigate the maze to find and touch the pulsing yellow cube
                    to complete the level.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                className="px-10 py-4 bg-[#FCE83A] text-black font-bold tracking-widest uppercase hover:bg-white transition-colors cursor-pointer border-2 border-transparent active:border-white shadow-[0_0_15px_rgba(252,232,58,0.5)]"
                onClick={handleLetsGo}
              >
                Let's Go!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UI Overlay */}
      {screen === "game" && isComplete && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-40 p-4">
          <div className="border-4 border-[#FCE83A] bg-black p-8 text-center max-w-[400px] w-full flex flex-col items-center gap-6">
            <h1 className="text-2xl font-bold text-white uppercase tracking-widest leading-relaxed">
              Level Complete!
            </h1>

            <button
              className="mt-4 px-8 py-4 bg-transparent border-4 border-[#FCE83A] text-white font-bold tracking-wider hover:bg-[#FCE83A] hover:text-black transition-colors uppercase cursor-pointer"
              onClick={handlePlayAgain}
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Small subtle hints bottom left */}
      {screen === "game" && (
        <div className="absolute bottom-4 left-4 text-white/40 text-xs uppercase tracking-widest pointer-events-none select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          W/A/S/D to move • Drag to look
        </div>
      )}
    </div>
  );
}

export default App;
