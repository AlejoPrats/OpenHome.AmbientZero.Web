import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { PermissionCacheService } from '../services/permission-cache.service';
import { AuthService } from '../../shared/services/auth.service';
import { LoginService } from '../services/login.service';
import { ProtectionMode } from '../enums/protection-mode';
import { RouteProtectionService } from '../services/route-protection.service';
import { LocalStorageService } from '../services/local-storage.service';

export const authGuard: CanActivateFn = async (route) => {
  const permissionsCache = inject(PermissionCacheService);
  const auth = inject(AuthService);
  const modal = inject(LoginService);
  const localStorageService = inject(LocalStorageService);
  const routeProtection = inject(RouteProtectionService);

  if (localStorageService.getOnboaringTourStatus()) {
    return true;
  }

  let current = route;
  while (current.firstChild) {
    current = current.firstChild;
  }

  const requiredMode = (current.data['protectionLevel'] as ProtectionMode) ?? null;

  if (auth.isLoggedIn()) {
    return true;
  }

  if (requiredMode! == ProtectionMode.Allways) {
    return modal.openLoginModal();
  }

  if (requiredMode! == ProtectionMode.Open) {
    return true;
  }

  routeProtection.setRequiredMode(requiredMode ?? null);

  const protectionMode = await permissionsCache.getProtectionMode().catch(() => null);

  if (protectionMode !== null && protectionMode < requiredMode) {
    return true;
  }

  return modal.openLoginModal();
};
