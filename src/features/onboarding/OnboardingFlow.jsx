import { useEffect, useState } from 'react';
import otpService from '../../services/otpService';
import { ApiError } from '../../services/apiClient';
import Button from '../../components/Button';
import FormInput from '../../components/FormInput';
import { ShieldCheckIcon, SpinnerIcon } from '../../components/Icons';
import '../../styles/form.css';
import './OnboardingFlow.css';

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

/** Same visual shape as `Button.jsx` but sharing this file's `.verify-btn`
 * class instead - `Button`'s CSS assumes it owns its own flex layout, while
 * these buttons sit inline next to a `FormInput` and need `.verify-btn`'s
 * `margin-top`/`flex-shrink` to stay aligned with it. */
function VerifyButton({ isLoading, loadingText, children, disabled, type = 'button', ...rest }) {
  return (
    <button type={type} className="verify-btn" disabled={isLoading || disabled} {...rest}>
      {isLoading ? (
        <>
          <SpinnerIcon className="verify-btn__spinner" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/**
 * OTP verification wizard for a newly created (or previously incomplete)
 * survey officer. Reused both embedded in an admin-page modal right after
 * Add User, and inside the standalone public onboarding page reachable via
 * a shareable link.
 */
function OnboardingFlow({ mobileNo, initialMobileVerified = false, onComplete }) {
  const [mobileVerified, setMobileVerified] = useState(initialMobileVerified);

  const [otpStage, setOtpStage] = useState('idle'); // idle | sending | sent
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleSendOtp() {
    setOtpError('');
    setOtpStage('sending');
    try {
      const result = await otpService.sendOtp(mobileNo);
      setOtpStage('sent');
      setOtpNotice(result?.message ?? 'OTP sent.');
      setCooldown(Math.round((result?.expiryMinutes ?? 5) * 60));
      if (import.meta.env.DEV && result?.devOtp) {
        setDevOtp(result.devOtp);
      }
    } catch (error) {
      setOtpStage('idle');
      setOtpError(errorMessage(error, 'Failed to send OTP. Please try again.'));
    }
  }

  async function handleResendOtp() {
    setOtpError('');
    try {
      const result = await otpService.resendOtp(mobileNo);
      setOtpNotice(result?.message ?? 'OTP resent.');
      setCooldown(Math.round((result?.expiryMinutes ?? 5) * 60));
      if (import.meta.env.DEV && result?.devOtp) {
        setDevOtp(result.devOtp);
      }
    } catch (error) {
      setOtpError(errorMessage(error, 'Failed to resend OTP. Please try again.'));
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    setOtpError('');
    setIsVerifyingOtp(true);
    try {
      await otpService.verifyOtp(mobileNo, otpValue.trim());
      setMobileVerified(true);
    } catch (error) {
      setOtpError(errorMessage(error, 'Invalid OTP. Please try again.'));
    } finally {
      setIsVerifyingOtp(false);
    }
  }

  return (
    <div className="onboarding-flow">
      <ol className="onboarding-flow__steps">
        <li
          className={`onboarding-flow__step${mobileVerified ? ' onboarding-flow__step--done' : ' onboarding-flow__step--active'}`}
        >
          <span className="onboarding-flow__step-index">
            {mobileVerified ? <ShieldCheckIcon /> : '1'}
          </span>
          <span>Verify Mobile</span>
        </li>
      </ol>

      {!mobileVerified && (
        <div className="onboarding-flow__panel">
          <p className="onboarding-flow__lead">
            We&apos;ll send a one-time code to <strong>{mobileNo}</strong>.
          </p>

          {otpStage !== 'sent' ? (
            <>
              <VerifyButton
                style={{ marginTop: 0 }}
                onClick={handleSendOtp}
                isLoading={otpStage === 'sending'}
                loadingText="Sending…"
              >
                Send OTP
              </VerifyButton>
              {otpError && <p className="otp-panel__error">{otpError}</p>}
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="otp-panel" style={{ marginTop: 0 }}>
              <div className="otp-panel__field">
                <FormInput
                  id="onboarding-otp"
                  label="Enter OTP"
                  placeholder="6-digit OTP"
                  maxLength={6}
                  value={otpValue}
                  onChange={(event) => setOtpValue(event.target.value.replace(/\D/g, ''))}
                />
              </div>
              <VerifyButton type="submit" isLoading={isVerifyingOtp} loadingText="Verifying…">
                Verify OTP
              </VerifyButton>
              <VerifyButton onClick={handleResendOtp} disabled={cooldown > 0}>
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </VerifyButton>
              {otpError ? (
                <p className="otp-panel__error">{otpError}</p>
              ) : (
                <p className="otp-panel__hint">
                  {otpNotice}
                  {devOtp && ` (dev OTP: ${devOtp})`}
                </p>
              )}
            </form>
          )}
        </div>
      )}

      {mobileVerified && (
        <div className="onboarding-flow__done">
          <ShieldCheckIcon className="onboarding-flow__done-icon" />
          <p>Mobile is verified. This officer can now be activated.</p>
          {onComplete && (
            <Button type="button" onClick={() => onComplete({ mobileVerified })}>
              Done
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default OnboardingFlow;
