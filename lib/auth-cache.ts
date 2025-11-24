export async function clearUserCache() {
  // If your /api/me uses fetch cache:
  try {
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/api/me");
  } catch {}
}
