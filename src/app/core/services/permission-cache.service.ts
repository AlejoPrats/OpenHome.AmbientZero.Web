import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ProtectionMode } from '../enums/protection-mode';
import { CachedPermissions } from '../../shared/interfaces/cached-permissions';
import { AuthService } from '../../shared/services/auth.service';

const TTL = 20 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class PermissionCacheService {
  private readonly KEY = 'permission_mode';
  private readonly authService = inject(AuthService);
  private inMemory: CachedPermissions | null = null;

  async getProtectionMode(): Promise<ProtectionMode> {
    const cached = this.load();

    if (cached && Date.now() < cached.expiresAt) {
      return cached.protectionMode;
    }

    const protectionMode = await firstValueFrom(this.authService.getProtectionMode());
    this.setPermissionCache(protectionMode, Date.now() + TTL);
    return protectionMode;
  }

  setPermissionCache(protectionMode: ProtectionMode, date: number) {
    const data: CachedPermissions = {
      protectionMode,
      expiresAt: date,
    };

    this.inMemory = data;
    localStorage.setItem(this.KEY, JSON.stringify(data));
  }

  private load(): CachedPermissions | null {
    if (this.inMemory) {
      return this.inMemory;
    }

    const raw = localStorage.getItem(this.KEY);
    if (!raw) return null;

    this.inMemory = JSON.parse(raw) as CachedPermissions;
    return this.inMemory;
  }
}
