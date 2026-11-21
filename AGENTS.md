# Project instructions

## Environment files

Never attempt to read .env files, never try and follow .env file configuration paths.

## MUI Usage

Make sure to be using recent knowledge for MUI 9, a lot has changed between versions so refer to docs if needed, make sure all element styles are done via sx prop object. Keep global resets, document styles, and shared layout CSS variables in MuiCssBaseline.styleOverrides in src/themes/createAppTheme.js; do not add separate CSS or SCSS files.

## UI themes

- All new or changed UI must support the three themes in Settings: Articles Media, Windows, and iOS. Each must support both light and dark mode.
- Articles Media is the default and preserves the established branded appearance, including the black pill navigation and dashboard stats. Keep platform-specific changes scoped to Windows or iOS.
- Use the theme catalog in src/themes/catalog.js and the theme factory in src/themes/createAppTheme.js. The selected theme is stored in useSiteStore; normalize unknown or missing values to articles-media. Preserve the user's explicit theme choice.
- Prefer MUI palette, typography, shape, and component overrides. For custom elements, use theme.appAppearance or the layout CSS variables defined by MuiCssBaseline in src/themes/createAppTheme.js. Avoid hardcoded colors, fonts, radii, and shadows that bypass the selected theme. When a new visual token is needed, define its behavior for all three themes and both modes.
- Windows elements should use Segoe UI/system fallbacks, blue accents, compact controls, restrained corners, and subtle borders. iOS elements should use the system font stack, grouped surfaces, rounded controls, segmented navigation, and blue accents. Use system fonts for platform UI. The navbar’s “By Articles Media” byline explicitly uses Google Fonts Caveat with a local cursive fallback.
- Keep hover, selected, disabled, error, and keyboard-focus states readable in every theme. Respect reduced-motion preferences.
- The navbar is fixed at the top. The app shell supplies the single shared top offset; use --app-navbar-height and --app-content-height for page viewport calculations and sticky offsets, and do not add a second navbar offset inside individual pages.
- The navbar's total height must always be exactly 50px, including padding and borders, in every theme and viewport. Do not allow rows or links to wrap and increase its height. Constrain logos and controls; use compact branding and horizontal navigation scrolling on narrow screens.
- Navbar logos follow the selected theme: src/logo-small.png for Articles Media, public/img/windows-11-logo.webp for Windows, and public/img/apple-logo.png for iOS. Keep the Apple logo visible in both modes. Public asset URLs must resolve correctly in development and packaged Electron builds; follow the document.baseURI-relative approach in Navbar.jsx.
- Check custom surfaces as well as MUI components when adding UI, including navigation, dashboard stats, charts, calendar controls, dialogs, toolbars, and backup lists. Do not leave a new element permanently styled for only one theme.
- Navbar, native window, and system tray icons follow the selected theme through src/nativeIcons.js and its preload bridge; macOS also updates its Dock icon. The Windows taskbar relaunch/group icon must always reference the original Articles Media logo.ico, never a generated theme ICO. Keep all native assets in Forge extraResource and the Windows AppUserModelID aligned with the Squirrel package and executable names. Do not use process.execPath as the application ID.
