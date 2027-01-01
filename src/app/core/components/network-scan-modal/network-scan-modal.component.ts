import { Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';
import { TuiButton, TuiDialogContext } from '@taiga-ui/core';
import { injectContext } from '@taiga-ui/polymorpheus';
import { WirelessNoiseScanResult } from 'app/shared/interfaces/wireless-noise-scan-result';

@Component({
  selector: 'app-network-scan-modal',
  imports: [TuiButton, TranslocoModule],
  providers: [
    provideTranslocoScope({ scope: 'components/network-scan-modal', alias: 'networkScanModal' }),
  ],
  templateUrl: './network-scan-modal.component.html',
  styleUrl: './network-scan-modal.component.less',
})
export class NetworkScanModalComponent {
  private readonly context =
    injectContext<TuiDialogContext<number | null, WirelessNoiseScanResult>>();
  protected wirelessScanResult = this.context.data;
  protected recommendedChannelButton = computed(
    () =>
      this.wirelessScanResult.currentAccessPointChannel ===
      this.wirelessScanResult.recommendedChannel,
  );
  protected selectedChannelButton = computed(() => this.selectedChannel() == null);
  protected selectedChannel = signal<number | null>(null);

  submitRecomendedChannel() {
    this.context.$implicit.next(this.wirelessScanResult.recommendedChannel);
    this.context.$implicit.complete();
  }

  submitSelectedChannel() {
    this.context.$implicit.next(this.selectedChannel());
    this.context.$implicit.complete();
  }

  selectChannel(channel: number) {
    this.selectedChannel.set(channel);
  }

  close() {
    this.context.$implicit.complete();
  }
}
