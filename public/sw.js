const CACHE_NAME = 'nrp-cache-v1';
const OFFLINE_URLS = [
	'/',
	'/index.html',
	'/styles.css',
	'/app.js',
];

self.addEventListener('install', (e) => {
	e.waitUntil(
		caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_URLS))
	);
	self.skipWaiting();
});

self.addEventListener('activate', (e) => {
	e.waitUntil(
		caches.keys().then((keys) =>
			Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
		)
	);
	self.clients.claim();
});

self.addEventListener('fetch', (e) => {
	const { request } = e;
	if (request.method !== 'GET') return;
	// Network-first for API, cache-first for static
	if (request.url.includes('/api/')) {
		e.respondWith(
			fetch(request).catch(() => caches.match('/index.html'))
		);
		return;
	}
	e.respondWith(
		caches.match(request).then((res) => res || fetch(request))
	);
});

