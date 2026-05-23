#!/usr/bin/env node

/**
 * SQLite Second Brain Dashboard
 * 
 * A full-stack web application that:
 * - Auto-detects SQLite schema
 * - Provides unified search/dashboard
 * - Allows viewing, filtering, editing across domains
 * - Syncs changes back to SQLite
 * 
 * Usage:
 *   npm install express sqlite3 body-parser cors
 *   node sqlite-dashboard-app.js /path/to/database.db
 */

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

let db = null;
let dbPath = null;

// Initialize database connection
function initDB(filePath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      reject(new Error(`Database file not found: ${filePath}`));
      return;
    }
    
    db = new sqlite3.Database(filePath, (err) => {
      if (err) reject(err);
      else {
        dbPath = filePath;
        resolve();
      }
    });
  });
}

// Get all tables and their schemas
app.get('/api/schema', (req, res) => {
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
    async (err, tables) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const schema = {};
      for (const table of tables) {
        await new Promise((resolve) => {
          db.all(`PRAGMA table_info(${table.name})`, (err, columns) => {
            schema[table.name] = columns || [];
            resolve();
          });
        });
      }
      
      res.json(schema);
    }
  );
});

// Search across all tables
app.get('/api/search', (req, res) => {
  const query = req.query.q || '';
  if (query.length < 2) {
    return res.json([]);
  }
  
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
    (err, tables) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const results = [];
      let completed = 0;
      
      tables.forEach((table) => {
        db.all(`PRAGMA table_info(${table.name})`, (err, columns) => {
          if (columns && columns.length > 0) {
            const whereClause = columns
              .map((col) => `${col.name} LIKE ?`)
              .join(' OR ');
            
            const params = columns.map(() => `%${query}%`);
            
            db.all(
              `SELECT *, '${table.name}' as _table FROM ${table.name} WHERE ${whereClause} LIMIT 10`,
              params,
              (err, rows) => {
                if (rows) {
                  rows.forEach((row) => {
                    results.push(row);
                  });
                }
                
                completed++;
                if (completed === tables.length) {
                  res.json(results);
                }
              }
            );
          } else {
            completed++;
            if (completed === tables.length) {
              res.json(results);
            }
          }
        });
      });
    }
  );
});

// Get all rows from a table with pagination
app.get('/api/table/:tableName', (req, res) => {
  const tableName = req.params.tableName;
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;
  
  // Validate table name to prevent SQL injection
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name = ?",
    [tableName],
    (err, tables) => {
      if (err || tables.length === 0) {
        return res.status(404).json({ error: 'Table not found' });
      }
      
      db.all(`SELECT * FROM ${tableName} LIMIT ? OFFSET ?`, [limit, offset], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.get(`SELECT COUNT(*) as count FROM ${tableName}`, (err, countResult) => {
          res.json({
            data: rows || [],
            total: countResult?.count || 0,
            limit,
            offset
          });
        });
      });
    }
  );
});

// Get single row
app.get('/api/table/:tableName/:id', (req, res) => {
  const tableName = req.params.tableName;
  const id = req.params.id;
  
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name = ?",
    [tableName],
    (err, tables) => {
      if (err || tables.length === 0) {
        return res.status(404).json({ error: 'Table not found' });
      }
      
      // Get the primary key
      db.all(`PRAGMA table_info(${tableName})`, (err, columns) => {
        const primaryKey = columns?.find((col) => col.pk)?.name || 'id';
        
        db.get(
          `SELECT * FROM ${tableName} WHERE ${primaryKey} = ?`,
          [id],
          (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(row || {});
          }
        );
      });
    }
  );
});

// Update row
app.put('/api/table/:tableName/:id', (req, res) => {
  const tableName = req.params.tableName;
  const id = req.params.id;
  const data = req.body;
  
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name = ?",
    [tableName],
    (err, tables) => {
      if (err || tables.length === 0) {
        return res.status(404).json({ error: 'Table not found' });
      }
      
      db.all(`PRAGMA table_info(${tableName})`, (err, columns) => {
        const primaryKey = columns?.find((col) => col.pk)?.name || 'id';
        const validColumns = new Set(columns?.map((col) => col.name) || []);
        
        const updates = Object.keys(data)
          .filter((key) => validColumns.has(key) && key !== primaryKey)
          .map((key) => `${key} = ?`);
        
        const values = Object.keys(data)
          .filter((key) => validColumns.has(key) && key !== primaryKey)
          .map((key) => data[key]);
        
        values.push(id);
        
        db.run(
          `UPDATE ${tableName} SET ${updates.join(', ')} WHERE ${primaryKey} = ?`,
          values,
          function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, changes: this.changes });
          }
        );
      });
    }
  );
});

// Serve React frontend
const frontendCode = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SQLite Second Brain Dashboard</title>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; }
    .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
    .header { background: #2c3e50; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
    .header h1 { font-size: 28px; margin-bottom: 10px; }
    .search-bar { display: flex; gap: 10px; margin-top: 15px; }
    .search-bar input { flex: 1; padding: 10px; border: none; border-radius: 4px; font-size: 14px; }
    .search-bar button { padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .search-bar button:hover { background: #2980b9; }
    .results { display: grid; gap: 20px; }
    .result-item { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #3498db; box-shadow: 0 2px 4px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.2s; }
    .result-item:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); }
    .result-item h3 { color: #2c3e50; margin-bottom: 8px; font-size: 16px; }
    .result-item .table-name { display: inline-block; background: #ecf0f1; color: #7f8c8d; padding: 4px 8px; border-radius: 3px; font-size: 12px; margin-bottom: 8px; }
    .result-item .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-top: 10px; font-size: 13px; }
    .field { padding: 8px; background: #f8f9fa; border-radius: 3px; }
    .field-key { font-weight: 600; color: #2c3e50; }
    .field-value { color: #555; margin-top: 4px; word-break: break-word; white-space: pre-wrap; }
    .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; padding: 30px; border-radius: 8px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto; }
    .modal-header { font-size: 20px; font-weight: bold; margin-bottom: 20px; color: #2c3e50; }
    .form-group { margin-bottom: 15px; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 5px; color: #2c3e50; font-size: 14px; }
    .form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #bdc3c7; border-radius: 4px; font-family: monospace; font-size: 13px; }
    .form-group textarea { min-height: 100px; resize: vertical; }
    .modal-buttons { display: flex; gap: 10px; margin-top: 20px; }
    .btn { padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; }
    .btn-primary { background: #3498db; color: white; }
    .btn-primary:hover { background: #2980b9; }
    .btn-secondary { background: #95a5a6; color: white; }
    .btn-secondary:hover { background: #7f8c8d; }
    .tabs { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid #ecf0f1; }
    .tab { padding: 10px 20px; cursor: pointer; font-weight: 600; color: #7f8c8d; border-bottom: 3px solid transparent; }
    .tab.active { color: #3498db; border-bottom-color: #3498db; }
    .loading { text-align: center; padding: 40px; color: #7f8c8d; }
    .error { background: #e74c3c; color: white; padding: 15px; border-radius: 4px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect } = React;
    
    function App() {
      const [searchQuery, setSearchQuery] = useState('');
      const [results, setResults] = useState([]);
      const [schema, setSchema] = useState({});
      const [selectedItem, setSelectedItem] = useState(null);
      const [selectedTable, setSelectedTable] = useState(null);
      const [tableData, setTableData] = useState(null);
      const [editing, setEditing] = useState(null);
      const [loading, setLoading] = useState(false);
      const [error, setError] = useState('');
      
      useEffect(() => {
        fetchSchema();
      }, []);
      
      const fetchSchema = async () => {
        try {
          const res = await fetch('/api/schema');
          const data = await res.json();
          setSchema(data);
        } catch (e) {
          setError('Failed to load schema: ' + e.message);
        }
      };
      
      const handleSearch = async (e) => {
        e.preventDefault();
        if (searchQuery.length < 2) return;
        
        setLoading(true);
        try {
          const res = await fetch(\`/api/search?q=\${encodeURIComponent(searchQuery)}\`);
          const data = await res.json();
          setResults(data);
          setSelectedTable(null);
          setTableData(null);
        } catch (e) {
          setError('Search failed: ' + e.message);
        } finally {
          setLoading(false);
        }
      };
      
      const loadTable = async (tableName) => {
        setLoading(true);
        try {
          const res = await fetch(\`/api/table/\${tableName}?limit=100\`);
          const data = await res.json();
          setTableData(data);
          setSelectedTable(tableName);
          setResults([]);
        } catch (e) {
          setError('Failed to load table: ' + e.message);
        } finally {
          setLoading(false);
        }
      };
      
      const handleEdit = (item) => {
        setEditing({ ...item });
        setSelectedItem(item);
      };
      
      const handleSave = async () => {
        if (!editing || !editing._table) return;
        
        setLoading(true);
        try {
          const columns = schema[editing._table] || [];
          const primaryKey = columns.find((col) => col.pk)?.name || 'id';
          const id = editing[primaryKey];
          
          const payload = { ...editing };
          delete payload._table;
          
          const res = await fetch(\`/api/table/\${editing._table}/\${id}\`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          
          if (!res.ok) throw new Error('Save failed');
          
          setEditing(null);
          setSelectedItem(null);
          alert('Changes saved!');
          
          if (selectedTable === editing._table) {
            loadTable(selectedTable);
          }
        } catch (e) {
          setError('Failed to save: ' + e.message);
        } finally {
          setLoading(false);
        }
      };
      
      const renderField = (key, value) => {
        if (value === null || value === undefined) return '(empty)';
        if (typeof value === 'string' && value.length > 100) {
          return value.substring(0, 100) + '...';
        }
        return String(value);
      };
      
      return (
        <div className="container">
          <div className="header">
            <h1>📚 SQLite Second Brain Dashboard</h1>
            <p>Unified search & management across all domains</p>
            <form className="search-bar" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search across all tables..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>
          </div>
          
          {error && <div className="error">{error}</div>}
          
          {!selectedTable && !results.length && !tableData && (
            <div style={{ background: 'white', padding: '40px', borderRadius: '8px', textAlign: 'center' }}>
              <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Browse Tables</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
                {Object.keys(schema).map((tableName) => (
                  <button
                    key={tableName}
                    onClick={() => loadTable(tableName)}
                    style={{
                      padding: '15px',
                      background: '#3498db',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    {tableName}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {loading && <div className="loading">Loading...</div>}
          
          {tableData && (
            <div>
              <div style={{ marginBottom: '20px' }}>
                <button
                  onClick={() => { setTableData(null); setSelectedTable(null); }}
                  style={{ padding: '10px 20px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  ← Back
                </button>
                <h2 style={{ marginTop: '10px', color: '#2c3e50' }}>{selectedTable} ({tableData.total} records)</h2>
              </div>
              <div className="results">
                {tableData.data.map((item, idx) => (
                  <div
                    key={idx}
                    className="result-item"
                    onClick={() => handleEdit(item)}
                  >
                    <div className="table-name">{selectedTable}</div>
                    <div className="fields">
                      {Object.entries(item).slice(0, 6).map(([key, value]) => (
                        <div key={key} className="field">
                          <div className="field-key">{key}</div>
                          <div className="field-value">{renderField(key, value)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {results.length > 0 && (
            <div>
              <h2 style={{ marginBottom: '20px', color: '#2c3e50' }}>Results ({results.length})</h2>
              <div className="results">
                {results.map((item, idx) => (
                  <div
                    key={idx}
                    className="result-item"
                    onClick={() => handleEdit(item)}
                  >
                    <div className="table-name">{item._table}</div>
                    <div className="fields">
                      {Object.entries(item)
                        .filter(([key]) => key !== '_table')
                        .slice(0, 6)
                        .map(([key, value]) => (
                          <div key={key} className="field">
                            <div className="field-key">{key}</div>
                            <div className="field-value">{renderField(key, value)}</div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {editing && (
            <div className="modal">
              <div className="modal-content">
                <div className="modal-header">Edit Record</div>
                <div style={{ fontSize: '12px', color: '#7f8c8d', marginBottom: '15px' }}>
                  Table: {editing._table}
                </div>
                {Object.entries(editing)
                  .filter(([key]) => key !== '_table')
                  .map(([key, value]) => (
                    <div key={key} className="form-group">
                      <label>{key}</label>
                      {value && typeof value === 'string' && value.length > 100 ? (
                        <textarea
                          value={editing[key] || ''}
                          onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        />
                      ) : (
                        <input
                          type="text"
                          value={editing[key] || ''}
                          onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        />
                      )}
                    </div>
                  ))}
                <div className="modal-buttons">
                  <button className="btn btn-primary" onClick={handleSave}>
                    Save Changes
                  </button>
                  <button className="btn btn-secondary" onClick={() => { setEditing(null); setSelectedItem(null); }}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }
    
    ReactDOM.render(<App />, document.getElementById('root'));
  </script>
</body>
</html>
`;

app.get('/', (req, res) => {
  res.send(frontendCode);
});

// Start server
const PORT = process.env.PORT || 3000;

async function start() {
  const dbFile = process.argv[2];
  
  if (!dbFile) {
    console.error('Usage: node sqlite-dashboard-app.js /path/to/database.db');
    process.exit(1);
  }
  
  try {
    await initDB(dbFile);
    console.log(`✅ Connected to: ${dbFile}`);
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Dashboard running at http://localhost:${PORT}`);
      console.log(`📊 Database: ${dbFile}`);
      console.log(`\nFeatures:`);
      console.log('  - Unified search across all tables');
      console.log('  - Browse tables by domain');
      console.log('  - View & edit records');
      console.log('  - Auto-detects schema');
    });
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

start();
