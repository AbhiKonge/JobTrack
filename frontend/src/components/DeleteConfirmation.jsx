import Icon from './Icon.jsx';

function DeleteConfirmation({ application, onCancel, onConfirm, deleting = false }) {
  return (
    <div className="dialog-backdrop">
      <section className="application-dialog confirmation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-application-title" aria-describedby="delete-application-description">
        <span className="confirmation-icon"><Icon name="close" size={21} /></span>
        <h2 id="delete-application-title">Delete this application?</h2>
        <p id="delete-application-description">
          This will permanently remove the <strong>{application.companyName}</strong> application for <strong>{application.jobTitle}</strong>.
        </p>
        <div className="dialog-actions">
          <button type="button" className="secondary-button" onClick={onCancel} disabled={deleting}>Keep application</button>
          <button type="button" className="danger-button" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete application'}</button>
        </div>
      </section>
    </div>
  );
}

export default DeleteConfirmation;
