import multer, {
  type FileFilterCallback,
  type StorageEngine,
} from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import type { Request } from "express";

const uploadRoot = path.resolve(process.cwd(), "uploads");

export const profilePictureDirectory = path.join(
  uploadRoot,
  "profile-pictures"
);

export const documentDirectory = path.join(
  uploadRoot,
  "documents"
);

// Create upload directories if they do not exist.
fs.mkdirSync(profilePictureDirectory, { recursive: true });
fs.mkdirSync(documentDirectory, { recursive: true });

type UploadError = Error & {
  statusCode?: number;
};

const createUploadError = (message: string): UploadError =>
  Object.assign(new Error(message), { statusCode: 400 });

const hasAllowedExtension = (
  fileName: string,
  allowedExtensions: readonly string[]
): boolean => {
  const extension = path.extname(fileName).toLowerCase();
  return allowedExtensions.includes(extension);
};

const isAllowedProfilePicture = (buffer: Buffer): boolean => {
  if (buffer.length >= 8 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    return true;
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true;
  }

  return (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  );
};

const isAllowedDocument = (buffer: Buffer): boolean => {
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return true;
  }

  if (buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b) {
    return true;
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0 &&
    buffer[4] === 0xa1 &&
    buffer[5] === 0xb1 &&
    buffer[6] === 0x1a &&
    buffer[7] === 0xe1
  ) {
    return true;
  }

  return false;
};

const isAllowedUploadSignature = (
  fileName: string,
  fieldName: string,
  buffer: Buffer
): boolean => {
  if (fieldName === "profile_picture") {
    return isAllowedProfilePicture(buffer);
  }

  if (fieldName === "document") {
    return isAllowedDocument(buffer);
  }

  return false;
};

const storage: StorageEngine = multer.diskStorage({
  destination: (req, file, callback) => {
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
    const extension = path.extname(file.originalname);
    const uniqueFilename = `${crypto.randomUUID()}${extension}`;

    callback(null, uniqueFilename);
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
): void => {
  if (file.fieldname === "profile_picture") {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    if (
      !allowedTypes.includes(file.mimetype) ||
      !hasAllowedExtension(file.originalname, allowedExtensions)
    ) {
      callback(
        createUploadError(
          "Profile picture must be JPG, PNG or WEBP."
        )
      );
      return;
    }

    callback(null, true);
    return;
  }

  if (file.fieldname === "document") {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const allowedExtensions = [".pdf", ".doc", ".docx"];

    if (
      !allowedTypes.includes(file.mimetype) ||
      !hasAllowedExtension(file.originalname, allowedExtensions)
    ) {
      callback(
        createUploadError(
          "Document must be PDF, DOC or DOCX."
        )
      );
      return;
    }

    callback(null, true);
    return;
  }

  callback(
    createUploadError(`Unsupported upload field: ${file.fieldname}`)
  );
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 2,
  },
});

export const userFileUpload = upload.fields([
  {
    name: "profile_picture",
    maxCount: 1,
  },
  {
    name: "document",
    maxCount: 1,
  },
]);

export default {
  upload,
  userFileUpload,
  profilePictureDirectory,
  documentDirectory,
};

