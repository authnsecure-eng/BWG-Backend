import { useEffect, useState } from 'react';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import { TableLoading } from '../../../components/TableStatus';
import { DocumentIcon } from '../../../components/Icons';
import reportService from '../../../services/reportService';
import { ApiError, resolveApiUrl } from '../../../services/apiClient';
import './SurveyDetailModal.css';

const STATUS_OPTIONS = ['SUBMITTED', 'COMPLETED', 'REJECTED'];

function errorMessage(error, fallback) {
  return error instanceof ApiError ? error.message : fallback;
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

function formatBoolean(value) {
  if (value === null || value === undefined) return '—';
  return value ? 'Yes' : 'No';
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' });
}

function Field({ label, value }) {
  return (
    <div className="form-field">
      <span className="form-field__label">{label}</span>
      <span className="detail-field__value">{value}</span>
    </div>
  );
}

function FullWidthField({ label, value }) {
  return (
    <div className="form-field form-grid__full">
      <span className="form-field__label">{label}</span>
      <span className="detail-field__value">{value}</span>
    </div>
  );
}

function Section({ title, bodyClassName = 'form-grid', children }) {
  return (
    <div className="detail-section form-grid__full">
      <h3 className="detail-section__title">{title}</h3>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

function PhotoField({ label, path, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  const url = path ? resolveApiUrl(path) : null;
  const canOpen = Boolean(url) && !imgFailed;

  const preview = canOpen ? (
    <img src={url} alt="" onError={() => setImgFailed(true)} />
  ) : (
    <DocumentIcon />
  );

  if (!canOpen) {
    return (
      <div className="detail-photo-tile detail-photo-tile--empty">
        <span className="detail-photo-tile__preview">{preview}</span>
        <span className="detail-photo-tile__label">{label}</span>
        <span className="detail-photo-tile__status">Not available</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="detail-photo-tile"
      onClick={() => onOpen({ label, url })}
    >
      <span className="detail-photo-tile__preview">{preview}</span>
      <span className="detail-photo-tile__label">{label}</span>
    </button>
  );
}

function SurveyDetailModal({ surveyId, onClose, onStatusUpdated }) {
  const [survey, setSurvey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusChoice, setStatusChoice] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [openPhoto, setOpenPhoto] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError('');
    reportService
      .getById(surveyId)
      .then((data) => {
        if (cancelled) return;
        setSurvey(data);
        setStatusChoice(data.status);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(errorMessage(err, 'Failed to load survey details.'));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [surveyId]);

  async function handleStatusSave() {
    setIsSaving(true);
    setSaveError('');
    try {
      const updated = await reportService.updateStatus(surveyId, statusChoice);
      setSurvey(updated);
      onStatusUpdated?.(updated);
    } catch (err) {
      setSaveError(errorMessage(err, 'Failed to update status.'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      title="Survey Details"
      subtitle={survey?.applicationNo}
      onClose={onClose}
      size="lg"
      dismissible={!isSaving}
    >
      {isLoading && <TableLoading message="Loading survey details…" />}

      {!isLoading && error && (
        <p className="login-card__form-error" role="alert">
          {error}
        </p>
      )}

      {!isLoading && !error && survey && (
        <>
          <div className="detail-status-bar">
            <StatusBadge status={survey.status} />
            <div className="detail-status-bar__controls">
              <select value={statusChoice} onChange={(event) => setStatusChoice(event.target.value)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="data-table__text-btn"
                disabled={isSaving || statusChoice === survey.status}
                onClick={handleStatusSave}
              >
                {isSaving ? 'Saving…' : 'Update Status'}
              </button>
            </div>
          </div>
          {saveError && (
            <p className="login-card__form-error" role="alert">
              {saveError}
            </p>
          )}

          <div className="form-grid">
            <Section title="Application Details">
              <Field label="Application No" value={formatValue(survey.applicationNo)} />
              <Field label="Status" value={formatValue(survey.status)} />
              <Field label="Category" value={formatValue(survey.category)} />
              <Field label="Survey Officer" value={formatValue(survey.surveyOfficerName)} />
              <Field label="Submitted Date" value={formatDateTime(survey.submittedAt)} />
            </Section>

            <Section title="Eligibility">
              <Field label="Floor Area" value={formatBoolean(survey.eligibilityFloorArea)} />
              <Field label="Water Consumption" value={formatBoolean(survey.eligibilityWaterConsumption)} />
              <Field label="Solid Waste" value={formatBoolean(survey.eligibilitySolidWaste)} />
            </Section>

            {survey.category === 'Industrial' && (
              <Section title="Industrial Details">
                <Field label="Industry Type" value={formatValue(survey.industryType)} />
                <Field label="Industry Name" value={formatValue(survey.industryName)} />
                <Field label="Factory Registration No" value={formatValue(survey.factoryRegistrationNo)} />
              </Section>
            )}
            {survey.category === 'Institutional' && (
              <Section title="Institutional Details">
                <Field label="Institution Type" value={formatValue(survey.institutionType)} />
                <Field label="Organization Name" value={formatValue(survey.organizationName)} />
                <Field label="Registration / CIN No" value={formatValue(survey.registrationCinNo)} />
              </Section>
            )}
            {survey.category === 'Commercial' && (
              <Section title="Commercial Details">
                <Field label="Establishment Type" value={formatValue(survey.establishmentType)} />
                <Field label="Establishment Name" value={formatValue(survey.establishmentName)} />
                <Field label="Trade License No" value={formatValue(survey.tradeLicenseNo)} />
              </Section>
            )}

            <Section title="Contact Details">
              <Field label="Contact Person" value={formatValue(survey.contactPersonName)} />
              <Field label="Designation" value={formatValue(survey.designation)} />
              <Field label="Mobile" value={formatValue(survey.mobileNo)} />
              <Field label="Email" value={formatValue(survey.email)} />
              <Field label="PIN Code" value={formatValue(survey.pinCode)} />
              <Field label="Year Established" value={formatValue(survey.yearEstablished)} />
              <FullWidthField label="Full Address" value={formatValue(survey.fullAddress)} />
            </Section>

            <Section title="Infrastructure">
              <Field label="Plot Area (sq.m)" value={formatValue(survey.plotAreaSqM)} />
              <Field label="Built-up Area (sq.m)" value={formatValue(survey.builtUpAreaSqM)} />
              <Field label="No. of Buildings" value={formatValue(survey.noOfBuildings)} />
              <Field label="No. of Floors" value={formatValue(survey.noOfFloors)} />
              <Field label="Water Consumption (LPD)" value={formatValue(survey.waterConsumptionLpd)} />
              <Field label="No. of Water Meters" value={formatValue(survey.noOfWaterMeters)} />
              <Field label="Municipal Water Connection" value={formatBoolean(survey.municipalWaterConnection)} />
            </Section>

            <Section title="Waste Generation">
              <Field label="Total Waste (kg/day)" value={formatValue(survey.totalWasteKgDay)} />
              <Field label="Wet Waste (kg/day)" value={formatValue(survey.wetWasteKgDay)} />
              <Field label="Dry Waste (kg/day)" value={formatValue(survey.dryWasteKgDay)} />
              <Field label="Garden/Horticulture Waste (kg/day)" value={formatValue(survey.gardenHorticultureWasteKgDay)} />
              <Field label="Sanitary Waste (kg/day)" value={formatValue(survey.sanitaryWasteKgDay)} />
              <Field label="Biomedical Waste (kg/day)" value={formatValue(survey.biomedicalWasteKgDay)} />
              <Field label="E-Waste (kg/month)" value={formatValue(survey.eWasteKgMonth)} />
              <Field label="Construction Waste (kg/day)" value={formatValue(survey.constructionWasteKgDay)} />
            </Section>

            <Section title="Waste Segregation">
              <Field label="Bin Infrastructure" value={formatValue(survey.binInfrastructure)} />
              <Field label="Waste Segregated at Source" value={formatValue(survey.wasteSegregatedAtSource)} />
              <Field label="Dry Waste Channelized To" value={formatValue(survey.dryWasteChannelizedTo)} />
            </Section>

            <Section title="Wet Waste Processing">
              <Field label="Onsite Processing Available" value={formatBoolean(survey.onsiteProcessingAvailable)} />
              <Field label="Processing Method" value={formatValue(survey.processingMethod)} />
              <Field label="Processing Capacity (kg/day)" value={formatValue(survey.processingCapacityKgDay)} />
              <Field label="Processing Actual (kg/day)" value={formatValue(survey.processingActualKgDay)} />
              <Field label="Product End Usage" value={formatValue(survey.productEndUsage)} />
            </Section>

            <Section title="EBWGR">
              <Field label="EBWGR Required" value={formatBoolean(survey.ebwgrRequired)} />
              <Field label="Certificate No" value={formatValue(survey.ebwgrCertificateNo)} />
              <Field label="Valid Until" value={formatDate(survey.ebwgrValidUntil)} />
            </Section>

            <Section title="Declaration">
              <Field label="Declarant Name" value={formatValue(survey.declarantName)} />
              <Field label="Designation" value={formatValue(survey.declarantDesignation)} />
              <Field label="Organization" value={formatValue(survey.declarantOrganization)} />
              <Field label="Date" value={formatDate(survey.declarationDate)} />
              <Field label="Place" value={formatValue(survey.declarationPlace)} />
            </Section>

            <Section title="Final Acceptance">
              <Field label="Information Correct" value={formatBoolean(survey.acceptanceInformationCorrect)} />
              <Field label="SWM Rules Accepted" value={formatBoolean(survey.acceptanceSwmRules)} />
              <Field label="Inspection Consent" value={formatBoolean(survey.acceptanceInspectionConsent)} />
            </Section>

            <Section title="Location">
              <Field label="Latitude" value={formatValue(survey.latitude)} />
              <Field label="Longitude" value={formatValue(survey.longitude)} />
              <FullWidthField label="Location Address" value={formatValue(survey.locationAddress)} />
            </Section>

            <Section title="Field Survey">
              <Field label="Site Condition" value={formatValue(survey.siteCondition)} />
              <FullWidthField label="Survey Remarks" value={formatValue(survey.surveyRemarks)} />
            </Section>

            <Section title="Uploaded Photos / Documents" bodyClassName="detail-photo-grid">
              <PhotoField label="Premises Photo" path={survey.premisesPhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="Water Meter Photo" path={survey.waterMeterPhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="Waste Storage Photo" path={survey.wasteStoragePhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="EBWGR Certificate" path={survey.ebwgrCertificatePhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="Processing Facility Photo" path={survey.processingFacilityPhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="Declaration Form" path={survey.declarationFormPath} onOpen={setOpenPhoto} />
              <PhotoField label="Site Overall Photo" path={survey.siteOverallPhotoPath} onOpen={setOpenPhoto} />
              <PhotoField label="Waste Handling Photo" path={survey.wasteHandlingPhotoPath} onOpen={setOpenPhoto} />
            </Section>
          </div>
        </>
      )}

      {openPhoto && (
        <Modal title={openPhoto.label} onClose={() => setOpenPhoto(null)}>
          <div className="detail-photo-lightbox">
            <img src={openPhoto.url} alt={openPhoto.label} />
          </div>
        </Modal>
      )}
    </Modal>
  );
}

export default SurveyDetailModal;
