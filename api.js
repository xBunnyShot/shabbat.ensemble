// Serveur Apps Script : POST en text/plain, pour éviter la requête préliminaire qu'il ne sait pas traiter.
export const demo = null;
let jeton = null; try { jeton = localStorage.getItem('se-jeton'); } catch {}
// Copie pour sw.js, qui n'a pas accès à localStorage.
const garder = async t => {
  jeton = t;
  try { t ? localStorage.setItem('se-jeton', t) : localStorage.removeItem('se-jeton'); } catch {}
  try { const c = await caches.open('se'); t ? await c.put('jeton', new Response(t)) : await c.delete('jeton'); } catch {}
};
// Dérivation lente dans le navigateur : le mot de passe lui-même n'est jamais transmis.
export async function deriver(email, mdp) {
  const u = s => new TextEncoder().encode(s), k = await crypto.subtle.importKey('raw', u(mdp.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: u('shabbat-ensemble|' + email.trim().toLowerCase()), iterations: 600000 }, k, 256);
  return btoa(String.fromCharCode(...new Uint8Array(b)));
}
export async function api(action, args = {}) {
  if (!self.SE_SERVEUR) throw new Error("L'adresse du serveur manque dans config.js.");
  let j;
  try { j = await (await fetch(self.SE_SERVEUR, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, args, jeton }) })).json(); }
  catch { throw new Error('Serveur injoignable. Vérifiez votre connexion et réessayez.'); }
  if (j.jeton) await garder(j.jeton);
  if (action === 'sortir' || action === 'supprimer' || j.status === 401 && jeton && action !== 'connecter' && action !== 'installer') await garder(null);
  if (j.erreur) throw Object.assign(new Error(j.erreur), { status: j.status });
  return j;
}
