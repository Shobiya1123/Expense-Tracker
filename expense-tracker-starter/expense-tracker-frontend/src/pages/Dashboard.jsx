import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { Line, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get('/reports/monthly').then(({data})=>setSummary(data));
  }, []);

  if (!summary) return <div className="card">Loading dashboard...</div>;

  const pieData = {
    labels: summary.byCategory.map(c => c.category),
    datasets: [{
      data: summary.byCategory.map(c => c.total)
    }]
  };

  const lineData = {
    labels: summary.byDay.map(d => d.day.slice(0,10)),
    datasets: [{
      label: 'Daily Spend',
      data: summary.byDay.map(d => d.total)
    }]
  };

  const downloadCSV = () => window.location.href = `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reports/export/csv`;
  const downloadPDF = () => window.location.href = `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reports/export/pdf`;

  return (
    <div>
      <div className="card">
        <h2>Monthly Overview</h2>
        <div className="row">
          <div className="card" style={{flex:1}}>
            <h3>By Category</h3>
            <Pie data={pieData} />
          </div>
          <div className="card" style={{flex:2}}>
            <h3>By Day</h3>
            <Line data={lineData} />
          </div>
        </div>
      </div>

      <div className="card row">
        <button className="btn" onClick={downloadCSV}>Export CSV</button>
        <button className="btn secondary" onClick={downloadPDF}>Export PDF</button>
      </div>
    </div>
  );
}
