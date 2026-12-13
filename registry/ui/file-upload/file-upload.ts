/** A chosen or dropped file the zone didn't take, and why. */
export interface FileUploadRejection {
  file: File
  /** 'type': not in `accept`. 'size': larger than `maxSize`. 'count': past the first file that fits, when `multiple` is off. */
  reason: 'type' | 'size' | 'count'
}
