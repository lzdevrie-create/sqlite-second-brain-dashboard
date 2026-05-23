#!/bin/bash

# SQLite Dashboard Quick Start

echo "🚀 SQLite Second Brain Dashboard Setup"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install from https://nodejs.org/"
  exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
  echo "❌ npm not found."
  exit 1
fi

echo "✅ npm found: $(npm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
  echo "✅ Dependencies installed"
else
  echo "❌ Failed to install dependencies"
  exit 1
fi

# Check if database path was provided
if [ -z "$1" ]; then
  echo ""
  echo "❌ Database file path required"
  echo ""
  echo "Usage: ./start.sh /path/to/database.db"
  echo ""
  echo "Example:"
  echo "  ./start.sh ~/Documents/my-data.db"
  exit 1
fi

# Verify database file exists
if [ ! -f "$1" ]; then
  echo "❌ Database file not found: $1"
  exit 1
fi

echo "✅ Database found: $1"
echo ""
echo "🎯 Starting dashboard..."
echo "📍 Open your browser to: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop"
echo ""

# Run the app
node sqlite-dashboard-app.js "$1"
