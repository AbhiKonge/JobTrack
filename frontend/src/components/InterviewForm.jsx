import { useState } from 'react';
import Icon from './Icon.jsx';

const interviewTypes = ['Video Call', 'Phone Call', 'In-person', 'Other'];

function toLocalDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function InterviewForm({ interview, applications, onSave, onCancel, saving = false, error = '' }) {
  const [values, setValues] = useState(() => ({
    applicationId: interview?.application?._id || interview?.application || '',
    scheduledAt: toLocalDateTime(interview?.scheduledAt),
    type: interview?.type || 'Video Call',
    notes: interview?.notes || '',
  }));

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const scheduledAt = new Date(values.scheduledAt);
    if (Number.isNaN(scheduledAt.getTime())) return;
    onSave({ ...values, scheduledAt: scheduledAt.toISOString() });
  }

  return (
    <div className="dialog-backdrop">
      <section className="application-dialog interview-form-dialog" role="dialog" aria-modal="true" aria-labelledby="interview-form-title">
        <div className="dialog-heading">
          <div>
            <span className="section-kicker">MAKE TIME FOR WHAT'S NEXT</span>
            <h2 id="interview-form-title">{interview ? 'Edit interview' : 'Schedule an interview'}</h2>
            <p>Connect the meeting to one of your applications.</p>
          </div>
          <button type="button" className="quiet-icon-button" aria-label="Close form" onClick={onCancel}><Icon name="close" /></button>
        </div>
        <form className="application-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="form-field form-field--full">
              <span>Job application <i>*</i></span>
              <select autoFocus required name="applicationId" value={values.applicationId} onChange={updateField}>
                <option value="">Select an application</option>
                {applications.map((application) => (
                  <option key={application._id} value={application._id}>
                    {application.companyName} · {application.jobTitle}
                  </option>
                ))}
              </select>
              {applications.length === 0 && <small className="form-hint">Add an application before scheduling an interview.</small>}
            </label>
            <label className="form-field">
              <span>Date and time <i>*</i></span>
              <input required type="datetime-local" name="scheduledAt" value={values.scheduledAt} onChange={updateField} />
            </label>
            <label className="form-field">
              <span>Interview type <i>*</i></span>
              <select required name="type" value={values.type} onChange={updateField}>
                {interviewTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="form-field form-field--full">
              <span>Notes</span>
              <textarea rows="3" maxLength="5000" name="notes" value={values.notes} onChange={updateField} placeholder="Add a meeting link, interviewer name, or preparation notes…" />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button type="button" className="secondary-button" onClick={onCancel} disabled={saving}>Cancel</button>
            <button type="submit" className="primary-button" disabled={saving || applications.length === 0}>{saving ? 'Saving…' : interview ? 'Save changes' : 'Schedule interview'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default InterviewForm;
