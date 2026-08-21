import { SpinnerIcon } from './Icons';
import './Button.css';

function Button({
  children,
  isLoading = false,
  loadingText = 'Signing in…',
  variant = 'primary',
  fullWidth = false,
  disabled,
  icon: Icon,
  ...rest
}) {
  return (
    <button
      className={`app-button${variant !== 'primary' ? ` app-button--${variant}` : ''}${fullWidth ? ' app-button--full' : ''}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...rest}
    >
      {isLoading ? (
        <>
          <SpinnerIcon className="app-button__spinner" />
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="app-button__icon" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}

export default Button;
