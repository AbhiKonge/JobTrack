import Icon from './Icon.jsx';

function DeleteConfirmation({ application, interview, onCancel, onConfirm, deleting = false }) {
  const isInterview = Boolean(interview);
  const companyName = isInterview ? interview.application?.companyName : application.companyName;
  const jobTitle = isInterview ? interview.application?.jobTitle : application.jobTitle;
  return (
    <div className="dialog-backdrop">
      <section className="application-dialog confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-application-title" aria-describedby="delete-application-description">
        <span className="confirmation-icon"><Icon name="close" size={21} /></span>
        <h2 id="delete-application-title">Delete this {isInterview ? 'interview' : 'application'}?</h2>
        <p id="delete-application-description">
          This will permanently remove the {isInterview ? 'interview schedule' : 'application'} for <strong>{companyName}</strong>{jobTitle ? <> · <strong>{jobTitle}</strong></> : null}.
        </p>
        <div className="dialog-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={deleting}>Keep {isInterview ? 'interview' : 'application'}</button>
          <button type="button" className="danger-button" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : `Delete ${isInterview ? 'interview' : 'application'}`}</button>
        </div>
      </section>
    </div>
  );
}

export default DeleteConfirmation;
