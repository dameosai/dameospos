"use client";
let refreshing;
export async function request(path, data, retry = true) {
  const r = await fetch("/api/" + path, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });
  if (
    r.status === 401 &&
    retry &&
    !["login", "refresh", "logout"].includes(path)
  ) {
    refreshing ??= request("refresh", {}, false).finally(() => {
      refreshing = null;
    });
    await refreshing;
    return request(path, data, false);
  }
  const result = await r.json().catch(() => ({ error: "Service unavailable" }));
  if (!r.ok) throw Object.assign(Error(result.error), { status: r.status });
  return result;
}
export const agent = { avatar: "/logo/dameosai.png" };
export let state = {};
export const list = (k) =>
  state.documents?.find((x) => x.kind === k)?.data || [];
let pending = Promise.resolve();
function queue(task) {
  const job = pending.then(task);
  pending = job.catch(() => {});
  return job;
}
export function load() {
  return queue(sync);
}
async function sync() {
  const next = await request("state");
  if (agent.id && agent.id !== next.user.id) {
    location.reload();
    throw Error("Account changed");
  }
  if (JSON.stringify(next) === JSON.stringify(state)) return;
  state = next;
  Object.assign(agent, next.user);
  for (const name of [
    "pos_data_updated",
    "kitchen_data_updated",
    "menu_updated",
    "admin_users_updated",
    "pos_reservations_updated",
  ])
    window.dispatchEvent(new Event("DameosPOS_" + name));
  window.dispatchEvent(new Event("storage"));
}
export function write(path, data) {
  return queue(async () => {
    const result = await request(path, data);
    await sync();
    return result;
  });
}
let changes = {};
export function save(kind, data) {
  const existing = state.documents.find((x) => x.kind === kind);
  const revision = changes[kind]?.revision ?? existing?.revision ?? 0;
  changes[kind] = { data, revision };
  if (existing) existing.data = data;
  else state.documents.push({ kind, data, revision });
  queueMicrotask(() => {
    if (!Object.keys(changes).length) return;
    const batch = changes;
    changes = {};
    write("documents", batch).catch((e) => {
      alert(e.message);
      location.reload();
    });
  });
}
export async function submit(kind, data) {
  try {
    await request("submit/" + kind, data);
    return true;
  } catch (e) {
    alert(e.message);
    return false;
  }
}
