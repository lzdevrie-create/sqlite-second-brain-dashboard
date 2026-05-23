# 📚 SQLite Second Brain Dashboard

> A unified web dashboard for managing SQLite databases — perfect for real estate agents, entrepreneurs, and anyone building their "second brain"

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/express-%5E4.18-000000)](https://expressjs.com/)

## ✨ Features

- 🔍 **Unified Search** — Search across all tables simultaneously
- 🗂️ **Auto-Schema Detection** — Works with any SQLite database structure
- 📊 **Table Browser** — Browse and filter all records
- ✏️ **Edit & Save** — Click-to-edit with automatic SQLite sync
- 🚀 **Zero Configuration** — Point at a database file and go
- 🌐 **Web Interface** — Beautiful, responsive React frontend
- ⚡ **Fast & Lightweight** — Express backend with minimal dependencies

## 🎯 Perfect For

- 🏠 Real estate agents managing clients, deals, and properties
- ✅ Entrepreneurs tracking projects, tasks, and todos
- 🧠 Knowledge workers building a personal "second brain"
- 📋 Anyone managing structured data without a traditional CRM

## 🚀 Quick Start

### Prerequisites
- **Node.js** v14+ ([Download](https://nodejs.org/))
- **SQLite database** (.db or .sqlite file)

### Installation (2 minutes)

```bash
# Clone or download this repository
git clone https://github.com/yourusername/sqlite-second-brain-dashboard.git
cd sqlite-second-brain-dashboard

# Install dependencies
npm install

# Run with your database
node sqlite-dashboard-app.js /path/to/your/database.db
```

### On Mac/Linux
```bash
chmod +x start.sh
./start.sh /path/to/database.db
```

### On Windows
```bash
start.bat "C:\path\to\database.db"
```

Then open your browser to: **http://localhost:3000**

## 📖 Usage

### Search
1. Type in the search bar (minimum 2 characters)
2. Results appear across all tables in real-time
3. Click any result to edit

### Browse Tables
1. Click a table name to view all records
2. Scroll through paginated results
3. Click records to edit details

### Edit Records
1. Click any record to open the editor
2. Modify fields as needed
3. Save changes (automatically syncs to SQLite)

## 🏗️ Architecture

```
React Frontend (UI)
        ↓
Express Backend (API)
        ↓
SQLite Database
```

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Serves the dashboard UI |
| `/api/schema` | GET | List all tables and schemas |
| `/api/search` | GET | Search across all tables |
| `/api/table/:name` | GET | Get paginated table data |
| `/api/table/:name/:id` | GET | Get single record |
| `/api/table/:name/:id` | PUT | Update record |

## 📁 Project Structure

```
.
├── sqlite-dashboard-app.js    # Main server & API
├── package.json               # Dependencies
├── README.md                  # Full documentation
├── LICENSE                    # MIT License
├── start.sh                   # Quick start (Mac/Linux)
├── start.bat                  # Quick start (Windows)
├── .gitignore                 # Git configuration
└── .github/
    └── ISSUE_TEMPLATE/        # Bug report templates
```

## 🔧 Configuration

### Change Port
```bash
PORT=8080 node sqlite-dashboard-app.js /path/to/database.db
```

### Access from Network
Edit `sqlite-dashboard-app.js` line with `app.listen()`:
```javascript
app.listen(PORT, '0.0.0.0')  // Instead of localhost
```

Then access from other machines:
```
http://192.168.1.100:3000
```

## 📊 Database Schema Requirements

The app works with any SQLite schema. For best results:

- Each table should have a **primary key** (typically `id`)
- Use descriptive column names
- Text fields should be VARCHAR or TEXT
- Dates in ISO format (YYYY-MM-DD)

### Example Schema
```sql
CREATE TABLE clients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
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
  due_date TEXT,
  completed INTEGER
);
```

## 🚨 Troubleshooting

### "Database file not found"
Use the full path to your database:
```bash
# ❌ Wrong
node sqlite-dashboard-app.js mydata.db

# ✅ Correct
node sqlite-dashboard-app.js /Users/yourname/Documents/mydata.db
```

### "Table not found" error
Table names are case-sensitive. Check your schema:
```bash
sqlite3 mydata.db ".tables"
```

### "Cannot connect to database"
Ensure the database isn't open in another program (like SQLite Browser).

### Port already in use
```bash
PORT=3001 node sqlite-dashboard-app.js /path/to/database.db
```

## 🛣️ Roadmap

- [ ] Kanban board view for status/project columns
- [ ] Calendar view for date fields
- [ ] CSV/JSON export
- [ ] Advanced filtering & sorting UI
- [ ] Markdown note editor
- [ ] Dark mode
- [ ] Authentication & permissions
- [ ] Database backup/restore

## 🤝 Contributing

Found a bug? Have a feature idea?

1. Open an [issue](../../issues/new/choose)
2. Fork the repository
3. Create a feature branch (`git checkout -b feature/amazing-feature`)
4. Commit changes (`git commit -m 'Add amazing feature'`)
5. Push to branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## 📝 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) file for details.

## 💡 Tips & Tricks

### Performance with Large Databases
- Use search instead of browsing entire tables
- Add indexes to frequently searched columns:
  ```sql
  CREATE INDEX idx_clients_name ON clients(name);
  CREATE INDEX idx_deals_status ON deals(status);
  ```

### Backup Your Database
```bash
cp /path/to/database.db /path/to/database.backup.db
```

### Reset the Database
Just point the app at a different database file — no data is lost.

## 🙋 FAQ

**Q: Is my data secure?**  
A: This app is designed for local/personal use. For production deployments, add authentication and run behind a firewall.

**Q: Can I edit data?**  
A: Yes! Click any record, modify fields, and changes automatically save to SQLite.

**Q: Does it support multiple databases?**  
A: Currently one at a time. You can restart the app pointing at different databases.

**Q: Can I customize the UI?**  
A: Absolutely! The frontend is React — modify the code as needed.

**Q: What if I have 100k+ records?**  
A: Use search instead of table browsing. Consider adding database indexes for performance.

## 📞 Support

Have questions? Need help?
- Check the [README.md](README.md) for detailed documentation
- Review [existing issues](../../issues)
- Open a new [issue](../../issues/new/choose)

## 🙏 Acknowledgments

Built with:
- [Express.js](https://expressjs.com/) — Web framework
- [SQLite3](https://www.sqlite.org/) — Database
- [React](https://react.dev/) — Frontend UI

---

**Made with ❤️ for managing your second brain**
