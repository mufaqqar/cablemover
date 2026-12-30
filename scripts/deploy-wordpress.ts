/**
 * Deploy the CableMover Core plugin and import all exported content into the
 * live WordPress site using the admin credentials in .env.
 *
 * Steps:
 *  1. Log in via wp-login.php (cookie auth).
 *  2. Upload export/cablemover-core.zip via /wp-admin/update.php?action=upload-plugin.
 *  3. Activate cablemover-core via the WP REST plugin endpoint.
 *  4. Upload export/cablemover-data.json via admin-post.php (cm_upload_import).
 *  5. Drive the 25-item AJAX importer (posts phase, then relations phase).
 *
 * Safe to re-run: uploads overwrite, activation is idempotent, and import rows
 * are keyed by (post_type, slug).
 */
import fs from 'node:fs';
import path from 'node:path';

function readEnvFile(filePath: string): Record<string, string> {
  const env: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return env;
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

const env = { ...readEnvFile(path.join(process.cwd(), '.env')), ...process.env };
const graphqlUrl = env.WORLDPRESS_API || '';
if (!graphqlUrl) throw new Error('WORLDPRESS_API not set in .env');
const base = new URL(graphqlUrl).origin;
const username = env.WORLDPRESS_USERNAME || '';
const password = env.WORDPRESS_PASSWORD || '';
if (!username || !password) {
  throw new Error('WORLDPRESS_USERNAME and WORDPRESS_PASSWORD must be set in .env');
}

class WpClient {
  private cookie = '';

  async login(): Promise<void> {
    const body = new URLSearchParams({
      log: username,
      pwd: password,
      'wp-submit': 'Log In',
      redirect_to: `${base}/wp-admin/`,
      testcookie: '1',
    });
    const res = await fetch(`${base}/wp-login.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: 'wordpress_test_cookie=WP+Cookie+check',
      },
      body,
      redirect: 'manual',
    });
    this.captureCookies(res);
    const location = res.headers.get('location') || '';
    if (res.status !== 302 || !location.startsWith(`${base}/wp-admin`)) {
      throw new Error(`WordPress login failed (status ${res.status}, location ${location})`);
    }
    const verify = await this.get('/wp-admin/');
    if (verify.status !== 200 || !(await verify.text()).includes('wpadminbar')) {
      throw new Error('Logged in but wp-admin verification failed');
    }
    console.log('Logged in to WordPress admin.');
  }

  private captureCookies(res: Response): void {
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    const jar = new Map<string, string>();
    for (const pair of this.cookie.split('; ')) {
      const eq = pair.indexOf('=');
      if (eq > 0) jar.set(pair.slice(0, eq), pair.slice(eq + 1));
    }
    for (const header of setCookies) {
      const pair = header.split(';')[0];
      const eq = pair.indexOf('=');
      if (eq > 0) {
        if (/^wordpress_logged_in_|^wordpress_sec_/.test(pair.slice(0, eq)) && /=\s*$/.test(pair)) {
          jar.delete(pair.slice(0, eq)); // logout cookie
        } else {
          jar.set(pair.slice(0, eq), pair.slice(eq + 1));
        }
      }
    }
    this.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  private headers(extra: Record<string, string> = {}): HeadersInit {
    return { Cookie: this.cookie, ...extra };
  }

  async get(urlPath: string, init: RequestInit = {}): Promise<Response> {
    const res = await fetch(`${base}${urlPath}`, {
      ...init,
      headers: this.headers(init.headers as Record<string, string>),
      redirect: 'manual',
    });
    this.captureCookies(res);
    return res;
  }

  async post(urlPath: string, body: BodyInit, extra: Record<string, string> = {}): Promise<Response> {
    const res = await fetch(`${base}${urlPath}`, {
      method: 'POST',
      headers: this.headers(extra),
      body,
      redirect: 'manual',
    });
    this.captureCookies(res);
    return res;
  }
}

function extractFormNonce(html: string, needle: string): string {
  const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g) || [];
  const form = forms.find((f) => f.includes(needle));
  if (!form) throw new Error(`Could not find form containing "${needle}"`);
  const nonce = form.match(/name="_wpnonce"\s+value="([a-f0-9]+)"/)?.[1]
    || form.match(/value="([a-f0-9]+)"\s+name="_wpnonce"/)?.[1];
  if (!nonce) throw new Error(`Could not find _wpnonce in form containing "${needle}"`);
  return nonce;
}

function extractScriptsNonce(html: string, action: string): string {
  const escaped = action.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(new RegExp(`wp_create_nonce\\(\\s*['"]${escaped}['"]\\s*\\)[\\s\\S]{0,200}?['"]([a-f0-9]{10})['"]`))
    || html.match(new RegExp(`['"]([a-f0-9]{10})['"][\\s\\S]{0,200}?wp_create_nonce\\(\\s*['"]${escaped}['"]`));
  if (!match) throw new Error(`Could not find nonce for ${action}`);
  return match[1];
}

async function main(): Promise<void> {
  const client = new WpClient();
  await client.login();

  // REST nonce from plugins.php for plugin activation.
  const pluginsPage = await (await client.get('/wp-admin/plugins.php')).text();
  const restNonce = pluginsPage.match(/"nonce":"([a-f0-9]+)"/)?.[1];
  if (!restNonce) throw new Error('Could not find REST nonce on plugins.php');

  const pluginsRes = await client.get('/wp-json/wp/v2/plugins', {
    headers: { 'X-WP-Nonce': restNonce },
  });
  if (pluginsRes.status !== 200) throw new Error(`plugins REST returned ${pluginsRes.status}`);
  const plugins = (await pluginsRes.json()) as Array<{ plugin: string; status: string; name: string }>;
  const installed = plugins.some((p) => p.plugin === 'cablemover-core/cablemover-core.php');
  const active = plugins.some((p) => p.plugin === 'cablemover-core/cablemover-core.php' && p.status === 'active');
  console.log(`Plugin installed: ${installed}, active: ${active}`);

  if (!installed) {
    const zipPath = path.join(process.cwd(), 'export', 'cablemover-core.zip');
    if (!fs.existsSync(zipPath)) {
      throw new Error('export/cablemover-core.zip missing; run: npm run package:wp');
    }
    const uploadPage = await (await client.get('/wp-admin/plugin-install.php?tab=upload')).text();
    const uploadNonce = extractFormNonce(uploadPage, 'name="pluginzip"');
    const form = new FormData();
    form.append('_wpnonce', uploadNonce);
    form.append('_wp_http_referer', '/wp-admin/plugin-install.php?tab=upload');
    form.append('pluginzip', new Blob([fs.readFileSync(zipPath)], { type: 'application/zip' }), 'cablemover-core.zip');
    form.append('install-plugin-submit', 'Install Now');
    const uploadRes = await client.post('/wp-admin/update.php?action=upload-plugin', form);
    const uploadHtml = await uploadRes.text();
    if (uploadHtml.includes('Plugin install failed') || uploadHtml.includes('Could not install')) {
      const messages = [...uploadHtml.matchAll(/<p[^>]*>([^<]*(?:failed|error|invalid|exists)[^<]*)<\/p>/gi)].map((m) => m[1]);
      throw new Error(`Plugin upload failed: ${messages.join(' | ') || uploadHtml.slice(0, 400)}`);
    }
    console.log('Uploaded cablemover-core.zip.');
  }

  if (!active) {
    const activateRes = await client.post(
      '/wp-json/wp/v2/plugins/cablemover-core%2Fcablemover-core.php',
      JSON.stringify({ status: 'active' }),
      { 'Content-Type': 'application/json', 'X-WP-Nonce': restNonce },
    );
    if (activateRes.status !== 200) {
      throw new Error(`Plugin activation failed (${activateRes.status}): ${(await activateRes.text()).slice(0, 500)}`);
    }
    console.log('Activated CableMover Core.');
  }

  // Verify the new admin pages exist and grab nonces.
  const importPage = await (await client.get('/wp-admin/admin.php?page=cablemover-import')).text();
  const uploadNonce = extractFormNonce(importPage, 'name="cm_import_file"');
  const ajaxNonce = extractScriptsNonce(importPage, 'cm_import_nonce');
  console.log('Found import upload and AJAX nonces.');

  const dataPath = path.join(process.cwd(), 'export', 'cablemover-data.json');
  if (!fs.existsSync(dataPath)) {
    throw new Error('export/cablemover-data.json missing; run: npm run export:wp');
  }
  const payload = JSON.parse(fs.readFileSync(dataPath, 'utf8')) as { posts: unknown[] };
  console.log(`Import payload contains ${payload.posts.length} posts.`);

  const uploadForm = new FormData();
  uploadForm.append('_wpnonce', uploadNonce);
  uploadForm.append('_wp_http_referer', '/wp-admin/admin.php?page=cablemover-import');
  uploadForm.append(
    'cm_import_file',
    new Blob([fs.readFileSync(dataPath)], { type: 'application/json' }),
    'cablemover-data.json',
  );
  const uploadDataRes = await client.post('/wp-admin/admin-post.php?action=cm_upload_import', uploadForm);
  if (uploadDataRes.status !== 302) {
    throw new Error(`Data upload failed (${uploadDataRes.status}): ${(await uploadDataRes.text()).slice(0, 400)}`);
  }
  console.log('Uploaded cablemover-data.json to wp-content/uploads/cablemover-import.json.');

  let phase: 'posts' | 'relations' = 'posts';
  let offset = 0;
  let done = false;
  let batches = 0;
  let totalErrors = 0;
  const start = Date.now();

  while (!done) {
    const body = new URLSearchParams({
      action: 'cm_import_batch',
      nonce: ajaxNonce,
      phase,
      offset: String(offset),
    });
    const res = await client.post('/wp-admin/admin-ajax.php', body, {
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    if (res.status !== 200) {
      throw new Error(`AJAX batch failed (${res.status}) at ${phase}/${offset}: ${(await res.text()).slice(0, 300)}`);
    }
    const json = (await res.json()) as {
      ok: boolean;
      phase: string;
      done: boolean;
      total: number;
      nextOffset: number;
      nextPhase: 'posts' | 'relations' | 'done';
      errors: string[];
    };
    if (!json.ok) throw new Error(`Importer reported failure at ${phase}/${offset}: ${json.errors.join('; ')}`);
    if (json.errors.length) {
      totalErrors += json.errors.length;
      console.warn(`  ${phase}/${offset}: ${json.errors.length} errors: ${json.errors.slice(0, 3).join(' | ')}`);
    }
    batches += 1;
    done = json.done;
    if (done) break;
    phase = json.nextPhase === 'relations' ? 'relations' : 'posts';
    offset = json.nextOffset;
    if (batches % 20 === 0) {
      console.log(`  progress: ${phase} @ ${offset}/${json.total} (${batches} batches)`);
    }
    if (batches > Math.ceil(payload.posts.length / 25) * 2 + 10) {
      throw new Error('Importer exceeded expected batch count; aborting');
    }
  }

  console.log(`Import complete in ${batches} batches, ${((Date.now() - start) / 1000).toFixed(1)}s, ${totalErrors} item errors.`);

  const healthRes = await fetch(graphqlUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: '{ cmHealth }' }),
  });
  const healthJson = (await healthRes.json()) as { data?: { cmHealth?: string }; errors?: Array<{ message: string }> };
  if (healthJson.errors?.length) {
    throw new Error(`cmHealth GraphQL error: ${healthJson.errors.map((e) => e.message).join(' | ')}`);
  }
  console.log('cmHealth:', healthJson.data?.cmHealth);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
