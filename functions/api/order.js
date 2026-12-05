export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "method not allowed" }), { status: 405, headers: { "Content-Type": "application/json" } });
  }
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const order = (body.order || "").toString().slice(0, 2000);
  if (!order) {
    return new Response(JSON.stringify({ ok: false, error: "empty order" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
  const token = (env && env.PUSHPLUS_TOKEN) || (typeof process !== "undefined" && process.env && process.env.PUSHPLUS_TOKEN) || "";
  if (!token) {
    return new Response(JSON.stringify({ ok: false, error: "push not configured" }), { status: 503, headers: { "Content-Type": "application/json" } });
  }
  const now = new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
  const content = "许琳宝宝刚点了菜（" + now + "）：\n\n" + order;
  let data = {};
  try {
    const resp = await fetch("https://www.pushplus.plus/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token, title: "许琳宝宝点菜了", content: content, template: "txt" }),
    });
    data = await resp.json().catch(function () { return {}; });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: "push request failed" }), { status: 502, headers: { "Content-Type": "application/json" } });
  }
  if (data && data.code === 200) {
    return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
  }
  return new Response(JSON.stringify({ ok: false, error: (data && data.msg) || "push failed" }), { status: 502, headers: { "Content-Type": "application/json" } });
}
