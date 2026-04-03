import {
  ArrowLeft,
  ExternalLink,
  Mail,
  MessageCircle,
  ShieldAlert,
} from "lucide-react";
import { motion } from "motion/react";

interface HelpPageProps {
  onBackToLogin: () => void;
}

export default function HelpPage({ onBackToLogin }: HelpPageProps) {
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
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950/90 to-gray-950" />

      <div className="relative z-10 flex flex-col min-h-screen px-6 py-10">
        {/* Back button */}
        <button
          type="button"
          onClick={onBackToLogin}
          className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 transition-colors mb-8"
          data-ocid="help.cancel_button"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Login</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1"
        >
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-4">
              <ShieldAlert className="w-8 h-8 text-amber-400" />
            </div>
            <h1 className="font-display font-bold text-white text-2xl text-center">
              Account Recovery
            </h1>
            <p className="text-gray-400 text-sm text-center mt-2">
              Get help accessing your Binpur Khobor account
            </p>
          </div>

          {/* Info Card */}
          <div className="bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 mb-4">
            <h2 className="font-semibold text-white mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Internet Identity
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Binpur Khobor uses Internet Identity for secure, passwordless
              authentication. There are no traditional passwords — your account
              is secured by your device.
            </p>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              If you&apos;ve lost access to your Internet Identity, you can
              recover it by visiting the official Internet Identity portal.
            </p>
            <a
              href="https://identity.ic0.app"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between w-full bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 hover:bg-amber-500/20 transition-colors"
              data-ocid="help.recovery.link"
            >
              <span className="text-amber-400 font-semibold text-sm">
                Open identity.ic0.app
              </span>
              <ExternalLink className="w-4 h-4 text-amber-400" />
            </a>
          </div>

          {/* Contact Support */}
          <div className="bg-gray-900/80 backdrop-blur-md rounded-2xl border border-gray-800 p-6 mb-6">
            <h2 className="font-semibold text-white mb-4">Contact Support</h2>

            <a
              href="https://wa.me/918918719196"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 w-full bg-green-900/20 border border-green-800/40 rounded-xl px-4 py-3.5 hover:bg-green-900/30 transition-colors mb-3"
              data-ocid="help.whatsapp.link"
            >
              <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">
                  WhatsApp Support
                </p>
                <p className="text-gray-400 text-xs">+91 8918719196</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
            </a>

            <a
              href="mailto:binpurkhobor@gmail.com"
              className="flex items-center gap-3 w-full bg-blue-900/20 border border-blue-800/40 rounded-xl px-4 py-3.5 hover:bg-blue-900/30 transition-colors"
              data-ocid="help.email.link"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">
                  Email Support
                </p>
                <p className="text-gray-400 text-xs">binpurkhobor@gmail.com</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
            </a>
          </div>

          <button
            type="button"
            onClick={onBackToLogin}
            className="w-full gradient-orange text-white font-bold py-3.5 rounded-xl text-sm shadow-lg active:scale-95 transition-transform"
            data-ocid="help.primary_button"
          >
            Back to Login
          </button>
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
