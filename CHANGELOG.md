# Changelog

All notable changes to Time Tracker will be documented in this file.

It is worth mentioning that the release time of each change refers to the time when the installation package is submitted to the webstore. It is about one week for Firefox to moderate packages, while only 1-2 days for Chrome and Edge.

## [4.8.2] - 2026-12-25

-  Fixed some bugs

## [4.8.1] - 2026-12-13

-  Fixed an error in the timeline that caused duplicate tracking (#987)
-  Optimized time formatting for English (non-US) locales

## [4.8.0] - 2026-12-05

-  Added an option to set the start time of each day 
-  Fixed an issue where visits to the `newtab` page were being counted
-  Optimized the opening performance of the pop-up page

## [4.7.2] - 2026-11-30

-  Optimized the display of website names in charts
-  Adapted the popup page for different zoom sizes

## [4.7.1] - 2026-11-24

-  Supported remembering the page size of tables
-  Fixed some bugs

## [4.7.0] - 2026-11-12

-  Added data password (#595)
-  Added a minimum Chrome version requirement

## [4.6.7] - 2026-11-04

-  Fixed some bugs

## [4.6.6] - 2026-10-26

-  Fixed some bugs
-  Added customized day input of pie charts on the popup page

## [4.6.5] - 2026-10-18

-  Fixed some UI bugs

## [4.6.4] - 2026-10-16

-  Optimized the color of dash heatmap
-  Supported weekly site analysis

## [4.6.3] - 2026-09-22

-  Fixed some bugs

## [4.6.2] - 2026-09-20

-  Fixed some bugs
-  Supported remote queries for all the charts of app page (#918)

## [4.6.1] - 2026-09-14

-  Fixed some bugs
-  Supported categorization on small screens

## [4.6.0] - 2026-09-09

-  Added limit countdown on sites
-  Export and import sites and categories
-  Fixed an issue of the timeline for Edge
-  Fixed an issue of badge
-  Fixed an issue of limit password

## [4.5.2] - 2026-09-01

-  Fixed a bug of focus timer (#889)

## [4.5.1] - 2026-08-29

-  Added the category filter for site habit
-  Added tooltips to site management tab
-  Prevent the removal of the limit mask

## [4.5.0] - 2026-08-22

-  Refactored site management and integrated the site rules into it
-  Added media playback time tracking
-  Added keyboard shortcuts for the search input
-  Added an icon for backup methods
-  Fixed an issue with the date range filter on mobile
-  Optimized data display on the dashboard page

## [4.4.6] - 2026-08-11

-  Fixed some bugs

## [4.4.5] - 2026-08-03

-  Not to track the time after blocked

## [4.4.4] - 2026-07-24

-  Supported unblocking when the period limit triggers

## [4.4.3] - 2026-07-13

-  Fixed a bug

## [4.4.2] - 2026-07-12

-  Supported block periods to span cross days
-  Categories is sorted alphabetically now
-  Added range filter of record page
-  Fixed some bugs

## [4.4.1] - 2026-07-06

-  Added the view of current page on the popup page
-  Improved the performance when adding a site
-  Added option syncing with Google/Edge/Firefox account

## [4.4.0] - 2026-06-29

-  Added Focus & Pomodoro
-  Refactored the background page
-  Fixed some bugs

## [4.3.7] - 2026-06-15

-  Supported custom icons for websites
-  Fixed some bugs for Mobile

## [4.3.6] - 2026-06-14

-  Fixed some bugs

## [4.3.5] - 2026-06-05

-  Fixed some bugs (#788, #790)

## [4.3.4] - 2026-06-01

-  Fixed some bugs

## [4.3.3] - 2026-05-23

-  Added Norwegian Bokmal, Hungarian, Indonesian to translate
-  Added mark line for habit average chart (#778)

## [4.3.2] - 2026-05-16

-  Urgently fixed some bugs

## [4.3.1] - 2026-05-15

-  Added share button on the popup page
-  Enabled tab group tracking by default
-  Optimized data migration from other extensions
-  Fixed some bugs

## [4.3.0] - 2026-05-11

-  Added two-factor authentication (2FA) for time limit verification
-  Optimized the behavior of time limit verification

## [4.2.3] - 2026-05-08

-  Fixed some bugs
-  Added some translations

## [4.2.2] - 2026-05-01 [For FF Mobile]

-  Fixed behavior on FF Mobile

## [4.2.1] - 2026-04-30

-  Fixed some bugs for time limit
-  Optimized the style of popup page

## [4.2.0] - 2026-04-28

-  refactored basic architecture
-  supported custom delay duration
-  added time limit on the popup page

## [4.1.7] - 2026-04-23

-  Dropped support for Firefox versions below 140
-  Fixed some issues

## [4.1.6] - 2026-04-09

-  Optimized some UI

## [4.1.5] - 2026-03-31

-  Fixed some issues

## [4.1.4] - 2026-03-30

-  Fixed some issue for Gist

## [4.1.3] - 2026-03-24

-  Add data collection permission for Firefox

## [4.1.2] - 2026-03-20

-  Supported Italian

## [4.1.1] - 2026-03-13

-  Fixed the issue of timeline

## [4.1.0] - 2026-03-07

-  Added notification
-  Supported time limits for mobile browsers

## [4.0.1] - 2026-02-27

-  Fixed an IndexedDB upgrade bug on Edge

## [4.0.0] - 2026-02-26

-  Supported IndexedDB to store the tracking data
-  Refactor the header of popup page

## [3.7.15] - 2026-01-21

-  Fixed virtual sites' data

## [3.7.14] - 2026-01-16

-  Supported more languages for the guide page

## [3.7.13] - 2026-01-13

-  Added the donation link. Thank you all guys ^^

## [3.7.12] - 2026-01-09

-  The first version of new year!
-  Fixed some bugs

## [3.7.11] - 2025-12-30

-  Fixed an issue that allowed bypassing time-limited passwords in certain situations
-  Fixed an issue where report tables did not refresh after category changes
-  Removed scrollbars from pop-up charts for improved user experience

## [3.7.10] - 2025-12-23

-   Fixed a bug on Firefox

## [3.7.9] - 2025-12-23

-   Optimized UI
-   Supported to disable the side panel for Chrome and Edge

## [3.7.8] - 2025-12-13 [For Chrome]

-   Same as v3.7.7

## [3.7.7] - 2025-12-13

-   Reverted tracking the time in split-screen mode for Chrome, which caused tracking stopping
-   Supported donut chart on the popup pages

## [3.7.6] - 2025-12-10

-   Supported tracking the time in split-screen mode for Chrome
-   Added the mask layer for date picker on the side page
-   Fixed bugs that caused errors when importing data from Web Activity Time Tracker

## [3.7.5] - 2025-11-28

-   Supported tracking files for Firefox in background script
-   All charts use system fonts
-   Optimized the interaction for modifying restriction rules
-   Fixed some bugs

## [3.7.4] - 2025-11-15

-   Improved the time display on popup page
-   Supported exporting and importing data for Android

## [3.7.3] - 2025-11-11

-   Supported Polish
-   Supported Turkish
-   Considered audible tabs as active, and not to pause tracking. Thanks to [mrfragger](https://github.com/mrfragger)
-   Fixed a bug when backup via WebDAV
-   Reduced some lint warnings from web-ext

## [3.7.2] - 2025-11-03

-   Supported to collapse the menu
-   Performance on Firefox has been optimized to address a performance issue caused by a leak of structured clone holders resulting from frequent calls to runtime.sendMessage

## [3.7.1] - 2025-10-28 [For Chrome]

-   Optimized SEO of CWS

## [3.7.0] - 2025-10-26

-   Optimized adaptation on mobile devices
-   Migrated options of popup page
-   Optimized the interaction of limit rules
-   Fixed some bugs

## [3.6.8] - 2025-10-21

-   Fixed a bug of site analysis

## [3.6.7] - 2025-10-16

-   Supported excluding subdomains for whitelist

## [3.6.6] - 2025-10-12

-   Retain the category filter of site management

## [3.6.5] - 2025-10-01

-   Supported excluding subpages when setting restriction rules, thanks to [KHDKR](https://github.com/KHDKR)
-   Optimized bundle size

## [3.6.4] - 2025-09-20

-   Use gray color for other items on the popup page

## [3.6.3] - 2025-09-11

-   Optimized the block page
-   Optimized the date range filter

## [3.6.2] - 2025-08-26

-   Fixed some bugs of timeline

## [3.6.1] - 2025-08-24

-   Supported tracking timeline (#538)

## [3.6.0] - 2025-08-21

-   Fixed a bug of backup

## [3.5.9] - 2025-08-15

-   Fixed some bugs of time limit

## [3.5.8] - 2025-08-11 [For Firefox]

-   Quickly fixed an error for Firefox

## [3.5.7] - 2025-08-11

-   Fixed some bugs
-   Added moving buttons of date range picker

## [3.5.6] - 2025-08-01

-   Fixed the scrollbar style conflict with [huaban.com](https://github.com/sheepzh/time-tracker-4-browser/issues/524)
-   Added some French and Arabic translations
-   Upgraded Echarts to v6 with a more modern style

## [3.5.5] - 2025-07-26

-   Still that bug = =
-   Added some translations, thanks to [zakno52](https://github.com/zakno52)
-   Fixed some styling errors in RTL layout

## [3.5.4] - 2025-07-23

-   Fixed a bug again

## [3.5.3] - 2025-07-14

-   I had to update something, actually fixed some bugs

## [3.5.2] - 2025-06-24

-   Supported exporting and importing the options

## [3.5.1] - 2025-06-17

-   Fixed some bugs

## [3.5.0] - 2025-06-17

-   Supported to track the time of tab groups (#481)

## [3.4.7] - 2025-06-03

-   Fixed the error of menu

## [3.4.6] - 2025-05-30

-   Optimized the performance when previewing remoting data
-   Beautified tables' style

## [3.4.5] - 2025-05-17

-   Optimized Portuguese translation

## [3.4.4] - 2025-05-15

-   Removed default filter option of the popup page
-   Add total stat of record table

## [3.4.3] - 2025-05-08

-   Optimized UI of top-k on the dashboard page (#466)
-   Limited the maximum date range for habit analysis

## [3.4.2] - 2025-04-30

-   Fixed the error of i18n

## [3.4.1] - 2025-04-28

-   Fixed the bug with mdwiki

## [3.4.0] - 2025-04-20

-   Supported to lock the limit rule
-   Optimized the translations of Traditional Chinese
-   Simplified URL configuration for time limit rules

## [3.3.4] - 2025-03-26

-   Fixed some bugs

## [3.3.3] - 2025-03-22

-   Fixed can't modify the name of site

## [3.3.2] - 2025-03-20

-   Fixed Reddit not blocked correctly

## [3.3.1] - 2025-03-16

-   Modified the English name of the extension
-   Fixed some bugs on Kiwi browser

## [3.3.0] - 2025-03-13

-   Supported Firefox for Android
-   Speeded up the content scripts
-   Supported batch generation of site aliases
-   Optimized the performance of the analysis page

## [3.2.5] - 2025-03-08

-   Fixed some bugs
-   Add days in the default time format
-   Optimized the site analysis
-   Optimized some performance issues

## [3.2.4] - 2025-02-27

-   Fixed one bug again

## [3.2.3] - 2025-02-26

-   Fixed some bugs

## [3.2.2] - 2025-02-25

-   Fixed the badge error with multiple monitors open
-   Supported setting the initial animation duration of charts

## [3.2.1] - 2025-02-20

-   Fixed some bugs
-   Optimized the pie chart of categories on the popup page

## [3.2.0] - 2025-02-16

-   Supported batch operations of limit rules
-   Supported run time tracking
-   Added a second confirmation when setting the unlock password

## [3.1.2] - 2025-02-11

-   Fixed some bugs

## [3.1.1] - 2025-02-07 [For Firefox]

-   Supported sidebar for Firefox

## [3.1.0] - 2025-01-25

-   Supported daily and weekly visit limit
-   Supported filtering records and sites for categories-unset
-   Supported analysis of category
-   Supported reminder before limit time up
-   Fixed some bugs

## [3.0.6] - 2025-01-21

-   Fixed a bug of limit effective days

## [3.0.5] - 2025-01-17

-   Fixed some bugs

## [3.0.4] - 2025-01-10

-   Fixed many bugs on a boring Friday

## [3.0.3] - 2025-01-08

-   Supported sorting queries of limit rules
-   Fixed some bugs

## [3.0.2] - 2025-01-06 [For Firefox]

-   Fixed i18n error for Firefox

## [3.0.1] - 2025-01-05 [For Firefox]

-   Fixed some style errors for Firefox

## [3.0.0] - 2025-01-05

-   Supported set category of sites

## [2.5.8] - 2024-12-27

-   Optimized the speed to open popup page
-   Fixed some bugs

## [2.5.7] - 2024-12-09

-   Fixed some bugs
-   Supported pattern for whitelist

## [2.5.6] - 2024-12-02

-   Fixed bugs of badge

## [2.5.5] - 2024-11-29

-   Supported option to stop tracking if no activity detected

## [2.5.4] - 2024-11-25

-   Optimized the performance of popup page

## [2.5.3] - 2024-11-23

-   Refactored the popup page

## [2.5.2] - 2024-11-03

-   Fixed a bug of Firefox v132

## [2.5.1] - 2024-11-01

-   Fixed some bugs

## [2.5.0] - 2024-10-19

-   Supported RTL and Arabic
-   Fixed some bugs
-   Optimized the performance of popup page

## [2.4.7] - 2024-09-28

-   Fixed some style bugs
-   Supported all time's data on popup page

## [2.4.6] - 2024-09-22

-   Fixed some bugs
-   Supported Russian

## [2.4.5] - 2024-09-08

-   Supported WebDAV to backup data (#314)

## [2.4.4] - 2024-09-01

-   Fixed some bugs about Obsidian

## [2.4.3] - 2024-08-27

-   Adapted to kiwi browser
-   Fixed the file type not detected on Windows (#310)

## [2.4.2] - 2024-08-19

-   Increased the difficulty of hard mode
-   Fixed some bugs

## [2.4.1] - 2024-08-12

-   Supported weekly limit

## [2.4.0] - 2024-08-08

-   Refactored charts on background pages
-   Fixed some styling errors

## [2.3.7] - 2024-07-28

-   Supported recording delay count after time blocking

## [2.3.6] - 2024-06-29

-   Optimized UI
-   Supported French

## [2.3.5] - 2024-06-23

-   Fixed bugs for Edge
-   Optimized UI of charts

## [2.3.4] - 2024-06-17

-   Supported effective days of limit rule
-   Optimized UI of site management (#291)

## [2.3.3] - 2024-06-05

-   Fixed some bugs
-   Improved Ukrainian translation
-   Optimized time tracking of local files

## [2.3.2] - 2024-05-14

-   Fixed bugs of limit modal

## [2.3.1] - 2024-05-11

-   Fixed a bug of limit creation

## [2.3.0] - 2024-05-08

-   Beautified the restricted page (#270)
-   Supported changing the background color of badge (#279)

## [2.2.9] - 2024-04-11

-   Supported adding virtual sites into the whitelist (#274)

## [2.2.8] - 2024-04-10

-   Fixed some UI bugs
-   Fixed bugs in Firefox caused by proxy data

## [2.2.7] - 2024-04-05

-   Supported Germany
-   Supported configuring multiple URLs for time limits (#273)

## [2.2.6] - 2024-03-30

-   Optimized UI of charts and side panel

## [2.2.5] - 2024-03-27

-   Supported side panel (#271)
-   Prevented users from editing or deleting mask layer via console (#270)

## [2.2.4] - 2024-03-25

-   Count local files by default
-   Improved PSL performance
-   Added rate link on the popup page

## [2.2.3] - 2024-03-21

-   Optimized the about page
-   Fixed some bugs of chart
-   Added Arabic for translation

## [2.2.2] - 2024-03-18

-   Added zh_TW translations
-   Fixed indicator cells for analysis

## [2.2.1] - 2024-03-17

-   Fixed some UI bugs

## [2.2.0] - 2024-03-16

-   Optimized all charts
-   Supported calendar charts for site analysis
-   Removed unnecessary menu items
-   Added about page

## [2.1.10] - 2024-03-14

-   Fixed bugs for auto syncing (#265)

## [2.1.8] - 2024-03-07

-   Fixed collection error during hibernation

## [2.1.7] - 2024-03-06 [For Firefox]

-   Fixed some bugs for backup option (#263)

## [2.1.6] - 2024-03-04

-   Removed unnecessary permissions: clipboard and webNavigation

## [2.1.5] - 2024-02-26

-   Fixed some bugs

## [2.1.4] - 2024-02-20

-   Supported Spanish

## [2.1.3] - 2024-02-17

-   Moved guide to official website (#253)

## [2.1.2] - 2024-01-25

-   Optimized verification of limit (#258)
-   Supported strict mode for limit (#244)

## [2.1.1] - 2024-01-15

-   Fixed some bugs of bing.com in Firefox
-   Optimized verification for 5 more minutes

## [2.1.0] - 2024-01-02

-   Supported Ukrainian
-   Added several charts of habits
-   Optimized badge text in screen-split mode
-   Fixed some UI bugs

## [v2.0.2] - 2023-12-12

-   Fixed error of habits (#245)

## [v2.0.1] - 2023-12-04

-   Supported new file format for History Trends Unlimited

## [v2.0.0] - 2023-11-13

-   Supported restricted period for limit rules
-   Supported limiting the time of each visit
-   Refactored the UI for configuring limit rules

## [v1.9.7] - 2023-10-17 [For Chrome]

-   Fixed crash on Qihu-360X Browser.

## [v1.9.6] - 2023-10-16

-   Supported syncing data from [History Trends Unlimited](https://chrome.google.com/webstore/detail/history-trends-unlimited/pnmchffiealhkdloeffcdnbgdnedheme). (#238)

## [v1.9.5] - 2023-09-05

-   Fixed an issue where the restriction did not take effect in full screen mode (#234).
-   Fixed the style error when setting restriction rules. (#233)

## [v1.9.4] - 2023-08-08

-   Supported syncing data with [Local REST API for Obsidian](https://github.com/coddingtonbear/obsidian-local-rest-api).
-   Display change log on the guide page and the context menu.

## [v1.9.3] - 2023-08-02

-   Supported downloading and clearing synced data.

## [v1.9.2] - 2023-07-31 [For Firefox]

-   Fixed the bug caused crash in Firefox.

## [v1.9.1] - 2023-07-25

-   Supported importing data exported from Webtime Tracker.
-   Supported importing data exported from Web Activity Time Tracker.

## [v1.9.0] - 2023-06-27

-   Supported password and verification to unlock daily limit.
-   Fixed known bugs.

## [v1.8.2] - 2023-05-20

-   Added contributor list of translation.
-   Added Portuguese localization.
-   Fixed known bugs.

## [v1.8.1] - 2023-04-12

-   Renamed from Timer to Time Tracker.

## [v1.8.0] - 2023-04-04

-   Refactored the guide page.
-   Fixed the background color of sidebar.

## [previous]

Sorry! These previous logs are lost.
