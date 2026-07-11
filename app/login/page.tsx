'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !isLoading) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.login(phone);
      setStep(3);
    } catch (err: any) {
      if (err.message.includes('not found') || err.message.includes('404')) {
        setStep(2);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.register(phone, name);
      setStep(3);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await api.verifyOtp(phone, otp);
      login(data.access_token, data.user);
      router.push('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || user) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-white text-center mb-8">Signal Clone</h1>
        
        <div className="bg-sidebar rounded-2xl p-6 shadow-xl border border-gray-800 relative">
          
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm px-3 py-2 rounded-lg mb-4 text-center">
              {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <h2 className="text-xl font-medium text-white text-center">Enter your phone number</h2>
              <input 
                autoFocus
                type="text" 
                maxLength={10}
                placeholder="9876543210" 
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                disabled={loading}
                className="w-full bg-background border border-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:border-accent transition-colors text-center text-lg tracking-wider disabled:opacity-50"
              />
              <button 
                type="submit"
                disabled={loading || !phone.trim()}
                className="w-full bg-accent text-white font-medium rounded-lg px-4 py-3 mt-4 hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {loading ? "Loading..." : "Next"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <h2 className="text-xl font-medium text-white text-center mb-6">Set up your profile</h2>
              <input 
                autoFocus
                type="text" 
                placeholder="Display Name" 
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={loading}
                className="w-full bg-background border border-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:border-accent transition-colors text-center disabled:opacity-50"
              />
              <button 
                type="submit"
                disabled={loading || !name.trim()}
                className="w-full bg-accent text-white font-medium rounded-lg px-4 py-3 mt-4 hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {loading ? "Loading..." : "Next"}
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <h2 className="text-xl font-medium text-white text-center">Verify OTP</h2>
              <p className="text-sm text-gray-400 text-center">Enter the code sent to {phone}</p>
              <div className="flex items-center justify-center space-x-2 my-6">
                {[0, 1, 2].map(i => (
                  <input 
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={otp[i] || ''}
                    disabled={loading}
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      const newOtp = otp.split('');
                      newOtp[i] = val;
                      setOtp(newOtp.join(''));
                      if (val && i < 5) {
                        document.getElementById(`otp-${i + 1}`)?.focus();
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !otp[i] && i > 0) {
                        document.getElementById(`otp-${i - 1}`)?.focus();
                      }
                    }}
                    className="w-12 h-14 bg-background border border-gray-700 text-white rounded-lg outline-none focus:border-accent transition-colors text-center text-2xl disabled:opacity-50"
                  />
                ))}
                <span className="text-gray-500 text-2xl font-light px-1">-</span>
                {[3, 4, 5].map(i => (
                  <input 
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={otp[i] || ''}
                    disabled={loading}
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      const newOtp = otp.split('');
                      newOtp[i] = val;
                      setOtp(newOtp.join(''));
                      if (val && i < 5) {
                        document.getElementById(`otp-${i + 1}`)?.focus();
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !otp[i] && i > 0) {
                        document.getElementById(`otp-${i - 1}`)?.focus();
                      }
                    }}
                    className="w-12 h-14 bg-background border border-gray-700 text-white rounded-lg outline-none focus:border-accent transition-colors text-center text-2xl disabled:opacity-50"
                  />
                ))}
              </div>
              <button 
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-accent text-white font-medium rounded-lg px-4 py-3 mt-4 hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Complete Setup"}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
