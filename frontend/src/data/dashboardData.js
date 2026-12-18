const statusOptions = [
  { label: 'Applied', icon: 'send', tone: 'violet', color: 'var(--blue-600)' },
  { label: 'Interview', icon: 'calendar', tone: 'amber', color: 'var(--amber-500)' },
  { label: 'Offer', icon: 'sparkles', tone: 'green', color: 'var(--green-500)' },
  { label: 'Rejected', icon: 'close', tone: 'rose', color: 'var(--rose-500)' },
];

export function getApplicationStats(applications) {
  const countFor = (status) => applications.filter((application) => application.status === status).length;
  return [
    { label: 'Total applications', value: String(applications.length), change: 'LIVE', note: 'in your tracker', icon: 'briefcase', tone: 'blue' },
    ...statusOptions.map((status) => ({
      label: status.label === 'Interview' ? 'Interviews' : status.label === 'Offer' ? 'Offers' : status.label,
      value: String(countFor(status.label)),
      change: 'LIVE',
      note: 'in your tracker',
      icon: status.icon,
      tone: status.tone,
    })),
  ];
}

export function getStatusDistribution(applications) {
  return statusOptions.map((status) => ({
    label: status.label === 'Offer' ? 'Offers' : status.label,
    value: applications.filter((application) => application.status === status.label).length,
    color: status.color,
  }));
}

export const recentActivity = [
  { title: 'Interview scheduled', detail: 'Product Designer at Linear', time: '2 hours ago', icon: 'calendar', tone: 'amber' },
  { title: 'Application viewed', detail: 'Frontend Engineer at Vercel', time: 'Yesterday', icon: 'eye', tone: 'blue' },
  { title: 'New application added', detail: 'UX Engineer at Stripe', time: '2 days ago', icon: 'send', tone: 'violet' },
];

export const upcomingInterviews = [
  { company: 'Linear', mark: 'L', color: 'linear', role: 'Product Designer', date: 'Tomorrow', time: '10:30 AM', type: 'Video call' },
  { company: 'Notion', mark: 'N', color: 'notion', role: 'Product Designer', date: 'Mon, Dec 21', time: '2:00 PM', type: 'Recruiter screen' },
];
