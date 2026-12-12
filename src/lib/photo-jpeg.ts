export async function photoJpeg(src: string, clockwise = false): Promise<Blob> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.width = clockwise ? height : width;
  canvas.height = clockwise ? width : height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Couldn’t prepare a photo.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (clockwise) {
    context.translate(height, 0);
    context.rotate(Math.PI / 2);
  }
  context.drawImage(image, 0, 0, width, height);
  return new Promise((resolve, reject) => canvas.toBlob(
    (file) => file ? resolve(file) : reject(new Error("Couldn’t prepare a photo.")),
    "image/jpeg", 0.85,
  ));
}
