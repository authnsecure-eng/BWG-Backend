import { useId } from 'react';
import './FormInput.css';

function FormInput({
  label,
  icon: Icon,
  error,
  id,
  type = 'text',
  endAdornment,
  required = false,
  ...inputProps
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={inputId}>
        {label}
        {required && (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div
        className={`form-field__control${error ? ' form-field__control--error' : ''}`}
      >
        {Icon && <Icon className="form-field__icon" />}
        <input
          id={inputId}
          type={type}
          className="form-field__input"
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {endAdornment}
      </div>
      <p className="form-field__error" id={errorId} role={error ? 'alert' : undefined}>
        {error || ' '}
      </p>
    </div>
  );
}

export default FormInput;
