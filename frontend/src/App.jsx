import { useEffect, useState } from 'react';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import ApplicationsTable from './components/ApplicationsTable.jsx';
import ApplicationDetails from './components/ApplicationDetails.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import Sidebar from './components/Sidebar.jsx';
import StatCard from './components/StatCard.jsx';
import StatusDistribution from './components/StatusDistribution.jsx';
import Topbar from './components/Topbar.jsx';
import UpcomingInterviews from './components/UpcomingInterviews.jsx';
import applicationsApi from './services/applicationsApi.js';
import { getApplicationStats, getStatusDistribution, recentActivity, upcomingInterviews } from './data/dashboardData.js';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [summaryError, setSummaryError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('applicationDate:desc');
  const [reloadKey, setReloadKey] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let current = true;
    setSummaryError('');
    applicationsApi
      .list({ sortBy: 'applicationDate', sortOrder: 'desc' })
      .then((records) => {
        if (current) setAllApplications(records);
      })
      .catch((error) => {
        if (current) setSummaryError(error.message);
      });

    return () => { current = false; };
  }, [reloadKey]);

  useEffect(() => {
    let current = true;
    const [sortBy, sortOrder] = sort.split(':');
    setLoading(true);
    setLoadError('');

    applicationsApi
      .list({ search, status, sortBy, sortOrder })
      .then((records) => {
        if (current) setApplications(records);
      })
      .catch((error) => {
        if (current) setLoadError(error.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => { current = false; };
  }, [search, status, sort, reloadKey]);

  function openCreateForm() {
    setFormError('');
    setActivePage('Add Application');
    setDialog({ type: 'form', application: null });
  }

  function openEditForm(application) {
    setFormError('');
    setActivePage('Dashboard');
    setDialog({ type: 'form', application });
  }

  function closeDialog() {
    setDialog(null);
    setFormError('');
    if (activePage === 'Add Application') setActivePage('Dashboard');
  }

  function navigate(page) {
    setActivePage(page);
    if (page === 'Add Application') {
      openCreateForm();
    } else if (page === 'My Applications') {
      document.getElementById('applications-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function saveApplication(values) {
    setSaving(true);
    setFormError('');
    try {
      if (dialog.application) {
        await applicationsApi.update(dialog.application._id, values);
        setNotice('Application updated.');
      } else {
        await applicationsApi.create(values);
        setNotice('Application added.');
      }
      closeDialog();
      setReloadKey((key) => key + 1);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication() {
    setDeleting(true);
    setActionError('');
    try {
      await applicationsApi.remove(dialog.application._id);
      setDialog(null);
      setNotice('Application deleted.');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(error.message);
      setDialog(null);
    } finally {
      setDeleting(false);
    }
  }

  const applicationStats = getApplicationStats(allApplications);
  const statusDistribution = getStatusDistribution(allApplications);

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={navigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="main-content">
        <Topbar onMenuClick={() => setSidebarOpen(true)} searchValue={searchInput} onSearch={setSearchInput} />
        <div className="dashboard-content">
          <section className="dashboard-intro">
            <div><span className="section-kicker">YOUR OVERVIEW</span><h2>Here’s your job search at a glance</h2><p>Keep your momentum going. You’re making great progress!</p></div>
            <button type="button" className="primary-button" onClick={openCreateForm}><span>+</span> Add application</button>
          </section>

          {notice && <div className="dashboard-notice" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button></div>}
          {actionError && <div className="dashboard-action-error" role="alert"><span>{actionError}</span><button type="button" aria-label="Dismiss error" onClick={() => setActionError('')}>×</button></div>}
          {summaryError && !loadError && <div className="dashboard-action-error" role="alert">{summaryError}</div>}

          <section className="stats-grid" aria-label="Application statistics">
            {applicationStats.map((stat) => <StatCard key={stat.label} stat={stat} />)}
          </section>

          <div className="main-grid">
            <ApplicationsTable
              applications={applications}
              loading={loading}
              error={loadError}
              onRetry={() => setReloadKey((key) => key + 1)}
              status={status}
              search={search}
              onStatusChange={setStatus}
              sort={sort}
              onSortChange={setSort}
              onView={(application) => setDialog({ type: 'details', application })}
              onEdit={openEditForm}
              onDelete={(application) => { setActionError(''); setDialog({ type: 'delete', application }); }}
            />
            <StatusDistribution distribution={statusDistribution} />
            <ActivityTimeline activity={recentActivity} />
            <UpcomingInterviews interviews={upcomingInterviews} />
          </div>
          <footer className="dashboard-footer"><span>Made for your next big opportunity.</span><span>© 2024 JobTrack</span></footer>
        </div>
      </main>

      {dialog?.type === 'form' && (
        <ApplicationForm
          key={dialog.application?._id || 'new-application'}
          application={dialog.application}
          onSave={saveApplication}
          onCancel={closeDialog}
          saving={saving}
          error={formError}
        />
      )}
      {dialog?.type === 'details' && (
        <ApplicationDetails
          application={dialog.application}
          onClose={closeDialog}
          onEdit={openEditForm}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteConfirmation
          application={dialog.application}
          onCancel={closeDialog}
          onConfirm={deleteApplication}
          deleting={deleting}
        />
      )}
    </div>
  );
}

export default App;
