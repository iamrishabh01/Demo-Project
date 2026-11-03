import multer, {
  type FileFilterCallback,
  type StorageEngine,
} from "multer";
import path from "node:path";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import crypto from "node:crypto";
import type { Request, RequestHandler } from "express";

const uploadRoot = path.resolve(process.cwd(), "uploads");

export const profilePictureDirectory = path.join(uploadRoot, "profile-pictures");
export const documentDirectory = path.join(uploadRoot, "documents");

fs.mkdirSync(profilePictureDirectory, { recursive: true });
fs.mkdirSync(documentDirectory, { recursive: true });

type UploadError = Error & { statusCode?: number };

const createUploadError = (message: string): UploadError =>
  Object.assign(new Error(message), { statusCode: 400 });

const storage: StorageEngine = multer.diskStorage({
  destination: (_req, file, callback) => {
    if (file.fieldname === "profile_picture") {
      callback(null, profilePictureDirectory);
      return;
    }
    if (file.fieldname === "document") {
      callback(null, documentDirectory);
      return;
    }
    callback(createUploadError(`Unsupported upload field: ${file.fieldname}`), "");
  },
  filename: (_req, file, callback) => {
    // Do not preserve a user-controlled extension. It is assigned after
    // validating the actual file signature below.
    callback(null, crypto.randomUUID());
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
): void => {
  // MIME is used only as an early usability check. It is NOT trusted as
  // proof of the file's actual type; validate the file bytes after upload.
  const allowed = file.fieldname === "profile_picture"
    ? ["image/jpeg", "image/png", "image/webp"]
    : file.fieldname === "document"
      ? [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ]
      : [];

  if (!allowed.includes(file.mimetype)) {
    callback(createUploadError(
      file.fieldname === "profile_picture"
        ? "Profile picture must be JPG, PNG or WEBP."
        : "Document must be PDF, DOC or DOCX."
    ));
    return;
  }

  callback(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024, files: 2 },
});

type DetectedFileType = {
  extension: "jpg" | "png" | "webp" | "pdf" | "doc" | "docx";
  mime: string;
};

async function detectFileType(filePath: string): Promise<DetectedFileType | null> {
  const handle = await fsPromises.open(filePath, "r");
  try {
    const buffer = Buffer.alloc(16);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    const bytes = buffer.subarray(0, bytesRead);

    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { extension: "jpg", mime: "image/jpeg" };
    }
    if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return { extension: "png", mime: "image/png" };
    }
    if (
      bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
    ) {
      return { extension: "webp", mime: "image/webp" };
    }
    if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") {
      return { extension: "pdf", mime: "application/pdf" };
    }
    if (
      bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))
    ) {
      return { extension: "doc", mime: "application/msword" };
    }
    // DOCX is an Office Open XML ZIP package. The ZIP signature is checked
    // here; production deployments should additionally inspect the archive
    // for [Content_Types].xml and word/document.xml before accepting it.
    if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
      return {
        extension: "docx",
        mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      };
    }
    return null;
  } finally {
    await handle.close();
  }
}

const allUploadedFiles = (req: Request): Express.Multer.File[] => {
  const grouped = req.files as
    | Record<string, Express.Multer.File[]>
    | undefined;
  return grouped ? Object.values(grouped).flat() : [];
};

const validateUploadedFiles: RequestHandler = async (req, res, next) => {
  const files = allUploadedFiles(req);
  try {
    for (const file of files) {
      const detected = await detectFileType(file.path);
      const allowedExtensions = file.fieldname === "profile_picture"
        ? ["jpg", "png", "webp"]
        : ["pdf", "doc", "docx"];

      if (!detected || !allowedExtensions.includes(detected.extension)) {
        throw createUploadError(
          `The uploaded ${file.fieldname === "profile_picture" ? "image" : "document"} content does not match an allowed file type.`
        );
      }

      const requestedExtension = path.extname(file.originalname).slice(1).toLowerCase();
      const acceptedExtensions = detected.extension === "jpg"
        ? ["jpg", "jpeg"]
        : [detected.extension];

      if (!acceptedExtensions.includes(requestedExtension)) {
        throw createUploadError("The file extension does not match its actual content.");
      }

      file.mimetype = detected.mime;
      file.filename = `${path.parse(file.filename).name}.${detected.extension}`;
      const renamedPath = path.join(path.dirname(file.path), file.filename);
      await fsPromises.rename(file.path, renamedPath);
      file.path = renamedPath;
    }
    next();
  } catch (error) {
    await Promise.all(files.map(file => fsPromises.unlink(file.path).catch(() => undefined)));
    next(error);
  }
};

const multerFields = upload.fields([
  { name: "profile_picture", maxCount: 1 },
  { name: "document", maxCount: 1 },
]);

export const userFileUpload: RequestHandler = (req, res, next) => {
  multerFields(req, res, (error?: unknown) => {
    if (error) {
      next(error);
      return;
    }
    void validateUploadedFiles(req, res, next);
  });
};

export default {
  upload,
  userFileUpload,
  profilePictureDirectory,
  documentDirectory,
};
