/** One file in the panel. */
export interface FileUploadPanelFile {
  /** Unique within the panel. */
  id: string
  /** The file's name, as shown. */
  name: string
  /** The size, as shown: "2.4 MB". */
  size?: string
  /** Default 'done'. */
  status?: 'uploading' | 'done' | 'error'
  /** 0 to 100 while uploading; without it the bar shows an upload of unknown length. */
  progress?: number
  /** Why the upload failed, shown under the name. */
  error?: string
}

/** A chosen file the panel didn't take, and why. */
export interface FileUploadPanelRejection {
  file: File
  /** 'type': not in `accept`. 'size': larger than `maxSize`. 'count': past the first dropped file that fits, when `multiple` is off. */
  reason: 'type' | 'size' | 'count'
}
