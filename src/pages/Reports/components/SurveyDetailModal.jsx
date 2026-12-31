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
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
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

function Group({ id, title, tone = 'navy', children }) {
  return (
    <div className={`detail-group detail-group--${tone}`} id={id}>
      <h3 className="detail-group__title">{title}</h3>
      <div className="detail-group__body">{children}</div>
    </div>
  );
}

function PhotoField({ label, path, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  // The mobile app occasionally stores the officer's on-device cache path
  // (e.g. "file:///data/user/0/com.bwgmobile/cache/...") instead of
  // actually uploading the photo, when its own upload step fails. Such a
  // path can never be fetched from here, but it's a different situation
  // from no photo being taken at all, so call it out distinctly. A real
  // path is either backend-relative ("/files/photos/...") or, from the
  // newer mobile app, already a full http(s) URL - anything else (file://,
  // content://, etc.) is stuck on the officer's device.
  const isFetchable = (value) =>
    value.startsWith('/') || value.startsWith('http://') || value.startsWith('https://');
  const isDeviceOnlyPath = Boolean(path) && !isFetchable(path);
  const url = path && !isDeviceOnlyPath ? resolveApiUrl(path) : null;
  const canOpen = Boolean(url) && !imgFailed;

  const preview = canOpen ? (
    <img src={url} alt={label} onError={() => setImgFailed(true)} />
  ) : (
    <DocumentIcon />
  );

  if (!canOpen) {
    return (
      <div className="detail-photo-tile detail-photo-tile--empty">
        <span className="detail-photo-tile__preview">{preview}</span>
        <span className="detail-photo-tile__label">{label}</span>
        <span className="detail-photo-tile__status">
          {isDeviceOnlyPath ? 'Taken, but not uploaded from device' : 'Not available'}
        </span>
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

/** Places a photo as its own row right inside the section its field
 * belongs to (e.g. the Water Meter Photo next to the water-meter count in
 * Infrastructure), instead of bundling every photo into one gallery far
 * from the data it documents. `geo`/`time` render as a caption for the
 * handful of photos the mobile app also tags with capture location/time. */
function PhotoAttachment({ label, path, onOpen, geo, time }) {
  const meta = [geo ? formatValue(geo) : null, time ? formatDateTime(time) : null].filter(Boolean);
  return (
    <div className="detail-photo-attachment form-grid__full">
      <PhotoField label={label} path={path} onOpen={onOpen} />
      {meta.length > 0 && <span className="detail-photo-attachment__meta">{meta.join(' · ')}</span>}
    </div>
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
            <div className="detail-status-bar__chips">
              <div className="detail-status-chip">
                <span className="detail-status-chip__label">Application status</span>
                <StatusBadge status={survey.status} />
              </div>
              {survey.visitStatus && (
                <div className="detail-status-chip">
                  <span className="detail-status-chip__label">Field visit status</span>
                  <StatusBadge status={survey.visitStatus[0].toUpperCase() + survey.visitStatus.slice(1)} />
                </div>
              )}
            </div>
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

          <nav className="detail-quicknav" aria-label="Jump to section">
            <a href="#group-overview" className="detail-quicknav__link">Overview</a>
            <a href="#group-waste" className="detail-quicknav__link">Waste & Infrastructure</a>
            <a href="#group-compliance" className="detail-quicknav__link">Compliance</a>
            <a href="#group-location" className="detail-quicknav__link">Location & Photos</a>
            {survey.mobileSurveyId && (
              <>
                <a href="#group-mobile" className="detail-quicknav__link">Mobile Survey</a>
                <a href="#group-verification" className="detail-quicknav__link">Field Verification</a>
              </>
            )}
          </nav>

          <div className="detail-groups">
            <Group id="group-overview" title="Overview" tone="navy">
            <Section title="Application Details">
              <Field label="Application No" value={formatValue(survey.applicationNo)} />
              <Field label="Status" value={formatValue(survey.status)} />
              <Field
                label="Visit Status"
                value={survey.visitStatus ? survey.visitStatus[0].toUpperCase() + survey.visitStatus.slice(1) : '—'}
              />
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
            </Group>

            <Group id="group-waste" title="Waste & Infrastructure" tone="teal">
            <Section title="Infrastructure">
              <Field label="Plot Area (sq.m)" value={formatValue(survey.plotAreaSqM)} />
              <Field label="Built-up Area (sq.m)" value={formatValue(survey.builtUpAreaSqM)} />
              <Field label="No. of Buildings" value={formatValue(survey.noOfBuildings)} />
              <Field label="No. of Floors" value={formatValue(survey.noOfFloors)} />
              <Field label="Water Consumption (LPD)" value={formatValue(survey.waterConsumptionLpd)} />
              <Field label="No. of Water Meters" value={formatValue(survey.noOfWaterMeters)} />
              <Field label="Municipal Water Connection" value={formatBoolean(survey.municipalWaterConnection)} />
              <PhotoAttachment label="Water Meter Photo" path={survey.waterMeterPhotoPath} onOpen={setOpenPhoto} />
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
              <PhotoAttachment label="Waste Handling Photo" path={survey.wasteHandlingPhotoPath} onOpen={setOpenPhoto} />
            </Section>

            <Section title="Waste Segregation">
              <Field label="Bin Infrastructure" value={formatValue(survey.binInfrastructure)} />
              <Field label="Waste Segregated at Source" value={formatValue(survey.wasteSegregatedAtSource)} />
              <Field label="Dry Waste Channelized To" value={formatValue(survey.dryWasteChannelizedTo)} />
              <PhotoAttachment label="Waste Storage Photo" path={survey.wasteStoragePhotoPath} onOpen={setOpenPhoto} />
            </Section>

            <Section title="Wet Waste Processing">
              <Field label="Onsite Processing Available" value={formatBoolean(survey.onsiteProcessingAvailable)} />
              <Field label="Processing Method" value={formatValue(survey.processingMethod)} />
              <Field label="Processing Capacity (kg/day)" value={formatValue(survey.processingCapacityKgDay)} />
              <Field label="Processing Actual (kg/day)" value={formatValue(survey.processingActualKgDay)} />
              <Field label="Product End Usage" value={formatValue(survey.productEndUsage)} />
              <PhotoAttachment label="Processing Facility Photo" path={survey.processingFacilityPhotoPath} onOpen={setOpenPhoto} />
            </Section>
            </Group>

            <Group id="group-compliance" title="Compliance & Declarations" tone="green">
            {(survey.ebwgrRequired != null ||
              survey.ebwgrCertificateNo ||
              survey.ebwgrValidUntil ||
              survey.ebwgrCertificatePhotoPath) && (
              <Section title="EBWGR">
                <Field label="EBWGR Required" value={formatBoolean(survey.ebwgrRequired)} />
                <Field label="Certificate No" value={formatValue(survey.ebwgrCertificateNo)} />
                <Field label="Valid Until" value={formatDate(survey.ebwgrValidUntil)} />
                <PhotoAttachment label="EBWGR Certificate" path={survey.ebwgrCertificatePhotoPath} onOpen={setOpenPhoto} />
              </Section>
            )}

            <Section title="Declaration">
              <Field label="Declarant Name" value={formatValue(survey.declarantName)} />
              <Field label="Designation" value={formatValue(survey.declarantDesignation)} />
              <Field label="Organization" value={formatValue(survey.declarantOrganization)} />
              <Field label="Date" value={formatDate(survey.declarationDate)} />
              <Field label="Place" value={formatValue(survey.declarationPlace)} />
              <PhotoAttachment
                label="Declaration Form"
                path={survey.declarationFormPath}
                onOpen={setOpenPhoto}
                geo={survey.declarationFileGeo}
                time={survey.declarationFileTime}
              />
            </Section>

            {(survey.acceptanceInformationCorrect != null ||
              survey.acceptanceSwmRules != null ||
              survey.acceptanceInspectionConsent != null) && (
              <Section title="Final Acceptance">
                <Field label="Information Correct" value={formatBoolean(survey.acceptanceInformationCorrect)} />
                <Field label="SWM Rules Accepted" value={formatBoolean(survey.acceptanceSwmRules)} />
                <Field label="Inspection Consent" value={formatBoolean(survey.acceptanceInspectionConsent)} />
              </Section>
            )}
            </Group>

            <Group id="group-location" title="Location & Photos" tone="saffron">
            <Section title="Location">
              <Field label="Latitude" value={formatValue(survey.latitude)} />
              <Field label="Longitude" value={formatValue(survey.longitude)} />
              <FullWidthField label="Location Address" value={formatValue(survey.locationAddress)} />
              <PhotoAttachment
                label="Premises Photo"
                path={survey.premisesPhotoPath}
                onOpen={setOpenPhoto}
                geo={survey.premisesPhotoGeo}
                time={survey.premisesPhotoTime}
              />
            </Section>

            <Section title="Field Survey">
              <Field label="Site Condition" value={formatValue(survey.siteCondition)} />
              <FullWidthField label="Survey Remarks" value={formatValue(survey.surveyRemarks)} />
              <PhotoAttachment label="Site Overall Photo" path={survey.siteOverallPhotoPath} onOpen={setOpenPhoto} />
            </Section>
            </Group>

            {survey.mobileSurveyId && (
              <>
                <Group id="group-mobile" title="Mobile Survey Details" tone="navy2">
                <Section title="Mobile Submission">
                  <Field label="Mobile Survey ID" value={formatValue(survey.mobileSurveyId)} />
                  <Field label="Zone (as submitted)" value={formatValue(survey.zoneNameSnapshot)} />
                  <Field label="Ward" value={formatValue(survey.ward)} />
                  <Field label="Electoral Ward" value={formatValue(survey.electoralWardName)} />
                  <Field label="Sub-Category" value={formatValue(survey.subCategoryType)} />
                  <Field label="Society / Organization Name" value={formatValue(survey.societyName)} />
                  <Field label="CHS Registration No" value={formatValue(survey.chsRegNo)} />
                  <Field label="PTIN" value={formatValue(survey.ptin)} />
                  <Field label="GSTIN" value={formatValue(survey.gstin)} />
                  <PhotoAttachment
                    label="Signage Photo"
                    path={survey.signagePhotoPath}
                    onOpen={setOpenPhoto}
                    geo={survey.signagePhotoGeo}
                    time={survey.signagePhotoTime}
                  />
                </Section>

                <Section title="Building Details (Mobile)">
                  <Field label="Total Floors" value={formatValue(survey.mobileTotalFloors)} />
                  <Field label="Total Units" value={formatValue(survey.mobileTotalUnits)} />
                  <Field label="Building Permission Ref No" value={formatValue(survey.buildingPermissionRefNo)} />
                  <FullWidthField label="Building Remarks" value={formatValue(survey.buildingRemarks)} />
                  <PhotoAttachment
                    label="Building Permission Doc"
                    path={survey.buildingPermissionDocPath}
                    onOpen={setOpenPhoto}
                    geo={survey.buildingPermissionGeo}
                    time={survey.buildingPermissionTime}
                  />
                </Section>

                <Section title="Water Connection (Mobile)">
                  <Field label="Water Consumer No" value={formatValue(survey.waterConsumerNo)} />
                  <Field label="Billing Period" value={formatValue(survey.waterBillingPeriod)} />
                  <Field label="Units Consumed" value={formatValue(survey.waterUnitsConsumed)} />
                  <PhotoAttachment label="Water Bill" path={survey.waterBillDocPath} onOpen={setOpenPhoto} />
                </Section>

                <Section title="Waste Disposal Arrangement">
                  <Field label="Overall Disposal Mode" value={formatValue(survey.overallDisposalMode)} />
                  <Field label="Vendor Name" value={formatValue(survey.vendorName)} />
                  <Field label="MOU Validity" value={formatValue(survey.mouValidity)} />
                  <Field label="Processing Destination" value={formatValue(survey.processingDestination)} />
                  <Field label="Waste Given to Other Agency" value={formatValue(survey.wasteGivenToOtherAgency)} />
                  <FullWidthField label="Private Vendor Details" value={formatValue(survey.privateVendorDetails)} />
                  <PhotoAttachment label="Agency Document" path={survey.agencyDocumentPhotoPath} onOpen={setOpenPhoto} />
                </Section>

                {survey.hasBiogasPlant && (
                  <Section title="Biogas Plant">
                    <Field label="Capacity" value={formatValue(survey.biogasCapacity)} />
                    <Field label="Capacity Unit" value={formatValue(survey.biogasCapacityUnit)} />
                    <Field label="Space Available (sq.m)" value={formatValue(survey.biogasSpaceAvailableSqM)} />
                    <Field label="By-product Usage" value={formatValue(survey.biogasByProductUsage)} />
                    <Field label="Operational Status" value={formatValue(survey.biogasOperationalStatus)} />
                    <FullWidthField label="Remarks" value={formatValue(survey.biogasRemarks)} />
                    <PhotoAttachment label="Biogas Photo" path={survey.biogasPhotoPath} onOpen={setOpenPhoto} />
                  </Section>
                )}
                </Group>

                <Group id="group-verification" title="Field Verification" tone="saffron">
                <Section title="Geofence">
                  <Field label="Latitude" value={formatValue(survey.geofenceLatitude)} />
                  <Field label="Longitude" value={formatValue(survey.geofenceLongitude)} />
                  <Field label="Radius (m)" value={formatValue(survey.geofenceRadiusMeters)} />
                  <PhotoAttachment label="Geofence Photo" path={survey.geofencePhotoPath} onOpen={setOpenPhoto} />
                </Section>

                <Section title="Surveyor Verification">
                  <Field label="Surveyor Name" value={formatValue(survey.surveyorName)} />
                  <Field label="GPS" value={formatValue(survey.surveyorGps)} />
                  <Field label="Timestamp" value={formatDateTime(survey.surveyorTimestamp)} />
                  <Field label="Verified" value={formatBoolean(survey.surveyorVerified)} />
                  <PhotoAttachment label="Surveyor Selfie" path={survey.surveyorSelfiePath} onOpen={setOpenPhoto} />
                </Section>

                <Section title="CPCB Filing">
                  <Field label="Completed" value={formatBoolean(survey.cpcbCompleted)} />
                  <Field label="Acknowledgement No" value={formatValue(survey.cpcbAckNumber)} />
                  <Field label="Submission Date" value={formatDate(survey.cpcbSubmissionDate)} />
                </Section>

                {survey.wasteVisits && survey.wasteVisits.length > 0 && (
                  <Section title="Day-wise Waste Visits" bodyClassName="detail-waste-visits">
                    {survey.wasteVisits.map((visit) => (
                      <div className="detail-visit-card" key={visit.dayNumber}>
                        <div className="detail-visit-card__day">
                          <span className="detail-visit-card__day-badge">{visit.dayNumber}</span>
                          <span className="detail-visit-card__date">
                            {visit.visitDate ? formatDate(visit.visitDate) : 'No date'}
                          </span>
                        </div>
                        <div className="detail-visit-card__items">
                          <div className="detail-visit-item">
                            <PhotoField label="Wet waste photo" path={visit.wetWastePhotoPath} onOpen={setOpenPhoto} />
                            <div className="detail-visit-item__text">
                              <span className="detail-visit-stat__label">Wet</span>
                              <span className="detail-visit-stat__value">{formatValue(visit.wetWasteKg)} kg</span>
                            </div>
                          </div>
                          <div className="detail-visit-item">
                            <PhotoField label="Dry waste photo" path={visit.dryWastePhotoPath} onOpen={setOpenPhoto} />
                            <div className="detail-visit-item__text">
                              <span className="detail-visit-stat__label">Dry</span>
                              <span className="detail-visit-stat__value">{formatValue(visit.dryWasteKg)} kg</span>
                            </div>
                          </div>
                          <div className="detail-visit-item">
                            <PhotoField label="Garden waste photo" path={visit.gardenWastePhotoPath} onOpen={setOpenPhoto} />
                            <div className="detail-visit-item__text">
                              <span className="detail-visit-stat__label">Garden</span>
                              <span className="detail-visit-stat__value">{formatValue(visit.gardenWasteKg)} kg</span>
                            </div>
                          </div>
                          <div className="detail-visit-item detail-visit-item--total">
                            <span className="detail-visit-stat__label">Total</span>
                            <span className="detail-visit-stat__value">{formatValue(visit.totalWasteKg)} kg</span>
                          </div>
                        </div>
                        <span
                          className={`detail-visit-card__completed${
                            visit.isCompleted ? ' detail-visit-card__completed--yes' : ''
                          }`}
                        >
                          {visit.isCompleted ? 'Completed' : 'Pending'}
                        </span>
                        <div className="detail-visit-card__proof">
                          <PhotoField label="Weighing scale" path={visit.weighingScalePhotoPath} onOpen={setOpenPhoto} />
                          <PhotoField label="Handover area" path={visit.handoverAreaPhotoPath} onOpen={setOpenPhoto} />
                        </div>
                      </div>
                    ))}
                  </Section>
                )}
                </Group>
              </>
            )}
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
