import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { RequestUploadInput } from './media.schemas';

type FileStatus = 'pending' | 'uploaded' | 'processed' | 'failed';

export interface MediaFileRecord {
  id: string;
  tenantId: string;
  uploadedBy: string;
  originalFilename: string;
  storageKey: string;
  mimeType: string;
  fileSize: number;
  context: string;
  status: FileStatus;
  presignedUrl: string;
  createdAt: string;
}

@Injectable()
export class MediaService {
  private readonly files = new Map<string, MediaFileRecord>();

  async requestUpload(input: RequestUploadInput): Promise<MediaFileRecord> {
    const id = randomUUID();
    const storageKey = `${input.tenantId}/${input.context}/${id}/${input.originalFilename}`;
    const record: MediaFileRecord = {
      id,
      tenantId: input.tenantId,
      uploadedBy: input.uploadedBy,
      originalFilename: input.originalFilename,
      storageKey,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
      context: input.context,
      status: 'pending',
      presignedUrl: `https://s3.example.com/${storageKey}?X-Amz-Signature=placeholder`,
      createdAt: new Date().toISOString(),
    };

    this.files.set(record.id, record);
    return record;
  }

  async confirmUpload(fileId: string): Promise<MediaFileRecord> {
    const record = this.files.get(fileId);
    if (!record) {
      throw new Error('File not found');
    }

    record.status = 'uploaded';
    return record;
  }

  async getById(fileId: string): Promise<MediaFileRecord | null> {
    return this.files.get(fileId) ?? null;
  }
}
