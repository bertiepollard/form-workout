# Form
Static workout tracker. Run python3 -m http.server 8080 and visit http://localhost:8080.

## GitHub and Vercel
Extract the ZIP. Upload the contents (including moves/) to a new GitHub repository with index.html at its root. In Vercel choose Add New → Project, import the repository, select Other, leave the build command empty and deploy from the root. On Android open the production URL in Chrome and choose Add to Home screen.

## Privacy and behavior
No accounts or cloud sync. The goal picker opens on first use. Preferences, draft, routines and logs live in localStorage for this browser and origin. Clearing site data deletes them. Use the same production URL each time. Routines repeat exercise lists from a start date according to the device calendar. No notifications. Suggestions rotate a local list based on goal, equipment and completed sessions. The optional ChatGPT prompt requires manual copy and paste. No API key needed.

## Credits
Exercise data and photos from https://github.com/yuhonas/free-exercise-db (public domain), with custom labels, display filters and movement diagrams. Gym photo from https://images.unsplash.com/photo-1534438327276-14e5300c3a48 under the Unsplash license. Lucide icons 0.468.0, see LICENSE-icons.

## Android installation
Open the deployed HTTPS address in Chrome while online. Choose Install FORM when offered or use Chrome’s menu → Add to Home screen → Install. Allow the first download to complete before going offline. Exercise previews, tracking and routines work offline. ChatGPT requires internet access.

For updates increment the cache version in sw.js and keep its file list current. Close all FORM windows after an update downloads to activate it.

## Preferences and progress
Choose Light or Dark and an optional rest interval in the top-right preferences menu. Checking a set starts the timer. History charts the last ten sessions for each exercise and converts weights to your preferred unit. No sample history is added.

For 694 image files use GitHub Desktop instead of browser upload. Create a new repository, copy all extracted contents into the repository folder, commit to main and publish the repository. Import it into Vercel with the Other preset.

## Exercise library
catalog.js contains a snapshot of 451 non-custom templates returned by Hevy exercise search. The connector does not expose a full count. Titles, tracking types, muscle groups and thumbnail links come from the search results. Linked thumbnails load from Hevy's image host and may be unavailable offline. Labels for equipment and some muscle details are supplemented by FORM. No account credentials or personal Hevy templates are included.

Keep the order of catalog.js stable and append future additions. Internal indices 0–349 are reserved for older logs, routines and demonstrations. Custom exercises are stored in the local profile starting at ID 10000. No changes are sent to Hevy.

## Demonstrations
The video filter uses a list of 244 remote MP4 links matched to the exercise template IDs in clips.js. Media loads from a third-party host on demand. The browser needs internet access for these illustrations and videos. If playback fails, the preview returns to the still illustration. Climbing and snowboarding use original artwork. Existing local history and routines retain their original identifiers.

## FORM account beta
The production account endpoint uses Neon Auth email OTP and the production-only FORM_DATABASE_URL. Signed-in Plus trials run for 14 days, once per verified account. There is no payment collection or renewal. Free creation limits are enforced in the local UI. The server checks membership for backup writes. Existing cloud snapshots remain accessible after expiry.

Workout data belongs to the browser, including after logout. Use a separate browser profile on a shared device. Upload is explicit and restore replaces local history, routines and custom exercises. The snapshot excludes active sessions, preferences and equipment. Use the canonical deployment origin for authentication. The local static server supports guest mode only.
