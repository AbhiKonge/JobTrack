import { useEffect, useState, useRef } from 'react';
import ActivityPage from './components/ActivityPage.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import ApplicationsTable from './components/ApplicationsTable.jsx';
import ApplicationDetails from './components/ApplicationDetails.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import InterviewCalendar from './components/InterviewCalendar.jsx';
import InterviewForm from './components/InterviewForm.jsx';
import Sidebar from './components/Sidebar.jsx';
import StatCard from './components/StatCard.jsx';
import StatusDistribution from './components/StatusDistribution.jsx';
import Topbar from './components/Topbar.jsx';
import UpcomingInterviews from './components/UpcomingInterviews.jsx';
import activityApi from './services/activityApi.js';
import applicationsApi from './services/applicationsApi.js';
import interviewsApi from './services/interviewsApi.js';
import { useAuth } from './auth/AuthContext.jsx';
import { getApplicationStats, getStatusDistribution } from './data/dashboardData.js';

function App() {
  const { user, logout } = useAuth();


  useEffect(() => {
  setApplications([]);
  setAllApplications([]);
  setInterviews([]);
  setActivity([]);
  setActivityPage(1);
  setDialog(null);
  setNotice('');
  setLoadError('');
  setSummaryError('');
  setActivityError('');
  setInterviewError('');
  setReloadKey((key) => key + 1);
  setActivityReloadKey((key) => key + 1);
  setInterviewReloadKey((key) => key + 1);
}, [user?.id]);


  const [activePage, setActivePage] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [interviewLoading, setInterviewLoading] = useState(true);
  const [interviewError, setInterviewError] = useState('');
  const [interviewReloadKey, setInterviewReloadKey] = useState(0);
  const [interviewFormError, setInterviewFormError] = useState('');
  const [interviewSaving, setInterviewSaving] = useState(false);
  const [interviewDeleting, setInterviewDeleting] = useState(false);
  const [interviewActionError, setInterviewActionError] = useState('');
  const [activity, setActivity] = useState([]);
  const [activityPagination, setActivityPagination] = useState({ page: 1, limit: 5, total: 0, totalPages: 0 });
  const [activityPage, setActivityPage] = useState(1);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');
  const [activityReloadKey, setActivityReloadKey] = useState(0);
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

  const previousUserId = useRef(user?.id);

useEffect(() => {
  if (previousUserId.current === user?.id) {
    return;
  }

  previousUserId.current = user?.id;

  setApplications([]);
  setAllApplications([]);
  setInterviews([]);
  setActivity([]);
  setActivityPage(1);
  setDialog(null);
  setNotice('');
  setLoadError('');
  setSummaryError('');
  setActivityError('');
  setInterviewError('');
  setReloadKey((key) => key + 1);
  setActivityReloadKey((key) => key + 1);
  setInterviewReloadKey((key) => key + 1);
}, [user?.id]);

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
        if (current) {
          setAllApplications([]);
          setSummaryError(error.message);
        }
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
        if (current) {
          setApplications([]);
          setLoadError(error.message);
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => { current = false; };
  }, [search, status, sort, reloadKey]);

  useEffect(() => {
    let current = true;
    const page = activePage === 'Activity' ? activityPage : 1;
    const limit = activePage === 'Activity' ? 20 : 5;
    setActivityLoading(true);
    setActivityError('');

    activityApi
      .list({ page, limit })
      .then(({ activities, pagination }) => {
        if (current) {
          setActivity(activities);
          setActivityPagination(pagination);
        }
      })
      .catch((error) => {
        if (current) {
          setActivity([]);
          setActivityPagination({
            page: 1,
            limit,
            total: 0,
            totalPages: 0,
          });
          setActivityError(error.message);
        }
      })
      .finally(() => {
        if (current) setActivityLoading(false);
      });

    return () => { current = false; };
  }, [activePage, activityPage, activityReloadKey, reloadKey]);

  useEffect(() => {
    let current = true;
    setInterviewLoading(true);
    setInterviewError('');
    interviewsApi
      .list(activePage === 'Calendar' ? {} : { upcoming: 'true' })
      .then((records) => {
        if (current) setInterviews(records);
      })
      .catch((error) => {
        if (current) {
          setInterviews([]);
          setInterviewError(error.message);
        }
      })
      .finally(() => {
        if (current) setInterviewLoading(false);
      });
    return () => { current = false; };
  }, [activePage, interviewReloadKey, reloadKey]);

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
    setInterviewFormError('');
    if (activePage === 'Add Application') setActivePage('Dashboard');
  }

  function openInterviewForm(interview = null) {
    setInterviewFormError('');
    setDialog({ type: 'interviewForm', interview });
  }

  function navigate(page) {
    setActivePage(page);
    if (page === 'Activity') {
      setActivityPage(1);
    } else if (page === 'Add Application') {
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

  async function saveInterview(values) {
    setInterviewSaving(true);
    setInterviewFormError('');
    try {
      if (dialog.interview) {
        await interviewsApi.update(dialog.interview._id, values);
        setNotice('Interview updated.');
      } else {
        await interviewsApi.create(values);
        setNotice('Interview scheduled.');
      }
      setDialog(null);
      setInterviewReloadKey((key) => key + 1);
    } catch (error) {
      setInterviewFormError(error.message);
    } finally {
      setInterviewSaving(false);
    }
  }

  async function deleteInterview() {
    setInterviewDeleting(true);
    setInterviewActionError('');
    try {
      await interviewsApi.remove(dialog.interview._id);
      setDialog(null);
      setNotice('Interview deleted.');
      setInterviewReloadKey((key) => key + 1);
    } catch (error) {
      setInterviewActionError(error.message);
      setDialog(null);
    } finally {
      setInterviewDeleting(false);
    }
  }

  const applicationStats = getApplicationStats(allApplications);
  const statusDistribution = getStatusDistribution(allApplications);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage === 'Activity' ? 'Dashboard' : activePage}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        applicationCount={allApplications.length}
      />
      <main className="main-content">
        <Topbar
  onMenuClick={() => setSidebarOpen(true)}
  searchValue={searchInput}
  onSearch={setSearchInput}
  user={user}
  onLogout={logout}
/>
        <div className="dashboard-content">
          {activePage === 'Activity' ? (
            <ActivityPage
              activity={activity}
              pagination={activityPagination}
              page={activityPage}
              loading={activityLoading}
              error={activityError}
              onRetry={() => setActivityReloadKey((key) => key + 1)}
              onPageChange={setActivityPage}
              onBack={() => navigate('Dashboard')}
            />
          ) : activePage === 'Calendar' ? (
            <InterviewCalendar
              interviews={interviews}
              loading={interviewLoading}
              error={interviewError}
              onRetry={() => setInterviewReloadKey((key) => key + 1)}
              onSchedule={() => openInterviewForm()}
              onEdit={openInterviewForm}
              onDelete={(interview) => { setInterviewActionError(''); setDialog({ type: 'interviewDelete', interview }); }}
              onBack={() => navigate('Dashboard')}
            />
          ) : (
            <>
          <section className="dashboard-intro">
            <div><span className="section-kicker">YOUR OVERVIEW</span><h2>Here’s your job search at a glance</h2><p>Keep your momentum going. You’re making great progress!</p></div>
            <button type="button" className="primary-button" onClick={openCreateForm}><span>+</span> Add application</button>
          </section>

          {notice && <div className="dashboard-notice" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button></div>}
          {actionError && <div className="dashboard-action-error" role="alert"><span>{actionError}</span><button type="button" aria-label="Dismiss error" onClick={() => setActionError('')}>×</button></div>}
          {interviewActionError && <div className="dashboard-action-error" role="alert"><span>{interviewActionError}</span><button type="button" aria-label="Dismiss interview error" onClick={() => setInterviewActionError('')}>×</button></div>}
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
            <ActivityTimeline
              activity={activity}
              loading={activityLoading}
              error={activityError}
              onRetry={() => setActivityReloadKey((key) => key + 1)}
              onSeeAll={() => navigate('Activity')}
            />
            <UpcomingInterviews
              interviews={interviews}
              loading={interviewLoading}
              error={interviewError}
              onRetry={() => setInterviewReloadKey((key) => key + 1)}
              onSchedule={() => openInterviewForm()}
              onEdit={openInterviewForm}
              onDelete={(interview) => { setInterviewActionError(''); setDialog({ type: 'interviewDelete', interview }); }}
              onOpenCalendar={() => navigate('Calendar')}
            />
          </div>
          <footer className="dashboard-footer"><span>Made for your next big opportunity.</span><span>© 2024 JobTrack</span></footer>
            </>
          )}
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
      {dialog?.type === 'interviewForm' && (
        <InterviewForm
          key={dialog.interview?._id || 'new-interview'}
          interview={dialog.interview}
          applications={allApplications}
          onSave={saveInterview}
          onCancel={closeDialog}
          saving={interviewSaving}
          error={interviewFormError}
        />
      )}
      {dialog?.type === 'interviewDelete' && (
        <DeleteConfirmation
          interview={dialog.interview}
          onCancel={closeDialog}
          onConfirm={deleteInterview}
          deleting={interviewDeleting}
        />
      )}
    </div>
  );
}

export default App;
