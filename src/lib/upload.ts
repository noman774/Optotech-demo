/** Resize an uploaded image to a compact data URL so the demo can keep it in local storage. */
export function imageToDataUrl(file: File, max = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL("image/jpeg", quality))
    }
    img.onerror = reject
    img.src = url
  })
}

/** Videos stay in memory for this browser session only (the real app uploads them to storage). */
export const videoToObjectUrl = (file: File) => URL.createObjectURL(file)

export const isVideoUrl = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u) || u.startsWith("blob:")
