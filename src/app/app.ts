import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { StoreStateService } from './services/store-state';
import { Sidebar } from './components/sidebar/sidebar';
import { AuthComponent } from './components/auth/auth';
import { DashboardComponent } from './components/dashboard/dashboard';
import { FocusModeComponent } from './components/focus-mode/focus-mode';
import { StoreComponent } from './components/store/store';
import { CommunityComponent } from './components/community/community';
import { AiAssistantComponent } from './components/ai-assistant/ai-assistant';
import { ProfileComponent } from './components/profile/profile';
import { SettingsComponent } from './components/settings/settings';
import { SupportComponent } from './components/support/support';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    Sidebar,
    AuthComponent,
    DashboardComponent,
    FocusModeComponent,
    StoreComponent,
    CommunityComponent,
    AiAssistantComponent,
    ProfileComponent,
    SettingsComponent,
    SupportComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly store = inject(StoreStateService);

  themeClasses = computed(() => {
    const theme = this.store.currentTheme();
    if (theme === 'nordic-dusk') return 'dark bg-slate-950 text-slate-100 min-h-screen';
    if (theme === 'lavender-mist') return 'bg-purple-50/50 text-slate-800 min-h-screen';
    if (theme === 'sunset-horizon') return 'bg-amber-50/40 text-slate-800 min-h-screen';
    if (theme === 'emerald-sanctuary') return 'dark bg-slate-900 text-teal-100 min-h-screen';
    return 'bg-[#FDFBF9] text-[#4A443F] min-h-screen font-sans';
  });
}
