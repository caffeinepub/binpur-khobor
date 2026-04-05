import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { ArrowLeft, Gift, UserCircle } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface SignupPageProps {
  onBackToLogin: () => void;
  onProfileCreated?: (name: string) => void;
}

function generateCaptcha() {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  return { a, b, answer: a + b };
}

export default function SignupPage({
  onBackToLogin,
  onProfileCreated,
}: SignupPageProps) {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const { actor } = useActor();
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [captcha] = useState(() => generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const captchaValid = useMemo(
    () => Number.parseInt(captchaInput, 10) === captcha.answer,
    [captchaInput, captcha.answer],
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = "Full name must be at least 2 characters.";
    }
    if (!captchaInput.trim()) {
      newErrors.captcha = "Please answer the security question.";
    } else if (!captchaValid) {
      newErrors.captcha = "Incorrect answer. Please try again.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    // If no identity yet, trigger login first
    if (!identity) {
      login();
      return;
    }

    if (!actor) {
      toast.error("Connection error. Please try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await actor.saveCallerUserProfile({ name: name.trim() });

      // Apply referral code if provided (non-blocking)
      const trimmedCode = referralCode.trim();
      if (trimmedCode) {
        try {
          await (
            actor as unknown as {
              applyReferralCode(code: string): Promise<string>;
            }
          ).applyReferralCode(trimmedCode);
          toast.success("Referral code applied!");
        } catch (_err) {
          toast.error("Invalid referral code — skipped.");
        }
      }

      toast.success(`Welcome to Binpur Khobor, ${name.trim()}!`);
      onProfileCreated?.(name.trim());
    } catch (_err) {
      toast.error("Failed to create profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isProfileCreationMode = !!identity;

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
        {/* Back button */}
        {!isProfileCreationMode && (
          <button
            type="button"
            onClick={onBackToLogin}
            className="absolute top-8 left-6 flex items-center gap-1.5 text-gray-400 hover:text-gray-200 transition-colors"
            data-ocid="signup.cancel_button"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </button>
        )}

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-16 h-16 rounded-2xl gradient-orange flex items-center justify-center mb-3 shadow-lg">
            <span className="font-display font-black text-white text-2xl">
              BK
            </span>
          </div>
          <h1 className="font-display font-black text-white text-2xl">
            Binpur Khobor
          </h1>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-[380px] bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl gradient-orange flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg leading-tight">
                Create Your Profile
              </h2>
              <p className="text-gray-400 text-xs">You&apos;re almost there</p>
            </div>
          </div>

          {/* Name Field */}
          <div className="mb-4">
            <label
              htmlFor="signup-name"
              className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder="Enter your full name"
              className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              data-ocid="signup.name.input"
            />
            {errors.name && (
              <p
                className="text-red-400 text-xs mt-1.5"
                data-ocid="signup.name.error_state"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Referral Code (optional) */}
          {isProfileCreationMode && (
            <div className="mb-4">
              <label
                htmlFor="signup-referral"
                className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"
              >
                <Gift className="w-3.5 h-3.5 text-amber-400" />
                Referral Code{" "}
                <span className="normal-case text-gray-500 font-normal">
                  (optional)
                </span>
              </label>
              <input
                id="signup-referral"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="e.g. BK1234"
                className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent tracking-widest uppercase"
                data-ocid="signup.referral.input"
              />
              <p className="text-gray-500 text-[10px] mt-1">
                Enter a friend&apos;s referral code to link your account
              </p>
            </div>
          )}

          {/* Captcha */}
          <div className="bg-gray-800/60 rounded-xl p-4 mb-5 border border-gray-700">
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
                if (errors.captcha)
                  setErrors((prev) => ({ ...prev, captcha: "" }));
              }}
              placeholder="Enter your answer"
              className="w-full bg-gray-900 border border-gray-700 text-white placeholder-gray-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              data-ocid="signup.captcha.input"
            />
            {errors.captcha && (
              <p
                className="text-red-400 text-xs mt-2"
                data-ocid="signup.captcha.error_state"
              >
                {errors.captcha}
              </p>
            )}
          </div>

          {/* Submit Button */}
          {isProfileCreationMode ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full gradient-orange text-white font-bold py-3.5 rounded-xl text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-70 disabled:cursor-not-allowed"
              data-ocid="signup.submit_button"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating profile...
                </span>
              ) : (
                "Get Started"
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoggingIn}
              className="w-full gradient-orange text-white font-bold py-3.5 rounded-xl text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-70 disabled:cursor-not-allowed"
              data-ocid="signup.submit_button"
            >
              {isLoggingIn ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : (
                "Get Started"
              )}
            </button>
          )}

          {!isProfileCreationMode && (
            <p className="text-center text-sm text-gray-400 mt-4">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onBackToLogin}
                className="text-amber-400 font-semibold hover:text-amber-300 transition-colors"
                data-ocid="signup.login.link"
              >
                Sign In
              </button>
            </p>
          )}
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
