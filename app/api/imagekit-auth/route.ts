// Direct browser signing bypasses checkout upload validation.
export function GET() {
  return new Response(null, { status: 410 });
}
