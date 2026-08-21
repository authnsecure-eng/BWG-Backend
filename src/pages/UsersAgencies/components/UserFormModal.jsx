import { useRef, useState } from 'react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import FormInput from '../../../components/FormInput';
import {
  UserIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  IdCardIcon,
  MapPinIcon,
  UploadIcon,
  ShieldCheckIcon,
  SpinnerIcon,
  TrashIcon,
} from '../../../components/Icons';
import userService from '../../../services/userService';
import { ApiError, resolveApiUrl } from '../../../services/apiClient';
import { MOBILE_REGEX, PIN_CODE_REGEX, EMAIL_REGEX } from '../../../utils/validators';

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function UserFormModal({ user, agencies, defaultAgencyId, onClose, onSaved, onPhotoUpdated }) {
  const isEdit = Boolean(user);

  const [form, setForm] = useState(
    isEdit
      ? {
          agencyId: user.agencyId ?? '',
          fullName: user.fullName ?? '',
          email: user.email ?? '',
          address: user.address ?? '',
          pinCode: user.pinCode ?? '',
        }
      : {
          agencyId: defaultAgencyId ?? agencies[0]?.id ?? '',
          fullName: '',
          mobileNo: '',
          email: '',
          aadhaarNo: '',
          address: '',
          pinCode: '',
          password: '',
          confirmPassword: '',
        },
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(
    isEdit && user.photoPath ? resolveApiUrl(user.photoPath) : null,
  );
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  async function handlePhotoFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setPhotoNotice('');

    if (!isEdit) {
      setPhotoFile(file);
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const updated = await userService.uploadPhoto(user.id, file);
      setPhotoNotice('Photo updated.');
      onPhotoUpdated?.(updated);
    } catch (error) {
      setPhotoNotice(errorMessage(error, 'Failed to upload photo. Please try again.'));
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  function handleRemovePhoto() {
    setPhotoPreview(null);
    setPhotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function validate() {
    const nextErrors = {};
    if (!form.agencyId) nextErrors.agencyId = 'Select an agency.';
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.address.trim()) nextErrors.address = 'Address is required.';
    if (!PIN_CODE_REGEX.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
    }

    if (!isEdit) {
      if (!MOBILE_REGEX.test(form.mobileNo.trim())) {
        nextErrors.mobileNo = 'Enter a valid 10-digit mobile number.';
      }
      if (form.password.length < 8) {
        nextErrors.password = 'Password must be at least 8 characters.';
      }
      if (form.confirmPassword !== form.password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      let saved;
      if (isEdit) {
        saved = await userService.update(user.id, {
          agencyId: form.agencyId,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          pinCode: form.pinCode.trim(),
        });
      } else {
        const formData = new FormData();
        formData.append('agencyId', form.agencyId);
        formData.append('fullName', form.fullName.trim());
        formData.append('mobileNo', form.mobileNo.trim());
        formData.append('email', form.email.trim());
        formData.append('aadhaarNo', form.aadhaarNo.trim());
        formData.append('address', form.address.trim());
        formData.append('pinCode', form.pinCode.trim());
        formData.append('password', form.password);
        if (photoFile) {
          formData.append('photo', photoFile);
        }
        saved = await userService.create(formData);
      }
      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setErrors((current) => ({ ...current, ...error.fieldErrors }));
      }
      setFormError(errorMessage(error, 'Unable to reach the server. Please try again.'));
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit User' : 'Add User'}
      subtitle={isEdit ? `Update details for ${user.fullName}` : 'Add a new agency field user'}
      size="lg"
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="user-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Save Changes' : 'Add User'}
          </Button>
        </>
      }
    >
      <form id="user-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}

        <p className="form-section-title">User Details</p>

        <div className="photo-upload">
          <span className="photo-upload__preview">
            {photoPreview ? <img src={photoPreview} alt="User photo preview" /> : <UserIcon />}
          </span>
          <div className="photo-upload__actions">
            <div className="photo-upload__buttons">
              <button
                type="button"
                className="photo-upload__btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
              >
                {isUploadingPhoto ? <SpinnerIcon className="verify-btn__spinner" /> : <UploadIcon />}
                <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
              </button>
              {photoPreview && !isEdit && (
                <button type="button" className="photo-upload__btn" onClick={handleRemovePhoto}>
                  <TrashIcon />
                  <span>Remove</span>
                </button>
              )}
            </div>
            <p className="photo-upload__hint">
              {photoNotice || 'JPG or PNG, up to 2MB.'}
              {isEdit && !photoNotice && ' Uploads immediately.'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handlePhotoFileChange}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-field__label" htmlFor="user-agency">
            Agency
            <span className="form-field__required" aria-hidden="true">*</span>
          </label>
          <div className={`form-field__control${errors.agencyId ? ' form-field__control--error' : ''}`}>
            <select
              id="user-agency"
              className="form-field__input"
              value={form.agencyId}
              onChange={(event) => update('agencyId', event.target.value)}
            >
              <option value="" disabled>
                Select agency
              </option>
              {agencies.map((agency) => (
                <option key={agency.id} value={agency.id}>
                  {agency.agencyName}
                </option>
              ))}
            </select>
          </div>
          <p className="form-field__error" role={errors.agencyId ? 'alert' : undefined}>
            {errors.agencyId || ' '}
          </p>
        </div>

        <FormInput
          id="user-fullname"
          label="Full Name"
          icon={UserIcon}
          placeholder="Enter full name"
          value={form.fullName}
          onChange={(event) => update('fullName', event.target.value)}
          error={errors.fullName}
        />

        <p className="form-section-title">Identity Details</p>

        {isEdit ? (
          <>
            <div className="form-field">
              <span className="form-field__label">Mobile No</span>
              <div className="verify-field verify-field--readonly">
                <div className="form-field__control">
                  <span>{user.mobileNo}</span>
                </div>
                {user.mobileVerified && (
                  <span className="verified-pill verified-pill--flush">
                    <ShieldCheckIcon />
                    Verified
                  </span>
                )}
              </div>
            </div>
            <div className="form-field">
              <span className="form-field__label">Aadhaar No</span>
              <div className="verify-field verify-field--readonly">
                <div className="form-field__control">
                  <IdCardIcon className="form-field__icon" />
                  <span>XXXX XXXX {user.aadhaarNo?.slice(-4)}</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <FormInput
              id="user-mobile"
              label="Mobile No"
              type="tel"
              placeholder="10-digit mobile number"
              value={form.mobileNo}
              maxLength={10}
              onChange={(event) => update('mobileNo', event.target.value.replace(/\D/g, ''))}
              error={errors.mobileNo}
            />
            <FormInput
              id="user-aadhaar"
              label="Aadhaar No"
              icon={IdCardIcon}
              placeholder="12-digit Aadhaar number"
              value={form.aadhaarNo}
              maxLength={12}
              onChange={(event) => update('aadhaarNo', event.target.value.replace(/\D/g, ''))}
              error={errors.aadhaarNo}
            />
          </>
        )}

        <p className="form-section-title">Contact Information</p>

        <FormInput
          id="user-email"
          label="Email ID"
          type="email"
          placeholder="name@example.com"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />

        <FormInput
          id="user-pincode"
          label="Pin Code"
          placeholder="6-digit PIN code"
          value={form.pinCode}
          maxLength={6}
          onChange={(event) => update('pinCode', event.target.value.replace(/\D/g, ''))}
          error={errors.pinCode}
        />

        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="user-address">
            Address
          </label>
          <div className={`form-field__control${errors.address ? ' form-field__control--error' : ''}`}>
            <MapPinIcon className="form-field__icon" />
            <textarea
              id="user-address"
              className="form-field__input"
              placeholder="Full residential address"
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
            />
          </div>
          <p className="form-field__error" role={errors.address ? 'alert' : undefined}>
            {errors.address || ' '}
          </p>
        </div>

        {!isEdit && (
          <>
            <p className="form-section-title">Set Password</p>

            <FormInput
              id="user-password"
              label="Password"
              icon={LockIcon}
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder="Create a password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              error={errors.password}
              endAdornment={
                <button
                  type="button"
                  className="form-field__toggle"
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                  aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                >
                  {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              }
            />

            <FormInput
              id="user-confirm-password"
              label="Confirm Password"
              icon={LockIcon}
              type={isConfirmVisible ? 'text' : 'password'}
              placeholder="Re-enter password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(event) => update('confirmPassword', event.target.value)}
              error={errors.confirmPassword}
              endAdornment={
                <button
                  type="button"
                  className="form-field__toggle"
                  onClick={() => setIsConfirmVisible((visible) => !visible)}
                  aria-label={isConfirmVisible ? 'Hide password' : 'Show password'}
                >
                  {isConfirmVisible ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              }
            />
          </>
        )}
      </form>
    </Modal>
  );
}

export default UserFormModal;
