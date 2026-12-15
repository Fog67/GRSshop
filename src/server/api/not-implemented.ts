export function notImplemented() {
  return Response.json({ error: "Not implemented" }, { status: 501 });
}
