const port = process.env.PORT || 18196;
const maxAttempts = 40;
const delay = ms => new Promise(r => setTimeout(r, ms));

async function waitForMetro() {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`http://localhost:${port}/`, {
        headers: { 'expo-platform': 'ios', Accept: 'application/json' },
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) return res;
    } catch {}
    await delay(2000);
  }
  return null;
}

async function run() {
  console.log('[prewarm] Waiting for Metro...');
  const manifestRes = await waitForMetro();
  if (!manifestRes) {
    console.log('[prewarm] Metro did not start — skipping');
    return;
  }

  let bundlePath;
  try {
    const manifest = await manifestRes.json();
    const url = manifest?.launchAsset?.url;
    if (!url) { console.log('[prewarm] No bundleUrl in manifest'); return; }
    bundlePath = new URL(url).pathname + new URL(url).search;
  } catch (e) {
    console.log('[prewarm] Could not parse manifest:', e.message);
    return;
  }

  console.log('[prewarm] Pre-warming iOS bundle...');
  try {
    const t = Date.now();
    const res = await fetch(`http://localhost:${port}${bundlePath}`, {
      signal: AbortSignal.timeout(120_000),
    });
    await res.arrayBuffer();
    console.log(`[prewarm] iOS bundle ready in ${((Date.now() - t) / 1000).toFixed(1)}s`);
  } catch (e) {
    console.log('[prewarm] Bundle prewarm failed:', e.message);
  }
}

run();
