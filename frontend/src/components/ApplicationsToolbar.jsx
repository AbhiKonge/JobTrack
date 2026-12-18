import Icon from './Icon.jsx';

const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
const sortOptions = [
  { value: 'applicationDate:desc', label: 'Newest applied' },
  { value: 'applicationDate:asc', label: 'Oldest applied' },
  { value: 'companyName:asc', label: 'Company A–Z' },
  { value: 'companyName:desc', label: 'Company Z–A' },
  { value: 'jobTitle:asc', label: 'Position A–Z' },
  { value: 'jobTitle:desc', label: 'Position Z–A' },
];

function ApplicationsToolbar({ status, onStatusChange, sort, onSortChange }) {
  return (
    <div className="applications-toolbar">
      <label className="toolbar-select">
        <span className="visually-hidden">Filter by status</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <Icon name="down" size={15} />
      </label>
      <label className="toolbar-select toolbar-sort">
        <span className="visually-hidden">Sort applications</span>
        <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
          {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <Icon name="down" size={15} />
      </label>
    </div>
  );
}

export default ApplicationsToolbar;
