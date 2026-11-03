
import fs from "node:fs/promises";
import path from "node:path";
import type { Pool, PoolConnection } from "mysql2/promise";
import type { UserFileData } from "../repositories/userRepository";
import db from "../config/database";
import userRepository from "../repositories/userRepository";
import { deletePhysicalFile } from "../src/utils/fileUtils";

export type UploadedFileType = "profile_picture" | "document";

export interface UploadedFiles {
  profile_picture?: Express.Multer.File[];
  document?: Express.Multer.File[];
}

export interface SavedFile {
  id: number;
  user_id: number;
  file_type: UploadedFileType;
  original_name: string;
  stored_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
}

type DatabaseConnection = Pool | PoolConnection;

const isAllowedUploadSignature = (
  fileType: UploadedFileType,
  buffer: Buffer
): boolean => {
  if (fileType === "profile_picture") {
    return (
      (buffer.length >= 8 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8) ||
      (buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a) ||
      (buffer.length >= 12 &&
        buffer[0] === 0x52 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x46 &&
        buffer[8] === 0x57 &&
        buffer[9] === 0x45 &&
        buffer[10] === 0x42 &&
        buffer[11] === 0x50)
    );
  }

  if (fileType === "document") {
    return (
      (buffer.length >= 5 &&
        buffer.subarray(0, 5).toString("ascii") === "%PDF-") ||
      (buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b) ||
      (buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0 &&
        buffer[4] === 0xa1 &&
        buffer[5] === 0xb1 &&
        buffer[6] === 0x1a &&
        buffer[7] === 0xe1)
    );
  }

  return false;
};

const validateUploadedFile = async (
  file: Express.Multer.File,
  fileType: UploadedFileType
): Promise<void> => {
  const fileBuffer = await fs.readFile(file.path);

  if (!isAllowedUploadSignature(fileType, fileBuffer)) {
    await fs.unlink(file.path).catch(() => undefined);
    throw Object.assign(
      new Error("Uploaded file content does not match the expected file type."),
      { statusCode: 400 }
    );
  }
};

const saveUploadedFile = async (
  connection: PoolConnection,
  userId: number,
  fileType: UploadedFileType,
  file: Express.Multer.File | undefined
): Promise<number | null> => {
  if (!file) return null;

  await validateUploadedFile(file, fileType);

  const fileName = path.basename(file.filename);
  const folder =
    fileType === "profile_picture" ? "profile-pictures" : "documents";

  const publicPath = `/uploads/${folder}/${fileName}`;

  const fileData: UserFileData = {
    user_id: userId,
    file_type: fileType,
    original_name: file.originalname,
    stored_name: fileName,
    file_path: publicPath,
    mime_type: file.mimetype,
    file_size: file.size,
  };

  return userRepository.createUserFile(connection, fileData);
};

const saveUserFiles = async (
  connection: PoolConnection,
  userId: number,
  files?: UploadedFiles
): Promise<Array<number | null>> => {
  const savedFiles: Array<number | null> = [];

  const profilePicture = files?.profile_picture?.[0];
  const document = files?.document?.[0];

  if (profilePicture) {
    savedFiles.push(
      await saveUploadedFile(
        connection,
        userId,
        "profile_picture",
        profilePicture
      )
    );
  }

  if (document) {
    savedFiles.push(
      await saveUploadedFile(connection, userId, "document", document)
    );
  }

  return savedFiles;
};

const deleteFilesForUser = async (
  userId: number,
  connection: DatabaseConnection = db
): Promise<unknown[]> => {
  const files = await userRepository.findUserFiles(userId, connection);

  for (const file of files) {
    await deletePhysicalFile(file.file_path);
  }

  return files;
};

const deleteFilesForUsers = async (
  userIds: number[]
): Promise<unknown[]> => {
  if (userIds.length === 0) return [];

  const files = await userRepository.findFilesByUserIds(userIds);

  for (const file of files) {
    await deletePhysicalFile(file.file_path);
  }

  return files;
};

const fileService = {
  deletePhysicalFile,
  deleteFilesForUser,
  deleteFilesForUsers,
  saveUploadedFile,
  saveUserFiles,
};

export {
  deletePhysicalFile,
  deleteFilesForUser,
  deleteFilesForUsers,
  saveUploadedFile,
  saveUserFiles,
};

export default fileService;
