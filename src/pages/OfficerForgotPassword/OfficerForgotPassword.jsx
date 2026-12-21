import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { ApiError } from '../../services/apiClient';
import AuthShell from '../../components/AuthShell';
import FormInput from '../../components/FormInput';
import Button from '../../components/Button';
import {
  UserIcon,
  MailIcon,
  PhoneIcon,
  LockIcon,
  ShieldCheckIcon,
  EyeIcon,
  EyeOffIcon,
  LoginArrowIcon,
} from '../../components/Icons';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

function genericErrorMessage(error) {
  return error instanceof ApiError
    ? error.message
    : 'Unable to reach the server. Please check your connection and try again.';
}

function OfficerForgotPassword() {
  useDocumentTitle('Officer Forgot Password');
  const navigate = useNavigate();

  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNo, setMobileNo] = useState('');

  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const submissionInFlight = useRef(false);

  function updateField(setter, field, value) {
    setter(value);
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validateRequestStep() {
    const errors = {};
    if (!fullName.trim()) errors.fullName = 'Name is required.';
    if (!email.trim()) errors.email = 'Email is required.';
    if (!mobileNo.trim()) {
      errors.mobileNo = 'Mobile number is required.';
    } else if (!MOBILE_PATTERN.test(mobileNo.trim())) {
      errors.mobileNo = 'Enter a valid 10-digit mobile number.';
    }
    return errors;
  }

  function validateResetStep() {
    const errors = {};
    if (!otp.trim()) errors.otp = 'OTP is required.';
    if (!newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword && confirmPassword !== newPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  }

  async function handleSendOtp(event) {
    event.preventDefault();
    if (submissionInFlight.current) return;

    setFormError('');
    setInfoMessage('');
    const errors = validateRequestStep();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    submissionInFlight.current = true;
    setIsSubmitting(true);
    try {
      await authService.sendOfficerForgotPasswordOtp(fullName.trim(), email.trim(), mobileNo.trim());
      setInfoMessage(`OTP sent to ${mobileNo.trim()}.`);
      setStep('reset');
    } catch (error) {
      setFormError(genericErrorMessage(error));
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (isResending) return;
    setFormError('');
    setInfoMessage('');
    setIsResending(true);
    try {
      await authService.resendOfficerForgotPasswordOtp(mobileNo.trim());
      setInfoMessage(`OTP resent to ${mobileNo.trim()}.`);
    } catch (error) {
      setFormError(genericErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    if (submissionInFlight.current) return;

    setFormError('');
    const errors = validateResetStep();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    submissionInFlight.current = true;
    setIsSubmitting(true);
    try {
      await authService.resetOfficerPassword(mobileNo.trim(), otp.trim(), newPassword, confirmPassword);
      setStep('done');
    } catch (error) {
      setFormError(genericErrorMessage(error));
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  if (step === 'done') {
    return (
      <AuthShell
        ariaLabel="Password reset successful"
        heading="Password Reset!"
        subtitle="Your password has been changed successfully."
      >
        <div className="login-card__form">
          <p className="login-card__form-success">
            You can now log in with your new password.
          </p>
          <Button type="button" icon={LoginArrowIcon} onClick={() => navigate('/officer/login', { replace: true })} fullWidth>
            Go to Login
          </Button>
        </div>
      </AuthShell>
    );
  }

  if (step === 'reset') {
    return (
      <AuthShell
        ariaLabel="Reset officer password"
        heading="Enter OTP"
        subtitle={`Enter the OTP sent to ${mobileNo} and set a new password.`}
      >
        <form className="login-card__form" onSubmit={handleResetPassword} noValidate>
          <FormInput
            id="otp"
            name="otp"
            label="OTP"
            icon={ShieldCheckIcon}
            placeholder="Enter 6-digit OTP"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={otp}
            onChange={(event) => updateField(setOtp, 'otp', event.target.value)}
            error={fieldErrors.otp}
            required
          />

          <FormInput
            id="newPassword"
            name="newPassword"
            label="New Password"
            icon={LockIcon}
            type={isPasswordVisible ? 'text' : 'password'}
            placeholder="Enter new password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => updateField(setNewPassword, 'newPassword', event.target.value)}
            error={fieldErrors.newPassword}
            required
            endAdornment={
              <button
                type="button"
                className="form-field__toggle"
                onClick={() => setIsPasswordVisible((visible) => !visible)}
                aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                aria-pressed={isPasswordVisible}
              >
                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            }
          />

          <FormInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            icon={LockIcon}
            type={isPasswordVisible ? 'text' : 'password'}
            placeholder="Re-enter new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => updateField(setConfirmPassword, 'confirmPassword', event.target.value)}
            error={fieldErrors.confirmPassword}
            required
          />

          {infoMessage && <p className="login-card__form-success">{infoMessage}</p>}
          {formError && (
            <p className="login-card__form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="login-card__row">
            <button
              type="button"
              className="login-card__forgot"
              onClick={() => setStep('request')}
            >
              Change details
            </button>
            <button
              type="button"
              className="login-card__forgot"
              onClick={handleResendOtp}
              disabled={isResending}
            >
              {isResending ? 'Resending…' : 'Resend OTP'}
            </button>
          </div>

          <Button type="submit" icon={LoginArrowIcon} isLoading={isSubmitting} fullWidth>
            Reset Password
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      ariaLabel="Forgot officer password"
      heading="Forgot Password?"
      subtitle="Verify your identity to receive an OTP and reset your password"
    >
      <form className="login-card__form" onSubmit={handleSendOtp} noValidate>
        <FormInput
          id="fullName"
          name="fullName"
          label="Full Name"
          icon={UserIcon}
          placeholder="Enter your registered name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => updateField(setFullName, 'fullName', event.target.value)}
          error={fieldErrors.fullName}
          required
        />

        <FormInput
          id="email"
          name="email"
          label="Email"
          icon={MailIcon}
          type="email"
          placeholder="Enter your registered email"
          autoComplete="email"
          value={email}
          onChange={(event) => updateField(setEmail, 'email', event.target.value)}
          error={fieldErrors.email}
          required
        />

        <FormInput
          id="mobileNo"
          name="mobileNo"
          label="Mobile Number"
          icon={PhoneIcon}
          type="tel"
          placeholder="Enter your registered mobile number"
          inputMode="numeric"
          autoComplete="tel"
          value={mobileNo}
          onChange={(event) => updateField(setMobileNo, 'mobileNo', event.target.value.replace(/\D/g, ''))}
          error={fieldErrors.mobileNo}
          required
        />

        {formError && (
          <p className="login-card__form-error" role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" icon={LoginArrowIcon} isLoading={isSubmitting} fullWidth>
          Send OTP
        </Button>

        <p className="login-card__switch">
          <Link to="/officer/login">Back to Login</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default OfficerForgotPassword;
