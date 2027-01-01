(() => {
  "use strict";
  const TOKEN_KEY = "svenska-github-token";
  const BASELINE_KEY = "svenska-github-sync-baseline";
  const API_URL = "https://api.github.com/repos/sesqual/Svenska/contents/data/svenska.json";
  const BRANCH = "develop";
  let currentSha = null;
  let timer = null;
  let busy = false;

  const el = id => document.getElementById(id);
  const status = message => { if (el("sync-status")) el("sync-status").textContent = message; };
  const token = () => localStorage.getItem(TOKEN_KEY) || "";
  const headers = value => ({
    "Accept": "application/vnd.github+json",
    "Authorization": "Bearer " + value,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  });
  async function readRemote(value) {
    const response = await fetch(API_URL + "?ref=" + BRANCH, { headers: headers(value), cache: "no-store" });
    if (response.status === 404) throw new Error("Die Datei data/svenska.json wurde nicht gefunden.");
    if (!response.ok) throw new Error("GitHub-Lesefehler (" + response.status + "). Token-Berechtigung prüfen.");
    const file = await response.json();
    const binary = atob(file.content.replace(/\n/g, ""));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    return { sha: file.sha, data: JSON.parse(text) };
  }
  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary);
  }
  function appDataFrom(remote) {
    return remote.data && remote.data.appData && typeof remote.data.appData === "object" ? remote.data.appData : null;
  }
  async function writeRemote(value, sha, appData) {
    const payload = {
      message: "Svenska: Lernstand synchronisieren",
      branch: BRANCH,
      sha,
      content: encodeBase64(JSON.stringify({
        schemaVersion: 2,
        revision: Number(window.svenskaRemoteRevision || 0) + 1,
        updatedAt: new Date().toISOString(),
        appData
      }, null, 2) + "\n")
    };
    const response = await fetch(API_URL, { method: "PUT", headers: headers(value), body: JSON.stringify(payload) });
    if (!response.ok) {
      if (response.status === 409 || response.status === 422) throw new Error("GitHub-Daten wurden zwischenzeitlich geändert. Bitte zuerst „Jetzt synchronisieren“ erneut versuchen; nichts wurde überschrieben.");
      throw new Error("GitHub-Schreibfehler (" + response.status + "). Token-Berechtigung prüfen.");
    }
    const result = await response.json();
    currentSha = result.content.sha;
    window.svenskaRemoteRevision = payload.revision;
    localStorage.setItem(BASELINE_KEY, JSON.stringify(appData));
  }
  async function connect() {
    const entered = el("github-token").value.trim();
    if (entered) localStorage.setItem(TOKEN_KEY, entered);
    const value = token();
    if (!value) { status("Bitte zuerst deinen GitHub-Token eintragen."); return; }
    busy = true;
    status("Verbinde mit GitHub …");
    try {
      const remote = await readRemote(value);
      currentSha = remote.sha;
      window.svenskaRemoteRevision = Number(remote.data.revision || 0);
      const remoteApp = appDataFrom(remote);
      const local = window.svenskaGetData();
      const baselineText = localStorage.getItem(BASELINE_KEY);
      const baseline = baselineText ? JSON.parse(baselineText) : null;
      const localHasContent = (local.words?.length || 0) + (local.folders?.length || 0) + (local.learningDays?.length || 0) > 0;
      if (!remoteApp) {
        await writeRemote(value, currentSha, local);
        status("Erster Lernstand wurde in GitHub gespeichert.");
      } else if (!baseline) {
        if (!localHasContent) {
          window.svenskaSetData(remoteApp);
          localStorage.setItem(BASELINE_KEY, JSON.stringify(remoteApp));
          status("GitHub-Lernstand wurde auf dieses Gerät geladen.");
        } else if (JSON.stringify(local) === JSON.stringify(remoteApp)) {
          localStorage.setItem(BASELINE_KEY, JSON.stringify(local));
          status("Bereits identisch – erfolgreich verbunden.");
        } else {
          status("Auf beiden Seiten gibt es bereits Daten. Zum Schutz wurde nichts überschrieben. Bitte sichere zuerst deinen lokalen Stand.");
        }
      } else {
        const localChanged = JSON.stringify(local) !== JSON.stringify(baseline);
        const remoteChanged = JSON.stringify(remoteApp) !== JSON.stringify(baseline);
        if (localChanged && remoteChanged) {
          status("Synchronisationskonflikt: Beide Seiten wurden geändert. Nichts wurde überschrieben.");
        } else if (remoteChanged) {
          window.svenskaSetData(remoteApp);
          localStorage.setItem(BASELINE_KEY, JSON.stringify(remoteApp));
          status("Neuere Daten von GitHub geladen.");
        } else if (localChanged) {
          await writeRemote(value, currentSha, local);
          status("Lokale Änderungen wurden mit GitHub synchronisiert.");
        } else {
          localStorage.setItem(BASELINE_KEY, JSON.stringify(local));
          status("Bereits aktuell – erfolgreich verbunden.");
        }
      }
    } catch (error) {
      status(error.message || "Synchronisierung fehlgeschlagen.");
    } finally { busy = false; }
  }
  async function syncNow() {
    if (!token()) { status("Bitte zuerst deinen GitHub-Token eintragen."); return; }
    if (busy) return;
    busy = true;
    status("Prüfe GitHub auf Änderungen …");
    try {
      const remote = await readRemote(token());
      currentSha = remote.sha;
      window.svenskaRemoteRevision = Number(remote.data.revision || 0);
      const remoteApp = appDataFrom(remote);
      const local = window.svenskaGetData();
      const baselineText = localStorage.getItem(BASELINE_KEY);
      const baseline = baselineText ? JSON.parse(baselineText) : null;
      const localHasContent = (local.words?.length || 0) + (local.folders?.length || 0) + (local.learningDays?.length || 0) > 0;
      if (remoteApp && !baseline) {
        if (!localHasContent) {
          window.svenskaSetData(remoteApp);
          localStorage.setItem(BASELINE_KEY, JSON.stringify(remoteApp));
          status("GitHub-Lernstand wurde auf dieses Gerät geladen.");
        } else if (JSON.stringify(local) === JSON.stringify(remoteApp)) {
          localStorage.setItem(BASELINE_KEY, JSON.stringify(local));
          status("Bereits identisch – erfolgreich verbunden.");
        } else {
          status("Auf beiden Seiten gibt es bereits Daten. Zum Schutz wurde nichts überschrieben.");
        }
      } else if (remoteApp && baseline && JSON.stringify(local) !== JSON.stringify(baseline) && JSON.stringify(remoteApp) !== JSON.stringify(baseline)) {
        status("Synchronisationskonflikt: Beide Seiten wurden geändert. Zum Schutz deiner Daten wurde nichts überschrieben.");
      } else if (remoteApp && baseline && JSON.stringify(remoteApp) !== JSON.stringify(baseline)) {
        window.svenskaSetData(remoteApp);
        localStorage.setItem(BASELINE_KEY, JSON.stringify(remoteApp));
        status("Neuere Daten von GitHub geladen.");
      } else if (!remoteApp || JSON.stringify(local) !== JSON.stringify(remoteApp)) {
        await writeRemote(token(), currentSha, local);
        status("Dein Lernstand wurde zu GitHub hochgeladen.");
      } else {
        localStorage.setItem(BASELINE_KEY, JSON.stringify(local));
        status("Alles aktuell – synchronisiert.");
      }
    } catch (error) { status(error.message || "Synchronisierung fehlgeschlagen."); }
    finally { busy = false; }
  }
  function schedule() {
    if (!token() || busy) return;
    clearTimeout(timer);
    timer = setTimeout(() => syncNow(), 1800);
  }
  async function setPhoneAsMaster() {
    if (!token()) { status("Bitte zuerst den GitHub-Token auf diesem Handy verbinden."); return; }
    if (busy) return;
    if (!window.confirm("Der Lernstand auf DIESEM Handy wird zum Hauptstand. Der bisherige GitHub-Lernstand wird ersetzt. Möchtest du fortfahren?")) return;
    busy = true;
    status("Übernehme den Lernstand dieses Handys …");
    try {
      const remote = await readRemote(token());
      currentSha = remote.sha;
      const local = window.svenskaGetData();
      await writeRemote(token(), currentSha, local);
      status("Fertig! Der Lernstand dieses Handys ist jetzt der gemeinsame Stand. Verbinde das zweite Gerät erneut und synchronisiere dort.");
    } catch (error) {
      status(error.message || "Hauptstand konnte nicht festgelegt werden.");
    } finally { busy = false; }
  }
  function disconnect() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(BASELINE_KEY);
    currentSha = null;
    el("github-token").value = "";
    status("Token und lokaler Synchronisierungsabgleich wurden von diesem Browser gelöscht.");
  }
  el("sync-connect-button")?.addEventListener("click", connect);
  el("sync-now-button")?.addEventListener("click", syncNow);
  el("sync-phone-master-button")?.addEventListener("click", setPhoneAsMaster);
  el("sync-disconnect-button")?.addEventListener("click", disconnect);
  if (token()) status("Token ist auf diesem Gerät gespeichert. Tippe auf „Jetzt synchronisieren“.");
  window.svenskaSync = { schedule, syncNow };
})();