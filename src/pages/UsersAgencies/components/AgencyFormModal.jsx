import { useState } from 'react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import FormInput from '../../../components/FormInput';
import { BuildingIcon, UserIcon, MapPinIcon } from '../../../components/Icons';
import agencyService from '../../../services/agencyService';
import { ApiError } from '../../../services/apiClient';
import { MOBILE_REGEX, EMAIL_REGEX, PIN_CODE_REGEX } from '../../../utils/validators';

const EMPTY_FORM = {
  agencyName: '',
  agencyCode: '',
  contactPersonName: '',
  mobileNo: '',
  email: '',
  address: '',
  pinCode: '',
};

function AgencyFormModal({ agency, onClose, onSaved }) {
  const isEdit = Boolean(agency);
  const [form, setForm] = useState(agency ? { ...EMPTY_FORM, ...agency } : EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function validate() {
    const nextErrors = {};
    if (!form.agencyName.trim()) nextErrors.agencyName = 'Agency name is required.';
    if (!form.agencyCode.trim()) nextErrors.agencyCode = 'Agency code is required.';
    if (!form.contactPersonName.trim()) {
      nextErrors.contactPersonName = 'Contact person is required.';
    }
    if (!MOBILE_REGEX.test(form.mobileNo.trim())) {
      nextErrors.mobileNo = 'Enter a valid 10-digit mobile number.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.address.trim()) nextErrors.address = 'Address is required.';
    if (!PIN_CODE_REGEX.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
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

    const payload = {
      agencyName: form.agencyName.trim(),
      agencyCode: form.agencyCode.trim().toUpperCase(),
      contactPersonName: form.contactPersonName.trim(),
      mobileNo: form.mobileNo.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      pinCode: form.pinCode.trim(),
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await agencyService.update(agency.id, payload);
      } else {
        await agencyService.create(payload);
      }
      onSaved();
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setErrors((current) => ({ ...current, ...error.fieldErrors }));
      }
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('Unable to reach the server. Please try again.');
      }
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit Agency' : 'Add Agency'}
      subtitle={isEdit ? `Update details for ${agency.agencyName}` : 'Register a new waste collection agency'}
      onClose={onClose}
      dismissible={!isSubmitting}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="agency-form"
            isLoading={isSubmitting}
            loadingText="Saving…"
          >
            {isEdit ? 'Save Changes' : 'Add Agency'}
          </Button>
        </>
      }
    >
      <form id="agency-form" className="form-grid" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="login-card__form-error form-grid__full" role="alert">
            {formError}
          </p>
        )}

        <p className="form-section-title">Agency Details</p>

        <FormInput
          id="agency-name"
          label="Agency Name"
          icon={BuildingIcon}
          placeholder="e.g. GreenTech Waste Solutions"
          value={form.agencyName}
          onChange={(event) => update('agencyName', event.target.value)}
          error={errors.agencyName}
        />
        <FormInput
          id="agency-code"
          label="Agency Code"
          placeholder="e.g. GTWS01"
          value={form.agencyCode}
          onChange={(event) => update('agencyCode', event.target.value)}
          error={errors.agencyCode}
        />

        <p className="form-section-title">Contact &amp; Address</p>

        <FormInput
          id="agency-contact"
          label="Contact Person"
          icon={UserIcon}
          placeholder="Full name"
          value={form.contactPersonName}
          onChange={(event) => update('contactPersonName', event.target.value)}
          error={errors.contactPersonName}
        />
        <FormInput
          id="agency-mobile"
          label="Mobile"
          type="tel"
          placeholder="10-digit mobile number"
          value={form.mobileNo}
          maxLength={10}
          onChange={(event) => update('mobileNo', event.target.value.replace(/\D/g, ''))}
          error={errors.mobileNo}
        />
        <FormInput
          id="agency-email"
          label="Email"
          type="email"
          placeholder="agency@example.com"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />
        <FormInput
          id="agency-pincode"
          label="Pin Code"
          placeholder="6-digit PIN code"
          value={form.pinCode}
          maxLength={6}
          onChange={(event) => update('pinCode', event.target.value.replace(/\D/g, ''))}
          error={errors.pinCode}
        />

        <div className="form-field form-grid__full">
          <label className="form-field__label" htmlFor="agency-address">
            Address
          </label>
          <div className={`form-field__control${errors.address ? ' form-field__control--error' : ''}`}>
            <MapPinIcon className="form-field__icon" />
            <textarea
              id="agency-address"
              className="form-field__input"
              placeholder="Full office address"
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
            />
          </div>
          <p className="form-field__error" role={errors.address ? 'alert' : undefined}>
            {errors.address || ' '}
          </p>
        </div>
      </form>
    </Modal>
  );
}

export default AgencyFormModal;
