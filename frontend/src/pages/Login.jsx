import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Mail, AlertCircle, Disc } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Quick fill helper
  const handleQuickFill = (accType) => {
    setError('');
    if (accType === 'admin') {
      setEmail('admin@akbhuker.com');
      setPassword('admin123');
    } else if (accType === 'pm') {
      setEmail('pm@akbhuker.com');
      setPassword('pm123');
    } else if (accType === 'composer') {
      setEmail('composer@akbhuker.com');
      setPassword('composer123');
    } else if (accType === 'client') {
      setEmail('client@marvel.com');
      setPassword('client123');
    }
  };

  return (
    <div className="min-h-screen bg-studio-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Dynamic graphic elements in the background */}
      <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-studio-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-studio-pink/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-studio-accent to-studio-pink flex items-center justify-center shadow-glow">
            <Disc className="w-6 h-6 text-studio-bg animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <span className="font-extrabold text-studio-text tracking-widest text-2xl">
            AK BHUKER
          </span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-studio-text">
          Studio Login Portal
        </h2>
        <p className="mt-2 text-center text-sm text-studio-textMuted">
          Sign in to manage briefs, requirements, and revisions
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-studio-card border border-studio-border py-8 px-4 shadow-glow-pink rounded-2xl sm:px-10">
          {error && (
            <div className="mb-4 bg-studio-danger/10 border border-studio-danger/30 text-studio-danger px-4 py-3 rounded-lg flex items-center gap-3 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-studio-textMuted mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-studio-bg/60 border border-studio-border text-studio-text placeholder-studio-textMuted block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent focus:ring-1 focus:ring-studio-accent transition-all"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-studio-textMuted mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-studio-bg/60 border border-studio-border text-studio-text placeholder-studio-textMuted block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent focus:ring-1 focus:ring-studio-accent transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <button
                  type="button"
                  onClick={() => navigate('/reset-password')}
                  className="font-medium text-studio-accent hover:text-studio-accentHover hover:underline transition-colors bg-transparent border-0 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-studio-purple to-studio-pink glow-pink-on-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-studio-pink transition-all"
              >
                {submitting ? 'Authenticating Console...' : 'Access Studio Console'}
              </button>
            </div>
          </form>

          {/* Quick Login Assist Panel */}
          <div className="mt-8 border-t border-studio-border/60 pt-6">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-studio-textMuted mb-4">
              Demo Console Quick Fill
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('admin')}
                className="py-2 px-3 bg-studio-bg hover:bg-studio-cardHover border border-studio-border text-studio-text rounded-lg text-xs font-medium transition-colors"
              >
                Aman (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('pm')}
                className="py-2 px-3 bg-studio-bg hover:bg-studio-cardHover border border-studio-border text-studio-text rounded-lg text-xs font-medium transition-colors"
              >
                Sarah (Manager)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('composer')}
                className="py-2 px-3 bg-studio-bg hover:bg-studio-cardHover border border-studio-border text-studio-text rounded-lg text-xs font-medium transition-colors"
              >
                Devon (Composer)
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('client')}
                className="py-2 px-3 bg-studio-bg hover:bg-studio-cardHover border border-studio-border text-studio-text rounded-lg text-xs font-medium transition-colors"
              >
                Marvel (Client)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
