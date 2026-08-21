import { useEffect, useRef, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import FormInput from '../../components/FormInput';
import Button from '../../components/Button';
import {
  UserIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  UploadIcon,
  SpinnerIcon,
} from '../../components/Icons';
import adminService from '../../services/adminService';
import { ApiError, resolveApiUrl } from '../../services/apiClient';
import { MOBILE_REGEX, EMAIL_REGEX } from '../../utils/validators';
import './Settings.css';

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

const EMPTY_PROFILE = { fullName: '', email: '', mobileNo: '', role: 'Administrator', photo: null };

function Settings() {
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileFormError, setProfileFormError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    adminService
      .getProfile()
      .then((data) => {
        if (cancelled) return;
        setProfile((current) => ({
          ...current,
          fullName: data.fullName ?? '',
          email: data.email ?? '',
          mobileNo: data.mobileNo ?? '',
          photo: data.photoPath ? resolveApiUrl(data.photoPath) : null,
        }));
      })
      .catch((error) => {
        if (!cancelled) setProfileFormError(errorMessage(error, 'Failed to load profile.'));
      })
      .finally(() => {
        if (!cancelled) setIsLoadingProfile(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFormError, setPasswordFormError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isCurrentVisible, setIsCurrentVisible] = useState(false);
  const [isNewVisible, setIsNewVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  function updateProfile(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
    setProfileSaved(false);
    setProfileErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setProfile((current) => ({ ...current, photo: previewUrl }));
    setPhotoNotice('');
    setIsUploadingPhoto(true);
    try {
      const updated = await adminService.uploadPhoto(file);
      setProfile((current) => ({
        ...current,
        photo: updated.photoPath ? resolveApiUrl(updated.photoPath) : null,
      }));
      setPhotoNotice('Photo updated.');
    } catch (error) {
      setPhotoNotice(errorMessage(error, 'Failed to upload photo. Please try again.'));
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileFormError('');
    const nextErrors = {};
    if (!profile.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!EMAIL_REGEX.test(profile.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (!MOBILE_REGEX.test(profile.mobileNo.trim())) {
      nextErrors.mobileNo = 'Enter a valid 10-digit mobile number.';
    }
    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setProfileSaved(false);
      return;
    }

    setIsSavingProfile(true);
    try {
      await adminService.updateProfile({
        fullName: profile.fullName.trim(),
        email: profile.email.trim(),
        mobileNo: profile.mobileNo.trim(),
      });
      setProfileSaved(true);
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setProfileErrors((current) => ({ ...current, ...error.fieldErrors }));
      }
      setProfileFormError(errorMessage(error, 'Unable to reach the server. Please try again.'));
      setProfileSaved(false);
    } finally {
      setIsSavingProfile(false);
    }
  }

  function updatePassword(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }));
    setPasswordSaved(false);
    setPasswordErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordFormError('');
    const nextErrors = {};
    if (!passwordForm.currentPassword) nextErrors.currentPassword = 'Current password is required.';
    if (passwordForm.newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters.';
    }
    if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setPasswordSaved(false);
      return;
    }

    setIsSavingPassword(true);
    try {
      await adminService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSaved(true);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        setPasswordErrors({ currentPassword: error.message });
      } else {
        setPasswordFormError(errorMessage(error, 'Unable to reach the server. Please try again.'));
      }
      setPasswordSaved(false);
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <AdminLayout title="Settings">
      <section className="panel">
        <h2 className="dashboard-section-title">Admin Profile</h2>
        {profileSaved && <p className="settings__success">Profile updated successfully.</p>}
        {profileFormError && (
          <p className="login-card__form-error" role="alert">
            {profileFormError}
          </p>
        )}

        <form className="form-grid" onSubmit={handleProfileSubmit} noValidate>
          <div className="photo-upload">
            <span className="photo-upload__preview">
              {profile.photo ? <img src={profile.photo} alt="Admin profile" /> : <UserIcon />}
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
                  <span>{profile.photo ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
              </div>
              <p className="photo-upload__hint">
                {photoNotice || 'JPG or PNG, up to 2MB.'}
                {!photoNotice && ' Uploads immediately.'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handlePhotoChange}
              />
            </div>
          </div>

          <FormInput
            id="profile-fullname"
            label="Full Name"
            icon={UserIcon}
            value={profile.fullName}
            onChange={(event) => updateProfile('fullName', event.target.value)}
            error={profileErrors.fullName}
          />

          <div className="form-field">
            <label className="form-field__label" htmlFor="profile-role">
              Role
            </label>
            <div className="form-field__control">
              <input id="profile-role" className="form-field__input" value={profile.role} readOnly />
            </div>
          </div>

          <FormInput
            id="profile-email"
            label="Email ID"
            type="email"
            value={profile.email}
            onChange={(event) => updateProfile('email', event.target.value)}
            error={profileErrors.email}
          />

          <FormInput
            id="profile-mobile"
            label="Mobile No"
            type="tel"
            maxLength={10}
            value={profile.mobileNo}
            onChange={(event) => updateProfile('mobileNo', event.target.value.replace(/\D/g, ''))}
            error={profileErrors.mobileNo}
          />

          <div className="settings__form-actions">
            <Button type="submit" isLoading={isSavingProfile} loadingText="Saving…" disabled={isLoadingProfile}>
              Save Changes
            </Button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="dashboard-section-title">Change Password</h2>
        {passwordSaved && <p className="settings__success">Password updated successfully.</p>}
        {passwordFormError && (
          <p className="login-card__form-error" role="alert">
            {passwordFormError}
          </p>
        )}

        <form className="form-grid" onSubmit={handlePasswordSubmit} noValidate>
          <FormInput
            id="current-password"
            label="Current Password"
            icon={LockIcon}
            type={isCurrentVisible ? 'text' : 'password'}
            autoComplete="current-password"
            value={passwordForm.currentPassword}
            onChange={(event) => updatePassword('currentPassword', event.target.value)}
            error={passwordErrors.currentPassword}
            endAdornment={
              <button
                type="button"
                className="form-field__toggle"
                onClick={() => setIsCurrentVisible((visible) => !visible)}
                aria-label={isCurrentVisible ? 'Hide password' : 'Show password'}
              >
                {isCurrentVisible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            }
          />

          <FormInput
            id="new-password"
            label="New Password"
            icon={LockIcon}
            type={isNewVisible ? 'text' : 'password'}
            autoComplete="new-password"
            value={passwordForm.newPassword}
            onChange={(event) => updatePassword('newPassword', event.target.value)}
            error={passwordErrors.newPassword}
            endAdornment={
              <button
                type="button"
                className="form-field__toggle"
                onClick={() => setIsNewVisible((visible) => !visible)}
                aria-label={isNewVisible ? 'Hide password' : 'Show password'}
              >
                {isNewVisible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            }
          />

          <FormInput
            id="confirm-password"
            label="Confirm New Password"
            icon={LockIcon}
            type={isConfirmVisible ? 'text' : 'password'}
            autoComplete="new-password"
            value={passwordForm.confirmPassword}
            onChange={(event) => updatePassword('confirmPassword', event.target.value)}
            error={passwordErrors.confirmPassword}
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

          <div className="settings__form-actions">
            <Button type="submit" isLoading={isSavingPassword} loadingText="Updating…">
              Update Password
            </Button>
          </div>
        </form>
      </section>
    </AdminLayout>
  );
}

export default Settings;
