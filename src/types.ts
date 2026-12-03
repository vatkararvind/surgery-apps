export type ImageCategory = 'pre-op' | 'intra-op' | 'post-op';

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  category: ImageCategory;
  isPdf: boolean;
  dateTaken?: Date;
}

export interface PatientDetails {
  name: string;
  age: string;
  sex: string;
  diagnosis: string;
  surgeryDone: string;
  dateOfSurgery: string;
  identifyingNumber?: string;
  otherDetails?: string;
}
