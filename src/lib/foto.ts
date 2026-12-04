import { reduzirDimensoes } from '../logic/conclusao'

/** Comprime no próprio celular: lado maior até 1600 px, JPEG 0.8. Respeita a rotação da câmera. */
export async function comprimirFoto(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
  const { largura, altura } = reduzirDimensoes(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, largura, altura)
  bmp.close()
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('Não deu pra ler a foto'))), 'image/jpeg', 0.8),
  )
}
