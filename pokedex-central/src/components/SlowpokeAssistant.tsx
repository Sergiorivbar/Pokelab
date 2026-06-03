import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSlowpokeToggle } from "@/hooks/useSlowpokeToggle";

// Imágenes
import slowpokeNormal from "../assets/DrSlowpoke.png";
import slowpokeThinking from "../assets/Dr.Pensando.png";
import slowpokeSleeping from "../assets/Dr.Durmiendo.png";
import slowpokeGreeting from "../assets/Dr.Saludando.png";
import { useLanguage } from "@/lib/i18n";

type Pose = "sleep" | "think" | "greet" | "talk";

export function SlowpokeAssistant() {
  const [dialogKey, setDialogKey] = useState<{ group: "sleeping" | "intros" | "phrases" | "presentation" | "explanation" | null, index: number }>({ group: null, index: 0 });
  const [pose, setPose] = useState<Pose>("sleep");
  const [isVisible, setIsVisible] = useState(false);
  const [isBubbleVisible, setIsBubbleVisible] = useState(false);
  const { t } = useLanguage();
  
  const { enabled } = useSlowpokeToggle();

  useEffect(() => {
    if (!enabled) return;

    // Reiniciar estado interno por si venía de un toggle rápido
    setIsVisible(false);
    setIsBubbleVisible(false);

    let timeoutId: NodeJS.Timeout;

    const scheduleNextEvent = () => {
      // Desaparece y vuelve a aparecer entre 30 y 40 segundos
      const nextAppearence = Math.random() * 10000 + 30000;
      timeoutId = setTimeout(() => runRandomEvent(), nextAppearence);
    };

    const runRandomEvent = () => {
      const eventTypes = ["sleep", "think", "talk"] as const;
      const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];

      if (type === "sleep") {
        setPose("sleep");
        setDialogKey({ group: "sleeping", index: Math.floor(Math.random() * t.slowpoke.sleeping.length) });
        setIsVisible(true);
        setIsBubbleVisible(true);

        timeoutId = setTimeout(() => {
          setIsBubbleVisible(false);
          setIsVisible(false);
          scheduleNextEvent(); // Vuelve a desaparecer
        }, 6000);
      } else {
        setPose("think");
        setDialogKey({ group: "intros", index: Math.floor(Math.random() * t.slowpoke.intros.length) });
        setIsVisible(true);
        setIsBubbleVisible(true);

        timeoutId = setTimeout(() => {
          setPose(type === "think" ? "think" : "talk");
          setDialogKey({ group: "phrases", index: Math.floor(Math.random() * t.slowpoke.phrases.length) });

          timeoutId = setTimeout(() => {
            setIsBubbleVisible(false);
            setIsVisible(false);
            scheduleNextEvent(); // Vuelve a desaparecer
          }, 8000);
        }, 3000); // 3 segundos pensando
      }
    };

    const runFirstSequence = () => {
      // 1. Sale dormido con texto dormido
      setPose("sleep");
      setDialogKey({ group: "sleeping", index: Math.floor(Math.random() * t.slowpoke.sleeping.length) });
      setIsVisible(true);
      setIsBubbleVisible(true);

      // 2. 7 segundos después (el sueño dura un poco más), despierta con saludo
      timeoutId = setTimeout(() => {
        setPose("greet");
        setDialogKey({ group: "presentation", index: Math.floor(Math.random() * t.slowpoke.presentation.length) });

        // 3. 9 segundos después de saludar (para dar tiempo a leer), explica a qué se dedica en la página
        timeoutId = setTimeout(() => {
          setPose("talk");
          setDialogKey({ group: "explanation", index: Math.floor(Math.random() * t.slowpoke.explanation.length) });

          // 4. Pasados 10 segundos, desaparece e inicia el bucle aleatorio habitual
          timeoutId = setTimeout(() => {
            setIsBubbleVisible(false);
            setIsVisible(false);
            scheduleNextEvent();
          }, 10000);

        }, 9000);

      }, 7000);
    };

    // Tarda un poquito en aparecer (3 segundos) al entrar en la página
    timeoutId = setTimeout(() => {
        runFirstSequence();
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [enabled]);

  if (!enabled) return null;

  const getImgSrc = () => {
    switch (pose) {
      case "think": return slowpokeThinking;
      case "sleep": return slowpokeSleeping;
      case "greet": return slowpokeGreeting;
      case "talk": return slowpokeNormal;
      default: return slowpokeNormal;
    }
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[200] flex items-end drop-shadow-2xl pointer-events-none">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0, transition: { duration: 0.8, ease: "easeInOut"} }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="flex items-end relative"
          >
            <motion.div
              animate={{ 
                y: pose === "sleep" ? [0, 4, 0] : (pose === "think" ? [0, -5, 0] : [0, -2, 0])
              }}
              transition={{ 
                repeat: Infinity, 
                duration: pose === "sleep" ? 4 : (pose === "think" ? 2 : 4),
                ease: "easeInOut" 
              }}
              className="flex items-end relative"
            >
              <AnimatePresence mode="wait">
                {isBubbleVisible && (
                  <motion.div
                    key={`${dialogKey.group}-${dialogKey.index}`} // forces re-render/animation on text change
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: 20, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.4 }}
                    className={`
                      mb-[80px] md:mb-[130px] mr-1 md:mr-4 z-10 w-44 md:w-56 p-4 md:p-5 rounded-3xl rounded-br-none
                      bg-white text-slate-900 border-[3px] border-slate-900
                      relative pointer-events-auto cursor-pointer
                      hover:scale-105 transition-transform duration-300
                      drop-shadow-[6px_6px_0_rgba(15,23,42,1)]
                    `}
                    onClick={() => {
                      setIsBubbleVisible(false);
                      setIsVisible(false);
                    }}
                  >
                    <p className="text-xs md:text-sm font-bold leading-relaxed">
                      {dialogKey.group ? (t.slowpoke[dialogKey.group] as string[])[dialogKey.index] : ""}
                    </p>
                    {/* Triangulito del bocadillo apuntando más lateralmente a Slowpoke */}
                    <div className="absolute bottom-[10px] -right-[10px] w-5 h-5 bg-white border-r-[3px] border-b-[3px] border-slate-900 transform -rotate-[30deg]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Imagen de Slowpoke (Ahora sincronizada con el bocadillo y con transición suave) */}
              <AnimatePresence mode="wait">
                <motion.img
                  key={pose}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.25 }}
                  src={getImgSrc()}
                  alt="Slowpoke Assistant"
                  className={`h-auto object-contain pointer-events-none filter drop-shadow-xl -scale-x-100 ${
                    pose === "sleep" ? "w-32 md:w-48 relative bottom-1" : "w-24 md:w-40"
                  }`}
                />
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
