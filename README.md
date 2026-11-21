# Articles Backups

Electron desktop backup manager built with React, Vite, Material UI, and an Express API.

The renderer includes the status dashboard, schedule preview, backup and template manager, settings and setup checklist, and in-app documentation. Settings include storage locations, an AWS S3 destination, dark mode, and starting the app at login.

The local API supports template creation/editing/deletion, backup listing/creation/deletion, favorites, ZIP compression, AES-256-CBC encryption/decryption, AWS CLI version/list/upload operations, and opening backup folders. Creating a backup applies the selected compression, encryption, and cloud upload options in that order.

During development, backups and templates are stored in the project folder. Packaged builds store them in Electron's writable user-data folder. Additional storage locations contain a backups subfolder. The Electron preload bridge supplies the renderer with the local API address, so development and packaged builds share the same API client.

AWS operations require an installed and configured AWS CLI. The schedule page previews template schedules; the legacy project did not provide an unattended scheduler.

No commands, builds, or tests were run during this port.

Settings uses a sidebar with General, Locations, Cloud Providers, and Configuration. Configuration reads .env.sample as the minimum key list at app runtime, adds extra keys from .env.local, and fills matching local values. Keys missing locally appear blank. GET/POST /api/configuration loads the form and saves only changed values to .env.local; .env.sample is never changed. Development uses the project’s .env.local; packaged builds use a writable .env.local in Electron’s user-data folder. Runtime values apply after saving, while build settings require a restart or rebuild. Configuration requests are restricted to the app using an IPC-provided token, and saves reject stale revisions.

General Settings includes a saved Theme dropdown: Articles Media preserves the original styling, Windows uses Segoe UI with compact blue-accented controls, and iOS uses system fonts with rounded grouped surfaces and segmented navigation. Each theme supports the separate Dark mode preference and applies to navigation, forms, dialogs, calendar controls, and dashboard surfaces.

Navbar, native window, system tray, and macOS Dock icons follow the selected theme. Windows taskbar relaunch/group metadata always references the original Articles Media ICO instead of generated theme icons. Windows controls the final taskbar display and may retain pinned shortcut icons. Restart after preload/main changes; rebuild installed packages for updated resources and re-pin existing shortcuts if Windows retains the Electron icon.

Settings includes **Restart Application** above **Exit Application**. Restart relaunches the Electron process and local API, preserving the launch mode. Development uses the active Forge launcher to retain Vite; packaged builds use Electron’s relaunch support. Both actions are also available in the tray menu. Restart the development launcher manually once after installing this change so the new lifecycle handlers are loaded.

## Browser access

Start the desktop app, then choose **Open in Browser** from its tray menu or **Settings → General → Browser access**. The local website prefers `http://127.0.0.1:3000`. If that port is occupied, the app selects a free port; General settings displays the actual address and both Open in Browser actions use it.

For development with the browser as the interface, run `npm run start:web`. This starts the Electron backend and tray, opens the website, and leaves the desktop window closed. Installed executables also accept `--web`. Use **Restart** in the tray menu to restart the backend, or **Quit** to stop it.

Development redirects the local web entry to Vite with the actual API address. Packaged builds serve the built interface and API from the same local server. The normal Vite development URL also proxies API requests to port 3000; use the app’s Open in Browser action when the server is using a fallback port.

The website is available on the same computer while Articles Backups is running. It manages backups and templates on that computer. Interface preferences and additional storage-location selections are saved separately in each browser/origin and the desktop window. Configuration secrets, system startup controls, and the Exit Application button remain available in the desktop window.

## Open-source notice

Copyright © 2026 Articles Media and contributors.

Articles Backups is free and open source software. You are welcome to use, copy, modify, and share it, including modified versions. Please retain credit to Articles Media and the original copyright and permission notices in copies and distributions of the software. Third-party components and assets remain subject to their respective licenses.

The software is provided **“as is,” without warranty of any kind**, express or implied, including warranties of merchantability, fitness for a particular purpose, or noninfringement. To the fullest extent permitted by applicable law, Articles Media, the authors, and contributors are not responsible or liable for any claims, damages, data loss, backup failures, or other losses arising from the use, modification, or distribution of this software.
