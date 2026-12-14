import { useState } from 'react';
import { Plus, Edit3, Trash2, Check, X, Tag } from 'lucide-react';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function CategoriesManager({
  categories,
  products,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}) {
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const productCounts = products.reduce((acc, p) => {
    acc[p.category_id] = (acc[p.category_id] || 0) + 1;
    return acc;
  }, {});

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await onCreateCategory(newName.trim(), categories.length + 1);
      setNewName('');
    } finally {
      setAdding(false);
    }
  };

  const handleSaveEdit = async (id) => {
    if (!editingName.trim()) return;
    setSavingEdit(true);
    try {
      await onUpdateCategory(id, editingName.trim());
      setEditingId(null);
      setEditingName('');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteCategory(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Add Category */}
      <form
        onSubmit={handleAdd}
        className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex-1">
          <label htmlFor="new-category-name" className="sr-only">
            New category name
          </label>
          <input
            id="new-category-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add a new category (e.g., Cooking Oil & Spices)"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
          />
        </div>
        <button
          type="submit"
          disabled={adding || !newName.trim()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {adding ? 'Adding...' : 'Add Category'}
        </button>
      </form>

      {/* Categories List */}
      <div className="rounded-xl border border-blue-100 bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#0F172A]">
        Tip: Categories that still contain products cannot be deleted. Reassign or remove those products first.
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {categories.map((cat) => {
          const count = productCounts[cat.id] || 0;
          const isEditing = editingId === cat.id;

          return (
            <div
              key={cat.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
            >
              {isEditing ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    aria-label="Edit category name"
                    className="h-10 flex-1 rounded-xl border border-[#2563EB] bg-white px-3 text-sm text-[#0F172A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(cat.id)}
                    disabled={savingEdit}
                    className="inline-flex h-10 items-center gap-1 rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Check className="h-4 w-4" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setEditingName('');
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-600 hover:bg-slate-50"
                    aria-label="Cancel rename"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                      <Tag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A]">{cat.name}</p>
                      <p className="text-xs text-slate-500">
                        {count} {count === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditingName(cat.name);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      disabled={count > 0}
                      title={
                        count > 0
                          ? 'Move or delete products in this category first'
                          : 'Delete category'
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:border-red-200 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
