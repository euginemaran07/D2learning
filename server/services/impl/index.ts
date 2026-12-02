import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { PaymentStatus } from '../../../shared/types/domain';
import type {
  EmailService,
  PaymentIntentResult,
  PaymentService,
  StorageService,
  StoredFileInput,
  StoredFileResult,
} from '../interfaces';

export class ConsoleEmailService implements EmailService {
  async sendVerificationEmail(email: string, name: string, verificationUrl: string): Promise<void> {
    console.log(`[EmailService] Verify email for ${name} <${email}>: ${verificationUrl}`);
  }

  async sendPasswordReset(email: string, name: string, resetUrl: string): Promise<void> {
    console.log(`[EmailService] Password reset link for ${name} <${email}>: ${resetUrl}`);
  }

  async sendNotificationEmail(email: string, subject: string, body: string): Promise<void> {
    console.log(`[EmailService] Notification to <${email}> | ${subject}: ${body}`);
  }
}

export class LocalStorageService implements StorageService {
  private readonly rootDir: string;

  constructor(uploadDir: string) {
    this.rootDir = path.resolve(uploadDir);
    fs.mkdirSync(this.rootDir, { recursive: true });
  }

  async saveFile(input: StoredFileInput): Promise<StoredFileResult> {
    const ext = path.extname(input.originalName).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
    const storedName = `${crypto.randomUUID()}${ext}`;
    const targetPath = this.getFilePath(storedName);
    await fs.promises.writeFile(targetPath, input.buffer);
    return { storedName, sizeBytes: input.buffer.byteLength };
  }

  getFilePath(storedName: string): string {
    const safeName = path.basename(storedName);
    return path.join(this.rootDir, safeName);
  }

  async deleteFile(storedName: string): Promise<void> {
    const targetPath = this.getFilePath(storedName);
    if (fs.existsSync(targetPath)) {
      await fs.promises.unlink(targetPath);
    }
  }

  fileExists(storedName: string): boolean {
    return fs.existsSync(this.getFilePath(storedName));
  }
}

export class ManualPaymentService implements PaymentService {
  async createPaymentIntent(enrollmentId: string, amountInr: number): Promise<PaymentIntentResult> {
    return {
      intentId: `manual_${enrollmentId}`,
      amountInr,
      status: amountInr === 0 ? 'waived' : 'pending',
      provider: 'manual-offline',
    };
  }

  async markManualStatus(_enrollmentId: string, status: PaymentStatus): Promise<PaymentStatus> {
    return status;
  }
}
