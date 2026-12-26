/* Runs in the background of the phone or browser: shows a message that was sent to this page, and opens the page when it is tapped.
   Keeps nothing and never touches how the page is loaded. phone.py puts it online as sw.js */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch (x) { /* nothing readable in it: phones insist on showing something anyway */ }
  const icon = { icon: "icon-192.png", data: { go: n.navigate || "./" } }, again = n.tag ? { tag: n.tag, renotify: true } : {};
  const jobs = [self.registration.showNotification(n.title || "NBA", { body: n.body || "", lang: n.lang || "", ...icon, ...again })];
  if (n.app_badge && self.navigator.setAppBadge) jobs.push(self.navigator.setAppBadge(+n.app_badge).catch(() => {}));
  e.waitUntil(Promise.all(jobs));
});
/* the page that is open already goes there itself; otherwise it is opened there */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const to = new URL((e.notification.data && e.notification.data.go) || "./", self.registration.scope);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(all => {
    const open = all.find(c => new URL(c.url).pathname === to.pathname);
    if (!open) return self.clients.openWindow(to.href);
    if (to.hash) open.postMessage({ go: to.hash.slice(1) });
    return open.focus();
  }));
});
