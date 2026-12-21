import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { ApiError } from '../../services/apiClient';
import AuthShell from '../../components/AuthShell';
import FormInput from '../../components/FormInput';
import Button from '../../components/Button';
import { UserIcon, LockIcon, EyeIcon, EyeOffIcon, LoginArrowIcon } from '../../components/Icons';
import useDocumentTitle from '../../hooks/useDocumentTitle';

function Login() {
  useDocumentTitle('Admin Login');
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);

  useEffect(() => {
    if (authService.isAuthenticated() && authService.getRole() === 'ADMIN') {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  function updateField(setter, field, value) {
    setter(value);
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const errors = {};
    if (!username.trim()) {
      errors.username = 'Username is required.';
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
      await authService.loginAdmin(username.trim(), password, { rememberMe });
      navigate('/dashboard', { replace: true });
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
      ariaLabel="Admin login"
      heading="Welcome Back!"
      subtitle="Sign in to access the PCMC Bulk Waste Generator System"
    >
      <form className="login-card__form" onSubmit={handleSubmit} noValidate>
        <FormInput
          id="username"
          name="username"
          label="Username"
          icon={UserIcon}
          placeholder="Enter your username"
          autoComplete="username"
          value={username}
          onChange={(event) => updateField(setUsername, 'username', event.target.value)}
          error={fieldErrors.username}
          required
        />

        <FormInput
          id="password"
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
          <Link className="login-card__forgot" to="/forgot-password">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" icon={LoginArrowIcon} isLoading={isSubmitting} fullWidth>
          Login
        </Button>
      </form>
    </AuthShell>
  );
}

export default Login;
