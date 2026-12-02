import type { PaymentStatus } from '../../../shared/types/domain';

export interface EmailService {
  sendVerificationEmail(email: string, name: string, verificationUrl: string): Promise<void>;
  sendPasswordReset(email: string, name: string, resetUrl: string): Promise<void>;
  sendNotificationEmail(email: string, subject: string, body: string): Promise<void>;
}

export interface StoredFileInput {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
}

export interface StoredFileResult {
  storedName: string;
  sizeBytes: number;
}

export interface StorageService {
  saveFile(input: StoredFileInput): Promise<StoredFileResult>;
  getFilePath(storedName: string): string;
  deleteFile(storedName: string): Promise<void>;
  fileExists(storedName: string): boolean;
}

export interface PaymentIntentResult {
  intentId: string;
  amountInr: number;
  status: PaymentStatus;
  provider: string;
}

export interface PaymentService {
  createPaymentIntent(enrollmentId: string, amountInr: number): Promise<PaymentIntentResult>;
  markManualStatus(enrollmentId: string, status: PaymentStatus): Promise<PaymentStatus>;
}
