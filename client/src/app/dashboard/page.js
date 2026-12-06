
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { api, getToken } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const user = session?.user;
  const role = user?.role || 'student';

  const [tab, setTab] = useState('overview');
  const [data, setData] = useState([]);
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    title: '',
    subject: 'Mathematics',
    classLevel: 'HSC',
    mode: 'Online',
    location: '',
    monthlyFee: '',
    daysPerWeek: '4',
    description: '',
    bannerImage: ''
  });

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    bio: '',
    image: ''
  });

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        phone: user.phone || '',
        bio: user.bio || '',
        image: user.image || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/sign-in');
    }
  }, [isPending, session, router]);

  async function load(which = tab) {
    try {
      if (role === 'student') {
        setData(await api('/applications/mine'));
      } else if (role === 'tutor') {
        if (which === 'applicants') {
          setData(await api('/applications/tutor'));
        } else if (which === 'my-tuitions') {
          setData(await api('/tuitions/manage/mine'));
        }
      } else if (role === 'admin') {
        if (which === 'users') {
          setData(await api('/admin/users'));
        } else if (which === 'tuitions') {
          setData(await api('/admin/tuitions'));
        } else if (which === 'payments') {
          setData(await api('/admin/payments'));
        } else {
          setStats(await api('/admin/overview'));
        }
      }
    } catch (e) {
      toast.error(e.message);
    }
  }

  useEffect(() => {
    if (session) load(tab);
  }, [session, tab]);

  async function createTuition(e) {
    e.preventDefault();
    setBusy(true);

    try {
      await api('/tuitions', {
        method: 'POST',
        body: form
      });

      toast.success('Tuition submitted for admin approval');

      setForm({
        ...form,
        title: '',
        monthlyFee: '',
        description: ''
      });

      setTab('my-tuitions');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function status(id, statusValue) {
    try {
      await api(`/applications/${id}/status`, {
        method: 'PATCH',
        body: { status: statusValue }
      });

      toast.success(`Application ${statusValue}`);
      load('applicants');
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function approval(id, approvalStatus) {
    try {
      await api(`/admin/tuitions/${id}`, {
        method: 'PATCH',
        body: { approvalStatus }
      });

      toast.success(`Tuition ${approvalStatus}`);
      load('tuitions');
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function uploadImage(file) {
    if (!file) return;

    const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!key) {
      return toast.error(
        'Add NEXT_PUBLIC_IMGBB_API_KEY to client .env.local'
      );
    }

    const body = new FormData();
    body.append('image', file);

    try {
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${key}`,
        {
          method: 'POST',
          body
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error('Image upload failed');
      }

      setProfile((p) => ({
        ...p,
        image: result.data.url
      }));

      toast.success('Image uploaded');
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function uploadTuitionImage(file) {
    if (!file) return;

    const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!key) {
      return toast.error(
        'Add NEXT_PUBLIC_IMGBB_API_KEY to client .env.local'
      );
    }

    const body = new FormData();
    body.append('image', file);

    try {
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${key}`,
        {
          method: 'POST',
          body
        }
      );

      const result = await response.json();

      if (!result.success) {
        throw new Error('Image upload failed');
      }

      setForm((f) => ({
        ...f,
        bannerImage: result.data.url
      }));

      toast.success('Tuition banner uploaded');
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function saveProfile(e) {
    e.preventDefault();

    const { error } = await authClient.updateUser({
      name: profile.name,
      phone: profile.phone,
      bio: profile.bio,
      image: profile.image
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Profile updated');
    }
  }

  async function stripeUpgrade() {
    try {
      const token = await getToken();

      const response = await fetch(`${API}/payments/checkout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      window.location.href = result.url;
    } catch (e) {
      toast.error(e.message);
    }
  }

  const tabs =
    role === 'student'
      ? [
          ['overview', 'Overview'],
          ['applications', 'My Applications'],
          ['profile', 'Update Profile']
        ]
      : role === 'tutor'
        ? [
            ['overview', 'Overview'],
            ['post', 'Post a Tuition'],
            ['my-tuitions', 'My Tuitions'],
            ['applicants', 'Applicants'],
            ['profile', 'Update Profile']
          ]
        : [
            ['overview', 'Overview'],
            ['users', 'User Management'],
            ['tuitions', 'Tuition Approval'],
            ['payments', 'Transactions'],
            ['profile', 'Update Profile']
          ];

  if (isPending || !session) {
    return (
      <main className="section container">
        Loading your dashboard...
      </main>
    );
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div style={{ fontWeight: 800, padding: '8px 13px 15px' }}>
          MY WORKSPACE <span className="tag">{role}</span>
        </div>

        {tabs.map(([id, label]) => (
          <button
            key={id}
            className={`side-link ${tab === id ? 'active' : ''}`}
            style={{
              width: '100%',
              textAlign: 'left',
              border: 0,
              background: tab === id ? '#e8f4f1' : 'transparent',
              cursor: 'pointer'
            }}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}

        <Link href="/tuitions" className="side-link">
          Browse Tuitions
        </Link>
      </aside>

      <main className="dash-main">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 15,
            flexWrap: 'wrap'
          }}
        >
          <div>
            <span className="eyebrow">{role} dashboard</span>
            <h1 style={{ fontSize: 30, margin: '7px 0' }}>
              Hello, {user.name || 'there'}
            </h1>
            <p className="muted" style={{ marginTop: 0 }}>
              Manage your MentorLage activity from one place.
            </p>
          </div>

          <span className="tag">{user.plan || 'free'} plan</span>
        </div>

        {tab === 'overview' && (
          <>
            {role === 'admin' ? (
              <>
                <div className="grid3" style={{ marginTop: 24 }}>
                  {[
                    ['Total users', stats?.users],
                    ['Tutors', stats?.tutors],
                    ['Students', stats?.students],
                    ['Pending approval', stats?.pending],
                    ['Approved tuitions', stats?.approved],
                    ['Revenue', `৳${stats?.revenue || 0}`]
                  ].map(([key, value]) => (
                    <div className="card" key={key}>
                      <p className="muted">{key}</p>
                      <strong style={{ fontSize: 27 }}>
                        {value ?? '—'}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="card" style={{ marginTop: 22 }}>
                  <h3>Administration</h3>
                  <p className="muted">
                    Review tutor listings, manage registered users and
                    inspect subscription transactions.
                  </p>
                  <button
                    className="btn"
                    onClick={() => setTab('tuitions')}
                  >
                    Review tuition posts
                  </button>
                </div>
              </>
            ) : (
              <div className="grid2" style={{ marginTop: 24 }}>
                <div className="card">
                  <h3>
                    {role === 'student'
                      ? 'Track your applications'
                      : 'Share your expertise'}
                  </h3>

                  <p className="muted">
                    {role === 'student'
                      ? 'Review application statuses and keep your learning plans organized.'
                      : 'Post tuition opportunities and manage student applications.'}
                  </p>

                  <button
                    className="btn"
                    onClick={() =>
                      setTab(
                        role === 'student'
                          ? 'applications'
                          : 'post'
                      )
                    }
                  >
                    {role === 'student'
                      ? 'View applications'
                      : 'Post a tuition'}
                  </button>
                </div>

                <div className="card">
                  <h3>Upgrade your plan</h3>
                  <p className="muted">
                    Explore the Pro plan and its additional platform benefits.
                  </p>
                  <button
                    className="btn btn-outline"
                    onClick={stripeUpgrade}
                  >
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'post' && (
          <div
            className="card"
            style={{ maxWidth: 760, marginTop: 22 }}
          >
            <h2>Post a tuition</h2>
            <p className="muted">
              New tuition posts are reviewed by an administrator before
              publishing.
            </p>

            <form onSubmit={createTuition}>
              <div className="grid2">
                <div className="field">
                  <label>Tuition title</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label>Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                  >
                    {[
                      'Mathematics',
                      'Physics',
                      'Chemistry',
                      'Biology',
                      'English',
                      'ICT',
                      'Bangla'
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Class level</label>
                  <select
                    value={form.classLevel}
                    onChange={(e) =>
                      setForm({ ...form, classLevel: e.target.value })
                    }
                  >
                    {[
                      'Class 6',
                      'Class 7',
                      'Class 8',
                      'Class 9',
                      'Class 10',
                      'HSC',
                      'IELTS',
                      'Admission'
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Mode</label>
                  <select
                    value={form.mode}
                    onChange={(e) =>
                      setForm({ ...form, mode: e.target.value })
                    }
                  >
                    <option>Online</option>
                    <option>Offline</option>
                  </select>
                </div>

                <div className="field">
                  <label>Location</label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="City or area"
                  />
                </div>

                <div className="field">
                  <label>Monthly fee (৳)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.monthlyFee}
                    onChange={(e) =>
                      setForm({ ...form, monthlyFee: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label>Days per week</label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={form.daysPerWeek}
                    onChange={(e) =>
                      setForm({ ...form, daysPerWeek: e.target.value })
                    }
                  />
                </div>

                <div className="field">
                  <label>Tuition banner image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      uploadTuitionImage(e.target.files?.[0])
                    }
                  />
                  {form.bannerImage && (
                    <small className="muted">
                      Image uploaded successfully
                    </small>
                  )}
                </div>
              </div>

              <div className="field">
                <label>Description</label>
                <textarea
                  rows="5"
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <button className="btn" disabled={busy}>
                {busy ? 'Submitting...' : 'Submit for approval'}
              </button>
            </form>
          </div>
        )}

        {tab === 'profile' && (
          <div
            className="card"
            style={{ maxWidth: 650, marginTop: 22 }}
          >
            <h2>Update profile</h2>

            <form onSubmit={saveProfile}>
              <div className="field">
                <label>Profile photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadImage(e.target.files?.[0])
                  }
                />

                {profile.image && (
                  <img
                    src={profile.image}
                    alt="Profile"
                    style={{
                      width: 80,
                      height: 80,
                      objectFit: 'cover',
                      borderRadius: '50%'
                    }}
                  />
                )}
              </div>

              <div className="field">
                <label>Full name</label>
                <input
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label>Phone</label>
                <input
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label>Bio</label>
                <textarea
                  rows="4"
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                />
              </div>

              <button className="btn">Save profile</button>
            </form>
          </div>
        )}

        {[
          'applications',
          'my-tuitions',
          'applicants',
          'users',
          'tuitions',
          'payments'
        ].includes(tab) && (
          <div className="card" style={{ marginTop: 22 }}>
            <h2>{tabs.find((item) => item[0] === tab)?.[1]}</h2>

            {!data.length ? (
              <p className="muted">No records to display yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      {tab === 'applications' ? (
                        <>
                          <th>Tuition</th>
                          <th>Tutor</th>
                          <th>Fee</th>
                          <th>Status</th>
                        </>
                      ) : tab === 'applicants' ? (
                        <>
                          <th>Student</th>
                          <th>Tuition</th>
                          <th>Contact</th>
                          <th>Status</th>
                          <th>Action</th>
                        </>
                      ) : tab === 'my-tuitions' ? (
                        <>
                          <th>Title</th>
                          <th>Subject</th>
                          <th>Fee</th>
                          <th>Approval</th>
                          <th>Active</th>
                        </>
                      ) : tab === 'users' ? (
                        <>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                        </>
                      ) : tab === 'payments' ? (
                        <>
                          <th>Email</th>
                          <th>Amount</th>
                          <th>Plan</th>
                          <th>Status</th>
                        </>
                      ) : (
                        <>
                          <th>Title</th>
                          <th>Tutor</th>
                          <th>Subject</th>
                          <th>Fee</th>
                          <th>Status</th>
                          <th>Action</th>
                        </>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {data.map((item, index) => (
                      <tr key={item._id || item.id || index}>
                        {tab === 'applications' ? (
                          <>
                            <td>{item.tuitionTitle}</td>
                            <td>{item.tutorEmail}</td>
                            <td>৳{item.monthlyFee || '—'}</td>
                            <td>
                              <span className="tag">{item.status}</span>
                            </td>
                          </>
                        ) : tab === 'applicants' ? (
                          <>
                            <td>{item.studentName}</td>
                            <td>{item.tuitionTitle}</td>
                            <td>
                              {item.studentEmail}
                              <br />
                              {item.phone}
                            </td>
                            <td>{item.status}</td>
                            <td>
                              {item.status === 'pending' && (
                                <>
                                  <button
                                    className="btn"
                                    onClick={() =>
                                      status(item._id, 'accepted')
                                    }
                                  >
                                    Accept
                                  </button>{' '}
                                  <button
                                    className="btn btn-outline"
                                    onClick={() =>
                                      status(item._id, 'rejected')
                                    }
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </td>
                          </>
                        ) : tab === 'my-tuitions' ? (
                          <>
                            <td>{item.title}</td>
                            <td>{item.subject}</td>
                            <td>৳{item.monthlyFee}</td>
                            <td>{item.approvalStatus}</td>
                            <td>{item.isActive ? 'Yes' : 'No'}</td>
                          </>
                        ) : tab === 'users' ? (
                          <>
                            <td>{item.name}</td>
                            <td>{item.email}</td>
                            <td>{item.role}</td>
                          </>
                        ) : tab === 'payments' ? (
                          <>
                            <td>{item.email}</td>
                            <td>৳{item.amount}</td>
                            <td>{item.plan}</td>
                            <td>{item.status}</td>
                          </>
                        ) : (
                          <>
                            <td>{item.title}</td>
                            <td>{item.tutorEmail}</td>
                            <td>{item.subject}</td>
                            <td>৳{item.monthlyFee}</td>
                            <td>{item.approvalStatus}</td>
                            <td>
                              {item.approvalStatus !== 'approved' && (
                                <button
                                  className="btn"
                                  onClick={() =>
                                    approval(item._id, 'approved')
                                  }
                                >
                                  Approve
                                </button>
                              )}{' '}
                              {item.approvalStatus !== 'rejected' && (
                                <button
                                  className="btn btn-outline"
                                  onClick={() =>
                                    approval(item._id, 'rejected')
                                  }
                                >
                                  Reject
                                </button>
                              )}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
