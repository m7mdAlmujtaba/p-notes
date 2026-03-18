# P-Notes - Smart Project Boards

A modern, Pinterest-style note-taking application with nested tasks, drag-and-drop functionality, and project management. Built with PHP, Tailwind CSS, and vanilla JavaScript.

![P-Notes Screenshot](screenshot.png)

## Features

- 📝 **Smart Notes** - Create notes with mixed content (text blocks and tasks)
- 🎯 **Nested Tasks** - Each note can contain multiple draggable tasks
- 🔄 **Drag & Drop** - Reorder tasks within notes or move them between notes
- 📁 **Project Management** - Multiple boards/projects with JSON storage
- 🔍 **Search & Filter** - Find notes quickly (coming soon)
- 💾 **Auto-save** - Changes are automatically saved
- 📤 **Import/Export** - Share boards as JSON files
- 🎨 **Modern UI** - Glass morphism, smooth animations, responsive design
- 📱 **Mobile Friendly** - Collapsible sidebar, touch-friendly

## Requirements

- PHP 7.4 or higher
- Web browser with JavaScript enabled
- Write permissions for the `boards/` directory

## Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd p-notes
Create the boards directory (or let the script create it)

bash
mkdir boards
chmod 777 boards  # On Linux/Mac, ensure write permissions
Start the PHP development server

bash
php -S localhost:8000 -t .
Open your browser

text
http://localhost:8000
Alternative Setup Methods
Using Docker
dockerfile
# Dockerfile
FROM php:7.4-cli
COPY . /usr/src/myapp
WORKDIR /usr/src/myapp
CMD ["php", "-S", "0.0.0.0:8000", "-t", "."]
Build and run:

bash
docker build -t p-notes .
docker run -p 8000:8000 p-notes
Using Apache
Create a .htaccess file in the root directory:

apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php [QSA,L]
</IfModule>

# Protect JSON files from direct access
<FilesMatch "\.(json)$">
    Order allow,deny
    Deny from all
</FilesMatch>
Project Structure
text
p-notes/
├── index.php                 # Main application entry point
├── api.php                   # Backend API endpoints
├── .htaccess                 # Apache configuration (optional)
├── README.md                 # This file
├── assets/
│   ├── css/
│   │   └── style.css        # Custom styles
│   └── js/
│       ├── app.js            # Main application
│       ├── board.js          # Board management
│       ├── cards.js          # Card creation
│       ├── dragdrop.js       # Drag & drop functionality
│       ├── modal.js          # Modal dialogs
│       ├── templates.js      # Template rendering
│       └── utils.js          # Utility functions
├── templates/
│   ├── board-header.php      # Board header template
│   ├── empty-state.php       # Empty state template
│   ├── header.php            # Main header template
│   ├── item-templates.php    # Reusable item templates
│   ├── modal.php             # Modal dialog template
│   └── sidebar.php           # Collapsible sidebar template
└── boards/                   # JSON board files (created automatically)
    ├── project1_1234567890.json
    ├── project2_1234567891.json
    └── ...
Usage Guide
Creating a New Project
Click the "new project" button in the header

Enter a project name in the modal

The project will be created with a sample note

Managing Notes
Add a note: Click "add note" in the board header

Delete a note: Click the trash icon on any note

Add text block: Click the "text" button at the bottom of a note

Add task: Click the "task" button at the bottom of a note

Edit content: Double-click any text or task to edit inline

Drag and Drop
Reorder tasks: Drag tasks within the same note to reorder

Move tasks: Drag tasks to different notes to transfer them

Reorder notes: Drag entire notes to rearrange the board

Project Management
Rename project: Click the edit icon next to a project in the sidebar

Delete project: Click the trash icon next to a project

Export project: Click "export" in the board header

Import project: Click "import" in the header and select a JSON file

Keyboard Shortcuts
Enter while editing a task: Save and exit edit mode

Esc in modal: Close modal

Tab / Shift+Tab: Navigate between form fields

API Endpoints
The application uses the following API endpoints:

Method	Endpoint	Description
GET	api.php?action=list	List all boards
GET	api.php?action=load&board=filename.json	Load a specific board
POST	api.php?action=create	Create a new board
POST	api.php?action=import	Import a board from JSON file
PUT	api.php?action=save&board=filename.json	Save board content
DELETE	api.php?action=delete&board=filename.json	Delete a board
Customization
Changing Colors
The application uses Tailwind CSS classes. To customize the color scheme, modify the gradient classes in templates/header.php and templates/board-header.php:

php
<!-- Change from blue/indigo to your preferred colors -->
<div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 ...">
Adding New Block Types
To add a new block type (e.g., images, checklists):

Add a new template in templates/item-templates.php

Extend the Templates object in assets/js/templates.js

Update the card creation logic in assets/js/cards.js

Troubleshooting
Common Issues
Issue: "Failed to load projects" error
Solution: Check that the boards/ directory exists and is writable:

bash
chmod 777 boards
Issue: Changes not saving
Solution: Verify PHP has write permissions:

bash
chmod 666 boards/*.json
Issue: Drag and drop not working
Solution: Clear browser cache and reload. Check console for JavaScript errors.

Debug Mode
Add to index.php for debugging:

php
<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
?>
Browser Support
Chrome/Edge (latest)

Firefox (latest)

Safari (latest)

Opera (latest)

Mobile browsers (iOS Safari, Android Chrome)

Contributing
Fork the repository

Create a feature branch (git checkout -b feature/amazing-feature)

Commit your changes (git commit -m 'Add amazing feature')

Push to the branch (git push origin feature/amazing-feature)

Open a Pull Request

License
This project is licensed under the MIT License - see the LICENSE file for details.

Acknowledgments
Tailwind CSS for the utility-first CSS framework

Font Awesome for the beautiful icons

PHP for the simple and powerful backend

Support
For issues, questions, or contributions, please:

Check the Issues page

Create a new issue with detailed information

Include steps to reproduce, browser version, and PHP version

Happy Note-Taking! 🎉

text

## Quick Start Script (run.sh)

```bash
#!/bin/bash

# P-Notes Quick Start Script

echo "🚀 Starting P-Notes..."

# Check if PHP is installed
if ! command -v php &> /dev/null; then
    echo "❌ PHP is not installed. Please install PHP 7.4 or higher."
    exit 1
fi

# Create boards directory if it doesn't exist
if [ ! -d "boards" ]; then
    echo "📁 Creating boards directory..."
    mkdir boards
fi

# Set permissions
echo "🔧 Setting permissions..."
chmod 777 boards 2>/dev/null || echo "⚠️  Could not set permissions (may need sudo)"

# Get local IP address
IP=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")

echo "
✅ P-Notes is ready!

📋 Access URLs:
   - Local:  http://localhost:8000
   - Network: http://$IP:8000

📁 Boards directory: $(pwd)/boards
🔍 Press Ctrl+C to stop the server

🚀 Starting PHP server...
"

# Start PHP server
php -S localhost:8000 -t .
Make it executable:

bash
chmod +x run.sh
./run.sh
Docker Compose (docker-compose.yml)
yaml
version: '3.8'

services:
  p-notes:
    build: .
    ports:
      - "8000:8000"
    volumes:
      - ./boards:/usr/src/myapp/boards
    environment:
      - PHP_ENVIRONMENT=development
This comprehensive README provides:

Clear installation instructions

Multiple setup methods (PHP built-in server, Docker, Apache)

Project structure overview

Detailed usage guide

API documentation

Troubleshooting tips

Quick start script

Docker support

Users can simply run php -S localhost:8000 -t . or use the provided run.sh script for a more guided experience.
