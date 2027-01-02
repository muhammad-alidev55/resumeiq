
import ImageKit, { toFile } from "@imagekit/nodejs";

const client = new ImageKit({
  privateKey: process.env.IMAGEKIT_KEY,
});

async function uploadFile(buffer, uploadFileName) {
  const file = await toFile(buffer, uploadFileName);

  const result = await client.files.upload({
    file,
    fileName: uploadFileName,
  });

  return result;
}

export default uploadFile;
