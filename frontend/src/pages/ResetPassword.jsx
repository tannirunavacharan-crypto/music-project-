import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, KeyRound, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !newPassword || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);

    try {
      const msg = await resetPassword(email, newPassword);
      setSuccess(msg || 'Password has been successfully updated.');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-studio-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-studio-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-studio-pink/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <h2 className="text-center text-3xl font-extrabold text-studio-text">
          Reset Password
        </h2>
        <p className="mt-2 text-center text-sm text-studio-textMuted">
          Establish a new passcode for your studio account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-studio-card border border-studio-border py-8 px-4 shadow-glow rounded-2xl sm:px-10">
          
          {error && (
            <div className="mb-4 bg-studio-danger/10 border border-studio-danger/30 text-studio-danger px-4 py-3 rounded-lg flex items-center gap-3 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="space-y-6">
              <div className="bg-studio-success/10 border border-studio-success/30 text-studio-success px-4 py-3 rounded-lg flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>{success}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-studio-purple to-studio-pink hover:opacity-90 transition-all"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-studio-textMuted mb-1.5">
                  Confirm Account Email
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
                <label htmlFor="new-password" className="block text-sm font-medium text-studio-textMuted mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    id="new-password"
                    name="newPassword"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-studio-bg/60 border border-studio-border text-studio-text placeholder-studio-textMuted block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent focus:ring-1 focus:ring-studio-accent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-studio-textMuted mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-studio-bg/60 border border-studio-border text-studio-text placeholder-studio-textMuted block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent focus:ring-1 focus:ring-studio-accent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-1.5 text-sm font-medium text-studio-accent hover:text-studio-accentHover hover:underline transition-colors bg-transparent border-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </button>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-studio-purple to-studio-pink glow-pink-on-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-studio-pink transition-all"
                >
                  {submitting ? 'Resetting Password...' : 'Save New Password'}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
