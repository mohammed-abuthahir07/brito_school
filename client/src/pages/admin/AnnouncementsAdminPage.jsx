import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { isAbortError } from '../../utils/userFacingError';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useDebouncedValue } from '../../utils/useDebouncedValue';
import {
  IconBell,
  IconPlus,
  IconEdit,
  IconTrash,
  IconRefresh,
} from '../../components/common/Icons';
import './AnnouncementsAdminPage.css';


export const AnnouncementsAdminPage = () => {
  const toast = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);

  // Form Modal State (Add or Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', category: 'General' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirm State
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAnnouncements = (signal) => {
    const hasRows = announcements.length > 0;
    if (hasRows) setRefreshing(true);
    else setLoading(true);
    adminService
      .getAnnouncements({}, { signal })
      .then((res) => {
        if (res.success && Array.isArray(res.announcements)) {
          setAnnouncements(res.announcements);
        } else {
          setAnnouncements([]);
        }
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        toast.error(err.message || 'Unable to load announcements. Please try again.');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchAnnouncements(controller.signal);
    return () => controller.abort();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({ title: '', content: '', category: 'General' });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      content: item.content,
      category: item.category || 'General',
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.content.trim()) errs.content = 'Content is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingItem) {
        await adminService.updateAnnouncement(editingItem.id, formData);
        toast.success('Announcement updated successfully.');
      } else {
        await adminService.createAnnouncement(formData);
        toast.success('Announcement created successfully.');
      }
      setModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Unable to save announcement. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem || deleting) return;
    setDeleting(true);
    try {
      await adminService.deleteAnnouncement(deleteItem.id);
      toast.success('Announcement deleted successfully.');
      setDeleteItem(null);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Unable to delete this announcement. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredAnnouncements = announcements.filter((item) => {
    const term = debouncedSearch.toLowerCase();
    return (
      item.title?.toLowerCase().includes(term) ||
      item.content?.toLowerCase().includes(term) ||
      item.category?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="admin-page-container">
      {/* Action Header */}
      <div className="admin-action-bar">
        <div className="search-filter-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, category, or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-action-buttons">
          <Button
            variant="outline"
            size="md"
            icon={<IconRefresh size={16} />}
            onClick={fetchAnnouncements}
            loading={refreshing}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<IconPlus size={16} />}
            onClick={openAddModal}
          >
            New Announcement
          </Button>
        </div>
      </div>

      {/* Table / Empty State */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : filteredAnnouncements.length === 0 ? (
        <EmptyState
          icon={<IconBell size={32} />}
          title="No Announcements Found"
          description={
            debouncedSearch
              ? 'No announcements match your search term.'
              : 'There are currently no active school announcements.'
          }
          action={
            <Button variant="primary" size="sm" onClick={openAddModal}>
              Create First Announcement
            </Button>
          }
        />
      ) : (
        <div className="data-table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '15%' }}>Category</th>
                <th style={{ width: '30%' }}>Title</th>
                <th style={{ width: '35%' }}>Content Preview</th>
                <th style={{ width: '10%' }}>Date</th>
                <th style={{ width: '10%', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAnnouncements.map((item) => (
                <tr key={item.id}>
                  <td data-label="Category">
                    <span className="table-category-badge">{item.category || 'General'}</span>
                  </td>
                  <td data-label="Title">
                    <div className="table-title">{item.title}</div>
                  </td>
                  <td data-label="Content">
                    <div className="table-content-preview">{item.content}</div>
                  </td>
                  <td data-label="Date">
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </span>
                  </td>
                  <td data-label="Actions" style={{ textAlign: 'right' }}>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="action-icon-btn edit"
                        onClick={() => openEditModal(item)}
                        aria-label="Edit announcement"
                      >
                        <IconEdit size={16} />
                      </button>
                      <button
                        type="button"
                        className="action-icon-btn delete"
                        onClick={() => setDeleteItem(item)}
                        aria-label="Delete announcement"
                      >
                        <IconTrash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Announcement' : 'Publish New Announcement'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit} loading={submitting}>
              {editingItem ? 'Save Changes' : 'Publish Announcement'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label htmlFor="announcementTitle" className="form-label">
              Title <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              id="announcementTitle"
              type="text"
              className={`form-input ${formErrors.title ? 'error' : ''}`}
              placeholder="e.g. Annual Day Celebration 2026"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            {formErrors.title && <span className="field-error-msg">{formErrors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="announcementCategory" className="form-label">
              Category
            </label>
            <input
              id="announcementCategory"
              type="text"
              className="form-input"
              placeholder="e.g. Academic"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="announcementContent" className="form-label">
              Content / Notice Text <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <textarea
              id="announcementContent"
              rows="4"
              className={`form-textarea ${formErrors.content ? 'error' : ''}`}
              placeholder="Detailed announcement information to be displayed on ticker and listings..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
            />
            {formErrors.content && <span className="field-error-msg">{formErrors.content}</span>}
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement? It will be immediately removed from the public scrolling ticker."
        itemPreview={deleteItem?.title}
        loading={deleting}
      />
    </div>
  );
};
