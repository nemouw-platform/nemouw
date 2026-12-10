// Public API of the upload components. The rest of this folder is internal.
export { FileTypeIcon } from "@workspace/ui/components/file-type-icon"
export {
  FileUpload,
  type FileUploadProps,
  type StoredFile,
} from "@/components/upload/file-upload"
export {
  DOCUMENT_TYPES,
  IMAGE_TYPES,
  MB,
  uploadProblem,
} from "@/components/upload/files"
export { useUploadTexts } from "@/components/upload/file-picker"
export { ImageUpload } from "@/components/upload/image-upload"
