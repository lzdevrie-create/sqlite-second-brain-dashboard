# SQLite Second Brain Dashboard

A full-stack web application that transforms any SQLite database into a unified search & management dashboard. Perfect for managing real estate deals, todos, notes, and other structured data.

## Features

✅ **Unified Search** — Search across all tables at once  
✅ **Auto-Schema Detection** — Works with any SQLite database automatically  
✅ **Table Browser** — View all tables and their records  
✅ **Edit & Save** — Click any record to edit and sync changes back to SQLite  
✅ **Fast & Lightweight** — React frontend + Express backend  
✅ **No Configuration** — Just point it at a database file  

## Prerequisites

- **Node.js** (v14+) — [Download here](https://nodejs.org/)
- **SQLite database file** (.db or .sqlite)

## Installation & Setup

### Step 1: Install Dependencies
```bash
npm install
```

This installs:
- `express` — Web server
- `sqlite3` — SQLite connector
- `body-parser` — JSON parsing
- `cors` — Cross-origin requests

### Step 2: Run the App
```bash
node sqlite-dashboard-app.js /path/to/your/database.db
```

**Example:**
```bash
node sqlite-dashboard-app.js ~/Documents/my-data.db
```

### Step 3: Open in Browser
Once running, navigate to:
```
http://localhost:3000
```

You should see the dashboard with your database tables ready to browse!

## Usage Guide

### Searching
1. Enter a search term in the search bar (minimum 2 characters)
2. Results will show matching records across all tables
3. Click any result to edit it

### Browsing Tables
1. Click a table name to view all records
2. Scroll through and see the data structure
3. Click on any record to open the detail editor

### Editing Records
1. Click on any record (from search or table view)
2. Modal opens with all fields editable
3. Modify values as needed
4. Click "Save Changes" to sync back to SQLite

### Understanding the Interface

**Table Name Badge** — Shows which table the record comes from (grey badge)  
**Field Grid** — Displays up to 6 key fields per record for quick preview  
**Full Edit Modal** — Shows all fields for detailed editing  

## Architecture

```
Frontend (React)
  ↓
Backend (Express)
  ↓
SQLite Database
```

### Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/schema` | GET | Returns all table schemas |
| `/api/search?q=query` | GET | Search across tables |
| `/api/table/:tableName` | GET | Get all rows from table |
| `/api/table/:tableName/:id` | GET | Get single record |
| `/api/table/:tableName/:id` | PUT | Update record |

## Example Workflow

**Scenario:** Managing real estate deals, tasks, and notes

1. **Search** → "client name" → finds all related clients, deals, notes
2. **Browse** → Click "deals" table → see all transactions
3. **Edit** → Click a deal → update status, commission, notes
4. **Save** → Changes persist to SQLite

## Customization Ideas

### Add Kanban Board
Modify the frontend to display tasks/deals as columns:
- `status` field → Column headers
- Drag-and-drop between statuses
- Auto-save on drop

### Add Calendar View
Show events/dates from your database:
- Find date columns automatically
- Display records on calendar
- Click to edit

### Add Markdown Notes Editor
Enhanced modal for note fields:
- Markdown preview
- Live rendering
- Auto-save

### Add Filtering & Sorting
```javascript
// In search results, add:
- Filter by table name
- Sort by column
- Date range filters
```

### Export to CSV
```javascript
// Add endpoint:
app.get('/api/table/:tableName/export', (req, res) => {
  // Generate CSV
  // Stream download
});
```

## Troubleshooting

### "Database file not found"
Make sure you're using the full path:
```bash
# ❌ Wrong
node sqlite-dashboard-app.js mydata.db

# ✅ Correct
node sqlite-dashboard-app.js /full/path/to/mydata.db
```

### "Table not found" error
The table name is case-sensitive. Check your SQLite schema:
```bash
sqlite3 mydata.db ".tables"
```

### Port already in use
Change the port:
```bash
PORT=3001 node sqlite-dashboard-app.js /path/to/database.db
```

### Changes not saving
1. Verify the database isn't read-only
2. Check browser console for error messages
3. Ensure the table has a primary key (usually `id`)

## Advanced Usage

### Run on Different Port
```bash
PORT=8080 node sqlite-dashboard-app.js ~/data.db
```

### Run in Background
```bash
nohup node sqlite-dashboard-app.js ~/data.db > dashboard.log 2>&1 &
```

### Access from Other Machines
Edit the app to listen on all interfaces:
```bash
# In sqlite-dashboard-app.js, change:
app.listen(PORT, '0.0.0.0')

# Then access from another computer:
http://192.168.1.100:3000
```

## Database Schema Requirements

The app works with any SQLite schema, but for best results:

- Each table should have a **primary key** (usually `id`)
- Use descriptive column names
- Text fields for notes/descriptions should be VARCHAR or TEXT
- Date fields should be ISO format (YYYY-MM-DD)

### Example Schema
```sql
CREATE TABLE clients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  notes TEXT
);

CREATE TABLE deals (
  id INTEGER PRIMARY KEY,
  client_id INTEGER,
  property_address TEXT,
  status TEXT,
  commission REAL,
  created_date TEXT
);

CREATE TABLE tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT,
  deal_id INTEGER,
  due_date TEXT,
  notes TEXT
);

CREATE TABLE notes (
  id INTEGER PRIMARY KEY,
  title TEXT,
  content TEXT,
  created_date TEXT,
  tags TEXT
);
```

## Performance Tips

- For large databases (10,000+ records), limit initial loads
- Use search instead of browsing entire tables
- Consider adding indexes on frequently searched columns
  ```sql
  CREATE INDEX idx_clients_name ON clients(name);
  CREATE INDEX idx_deals_status ON deals(status);
  ```

## Security Notes

⚠️ **Important:** This app is designed for personal/local use. For production:
- Add authentication
- Validate all inputs
- Use read-only mode for sensitive data
- Run behind a firewall/VPN

## Support & Customization

If you need to:
- Add specific features (kanban, calendar, etc.)
- Modify the UI design
- Integrate with other tools
- Handle special data types

Let me know and I can enhance it!

## License

MIT — Use freely, modify as needed
