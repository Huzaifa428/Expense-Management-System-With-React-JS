import React, { useEffect, useState } from 'react';
import './index.css';
import Swal from 'sweetalert2';

const swal = Swal.mixin({
  background: '#0f1724',
  color: 'rgba(255,255,255,0.95)',
  confirmButtonColor: '#7c3aed',
  cancelButtonColor: '#6b7280',
  buttonsStyling: true,
});

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem('expenses_v1');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  const [salary, setSalary] = useState(() => {
    try {
      const raw = localStorage.getItem('salary_v1');
      return raw ? Number(raw) : '';
    } catch (e) {
      return '';
    }
  });

  const [form, setForm] = useState({ name: '', category: 'General', amount: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem('expenses_v1', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (salary !== '') localStorage.setItem('salary_v1', salary);
    else localStorage.removeItem('salary_v1'); // jab empty ho to localStorage se bhi delete
  }, [salary]);

  const totals = items.reduce((acc, it) => acc + Number(it.amount), 0);
  const remaining = salary ? salary - totals : null;

  async function addItem(e) {
    e?.preventDefault();
    const amt = Number(form.amount);

    // Salary check
    if (!salary) {
      await swal.fire({
        icon: 'info',
        title: 'Salary Required',
        text: 'Pehle apni salary enter karo phir expense add karo.',
        confirmButtonText: 'OK',
      });
      return;
    }

    if (!form.name || !form.amount) {
      await swal.fire({
        icon: 'error',
        title: 'Missing fields',
        text: 'Item name aur amount dono fill karo.',
        confirmButtonText: 'OK',
      });
      return;
    }

    if (amt <= 0) {
      await swal.fire({
        icon: 'warning',
        title: 'Invalid amount',
        text: 'Amount 0 se zyada honi chahiye.',
        confirmButtonText: 'OK',
      });
      return;
    }

    if (salary && amt > remaining) {
      await swal.fire({
        icon: 'warning',
        title: 'Not enough salary',
        text: 'Ye expense remaining salary se zyada hai!',
        confirmButtonText: 'OK',
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? { ...p, name: form.name, category: form.category, amount: amt }
            : p
        )
      );
      setEditingId(null);
    } else {
      const newItem = { id: Date.now(), name: form.name, category: form.category, amount: amt };
      setItems((prev) => [newItem, ...prev]);
    }
    setForm({ name: '', category: 'General', amount: '' });
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({ name: item.name, category: item.category, amount: item.amount });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ name: '', category: 'General', amount: '' });
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) cancelEdit();
  }

  async function clearAll() {
    const result = await swal.fire({
      title: 'Clear all expenses?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, clear all!',
    });

    if (!result.isConfirmed) return;

    setItems([]);
    setSalary('');
    setForm({ name: '', category: 'General', amount: '' });
    cancelEdit();
  }

  return (
    <div className="app">
      <div className="header">
        <div className="brand">
          <div className="logo">EMS</div>
          <div>
            <div className="title">Expense Management System :</div>
          </div>
        </div>
        <div className="summary">
          <div className="small">
            Total items: <strong>{items.length}</strong>
          </div>
          <div style={{ width: 8 }} />
          <div className="total">PKR : {totals.toLocaleString()}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="form-row">
          <input
            className="input"
            type="number"
            placeholder="Enter your Salary"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />
          {salary && (
            <div className="remaining">
              Remaining : PKR {remaining?.toLocaleString()}
            </div>
          )}
        </div>
      </div>

      <div className="container">
        <div className="card">
          <form onSubmit={addItem}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontWeight: 700 }}>
                {editingId ? 'Edit Expense' : 'Add Expense'}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {editingId && (
                  <button type="button" className="btn ghost" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}
                <button type="button" className="btn ghost" onClick={clearAll}>
                  Clear all
                </button>
              </div>
            </div>

            <div className="form-row">
              <input
                className="input"
                placeholder="Item name"
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              />
              <input
                className="input"
                type="number"
                placeholder="Amount / Price"
                value={form.amount}
                onChange={(e) => setForm((s) => ({ ...s, amount: e.target.value }))}
              />
            </div>

            <div className="form-row">
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
              >
                <option>General</option>
                <option>Groceries</option>
                <option>Transport</option>
                <option>Rent</option>
                <option>Entertainment</option>
              </select>
              <button className="btn" type="submit">
                {editingId ? 'Update' : 'Add'}
              </button>
            </div>
          </form>

          <div className="expense-list">
            {items.length === 0 && <div className="small">No Expense yet. Add something !</div>}
            {items.map((it) => (
              <div key={it.id} className="expense-item">
                <div className="item-left">
                  <div className="badge">{it.category[0] || 'G'}</div>
                  <div className="item-meta">
                    <div className="name">{it.name}</div>
                    <div className="cat">
                      {it.category} • {new Date(it.id).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className={`amount ${it.amount < 0 ? 'negative' : ''}`}>
                    PKR {Number(it.amount).toFixed(2)}
                  </div>
                  <button className="btn ghost" onClick={() => startEdit(it)}>
                    Edit
                  </button>
                  <button className="btn ghost" onClick={() => removeItem(it.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontWeight: 700 }}>Overview</div>
            <div className="small">Quick insights</div>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="small">Total spent</div>
              <div>PKR : {totals.toLocaleString()}</div>
            </div>
            {salary && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="small">Remaining salary</div>
                <div>PKR : {remaining?.toLocaleString()}</div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div className="small">Entries</div>
              <div>{items.length}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
