import { Component, HostListener, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { exportReport, EvidenceImage, ReportEntry } from './report-pdf';
import { connectionGuidance, Language, Risk, riskLabels, resultCopy } from './scan-copy';
import { actionPlans, ActionPlanKind, redFlagPhrases, redFlagTranslations, reportingCategories, ReportingCountry, sinhalaJobActionPlan } from './safety-practice';

type Screen = 'scan' | 'practice' | 'action-plan' | 'report' | 'help';
type Choice = 'A' | 'B';
type Country = 'ALL' | 'LK' | 'PK';

interface Analysis {
  riskLevel: Risk;
  riskScore: number | null;
  summary: string;
  redFlags: string[];
  actionSteps: string[];
}

interface Scenario {
  id: number;
  title: string;
  promptText: string;
  optionA: string;
  optionB: string;
  correctOption: Choice;
  feedbackText: string;
}

interface Helpline {
  id: number;
  country: Country;
  category: string;
  organization: string;
  contactInfo: string;
  sourceUrl: string;
  verifiedOn: string;
}

interface Incident {
  platform: string;
  when: string;
  description: string;
  original: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly screen = signal<Screen>('scan');
  protected readonly languages = [
    { id: 'en', label: 'English' }, { id: 'si', label: 'සිංහල' },
    { id: 'ta', label: 'தமிழ்' }, { id: 'ur', label: 'اردو' },
  ];
  protected readonly tabs: { id: Screen; label: string; mobileLabel: string; icon: string }[] = [
    { id: 'scan', label: 'Check a message', mobileLabel: 'Scan', icon: '⌕' },
    { id: 'practice', label: 'Practice', mobileLabel: 'Practice', icon: '◇' },
    { id: 'action-plan', label: 'Action plan', mobileLabel: 'Plan', icon: '✓' },
    { id: 'report', label: 'Incident report', mobileLabel: 'Report', icon: '▤' },
    { id: 'help', label: 'Get help', mobileLabel: 'Get help', icon: '⊕' },
  ];
  protected readonly countries: { id: Country; label: string }[] = [
    { id: 'ALL', label: 'All' }, { id: 'LK', label: 'Sri Lanka' }, { id: 'PK', label: 'Pakistan' },
  ];
  protected readonly reportingCountries = this.countries.filter(
    (item): item is { id: ReportingCountry; label: string } => item.id !== 'ALL',
  );
  protected readonly actionPlanOptions = Object.keys(actionPlans) as ActionPlanKind[];
  protected readonly actionPlans = actionPlans;
  protected readonly planKind = signal<ActionPlanKind>('general');
  private actionPlanLanguage: Language | null = null;
  protected readonly planCountry = signal<ReportingCountry>('LK');
  protected readonly planChecks = signal<Partial<Record<ActionPlanKind, boolean[]>>>({});
  protected readonly redFlagPhrases = redFlagPhrases;
  protected practiceLanguageOverride: Language | null = null;
  protected readonly flagTotal = redFlagPhrases.filter((phrase) => phrase.isWarning).length;
  protected readonly foundFlags = signal<readonly string[]>([]);
  protected readonly selectedPhrase = signal<(typeof redFlagPhrases)[number] | null>(null);
  protected readonly checkInBody = 'Hi, could you check in with me when you have a moment? Thank you.';
  protected input = '';
  protected readonly scanImage = signal<EvidenceImage | null>(null);
  protected readonly loadingScanImage = signal(false);
  protected readonly scanImageError = signal('');
  private scanImageSelection = 0;
  protected scanPreview: string | null = null;
  protected readonly selectedScanPlan = signal<ActionPlanKind>('general');
  protected readonly selfCheck = signal(false);
  protected readonly selfCheckQuestions = [
    { text: 'The sender pressures me to act quickly.', plan: 'general' },
    { text: 'I received an unexpected link or request for private information.', plan: 'general' },
    { text: 'A job offer asks me to pay or send an ID photo.', plan: 'job' },
    { text: 'Someone is pretending to be a person or organization I know.', plan: 'impersonation' },
    { text: 'Someone threatens to share private information or images.', plan: 'blackmail' },
    { text: 'I see logins or changes to my account that I did not make.', plan: 'account' },
  ] as const;
  protected readonly selfCheckAnswers = signal<Partial<Record<number, boolean>>>({});
  protected language: Language = 'en';
  protected resultLanguage: Language = 'en';
  protected readonly riskLabels = riskLabels;
  protected readonly resultCopy = resultCopy;
  protected analysis = signal<Analysis | null>(null);
  protected scanning = signal(false);
  protected voiceStatus = signal('');
  protected speaking = signal(false);
  protected scenarios = signal<Scenario[]>([]);
  protected helplines = signal<Helpline[]>([]);
  protected contentError = signal('');
  protected directoryLoading = signal(true);
  protected practiceLoading = signal(true);
  protected country: Country = 'ALL';
  protected scenarioIndex = 0;
  protected answers = signal<Partial<Record<number, Choice>>>({});
  protected incident: Incident = this.emptyIncident();
  protected readonly timeline = signal<ReportEntry[]>([]);
  protected evidence = signal<EvidenceImage | null>(null);
  protected includeAnalysis = false;
  protected preview = signal(false);
  protected exporting = signal(false);
  protected reportError = signal('');
  protected recipient = '';
  protected checkInCode = '';
  protected confirmCheckIn = false;
  protected sending = signal(false);
  protected mailStatus = signal('');
  protected mailError = signal(false);
  private scanRequest?: AbortController;
  private directoryRequestPending = false;
  private utterance?: SpeechSynthesisUtterance;
  private evidenceSelection = 0;
  protected loadingEvidence = signal(false);

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.restoreScreen();
    }
  }

  @HostListener('window:hashchange')
  protected restoreScreen(): void {
    const hash = window.location.hash.slice(1);
    const next = this.tabs.find((tab) => tab.id === hash)?.id ?? 'scan';
    if (this.screen() !== next) this.stopSpeaking();
    this.screen.set(next);
    if (next === 'practice' && !this.scenarios().length) void this.loadScenarios();
    if ((next === 'help' || next === 'action-plan') && !this.helplines().length) void this.loadDirectory();
  }

  protected navigate(screen: Screen): void {
    if (this.screen() === screen) return;
    window.location.hash = screen;
    this.restoreScreen();
    window.scrollTo({ top: 0 });
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected quickExit(event?: Event): void {
    event?.preventDefault();
    this.scanRequest?.abort();
    this.removeScanImage();
    this.stopSpeaking();
    this.input = '';
    this.scanPreview = null;
    this.selfCheck.set(false);
    this.selfCheckAnswers.set({});
    this.selectedScanPlan.set('general');
    this.analysis.set(null);
    this.clearReport();
    this.recipient = '';
    this.checkInCode = '';
    this.planKind.set('general');
    this.planChecks.set({});
    window.location.replace('https://www.google.com/');
  }

  protected loadSample(): void {
    const samples: Record<string, string> = {
      en: 'Urgent! Remote data-entry job paying Rs. 85,000 a week. Only 2 spots left. Send a photo of your national ID today to apply: https://jobs.example/apply',
      si: 'හදිසියි! ගෙදර ඉඳන් දත්ත ඇතුළත් කිරීමේ රැකියාවක්. සතියකට රු. 85,000යි. තැන් දෙකයි ඉතිරි. අයදුම් කරන්න අදම ජාතික හැඳුනුම්පතේ ෆොටෝ එකක් එවන්න: https://jobs.example/apply',
      ta: 'அவசரம்! வீட்டிலிருந்து தரவு உள்ளீட்டு வேலை. வாரத்திற்கு ரூ. 85,000. இரண்டு இடங்கள் மட்டுமே உள்ளன. விண்ணப்பிக்க இன்றே உங்கள் அடையாள அட்டையின் படத்தை அனுப்புங்கள்: https://jobs.example/apply',
      ur: 'فوری! گھر سے ڈیٹا انٹری کی نوکری، ہفتے کے 85,000 روپے۔ صرف دو جگہیں باقی ہیں۔ درخواست دینے کے لیے آج ہی اپنے شناختی کارڈ کی تصویر بھیجیں: https://jobs.example/apply',
    };
    this.input = samples[this.language];
    this.scanPreview = null;
    this.selectedScanPlan.set('job');
  }

  protected updateScanInput(value: string): void {
    this.input = value;
    this.scanPreview = null;
    this.selectedScanPlan.set('general');
  }

  protected async attachScanImage(event: Event): Promise<void> {
    const picker = event.target as HTMLInputElement;
    const file = picker.files?.[0];
    picker.value = '';
    if (!file || this.scanning()) return;
    this.removeScanImage();
    const selection = this.scanImageSelection;
    this.loadingScanImage.set(true);
    try {
      const image = await this.prepareScreenshot(file, 2000);
      if (image.dataUrl.split(',', 2)[1].length > 2_000_000) {
        throw new Error('This screenshot is too detailed to send. Try cropping it to the message.');
      }
      if (selection === this.scanImageSelection) this.scanImage.set(image);
    } catch (error) {
      if (selection === this.scanImageSelection) {
        this.scanImageError.set(error instanceof Error ? error.message : 'Could not read that screenshot.');
      }
    } finally {
      if (selection === this.scanImageSelection) this.loadingScanImage.set(false);
    }
  }

  protected removeScanImage(): void {
    this.scanImageSelection++;
    this.scanPreview = null;
    this.scanImage.set(null);
    this.scanImageError.set('');
    this.loadingScanImage.set(false);
  }

  protected prepareScan(): void {
    if ((!this.input.trim() && !this.scanImage()) || this.scanning() || this.loadingScanImage()) return;
    this.scanPreview = this.input.trim()
      .replace(/https?:\/\/[^\s<>"']+|[\w.%+-]+@[\w.-]+\.[a-z]{2,}|(?<![\p{L}\p{N}])\+?\p{Nd}(?:[ -]?\p{Nd}){8,14}[vVxX]?(?![\p{L}\p{N}])/giu, (value) => {
        if (/^https?:\/\//i.test(value)) {
          try {
            const url = new URL(value);
            return url.origin + (url.pathname === '/' && !url.search && !url.hash ? '' : '/[link details removed]');
          } catch {
            return '[link removed]';
          }
        }
        return value.includes('@') ? '[email removed]' : '[number removed]';
      }).slice(0, 4000);
  }

  protected async scan(): Promise<void> {
    if (this.scanPreview === null || this.scanning() || this.loadingScanImage()) return;
    const content = this.scanPreview.trim();
    const screenshot = this.scanImage()?.dataUrl.split(',', 2)[1];
    if (!content && !screenshot) return;
    this.stopSpeaking();
    this.analysis.set(null);
    this.scanning.set(true);
    this.resultLanguage = this.language;
    const controller = new AbortController();
    this.scanRequest = controller;
    try {
      const response = await fetch('/api/v1/threat/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, screenshot, language: this.resultLanguage }),
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Scan failed');
      const result = await response.json() as Analysis;
      if (!controller.signal.aborted) this.analysis.set(result);
    } catch {
      if (!controller.signal.aborted) {
        this.analysis.set({
          riskLevel: 'UNAVAILABLE', riskScore: null, redFlags: [],
          ...connectionGuidance[this.resultLanguage],
        });
      }
    } finally {
      this.scanning.set(false);
      this.scanRequest = undefined;
    }
  }

  protected readAloud(): void {
    if (this.speaking()) {
      this.stopSpeaking();
      return;
    }
    this.voiceStatus.set('');
    const result = this.analysis();
    if (!result) return;
    if (!('speechSynthesis' in window)) {
      this.voiceStatus.set('Read Aloud is unavailable in this browser.');
      return;
    }
    const voice = window.speechSynthesis.getVoices().find((item) =>
      item.localService && item.lang.toLowerCase().split('-')[0] === this.resultLanguage,
    );
    if (!voice) {
      this.voiceStatus.set('This device does not have a local voice for the selected language.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance([result.summary, ...result.redFlags, ...result.actionSteps].join(' '));
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = () => {
      if (this.utterance === utterance) this.stopSpeaking();
    };
    utterance.onerror = () => {
      if (this.utterance === utterance) {
        this.stopSpeaking();
        this.voiceStatus.set('The device could not play this voice.');
      }
    };
    this.utterance = utterance;
    this.speaking.set(true);
    window.speechSynthesis.speak(utterance);
  }

  @HostListener('window:pagehide')
  private stopSpeaking(): void {
    if (this.utterance && 'speechSynthesis' in window) {
      this.utterance = undefined;
      window.speechSynthesis.cancel();
    }
    this.speaking.set(false);
    this.voiceStatus.set('');
  }

  protected async loadScenarios(): Promise<void> {
    this.practiceLoading.set(true);
    this.contentError.set('');
    try {
      this.scenarios.set(await this.getPublicContent<Scenario>('scenarios'));
    } catch {
      this.contentError.set('Practice content is temporarily unavailable.');
    } finally {
      this.practiceLoading.set(false);
    }
  }

  protected async loadDirectory(): Promise<void> {
    if (this.directoryRequestPending) return;
    this.directoryRequestPending = true;
    this.directoryLoading.set(true);
    this.contentError.set('');
    try {
      this.helplines.set(await this.getPublicContent<Helpline>('helplines'));
    } catch {
      this.contentError.set('The support directory is temporarily unavailable.');
    } finally {
      this.directoryRequestPending = false;
      this.directoryLoading.set(false);
    }
  }

  private async getPublicContent<T>(resource: string): Promise<T[]> {
    try {
      const response = await fetch('/api/v1/' + resource, { signal: AbortSignal.timeout(3500) });
      if (response.ok) {
        const data: T[] = await response.json();
        if (data.length) return data;
      }
    } catch {
      // Public content has a bundled offline copy.
    }
    const fallback = await fetch('/content/' + resource + '.json');
    if (!fallback.ok) throw new Error('Content unavailable');
    return fallback.json() as Promise<T[]>;
  }

  protected get answeredCount(): number {
    return Object.keys(this.answers()).length;
  }

  protected get correctCount(): number {
    return this.scenarios().filter((scenario) => this.answers()[scenario.id] === scenario.correctOption).length;
  }

  protected selectAnswer(id: number, answer: Choice): void {
    if (this.answers()[id]) return;
    this.answers.update((answers) => ({ ...answers, [id]: answer }));
  }

  protected replayScenario(id: number): void {
    const answers = { ...this.answers() };
    delete answers[id];
    this.answers.set(answers);
  }

  protected resetPractice(): void {
    this.answers.set({});
    this.scenarioIndex = 0;
  }

  protected inspectPhrase(phrase: (typeof redFlagPhrases)[number]): void {
    this.selectedPhrase.set(phrase);
    if (phrase.isWarning && !this.foundFlags().includes(phrase.id)) {
      this.foundFlags.update((found) => [...found, phrase.id]);
    }
  }

  protected phraseCopy(phrase: (typeof redFlagPhrases)[number]): { text: string; feedback: string } {
    return this.practiceLanguage === 'si' ? phrase : redFlagTranslations[this.practiceLanguage][phrase.id];
  }

  protected get practiceLanguage(): Language {
    return this.practiceLanguageOverride ?? this.language;
  }

  protected get scannerLanguageLabel(): string {
    return this.languages.find((item) => item.id === this.language)?.label ?? 'English';
  }

  protected openActionPlan(kind: ActionPlanKind = 'general', language: Language = this.language): void {
    this.actionPlanLanguage = language;
    this.planKind.set(kind);
    this.navigate('action-plan');
  }

  protected get currentPlan() {
    return this.planContent(this.planKind());
  }

  protected get currentPlanLanguage(): Language {
    return this.planKind() === 'job' && (this.actionPlanLanguage ?? this.language) === 'si' ? 'si' : 'en';
  }

  protected planContent(kind: ActionPlanKind, language = this.actionPlanLanguage ?? this.language) {
    return kind === 'job' && language === 'si' ? sinhalaJobActionPlan : actionPlans[kind];
  }

  protected get completedPlanSteps(): number {
    return this.planChecks()[this.planKind()]?.filter(Boolean).length ?? 0;
  }

  protected checkPlanStep(index: number, checked: boolean): void {
    const kind = this.planKind();
    this.planChecks.update((allChecks) => {
      const steps = [...(allChecks[kind] ?? [])];
      steps[index] = checked;
      return { ...allChecks, [kind]: steps };
    });
  }

  protected get planReportingContact(): Helpline | undefined {
    const country = this.planCountry();
    return this.helplines().find((item) =>
      item.country === country && item.category.toLowerCase() === reportingCategories[country],
    );
  }

  protected openPlanDirectory(): void {
    this.country = this.planCountry();
    this.navigate('help');
  }

  protected get filteredHelplines(): Helpline[] {
    return this.helplines().filter((item) => this.country === 'ALL' || item.country === this.country);
  }

  protected safeSource(url: string): string | null {
    try {
      return new URL(url).protocol === 'https:' ? url : null;
    } catch {
      return null;
    }
  }

  protected telephone(value: string): string {
    return 'tel:' + value.replace(/[^0-9+]/g, '');
  }

  private emptyIncident(): Incident {
    return { platform: '', when: '', description: '', original: '' };
  }

  protected get incidentDateLimit(): string {
    const now = new Date();
    const localTime = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return localTime.toISOString().slice(0, 16);
  }

  protected get incidentDateIsFuture(): boolean {
    return this.incident.when !== '' && new Date(this.incident.when).getTime() > Date.now();
  }

  protected async attachEvidence(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const selection = ++this.evidenceSelection;
    this.loadingEvidence.set(true);
    this.reportError.set('');
    try {
      const image = await this.prepareScreenshot(file, 1400);
      if (selection === this.evidenceSelection) this.evidence.set(image);
    } catch (error) {
      if (selection === this.evidenceSelection) {
        this.reportError.set(error instanceof Error ? error.message : 'Could not read that image.');
      }
    } finally {
      if (selection === this.evidenceSelection) this.loadingEvidence.set(false);
    }
  }

  private async prepareScreenshot(file: File, maxDimension: number): Promise<EvidenceImage> {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      throw new Error('Choose a PNG, JPEG, or WebP screenshot up to 8 MB.');
    }
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable on this device.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return { dataUrl: canvas.toDataURL('image/jpeg', 0.9), width: canvas.width, height: canvas.height };
    } finally {
      bitmap.close();
    }
  }

  protected removeEvidence(): void {
    this.evidenceSelection++;
    this.loadingEvidence.set(false);
    this.evidence.set(null);
  }

  protected get orderedTimeline(): ReportEntry[] {
    return this.sortTimeline(this.timeline());
  }

  protected get suggestedSelfCheckPlan(): ActionPlanKind {
    const answers = this.selfCheckAnswers();
    return this.selfCheckQuestions.find((item, index) => item.plan !== 'general' && answers[index])?.plan ?? 'general';
  }

  protected setSelfCheckAnswer(index: number, checked: boolean): void {
    this.selfCheckAnswers.update((answers) => ({ ...answers, [index]: checked }));
  }

  protected addTimelineEntry(): void {
    if (!this.incident.description.trim() || this.incidentDateIsFuture || this.loadingEvidence() || this.exporting()) return;
    this.timeline.update((entries) => [...entries, { ...this.incident, image: this.evidence() }]);
    this.clearReportDraft();
  }

  protected removeTimelineEntry(entry: ReportEntry): void {
    this.timeline.update((entries) => entries.filter((item) => item !== entry));
  }

  protected clearReport(): void {
    this.timeline.set([]);
    this.includeAnalysis = false;
    this.clearReportDraft();
  }

  private clearReportDraft(): void {
    this.incident = this.emptyIncident();
    this.removeEvidence();
    this.preview.set(false);
    this.reportError.set('');
  }

  private sortTimeline(entries: ReportEntry[]): ReportEntry[] {
    return [...entries].sort((left, right) => {
      if (!left.when) return right.when ? 1 : 0;
      if (!right.when) return -1;
      return left.when.localeCompare(right.when);
    });
  }

  protected async downloadReport(): Promise<void> {
    if (this.incidentDateIsFuture || this.exporting() || this.loadingEvidence()) return;
    const entries = [...this.timeline()];
    if (this.incident.description.trim()) entries.push({ ...this.incident, image: this.evidence() });
    if (!entries.length) return;
    if (!this.incident.description.trim() && (this.incident.platform || this.incident.when || this.incident.original || this.evidence())) {
      this.reportError.set('Add a description to include the current entry in the report.');
      return;
    }
    this.exporting.set(true);
    this.reportError.set('');
    try {
      await exportReport({
        entries: this.sortTimeline(entries),
        analysis: this.includeAnalysis ? this.analysis()?.summary : undefined,
      });
    } catch {
      this.reportError.set('Could not create the PDF. Try another browser or a smaller screenshot.');
    } finally {
      this.exporting.set(false);
    }
  }

  protected async sendCheckIn(): Promise<void> {
    if (!this.confirmCheckIn || !this.recipient.trim() || !this.checkInCode || this.sending()) return;
    this.sending.set(true);
    this.mailStatus.set('');
    try {
      const response = await fetch('/api/v1/check-ins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Check-In-Code': this.checkInCode },
        body: JSON.stringify({ recipient: this.recipient.trim() }),
      });
      if (response.status === 403) throw new Error('The check-in access code is incorrect.');
      if (response.status === 429) throw new Error('The send limit was reached. Try again in a few minutes.');
      if (response.status === 503) throw new Error('Check-in email is unavailable right now.');
      if (!response.ok) throw new Error('Could not send the check-in. Verify the address and try again.');
      this.mailError.set(false);
      this.mailStatus.set('Your check-in was accepted by the mail server.');
      this.confirmCheckIn = false;
      this.recipient = '';
      this.checkInCode = '';
    } catch (error) {
      this.mailError.set(true);
      this.mailStatus.set(error instanceof Error ? error.message : 'Could not send the check-in.');
    } finally {
      this.sending.set(false);
    }
  }
}
