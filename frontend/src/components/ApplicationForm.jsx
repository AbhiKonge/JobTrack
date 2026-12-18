import { useState } from 'react';
import Icon from './Icon.jsx';

const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
const employmentTypes = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Temporary',
  'Other',
];

function getToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function getInitialValues(application) {
  return {
    companyName: application?.companyName || '',
    jobTitle: application?.jobTitle || '',
    jobDescription: application?.jobDescription || '',
    location: application?.location || '',
    employmentType: application?.employmentType || '',
    salaryMin: application?.salaryMin ?? '',
    salaryMax: application?.salaryMax ?? '',
    applicationDate: application?.applicationDate?.slice(0, 10) || getToday(),
    applicationUrl: application?.applicationUrl || '',
    status: application?.status || 'Applied',
    notes: application?.notes || '',
  };
}

function ApplicationForm({ application, onSave, onCancel, saving = false, error = '' }) {
  const [values, setValues] = useState(() => getInitialValues(application));
  const isEditing = Boolean(application);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (values.salaryMin !== '' && values.salaryMax !== '' &&
        Number(values.salaryMax) < Number(values.salaryMin)) {
      event.currentTarget.elements.salaryMax.setCustomValidity(
        'Maximum salary must be at least the minimum salary.',
      );
      event.currentTarget.reportValidity();
      return;
    }
    await onSave({
      ...values,
      salaryMin: values.salaryMin === '' ? null : Number(values.salaryMin),
      salaryMax: values.salaryMax === '' ? null : Number(values.salaryMax),
    });
  }

  function clearSalaryValidity(event) {
    event.currentTarget.setCustomValidity('');
  }

  return (
    <div className="dialog-backdrop">
      <section className="application-dialog application-form-dialog" role="dialog" aria-modal="true" aria-labelledby="application-form-title">
        <div className="dialog-heading">
          <div>
            <span className="section-kicker">{isEditing ? 'UPDATE YOUR TRACKER' : 'GROW YOUR PIPELINE'}</span>
            <h2 id="application-form-title">{isEditing ? 'Edit application' : 'Add an application'}</h2>
            <p>Keep all the important details in one place.</p>
          </div>
          <button type="button" className="quiet-icon-button" aria-label="Close form" onClick={onCancel}><Icon name="close" /></button>
        </div>

        <form className="application-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="form-field">
              <span>Company name <i>*</i></span>
              <input autoFocus required maxLength="120" name="companyName" value={values.companyName} onChange={updateField} placeholder="e.g. Acme Inc." />
            </label>
            <label className="form-field">
              <span>Job title <i>*</i></span>
              <input required maxLength="160" name="jobTitle" value={values.jobTitle} onChange={updateField} placeholder="e.g. Product Designer" />
            </label>
            <label className="form-field">
              <span>Location</span>
              <input maxLength="160" name="location" value={values.location} onChange={updateField} placeholder="e.g. Remote, New York" />
            </label>
            <label className="form-field">
              <span>Employment type</span>
              <select name="employmentType" value={values.employmentType} onChange={updateField}>
                <option value="">Select type</option>
                {employmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Salary range (minimum)</span>
              <input type="number" min="0" step="1000" name="salaryMin" value={values.salaryMin} onChange={(event) => { clearSalaryValidity(event); updateField(event); }} placeholder="e.g. 80000" />
            </label>
            <label className="form-field">
              <span>Salary range (maximum)</span>
              <input type="number" min="0" step="1000" name="salaryMax" value={values.salaryMax} onChange={(event) => { clearSalaryValidity(event); updateField(event); }} placeholder="e.g. 110000" />
            </label>
            <label className="form-field">
              <span>Application date <i>*</i></span>
              <input type="date" required name="applicationDate" value={values.applicationDate} onChange={updateField} />
            </label>
            <label className="form-field">
              <span>Status <i>*</i></span>
              <select required name="status" value={values.status} onChange={updateField}>
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <label className="form-field form-field--full">
              <span>Job application URL</span>
              <input type="url" maxLength="2048" name="applicationUrl" value={values.applicationUrl} onChange={updateField} placeholder="https://company.com/careers/role" />
            </label>
            <label className="form-field form-field--full">
              <span>Job description</span>
              <textarea maxLength="10000" rows="3" name="jobDescription" value={values.jobDescription} onChange={updateField} placeholder="What will you be working on?" />
            </label>
            <label className="form-field form-field--full">
              <span>Notes</span>
              <textarea maxLength="5000" rows="3" name="notes" value={values.notes} onChange={updateField} placeholder="Add a reminder or anything you want to remember..." />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button type="button" className="secondary-button" onClick={onCancel} disabled={saving}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add application'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ApplicationForm;
