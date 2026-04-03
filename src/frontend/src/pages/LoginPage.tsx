import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

interface LoginPageProps {
  onShowSignup: () => void;
  onShowHelp: () => void;
}

function generateCaptcha() {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  return { a, b, answer: a + b };
}

export default function LoginPage({
  onShowSignup,
  onShowHelp,
}: LoginPageProps) {
  const { login, isLoggingIn, isLoginError, loginError } =
    useInternetIdentity();
  const [captcha, setCaptcha] = useState(() => generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    setCaptcha(generateCaptcha());
  }, []);

  const captchaValid = useMemo(
    () => Number.parseInt(captchaInput, 10) === captcha.answer,
    [captchaInput, captcha.answer],
  );

  const handleLogin = () => {
    setAttempted(true);
    if (!captchaInput.trim()) {
      setCaptchaError("Please answer the security question.");
      return;
    }
    if (!captchaValid) {
      setCaptchaError("Incorrect answer. Please try again.");
      setCaptcha(generateCaptcha());
      setCaptchaInput("");
      return;
    }
    setCaptchaError("");
    login();
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gray-950">
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url('/assets/generated/binpur-village-hero.dim_1200x800.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(2px)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-gray-950/60 to-gray-950" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-10">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-20 h-20 rounded-3xl gradient-orange flex items-center justify-center mb-4 shadow-lg">
            <span className="font-display font-black text-white text-3xl tracking-tight">
              BK
            </span>
          </div>
          <h1 className="font-display font-black text-white text-3xl tracking-tight">
            Binpur Khobor
          </h1>
          <p className="text-amber-400/80 text-sm mt-1 font-medium">
            Connect. Shop. Eat. All in One.
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-[380px] bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 shadow-2xl"
        >
          <h2 className="font-display font-bold text-white text-xl mb-1">
            Welcome Back
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Sign in to continue to your account
          </p>

          {/* Internet Identity Button */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full gradient-orange text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2.5 text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-70 disabled:cursor-not-allowed mb-4"
            data-ocid="login.primary_button"
          >
            {isLoggingIn ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
            {isLoggingIn ? "Connecting..." : "Continue with Internet Identity"}
          </button>

          {/* Captcha */}
          <div
            className="bg-gray-800/60 rounded-xl p-4 mb-4 border border-gray-700"
            data-ocid="login.captcha.panel"
          >
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-3">
              Security Check
            </p>
            <p className="text-white font-medium mb-3">
              What is{" "}
              <span className="text-amber-400 font-bold">{captcha.a}</span>
              {" + "}
              <span className="text-amber-400 font-bold">{captcha.b}</span>?
            </p>
            <input
              type="number"
              inputMode="numeric"
              value={captchaInput}
              onChange={(e) => {
                setCaptchaInput(e.target.value);
                if (captchaError) setCaptchaError("");
              }}
              placeholder="Enter your answer"
              className="w-full bg-gray-900 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              data-ocid="login.captcha.input"
            />
            {(captchaError || (attempted && !captchaInput)) && (
              <p
                className="text-red-400 text-xs mt-2"
                data-ocid="login.captcha.error_state"
              >
                {captchaError || "Please answer the security question."}
              </p>
            )}
          </div>

          {/* Login error */}
          {isLoginError && (
            <div
              className="bg-red-900/30 border border-red-700/50 rounded-xl p-3 mb-4"
              data-ocid="login.error_state"
            >
              <p className="text-red-400 text-xs">
                {loginError?.message ??
                  "Authentication failed. Please try again."}
              </p>
            </div>
          )}

          {/* Links */}
          <div className="flex flex-col gap-2 pt-2">
            <p className="text-center text-sm text-gray-400">
              New user?{" "}
              <button
                type="button"
                onClick={onShowSignup}
                className="text-amber-400 font-semibold hover:text-amber-300 transition-colors"
                data-ocid="login.signup.link"
              >
                Create Account
              </button>
            </p>
            <button
              type="button"
              onClick={onShowHelp}
              className="text-gray-500 text-xs text-center hover:text-gray-400 transition-colors"
              data-ocid="login.help.link"
            >
              Need help? Contact Support
            </button>
          </div>
        </motion.div>

        <p className="text-center text-xs text-gray-600 mt-8">
          &copy; {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-500 transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
