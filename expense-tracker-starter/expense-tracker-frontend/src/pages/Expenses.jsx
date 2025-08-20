import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const CATEGORIES = ['Food','Travel','Bills','Shopping','Health','Other'];

export default function Expenses() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ amount:'', category:'Food', date:'', description:'' });
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const { data } = await api.get('/expenses');
    setItems(data);
  }

  useEffect(()=>{ load(); }, []);

  async function submit(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/expenses/${editingId}`, { ...form, amount: parseFloat(form.amount) });
    } else {
      await api.post('/expenses', { ...form, amount: parseFloat(form.amount) });
    }
    setForm({ amount:'', category:'Food', date:'', description:'' });
    setEditingId(null);
    load();
  }

  function startEdit(it) {
    setEditingId(it.id);
    setForm({ amount: it.amount, category: it.category, date: it.date.slice(0,10), description: it.description });
  }

  async function remove(id) {
    await api.delete(`/expenses/${id}`);
    load();
  }

  return (
    <div className="card">
      <h2>Manage Expenses</h2>
      <form onSubmit={submit} className="row" style={{flexDirection:'column', alignItems:'stretch'}}>
        <div className="row">
          <input className="input" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form, amount:e.target.value})} />
          <select className="input" value={form.category} onChange={e=>setForm({...form, category:e.target.value})}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input className="input" type="date" value={form.date} onChange={e=>setForm({...form, date:e.target.value})} />
        </div>
        <input className="input" placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
        <div className="row" style={{justifyContent:'flex-end'}}>
          <button className="btn" type="submit">{editingId ? 'Update' : 'Add'} Expense</button>
          {editingId && <button type="button" className="btn secondary" onClick={()=>{ setEditingId(null); setForm({ amount:'', category:'Food', date:'', description:'' }); }}>Cancel</button>}
        </div>
      </form>

      <table className="table">
        <thead>
          <tr><th>Date</th><th>Category</th><th>Amount</th><th>Description</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map(it => (
            <tr key={it.id}>
              <td>{it.date.slice(0,10)}</td>
              <td>{it.category}</td>
              <td>₹{it.amount}</td>
              <td>{it.description}</td>
              <td className="row" style={{gap:8}}>
                <button className="btn secondary" onClick={()=>startEdit(it)}>Edit</button>
                <button className="btn" onClick={()=>remove(it.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
