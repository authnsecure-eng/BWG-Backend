import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { ApiError } from '../../services/apiClient';
import AuthShell from '../../components/AuthShell';
import FormInput from '../../components/FormInput';
import Button from '../../components/Button';
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon, LoginArrowIcon } from '../../components/Icons';
import useDocumentTitle from '../../hooks/useDocumentTitle';

function OfficerLogin() {
  useDocumentTitle('Officer Login');
  const navigate = useNavigate();
  const [mobileNo, setMobileNo] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);

  useEffect(() => {
    if (authService.isAuthenticated() && authService.getRole() === 'SURVEY_OFFICER') {
      navigate('/officer/dashboard', { replace: true });
    }
  }, [navigate]);

  function updateField(setter, field, value) {
    setter(value);
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const errors = {};
    if (!/^[6-9]\d{9}$/.test(mobileNo.trim())) {
      errors.mobileNo = 'Enter a valid 10-digit mobile number.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submissionInFlight.current) {
      return;
    }

    setFormError('');
    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    submissionInFlight.current = true;
    setIsSubmitting(true);

    try {
      await authService.loginOfficer(mobileNo.trim(), password, { rememberMe });
      navigate('/officer/dashboard', { replace: true });
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'Unable to reach the server. Please check your connection and try again.',
      );
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      ariaLabel="Survey officer login"
      heading="Welcome, Officer!"
      subtitle="Sign in with your registered mobile number to continue"
    >
      <form className="login-card__form" onSubmit={handleSubmit} noValidate>
        <FormInput
          id="officer-mobile"
          name="mobileNo"
          label="Mobile No"
          type="tel"
          icon={UserIcon}
          placeholder="Enter your mobile number"
          autoComplete="username"
          maxLength={10}
          value={mobileNo}
          onChange={(event) => updateField(setMobileNo, 'mobileNo', event.target.value.replace(/\D/g, ''))}
          error={fieldErrors.mobileNo}
          required
        />

        <FormInput
          id="officer-password"
          name="password"
          label="Password"
          icon={LockIcon}
          type={isPasswordVisible ? 'text' : 'password'}
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => updateField(setPassword, 'password', event.target.value)}
          error={fieldErrors.password}
          required
          endAdornment={
            <button
              type="button"
              className="form-field__toggle"
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              aria-label={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              aria-pressed={isPasswordVisible}
            >
              {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          }
        />

        {formError && (
          <p className="login-card__form-error" role="alert">
            {formError}
          </p>
        )}

        <div className="login-card__row">
          <label className="login-card__remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <Link className="login-card__forgot" to="/officer/forgot-password">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" icon={LoginArrowIcon} isLoading={isSubmitting} fullWidth>
          Login
        </Button>

        <p className="login-card__switch">
          Administrator? <Link to="/login">Sign in here</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default OfficerLogin;
