// API Route: Dokumentum feltöltés fogadása
// Production-ban: fájlok cloud storage-ba (S3/Azure Blob) kerülnek, vírusvizsgálattal

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files || files.length === 0) {
      return Response.json({ error: 'Nincs feltöltött fájl' }, { status: 400 });
    }

    // POC: csak validálunk; production-ban cloud-ba mentjük és URL-t adunk vissza
    const uploadedFiles = files.map((file, idx) => ({
      id: `file_${idx}_${Date.now()}`,
      name: file.name,
      size: file.size,
      type: file.type,
    }));

    return Response.json({
      success: true,
      files: uploadedFiles,
      message: `${files.length} fájl sikeresen fogadva`,
    });
  } catch (error) {
    return Response.json({ error: 'Feltöltési hiba: ' + error.message }, { status: 500 });
  }
}
