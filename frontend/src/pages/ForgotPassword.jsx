
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { request } from '../services/api';
import './Auth.css';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(e) {
    e.preventDefault();

    setError('');
    setMessage('');
    setBusy(true);

    try {
      if (step === 0) {
        const data = await request('/api/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim()
          })
        });

        setMessage(data.message || 'OTP sent to your email.');
        setStep(1);
}
      else if (step === 1) {
        const data = await request('/api/auth/verify-reset-otp', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim(),
            otp: otp.trim()
          })
        });

        setMessage(data.message || 'OTP verified successfully.');
        setStep(2);
}
      else if (step === 2) {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }

        if (password !== confirm) {
          throw new Error('Passwords do not match.');
        }

        const data = await request('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            email: email.trim(),
            newPassword: password,
            confirmPassword: confirm
          })
        });

        setMessage(data.message || 'Password reset successfully.');
        setStep(3);
      }
}
    catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
}
    finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-screen">
      <div className="auth-layout">

        <aside className="auth-aside">
          <div>
            <span className="brand">
              <span className="brand-mark">K</span>
              <span>
                Krishi<span>Connect</span>
                <small>ACCOUNT SECURITY</small>
              </span>
            </span>

            <h2>Get back to growing.</h2>
            <p>
              Verify your email and securely create a new password
              for your account.
            </p>
          </div>
        </aside>

        <div className="auth-panel">
          <span className="eyebrow">ACCOUNT RECOVERY</span>

          <h1>
            {[
              'Reset your password',
              'Verify your email',
              'Create a new password',
              'Password updated'
            ][step]}
          </h1>

          <p className="auth-subtitle">
            {step === 0 && 'Enter your registered email to receive an OTP.'}
            {step === 1 && 'Enter the 6-digit OTP sent to your email.'}
            {step === 2 && 'Choose a new password for your account.'}
            {step === 3 && 'Your password has been updated successfully.'}
          </p>

          {step < 3 && (
            <form className="form-stack" onSubmit={run}>

              {step === 0 && (
                <div className="field">
                  <label>Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    required
                  />
                </div>
              )}

              {step === 1 && (
                <>
                  <div className="field">
                    <label>Email address</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                    />
                  </div>

                  <div className="field">
                    <label>6-digit OTP</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Enter OTP"
                      maxLength={6}
                      required
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="field">
                    <label>New password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="field">
                    <label>Confirm password</label>
                    <input
                      type="password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Confirm new password"
                      minLength={8}
                      required
                    />
                  </div>
                </>
              )}

              {error && (
                <div className="form-message">
                  {error}
                </div>
              )}

              {message && (
                <div className="form-message success">
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="primary-btn"
                disabled={busy}
              >
                {busy
                  ? 'Please wait...'
                  : ['Send OTP', 'Verify OTP', 'Reset password'][step]}
              </button>

            </form>
          )}

          {step === 3 && (
            <div className="form-stack">
              {message && (
                <div className="form-message success">
                  {message}
                </div>
              )}

              <button
                type="button"
                className="primary-btn"
                onClick={() => navigate('/login')}
              >
                Go to login
              </button>
            </div>
          )}

          <p className="auth-bottom">
            <Link to="/login">Back to login</Link>
          </p>

        </div>
      </div>
    </section>
  );
}
