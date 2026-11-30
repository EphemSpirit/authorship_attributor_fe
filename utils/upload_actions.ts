"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export type UploadFormState = {
  error: string | null
}

const GENERIC_ERROR = "Something went wrong. Please try again."

const getErrorMessage = async (res: Response): Promise<string> => {
  try {
    const { detail } = await res.json()
    if (typeof detail === "string" && detail.trim()) return detail
    if (Array.isArray(detail)) {
      const messages = detail.map((d) => d?.msg).filter((m) => typeof m === "string" && m)
      if (messages.length) return messages.join(", ")
    }
  } catch {
    // Non-JSON or empty body — fall through.
  }
  return GENERIC_ERROR
}

type UploadKnownResponse = {
  uploaded: unknown[]
  failed: { filename: string; detail: string }[]
  message?: string | null
}

// Returns null when the body isn't an UploadKnownResponse (e.g. a FastAPI validation error).
// Reads a clone so getErrorMessage can still read the original body.
const parseUploadResponse = async (res: Response): Promise<UploadKnownResponse | null> => {
  try {
    const data = await res.clone().json()
    if (Array.isArray(data?.uploaded) && Array.isArray(data?.failed)) return data
  } catch {
    // Non-JSON or empty body.
  }
  return null
}

export const uploadKnownDocuments = async (
  _prevState: UploadFormState,
  formData: FormData
): Promise<UploadFormState> => {
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0)
  const authorNames = String(formData.get("authors") ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)

  if (files.length === 0) return { error: "Please select at least one document." }
  if (authorNames.length === 0) return { error: "Please enter at least one author name." }

  // The API expects author_names as repeated query params: ?author_names=A&author_names=B
  const query = new URLSearchParams()
  for (const name of authorNames) query.append("author_names", name)
  const url = `${process.env.FASTAPI_URL}/documents/upload-known?${query}`

  // The endpoint takes the whole batch in one request, as repeated "files" fields.
  const body = new FormData()
  for (const file of files) body.append("files", file)

  let res: Response
  try {
    res = await fetch(url, { method: "POST", body })
  } catch {
    return { error: GENERIC_ERROR }
  }

  // 200 = at least one file stored, 422 = every file failed. Both use the
  // UploadKnownResponse shape; a 422 can also be a plain FastAPI validation error.
  const result = await parseUploadResponse(res)
  if (!result) return { error: res.ok ? GENERIC_ERROR : await getErrorMessage(res) }

  if (result.uploaded.length) revalidatePath("/authors")

  if (result.failed.length) {
    const failures = result.failed.map((f) => `${f.filename}: ${f.detail}`).join("; ")
    const saved = result.uploaded.length
      ? ` The other ${result.uploaded.length} ${result.uploaded.length === 1 ? "file was" : "files were"} saved.`
      : ""
    return { error: `Some files could not be uploaded. ${failures}.${saved}` }
  }

  if (!res.ok) return { error: result.message || GENERIC_ERROR }

  redirect("/authors")
}