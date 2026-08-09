import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  ElementRef,
  ViewChild,
  AfterViewChecked,
} from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ai-assistant',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-4 h-[calc(100vh-80px)] flex flex-col">
      
      <!-- AI Header -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-5 text-white shadow-lg shadow-[#8A9A5B]/20 flex items-center justify-between shrink-0">
        <div class="flex items-center space-x-3">
          <div class="w-12 h-12 rounded-2xl bg-white/20 text-white flex items-center justify-center font-bold text-2xl border border-white/20">
            <span class="material-icons">smart_toy</span>
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <h2 class="text-xl font-bold font-serif tracking-tight">FocusSpace AI Study Coach</h2>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/20">Gemini 3.6 Flash</span>
            </div>
            <p class="text-xs text-white/85">Empathetic academic tutor for problem solving, active recall & study planning.</p>
          </div>
        </div>

        <button
          (click)="store.clearChat()"
          title="Clear Chat History"
          class="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-xs font-bold text-white transition-colors flex items-center space-x-1 cursor-pointer"
        >
          <span class="material-icons text-sm">cleaning_services</span>
          <span class="hidden sm:inline">Clear Chat</span>
        </button>
      </div>

      <!-- Quick Prompt Suggestion Pills -->
      <div class="flex items-center space-x-2 overflow-x-auto pb-1 shrink-0">
        <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest shrink-0">Prompts:</span>
        @for (p of quickPrompts; track p) {
          <button
            (click)="sendQuickPrompt(p)"
            class="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DFD3] text-[#4A443F] hover:bg-[#F2EDE4] hover:text-[#3D3833] font-medium text-xs whitespace-nowrap shadow-2xs transition-all shrink-0 cursor-pointer"
          >
            {{ p }}
          </button>
        }
      </div>

      <!-- Chat History Container -->
      <div #chatContainer class="flex-1 bg-white rounded-[32px] p-5 sm:p-6 border border-[#E5DFD3] shadow-xs overflow-y-auto space-y-4">
        @for (msg of store.chatMessages(); track msg.id) {
          <div [class]="msg.sender === 'user' ? 'justify-end' : 'justify-start'" class="flex items-start space-x-3">
            
            @if (msg.sender === 'ai') {
              <div class="w-8 h-8 rounded-full bg-[#8A9A5B] text-white flex items-center justify-center font-bold text-sm shrink-0">
                <span class="material-icons text-base">smart_toy</span>
              </div>
            }

            <div [class]="msg.sender === 'user' ? 'bg-[#8A9A5B] text-white rounded-2xl rounded-tr-xs' : 'bg-[#FDFBF9] border border-[#E5DFD3] text-[#3D3833] rounded-2xl rounded-tl-xs'" class="p-4 max-w-xl space-y-1 text-sm shadow-2xs">
              <div class="flex items-center justify-between text-[10px] opacity-70 mb-1">
                <span class="font-bold uppercase tracking-wider">{{ msg.sender === 'user' ? 'You' : 'AI Study Coach' }}</span>
                <span>{{ msg.timestamp }}</span>
              </div>
              <p class="whitespace-pre-line leading-relaxed text-xs sm:text-sm font-normal">{{ msg.text }}</p>

              @if (msg.sender === 'ai') {
                <div class="pt-2 flex justify-end">
                  <button
                    (click)="copyText(msg.text)"
                    class="text-[10px] font-bold text-[#8A9A5B] hover:text-[#7B8B4F] flex items-center space-x-1 cursor-pointer"
                  >
                    <span class="material-icons text-xs">content_copy</span>
                    <span>Copy</span>
                  </button>
                </div>
              }
            </div>

            @if (msg.sender === 'user') {
              <div class="w-8 h-8 rounded-full bg-[#D27D56] text-white flex items-center justify-center font-bold text-sm shrink-0">
                <span class="material-icons text-base">person</span>
              </div>
            }
          </div>
        }

        <!-- Loading Indicator -->
        @if (isLoading()) {
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-full bg-[#8A9A5B] text-white flex items-center justify-center font-bold text-sm shrink-0 animate-pulse">
              <span class="material-icons text-base">smart_toy</span>
            </div>
            <div class="bg-[#FDFBF9] border border-[#E5DFD3] p-3 rounded-2xl text-xs text-[#A69F96] flex items-center space-x-2">
              <span class="material-icons animate-spin text-sm text-[#8A9A5B]">sync</span>
              <span>FocusSpace AI is thinking & crafting response...</span>
            </div>
          </div>
        }
      </div>

      <!-- Chat Input Field -->
      <div class="bg-white rounded-full p-2 pl-4 border border-[#E5DFD3] shadow-xs flex items-center space-x-2 shrink-0">
        <input
          type="text"
          [(ngModel)]="inputText"
          (keyup.enter)="sendMessage()"
          placeholder="Ask a study question or request an exam review plan..."
          class="flex-1 px-3 py-2 bg-transparent text-sm text-[#3D3833] focus:outline-none"
        />
        <button
          (click)="sendMessage()"
          [disabled]="!inputText.trim() || isLoading()"
          class="px-5 py-2.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
        >
          <span>Send</span>
          <span class="material-icons text-sm">send</span>
        </button>
      </div>
    </div>
  `,
})
export class AiAssistantComponent implements AfterViewChecked {
  readonly store = inject(StoreStateService);
  private http = inject(HttpClient);

  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  inputText = '';
  isLoading = signal(false);

  quickPrompts = [
    'Explain Feynman Technique for active recall',
    'Build a 3-day study schedule for Calculus',
    'Give 3 active recall quiz questions on Data Structures',
    'How do I eliminate smartphone distractions while studying?',
  ];

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  sendQuickPrompt(promptText: string): void {
    this.inputText = promptText;
    this.sendMessage();
  }

  sendMessage(): void {
    const text = this.inputText.trim();
    if (!text || this.isLoading()) return;

    // Add user message
    this.store.addChatMessage('user', text);
    this.inputText = '';
    this.isLoading.set(true);

    const history = this.store.chatMessages().map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    // Call server route /api/chat
    this.http.post<{ reply: string }>('/api/chat', { prompt: text, history }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.store.addChatMessage('ai', res.reply || 'Here is your study answer!');
      },
      error: (err) => {
        console.error('AI Chat request error:', err);
        this.isLoading.set(false);
        this.store.addChatMessage(
          'ai',
          `[Study Coach] Here is a study tip for "${text}": Try using the 25/5 Pomodoro method, writing active recall flashcards, and testing yourself without looking at notes!`
        );
      },
    });
  }

  copyText(val: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(val);
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop =
          this.chatContainer.nativeElement.scrollHeight;
      }
    } catch {
      // ignore
    }
  }
}
