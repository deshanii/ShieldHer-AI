import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('ShieldHer AI', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('opens the scanner and can fill the fictional sample', async () => {
    const { element, stable, click } = await openScanner();
    expect(element.querySelector('h1')?.textContent).toContain('Check before');
    click('Try a sample');
    await stable();
    expect(element.querySelector('textarea')?.value).toContain('jobs.example');
  });

  it('reads a scan using a local voice and cancels when requested', async () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        riskLevel: 'HIGH', riskScore: 90,
        summary: 'This synthetic message shows signs of a scam.', redFlags: [], actionSteps: ['Verify the sender.'],
      }),
    }));
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ lang: 'en-US', localService: true }],
      speak, cancel,
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(readonly text: string) {}
    });
    const { stable, click } = await openScanner();
    click('Try a sample');
    await stable();
    click('Analyze message');
    await stable();
    click('Read aloud');
    await stable();
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining('Verify the sender.') }));
    click('Stop audio');
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('opens a country-specific action plan from the navigation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { country: 'LK', category: 'Cyber incident reporting', organization: 'Sri Lanka CERT', sourceUrl: 'https://cert.gov.lk/report_incident' },
        { country: 'PK', category: 'Cybercrime reporting', organization: 'NCCIA', sourceUrl: 'https://complaint.nccia.gov.pk/' },
      ],
    }));
    const { element, stable, click } = await openScanner();
    click('Action plan');
    await stable();
    expect(window.location.hash).toBe('#action-plan');
    expect(element.querySelector('h1')?.textContent).toContain('What should I do now?');
    expect(element.querySelector('.tips a')?.getAttribute('href')).toBe('https://cert.gov.lk/report_incident');
    select(element, '#plan-kind', 'blackmail');
    select(element, '#plan-country', 'PK');
    await stable();
    expect(element.querySelector('.plan-steps')?.textContent).toContain('someone you trust');
    expect(element.querySelector('.tips a')?.getAttribute('href')).toBe('https://complaint.nccia.gov.pk/');
    element.querySelector<HTMLInputElement>('.plan-steps input')?.click();
    await stable();
    expect(element.querySelector('.plan-progress')?.textContent).toContain('1 of 3');
    click('Open incident report');
    await stable();
    expect(window.location.hash).toBe('#report');
  });

  it('counts each warning sign only once and opens the job checklist from Practice', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, title: 'Sample scenario' }],
    }));
    const { element, stable, click } = await openScanner();
    click('Practice');
    await stable();
    expect(element.querySelector('#red-flags-title')?.textContent).toContain('Spot the Red Flags');
    const phrases = element.querySelectorAll<HTMLButtonElement>('.phrase-list button');
    phrases[0].click();
    await stable();
    expect(element.querySelector('.practice-count')?.textContent).toContain('0 of 3');
    phrases[1].click();
    phrases[1].click();
    await stable();
    expect(element.querySelector('.practice-count')?.textContent).toContain('1 of 3');
    click('View the fake job action plan');
    await stable();
    expect(element.querySelector<HTMLSelectElement>('#plan-kind')?.value).toBe('job');
  });
});

async function openScanner() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  return {
    element,
    stable: () => fixture.whenStable(),
    click(label: string) {
      const button = [...element.querySelectorAll('button')].find((candidate) => candidate.textContent?.includes(label));
      expect(button).toBeDefined();
      button?.click();
    },
  };
}

function select(element: HTMLElement, selector: string, value: string): void {
  const field = element.querySelector<HTMLSelectElement>(selector)!;
  field.value = value;
  field.dispatchEvent(new Event('change'));
}
