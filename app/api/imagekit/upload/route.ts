// Old clients must refresh before uploading. Existing CDN links stay valid.
export function POST() {
  return Response.json(
    { error: "Refresh the editor to upload photos." },
    { status: 410 },
  );
}
