# Process GPX files only in the browser

The launch site has no backend, and a runner's GPX file is personal location data that the product does not need to keep. We parse the file and build the Route and Poster entirely in the browser, so the file never leaves the device; this lets the page claim browser-local processing truthfully and avoids storage and privacy obligations. The trade-off is that a visitor's Poster cannot be saved, reopened on another device, or shared.
