// Store one completed operation per record, including each retry, without API headers.
let database;
function openHistory() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open("DET-forge-requests:" + new URL(".", location.href).pathname, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("requests", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}
export async function historyStore(operation, record) {
  const db = await openHistory();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("requests", operation === "getAll" ? "readonly" : "readwrite");
    const store = tx.objectStore("requests");
    const request = operation === "put" ? store.put(record) : store[operation]();
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}
