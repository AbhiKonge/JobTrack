import Icon from './Icon.jsx';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function formatDate(value) {
  if (!value) return 'Not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not provided' : dateFormatter.format(date);
}

function formatSalary(application) {
  const { salaryMin, salaryMax } = application;
  if (salaryMin == null && salaryMax == null) return 'Not provided';
  const format = (amount) => new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 0,
  }).format(amount);
  if (salaryMin != null && salaryMax != null) return `${format(salaryMin)} – ${format(salaryMax)}`;
  return salaryMin != null ? `From ${format(salaryMin)}` : `Up to ${format(salaryMax)}`;
}

function Detail({ label, children, full = false }) {
  return <div className={`application-detail ${full ? 'application-detail--full' : ''}`}><dt>{label}</dt><dd>{children || 'Not provided'}</dd></div>;
}

function ApplicationDetails({ application, onClose, onEdit }) {
  return (
    <div className="dialog-backdrop">
      <section className="application-dialog application-details-dialog" role="dialog" aria-modal="true" aria-labelledby="application-details-title">
        <div className="dialog-heading">
          <div className="details-company-heading">
            <span className="company-mark">{application.companyName?.slice(0, 1).toUpperCase() || '?'}</span>
            <div><span className="section-kicker">APPLICATION DETAILS</span><h2 id="application-details-title">{application.jobTitle}</h2><p>{application.companyName}</p></div>
          </div>
          <button type="button" className="quiet-icon-button" aria-label="Close details" onClick={onClose}><Icon name="close" /></button>
        </div>
        <dl className="application-details-grid">
          <Detail label="Status"><span className={`status-badge status-badge--${application.status?.toLowerCase()}`}><i />{application.status}</span></Detail>
          <Detail label="Application date">{formatDate(application.applicationDate)}</Detail>
          <Detail label="Location">{application.location}</Detail>
          <Detail label="Employment type">{application.employmentType}</Detail>
          <Detail label="Salary range">{formatSalary(application)}</Detail>
          <Detail label="Job application URL">
            {application.applicationUrl
              ? <a href={application.applicationUrl} target="_blank" rel="noreferrer">{application.applicationUrl}</a>
              : 'Not provided'}
          </Detail>
          <Detail label="Job description" full>{application.jobDescription}</Detail>
          <Detail label="Notes" full>{application.notes}</Detail>
        </dl>
        <div className="dialog-actions">
          <button type="button" className="secondary-button" onClick={onClose}>Close</button>
          <button type="button" className="primary-button" onClick={() => onEdit(application)}><Icon name="edit" size={16} /> Edit application</button>
        </div>
      </section>
    </div>
  );
}

export default ApplicationDetails;
