import { createContext, useContext } from 'react'

export type UploadActivity = {
  beginUpload: () => void
  endUpload: () => void
}

/**
 * Lets FormDialog know a file field is uploading. Null outside a dialog, so a
 * field used on its own still manages its local busy state.
 */
export const UploadActivityContext = createContext<UploadActivity | null>(null)

export function useUploadActivity() {
  return useContext(UploadActivityContext)
}
