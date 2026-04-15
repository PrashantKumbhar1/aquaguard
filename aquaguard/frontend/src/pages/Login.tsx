import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { Input } from '../components/shared/Input';
import { authAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';

type Step = 'identifier' | 'otp' | 'name';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  
  const [step, setStep] = useState<Step>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const detectType = (value: string): 'email' | 'phone' => {
    if (value.includes('@')) return 'email';
    if (/^[6-9]\d{9}$/.test(value)) return 'phone';
    return 'email';
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const type = detectType(identifier);
      await authAPI.sendOTP(identifier, type);
      setStep('otp');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await authAPI.verifyOTP(identifier, otp, name || undefined);
      const { user, token, refreshToken, isNewUser } = response.data;
      
      if (isNewUser && !name && !token) {
        setStep('name');
        setIsLoading(false);
        return;
      }
      
      login(user, token, refreshToken);
      navigate(user.role === 'CITIZEN' ? '/citizen/dashboard' : '/authority/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: -20 }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Decorative Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0F2027] via-[#203A43] to-[#2C5364] -z-20"></div>
      
      {/* Animated Blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500/20 rounded-full mix-blend-overlay filter blur-3xl opacity-50 animate-blob -z-10"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full mix-blend-overlay filter blur-3xl opacity-50 animate-blob animation-delay-2000 -z-10"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl max-h-2xl bg-indigo-500/10 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-blob animation-delay-4000 -z-10"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 200, damping: 20 }}
        className="bg-white/95 backdrop-blur-2xl rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.3)] w-full max-w-md p-8 md:p-10 relative z-10 border border-white/50"
      >
        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
            className="text-6xl mb-4 inline-block drop-shadow-xl"
          >
            💧
          </motion.div>
          <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-teal-700 to-blue-900 tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
            AquaGuard
          </h1>
          <p className="text-slate-500 mt-2 font-semibold">Save every drop, together.</p>
        </div>

        <div className="min-h-[220px] relative">
          <AnimatePresence mode="wait">
            {step === 'identifier' && (
              <motion.div
                key="identifier"
                variants={pageVariants}
                initial="initial"
                animate="in"
                exit="out"
                transition={{ duration: 0.3 }}
                className="absolute inset-0 w-full"
              >
                <form onSubmit={handleSendOTP} className="space-y-5">
                  <Input
                    label="Email or Phone Number"
                    type="text"
                    placeholder="Enter your email or phone"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    error={error}
                    required
                  />
                  <Button type="submit" className="w-full h-12 text-lg shadow-lg" isLoading={isLoading}>
                    Continue with Secure OTP
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 'otp' && (
              <motion.div
                key="otp"
                variants={pageVariants}
                initial="initial"
                animate="in"
                exit="out"
                transition={{ duration: 0.3 }}
                className="absolute inset-0 w-full"
              >
                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  <div className="text-center mb-6">
                    <p className="text-sm text-gray-500 font-medium">
                      Code sent securely to <br/><strong className="text-gray-800 text-base">{identifier}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep('identifier')}
                      className="text-sm text-primary-500 hover:text-primary-600 hover:underline mt-2 font-semibold flex items-center justify-center mx-auto gap-1"
                    >
                      <ArrowLeft size={14}/> Change
                    </button>
                  </div>
                  
                  <Input
                    label="Enter 6-digit Security Code"
                    type="text"
                    placeholder="• • • • • •"
                    className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    error={error}
                    maxLength={6}
                    required
                  />
                  
                  <div className="space-y-3">
                    <Button type="submit" className="w-full h-12 text-lg shadow-lg" isLoading={isLoading}>
                      Secure Login
                    </Button>
                    <button
                      type="button"
                      onClick={handleSendOTP}
                      className="w-full text-sm text-gray-500 font-medium hover:text-primary-600 transition-colors"
                    >
                      Didn't recive code? Resend
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {step === 'name' && (
              <motion.div
                key="name"
                variants={pageVariants}
                initial="initial"
                animate="in"
                exit="out"
                transition={{ duration: 0.3 }}
                className="absolute inset-0 w-full"
              >
                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  <div className="text-center mb-6">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="text-green-600" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">You're Verified!</h3>
                    <p className="text-sm text-gray-500 mt-2">What should we call you on the leaderboard?</p>
                  </div>
                  
                  <Input
                    label="Your Full Name"
                    type="text"
                    placeholder="E.g. Aaditya Singh"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={error}
                    required
                  />
                  <Button type="submit" className="w-full h-12 text-lg shadow-lg" isLoading={isLoading}>
                    Complete Profile & Join
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-400 font-medium space-x-1">
          <span>By continuing, you agree to our</span>
          <a href="#" className="text-primary-500 hover:underline">Terms of Service</a>
           <span>&amp;</span>
          <a href="#" className="text-primary-500 hover:underline">Privacy Policy</a>
        </div>
      </motion.div>
    </div>
  );
};
