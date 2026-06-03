export function SuperballLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <div 
      className={`rounded-full relative border-[2px] border-slate-800 overflow-hidden shrink-0 ${className}`}
      style={{ backgroundColor: "white" }}
    >
      {/* Mitad superior azul */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-blue-500">
        {/* Marca roja izquierda */}
        <div className="absolute top-[2px] left-[2px] w-[6px] h-[6px] bg-red-500 rounded-sm transform rotate-45 border border-slate-800" />
        {/* Marca roja derecha */}
        <div className="absolute top-[2px] right-[2px] w-[6px] h-[6px] bg-red-500 rounded-sm transform rotate-45 border border-slate-800" />
      </div>
      
      {/* Franja negra central */}
      <div className="absolute top-1/2 left-0 w-full h-[3px] bg-slate-800 -translate-y-1/2" />
      
      {/* Botón central */}
      <div className="absolute top-1/2 left-1/2 w-4 h-4 rounded-full bg-white border-[2.5px] border-slate-800 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10">
        {/* Anillito interior */}
        <div className="w-1.5 h-1.5 rounded-full bg-slate-800/10 border-[0.5px] border-slate-800" />
      </div>
    </div>
  );
}
