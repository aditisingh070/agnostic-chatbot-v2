import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI, faqAPI, noticeAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import styles from './AdminDashboard.module.css';

const CHART_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const CATEGORIES = ['fees', 'exams', 'scholarships', 'timetable', 'admissions', 'general', 'admin'];

/* ─────────────────────────────────────────
   OVERVIEW PAGE
───────────────────────────────────────── */
function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI
      .getStats()
      .then((res) => setStats(res.data))
      .catch(() => toast.error('Failed to load dashboard stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Loading dashboard...</div>;
  if (!stats) return <div className={styles.loading}>Failed to load stats.</div>;

  const statCards = [
    { label: 'Total Conversations', value: stats.totalConversations, color: '#4f46e5', icon: '💬' },
    { label: "Today's Chats", value: stats.todayConversations, color: '#10b981', icon: '📅' },
    { label: 'Pending Queries', value: stats.unresolvedCount, color: '#f59e0b', icon: '⚠️' },
    { label: 'Total FAQs', value: stats.totalFAQs, color: '#06b6d4', icon: '❓' },
    { label: 'Avg Rating', value: `${stats.averageRating} / 5`, color: '#8b5cf6', icon: '⭐' },
    { label: 'Escalated', value: stats.escalatedCount, color: '#ef4444', icon: '🔴' },
  ];

  return (
    <div className={styles.overview}>
      <div className={styles.pageHeader}>
        <h2>Dashboard Overview</h2>
        <p>Real-time analytics for your campus chatbot</p>
      </div>

      <div className={styles.statsGrid}>
        {statCards.map((s) => (
          <div key={s.label} className={styles.statCard} style={{ borderTopColor: s.color }}>
            <div className={styles.statIcon}>{s.icon}</div>
            <div className={styles.statValue} style={{ color: s.color }}>
              {s.value}
            </div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h3>Daily Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.dailyActivity} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Conversations" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h3>Intent Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={stats.intentDistribution}
                dataKey="count"
                nameKey="_id"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={35}
              >
                {stats.intentDistribution.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [value, name]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h3>Language Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={stats.languageDistribution.slice(0, 6)}
              layout="vertical"
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="_id" type="category" tick={{ fontSize: 11 }} width={30} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Conversations" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   FAQ MANAGER
───────────────────────────────────────── */
function FAQManager() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [form, setForm] = useState({
    question: '',
    answer: '',
    category: 'general',
    keywords: '',
  });

  const load = useCallback(() => {
    setLoading(true);
    faqAPI
      .getAll({ limit: 100 })
      .then((r) => setFaqs(r.data.faqs))
      .catch(() => toast.error('Failed to load FAQs'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setForm({ question: '', answer: '', category: 'general', keywords: '' });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...form,
        keywords: form.keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
      };
      if (editing) {
        await faqAPI.update(editing, data);
        toast.success('FAQ updated successfully');
      } else {
        await faqAPI.create(data);
        toast.success('FAQ created successfully');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err?.message || 'Failed to save FAQ');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (faq) => {
    setEditing(faq._id);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      keywords: faq.keywords?.join(', ') || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ? This action cannot be undone.')) return;
    try {
      await faqAPI.remove(id);
      toast.success('FAQ deleted');
      load();
    } catch {
      toast.error('Failed to delete FAQ');
    }
  };

  const filtered = faqs.filter((f) => {
    const matchSearch =
      !search ||
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || f.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h2>FAQ Manager</h2>
        <p>Add and manage frequently asked questions for the chatbot</p>
      </div>

      <div className={styles.managerLayout}>
        <div className={styles.formCard}>
          <h3>{editing ? '✏️ Edit FAQ' : '➕ Add New FAQ'}</h3>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formField}>
              <label>Question *</label>
              <input
                placeholder="e.g. What is the fee payment deadline?"
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                required
              />
            </div>
            <div className={styles.formField}>
              <label>Answer *</label>
              <textarea
                placeholder="Provide a clear, helpful answer..."
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                rows={5}
                required
              />
            </div>
            <div className={styles.formField}>
              <label>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formField}>
              <label>Keywords (comma separated)</label>
              <input
                placeholder="fee, payment, deadline, semester"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              />
              <span className={styles.hint}>
                Keywords help the chatbot match this FAQ to student queries
              </span>
            </div>
            <div className={styles.formActions}>
              <button type="submit" className={styles.btnPrimary} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update FAQ' : 'Add FAQ'}
              </button>
              {editing && (
                <button type="button" className={styles.btnSecondary} onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className={styles.listCard}>
          <div className={styles.listHeader}>
            <h3>All FAQs ({filtered.length})</h3>
            <div className={styles.listFilters}>
              <input
                className={styles.searchInput}
                placeholder="Search FAQs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className={styles.filterSelect}
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className={styles.loading}>Loading FAQs...</div>
          ) : (
            <div className={styles.faqList}>
              {filtered.length === 0 ? (
                <div className={styles.emptyState}>No FAQs found. Add your first FAQ!</div>
              ) : (
                filtered.map((faq) => (
                  <div key={faq._id} className={styles.faqItem}>
                    <div className={styles.faqContent}>
                      <span className={`${styles.badge} ${styles['badge_' + faq.category]}`}>
                        {faq.category}
                      </span>
                      <p className={styles.faqQ}>{faq.question}</p>
                      <p className={styles.faqA}>
                        {faq.answer.length > 120
                          ? faq.answer.substring(0, 120) + '...'
                          : faq.answer}
                      </p>
                      {faq.viewCount > 0 && (
                        <span className={styles.viewCount}>👁 {faq.viewCount} views</span>
                      )}
                    </div>
                    <div className={styles.faqActions}>
                      <button className={styles.editBtn} onClick={() => handleEdit(faq)}>
                        Edit
                      </button>
                      <button className={styles.deleteBtn} onClick={() => handleDelete(faq._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   NOTICE MANAGER
───────────────────────────────────────── */
function NoticeManager() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'general' });
  const [file, setFile] = useState(null);

  const load = () => {
    noticeAPI
      .getAll({ limit: 50 })
      .then((r) => setNotices(r.data.notices))
      .catch(() => toast.error('Failed to load notices'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('content', form.content);
      formData.append('category', form.category);
      if (file) formData.append('file', file);

      await noticeAPI.create(formData);
      toast.success('Notice published successfully');
      setForm({ title: '', content: '', category: 'general' });
      setFile(null);
      load();
    } catch (err) {
      toast.error(err?.message || 'Failed to publish notice');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    await noticeAPI.remove(id);
    toast.success('Notice deleted');
    load();
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h2>Notice Board</h2>
        <p>Publish and manage campus notices and announcements</p>
      </div>

      <div className={styles.managerLayout}>
        <div className={styles.formCard}>
          <h3>📢 Publish New Notice</h3>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formField}>
              <label>Title *</label>
              <input
                placeholder="e.g. Fee Payment Deadline Extended"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className={styles.formField}>
              <label>Content *</label>
              <textarea
                placeholder="Enter the full notice content..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={5}
                required
              />
            </div>
            <div className={styles.formField}>
              <label>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {[...CATEGORIES, 'events'].map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formField}>
              <label>Attachment (PDF / Image, max 10MB)</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => setFile(e.target.files[0])}
                className={styles.fileInput}
              />
              {file && <span className={styles.hint}>Selected: {file.name}</span>}
            </div>
            <button type="submit" className={styles.btnPrimary} disabled={saving}>
              {saving ? 'Publishing...' : 'Publish Notice'}
            </button>
          </form>
        </div>

        <div className={styles.listCard}>
          <h3>Published Notices ({notices.length})</h3>
          {loading ? (
            <div className={styles.loading}>Loading notices...</div>
          ) : (
            <div className={styles.noticeList}>
              {notices.length === 0 ? (
                <div className={styles.emptyState}>No notices published yet.</div>
              ) : (
                notices.map((notice) => (
                  <div key={notice._id} className={styles.noticeItem}>
                    <div className={styles.noticeContent}>
                      <div className={styles.noticeTop}>
                        <span className={`${styles.badge} ${styles['badge_' + notice.category]}`}>
                          {notice.category}
                        </span>
                        <span className={styles.noticeDate}>
                          {new Date(notice.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className={styles.noticeTitle}>{notice.title}</p>
                      <p className={styles.noticeBody}>
                        {notice.content.length > 100
                          ? notice.content.substring(0, 100) + '...'
                          : notice.content}
                      </p>
                      {notice.fileUrl && (
                        <a
                          href={`http://localhost:5000${notice.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.attachmentLink}
                        >
                          📎 {notice.fileName || 'Attachment'}
                        </a>
                      )}
                    </div>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(notice._id)}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   CONVERSATION LOGS
───────────────────────────────────────── */
function LogsViewer() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filters, setFilters] = useState({ intent: '', language: '', escalated: '' });

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 15 };
    if (filters.intent) params.intent = filters.intent;
    if (filters.language) params.language = filters.language;
    if (filters.escalated !== '') params.escalated = filters.escalated;

    adminAPI
      .getLogs(params)
      .then((r) => {
        setLogs(r.data.logs);
        setTotal(r.data.pagination.total);
        setTotalPages(r.data.pagination.pages);
      })
      .catch(() => toast.error('Failed to load logs'))
      .finally(() => setLoading(false));
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <div className={styles.pageHeader}>
        <h2>Conversation Logs</h2>
        <p>{total} total conversations recorded</p>
      </div>

      <div className={styles.filtersRow}>
        <select
          value={filters.intent}
          onChange={(e) => setFilters({ ...filters, intent: e.target.value })}
          className={styles.filterSelect}
        >
          <option value="">All Intents</option>
          {[...CATEGORIES, 'unknown'].map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
        <select
          value={filters.escalated}
          onChange={(e) => setFilters({ ...filters, escalated: e.target.value })}
          className={styles.filterSelect}
        >
          <option value="">All Types</option>
          <option value="true">Escalated Only</option>
          <option value="false">Not Escalated</option>
        </select>
        <button className={styles.btnSecondary} onClick={() => { setFilters({ intent: '', language: '', escalated: '' }); setPage(1); }}>
          Clear Filters
        </button>
      </div>

      <div className={styles.logsCard}>
        {loading ? (
          <div className={styles.loading}>Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className={styles.emptyState}>No conversations found.</div>
        ) : (
          <>
            <div className={styles.logsTable}>
              <div className={styles.tableHeader}>
                <span>Session ID</span>
                <span>Language</span>
                <span>Intent</span>
                <span>Messages</span>
                <span>Escalated</span>
                <span>Date</span>
                <span>Details</span>
              </div>
              {logs.map((log) => (
                <React.Fragment key={log._id}>
                  <div className={styles.tableRow}>
                    <span className={styles.sessionId}>
                      {log.sessionId.substring(0, 8)}...
                    </span>
                    <span>
                      <span className={styles.langBadge}>
                        {log.detectedLanguage?.toUpperCase()}
                      </span>
                    </span>
                    <span>
                      <span className={`${styles.badge} ${styles['badge_' + log.detectedIntent]}`}>
                        {log.detectedIntent}
                      </span>
                    </span>
                    <span>{log.messages?.length || 0}</span>
                    <span>
                      {log.wasEscalated ? (
                        <span className={styles.escalatedBadge}>Yes</span>
                      ) : (
                        <span className={styles.okBadge}>No</span>
                      )}
                    </span>
                    <span className={styles.dateCell}>
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                    <span>
                      <button
                        className={styles.expandBtn}
                        onClick={() => setExpanded(expanded === log._id ? null : log._id)}
                      >
                        {expanded === log._id ? '▲ Hide' : '▼ View'}
                      </button>
                    </span>
                  </div>
                  {expanded === log._id && (
                    <div className={styles.expandedRow}>
                      <div className={styles.messageThread}>
                        {log.messages?.map((m, i) => (
                          <div
                            key={i}
                            className={`${styles.threadMsg} ${m.role === 'user' ? styles.threadUser : styles.threadBot}`}
                          >
                            <span className={styles.threadRole}>
                              {m.role === 'user' ? '👤 Student' : '🤖 Bot'}
                            </span>
                            <p>{m.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className={styles.pagination}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages}
              >
                Next →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   UNRESOLVED QUERIES
───────────────────────────────────────── */
function UnresolvedQueries() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolutions, setResolutions] = useState({});
  const [status, setStatus] = useState('pending');

  const load = useCallback(() => {
    setLoading(true);
    adminAPI
      .getUnresolved({ status, limit: 50 })
      .then((r) => setQueries(r.data.queries))
      .catch(() => toast.error('Failed to load queries'))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const resolve = async (id) => {
    const resolution = resolutions[id]?.trim();
    if (!resolution) return toast.error('Please enter a resolution before submitting');
    try {
      await adminAPI.resolveQuery(id, resolution);
      toast.success('Query resolved successfully');
      setResolutions((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      load();
    } catch {
      toast.error('Failed to resolve query');
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h2>Unresolved Queries</h2>
        <p>Queries that the chatbot could not answer confidently</p>
      </div>

      <div className={styles.tabRow}>
        {['pending', 'in_review', 'resolved'].map((s) => (
          <button
            key={s}
            className={`${styles.tab} ${status === s ? styles.tabActive : ''}`}
            onClick={() => setStatus(s)}
          >
            {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.loading}>Loading queries...</div>
      ) : queries.length === 0 ? (
        <div className={styles.emptyStateCard}>
          <div className={styles.emptyIcon}>✅</div>
          <p>No {status} queries. {status === 'pending' ? 'Great job!' : ''}</p>
        </div>
      ) : (
        <div className={styles.queriesList}>
          {queries.map((q) => (
            <div key={q._id} className={styles.queryCard}>
              <div className={styles.queryMeta}>
                <span className={styles.langBadge}>{q.detectedLanguage?.toUpperCase()}</span>
                <span className={styles.queryDate}>
                  {new Date(q.createdAt).toLocaleString()}
                </span>
                <span className={`${styles.statusBadge} ${styles['status_' + q.status]}`}>
                  {q.status}
                </span>
              </div>
              <p className={styles.queryText}>{q.query}</p>
              {q.originalQuery && q.originalQuery !== q.query && (
                <p className={styles.queryOriginal}>
                  <strong>Original:</strong> {q.originalQuery}
                </p>
              )}
              {q.status === 'pending' && (
                <div className={styles.resolveRow}>
                  <textarea
                    placeholder="Enter resolution, answer, or action taken..."
                    value={resolutions[q._id] || ''}
                    onChange={(e) =>
                      setResolutions({ ...resolutions, [q._id]: e.target.value })
                    }
                    rows={2}
                  />
                  <button className={styles.btnPrimary} onClick={() => resolve(q._id)}>
                    Mark Resolved
                  </button>
                </div>
              )}
              {q.resolution && (
                <div className={styles.resolution}>
                  <strong>Resolution:</strong> {q.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   FEEDBACK
───────────────────────────────────────── */
function FeedbackViewer() {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI
      .getFeedback({ limit: 50 })
      .then((r) => setFeedback(r.data.feedback))
      .catch(() => toast.error('Failed to load feedback'))
      .finally(() => setLoading(false));
  }, []);

  const avg =
    feedback.length > 0
      ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
      : 0;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h2>Student Feedback</h2>
        <p>
          {feedback.length} responses &mdash; Average rating:{' '}
          <strong style={{ color: '#f59e0b' }}>{'★'.repeat(Math.round(avg))} {avg}/5</strong>
        </p>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading feedback...</div>
      ) : feedback.length === 0 ? (
        <div className={styles.emptyStateCard}>
          <div className={styles.emptyIcon}>💬</div>
          <p>No feedback received yet.</p>
        </div>
      ) : (
        <div className={styles.feedbackGrid}>
          {feedback.map((f) => (
            <div key={f._id} className={styles.feedbackCard}>
              <div className={styles.feedbackStars}>
                {'★'.repeat(f.rating)}
                {'☆'.repeat(5 - f.rating)}
              </div>
              <p className={styles.feedbackComment}>
                {f.comment || <em style={{ color: 'var(--text-muted)' }}>No comment</em>}
              </p>
              <div className={styles.feedbackMeta}>
                <span className={`${styles.badge} ${styles.badge_general}`}>{f.category}</span>
                <span className={styles.feedbackDate}>
                  {new Date(f.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN DASHBOARD LAYOUT
───────────────────────────────────────── */
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin', label: 'Overview', icon: '📊', end: true },
    { to: '/admin/faqs', label: 'FAQ Manager', icon: '❓' },
    { to: '/admin/notices', label: 'Notices', icon: '📢' },
    { to: '/admin/logs', label: 'Conversation Logs', icon: '📋' },
    { to: '/admin/unresolved', label: 'Unresolved', icon: '⚠️' },
    { to: '/admin/feedback', label: 'Feedback', icon: '⭐' },
  ];

  useEffect(() => {
    adminAPI
      .getUnresolved({ status: 'pending', page: 1, limit: 1 })
      .then((r) => setPendingCount(r.data.pagination?.total || 0))
      .catch(() => {});
  }, []);

  return (
    <div className={`${styles.layout} ${sidebarOpen ? '' : styles.sidebarCollapsed}`}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarLogo}>🎓</div>
          {sidebarOpen && (
            <div className={styles.sidebarInfo}>
              <div className={styles.sidebarTitle}>Campus Admin</div>
              <div className={styles.sidebarUser}>{user?.name}</div>
            </div>
          )}
          <button
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen((v) => !v)}
            title="Toggle sidebar"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {sidebarOpen && (
                <span className={styles.navLabel}>
                  <span>{item.label}</span>
                  {item.to === '/admin/unresolved' && pendingCount > 0 && (
                    <span className={styles.navBadge}>{pendingCount}</span>
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <a href="/" className={styles.navItem} title={!sidebarOpen ? 'View Chatbot' : undefined}>
            <span className={styles.navIcon}>💬</span>
            {sidebarOpen && <span>View Chatbot</span>}
          </a>
          <button
            className={`${styles.navItem} ${styles.logoutBtn}`}
            onClick={handleLogout}
            title={!sidebarOpen ? 'Logout' : undefined}
          >
            <span className={styles.navIcon}>🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <div className={styles.topTitle}>Admin Dashboard</div>
            <div className={styles.topSubtitle}>Manage the chatbot and pending queries</div>
          </div>
          <div className={styles.topActions}>
            <a href="/" className={styles.topBtnSecondary} title="Back to chatbot (user view)">
              ← Back to Chat
            </a>
            <button className={styles.topBtn} onClick={handleLogout} title="Logout">
              Logout
            </button>
          </div>
        </div>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="faqs" element={<FAQManager />} />
          <Route path="notices" element={<NoticeManager />} />
          <Route path="logs" element={<LogsViewer />} />
          <Route path="unresolved" element={<UnresolvedQueries />} />
          <Route path="feedback" element={<FeedbackViewer />} />
        </Routes>
      </main>
    </div>
  );
}
