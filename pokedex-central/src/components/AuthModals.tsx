import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { Mail, Lock, User, Sparkles, ArrowRight, Github } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface AuthModalsProps {
  open: "login" | "register" | null;
  onClose: () => void;
  onSwitch: (view: "login" | "register") => void;
}

export const AuthModals = ({ open, onClose, onSwitch }: AuthModalsProps) => {
  const { t, lang } = useLanguage();
  const { login, register, loading } = useAuth();
  const isLogin = open === "login";

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Reset fields when switching between login/register or closing
  const resetFields = () => {
    setEmail("");
    setUsername("");
    setPassword("");
    setError("");
  };

  // Use type casting since we just added 'auth' to the translations
  const auth = (t as any).auth;

  const handleSubmit = async () => {
    setError("");
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, email, password);
      }
      resetFields();
      onClose();
      toast.success(isLogin ? "Login successful" : "Account created!");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleSwitch = (view: "login" | "register") => {
    resetFields();
    onSwitch(view);
  };

  const handleClose = () => {
    resetFields();
    onClose();
  };

  return (
    <Dialog open={open !== null} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="sm:max-w-[440px] p-0 overflow-hidden bg-card/40 backdrop-blur-2xl border-white/10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border-t border-l border-white/20">
        {/* Animated Background Highlights */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-[80px] animate-pulse" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-pink-500/10 rounded-full blur-[80px] animate-pulse delay-700" />
        
        {/* Top Gradient Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
        
        <div className="p-8 relative">
          <DialogHeader className="mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-500/20 rotate-3">
              {isLogin ? (
                <Lock className="w-6 h-6 text-white" />
              ) : (
                <Sparkles className="w-6 h-6 text-white" />
              )}
            </div>
            <DialogTitle className="text-3xl font-display font-black text-center text-foreground tracking-tight uppercase italic underline-offset-8 decoration-pink-500 decoration-4">
              {isLogin ? auth.loginTitle : auth.registerTitle}
            </DialogTitle>
            <DialogDescription className="text-center text-muted-foreground font-medium max-w-[280px] mx-auto mt-2">
              {isLogin ? auth.loginDesc : auth.registerDesc}
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            <motion.div
              key={open}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="space-y-5"
            >
              {/* Username (always shown for login, shown for register too) */}
              <div className="space-y-2">
                <Label htmlFor="username" className="text-xs font-black uppercase tracking-wider text-muted-foreground ml-1">
                  {isLogin ? auth.usernameLabel || "Username" : auth.usernameLabel}
                </Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-purple-500 transition-colors" />
                  <Input
                    id="username"
                    placeholder={auth.usernamePlaceholder}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-12 bg-black/20 border-white/5 hover:border-white/10 focus:border-purple-500/50 transition-all rounded-xl h-12"
                  />
                </div>
              </div>

              {/* Email (Register only) */}
              {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-black uppercase tracking-wider text-muted-foreground ml-1">
                  {auth.emailLabel}
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={auth.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 bg-black/20 border-white/5 hover:border-white/10 focus:border-blue-500/50 transition-all rounded-xl h-12"
                  />
                </div>
              </div>
              )}

              {/* Password */}
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <Label htmlFor="password" className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    {auth.passwordLabel}
                  </Label>
                  {isLogin && (
                    <button className="text-[10px] font-bold text-pink-500 hover:text-pink-400 transition-colors uppercase italic">
                      {auth.forgotPassword}
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-pink-500 transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 bg-black/20 border-white/5 hover:border-white/10 focus:border-pink-500/50 transition-all rounded-xl h-12"
                  />
                </div>
              </div>
              
              {error && (
                <p className="text-sm text-red-500 font-medium text-center">{error}</p>
              )}

              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full h-12 mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 border-t border-white/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
              >
                {isLogin ? auth.loginButton : auth.registerButton}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest">
                  <span className="bg-transparent px-3 text-muted-foreground/50">
                    {auth.orContinueWith}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <Button variant="outline" className="h-12 bg-white/[0.03] border-white/5 hover:bg-white/[0.08] hover:border-white/10 rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
                  <Github className="w-5 h-5" />
                  GitHub
                </Button>
              </div>

              <div className="text-center mt-8 space-y-4">
                <p className="text-xs text-muted-foreground font-medium">
                  {isLogin ? auth.noAccount : auth.hasAccount}{" "}
                  <button
                    onClick={() => handleSwitch(isLogin ? "register" : "login")}
                    className="text-foreground font-black hover:text-blue-500 transition-colors uppercase underline underline-offset-4 decoration-2 decoration-pink-500/50"
                  >
                    {isLogin ? auth.linkRegister : auth.linkLogin}
                  </button>
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};
