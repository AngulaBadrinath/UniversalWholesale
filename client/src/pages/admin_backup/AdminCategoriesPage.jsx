import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FiEdit, FiTrash2, FiPlus, FiSave, FiX } from 'react-icons/fi'
import { adminApi } from '../services/api'
import { PageSkeleton, ErrorState, Pagination, Input, Button } from '../components/ui'

export function AdminCategoriesPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'categories', page, search],
    queryFn: () => adminApi.categories.list({ page, limit: 20, q: search }).then((res) => res.data.data),
    keepPreviousData: true,
  })

  const createMutation = useMutation({
    mutationFn: (payload) => adminApi.categories.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] })
      setCreating(false)
      setNewName('')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => adminApi.categories.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] })
      setEditingId(null)
      setEditName('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.categories.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] }),
  })

  const handleCreate = () => {
    if (!newName.trim()) return
    createMutation.mutate({ name: newName.trim(), slug: newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })
  }

  const handleUpdate = (cat) => {
    if (!editName.trim()) return
    updateMutation.mutate({
      id: cat._id,
      payload: { name: editName.trim(), slug: editName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') },
    })
  }

  return (
    <div className="shell page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMIN</p>
          <h1>Categories</h1>
        </div>
      </div>

      <div className="admin-filters">
        <div className="admin-filters__group">
          <label>Add category</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Input
              placeholder="Category name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              disabled={createMutation.isPending}
            />
            {creating || newName ? (
              <>
                <Button
                  className="button--sm"
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !newName.trim()}
                >
                  <FiSave aria-hidden="true" /> {createMutation.isPending ? 'Saving…' : 'Save'}
                </Button>
                <button className="button button--ghost button--sm" onClick={() => { setCreating(false); setNewName('') }}>
                  <FiX aria-hidden="true" />
                </button>
              </>
            ) : (
              <button className="button button--ghost button--sm" onClick={() => setCreating(true)}>
                <FiPlus aria-hidden="true" /> Add
              </button>
            )}
          </div>
        </div>
        <div className="admin-filters__group">
          <label>Search</label>
          <Input
            placeholder="Category name..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="w-48"
          />
        </div>
      </div>

      {isLoading && <PageSkeleton rows={4} />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && (
        <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Icon</th>
                <th className="text-center">Active</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.categories?.map((cat) => (
                <tr key={cat._id}>
                  <td>
                    {editingId === cat._id ? (
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-40"
                      />
                    ) : (
                      cat.name
                    )}
                  </td>
                  <td>{cat.slug}</td>
                  <td>{cat.icon || '—'}</td>
                  <td className="text-center">{cat.isActive ? 'Yes' : 'No'}</td>
                  <td className="admin-actions">
                    {editingId === cat._id ? (
                      <>
                        <button
                          className="admin-actions__btn"
                          onClick={() => handleUpdate(cat)}
                          disabled={updateMutation.isPending}
                          aria-label="Save"
                        >
                          <FiSave aria-hidden="true" />
                        </button>
                        <button
                          className="admin-actions__btn"
                          onClick={() => { setEditingId(null); setEditName('') }}
                          aria-label="Cancel"
                        >
                          <FiX aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="admin-actions__btn"
                          onClick={() => { setEditingId(cat._id); setEditName(cat.name) }}
                          aria-label={`Edit ${cat.name}`}
                        >
                          <FiEdit aria-hidden="true" />
                        </button>
                        <button
                          className="admin-actions__btn admin-actions__btn--danger"
                          onClick={() => deleteMutation.mutate(cat._id)}
                          disabled={deleteMutation.isPending}
                          aria-label={`Delete ${cat.name}`}
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.pagination?.pages > 1 && (
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.pages}
              onChange={(p) => setPage(p)}
            />
          )}
        </>
      )}
    </div>
  )
}
