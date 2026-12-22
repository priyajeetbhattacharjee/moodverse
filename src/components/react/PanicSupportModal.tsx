import * as React from 'react';
import {
  Phone,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Compass,
  MessageCircle,
  Globe,
  Shield,
  BellRing,
  Loader2,
  WifiOff,
  CheckCircle2,
  AlertCircle,
  Play,
  Users
} from 'lucide-react';
import { panicService } from '../../services/panicService.js';
import { moodService } from '../../services/moodService.js';
import { storageService } from '../../services/storageService.js';
import { getRegionConfig, REGION_LIST } from '../../services/regionService.js';
import {
  buildAlertPlan,
  composeEmergencyAlertMessage,
  getContactChannels,
  isValidPhoneNumber
} from '../../services/alertEngine.js';
import {
  getActiveAlertAdapter,
  type AlertLocationResult,
  type HandoffStatus
} from '../../services/alertAdapters';
import { AriaDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface PanicSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string, params?: Record<string, string>) => void;
}

interface HandoffItemState {
  id: string;
  channel: 'sms' | 'whatsapp';
  label: string;
  phoneLabel: string;
  url: string;
  recipients?: string[];
  status: HandoffStatus;
  detail: string;
}

interface SkippedContactState {
  id: string;
  name: string;
  phone: string;
  reason: string;
  message: string;
}

export function PanicSupportModal({ isOpen, onClose, onNavigate }: PanicSupportModalProps) {
  const [regionCode, setRegionCode] = React.useState<string>(() => storageService.getRegion());
  const [contacts, setContacts] = React.useState(() => panicService.getContacts());
  const [alertConfig, setAlertConfig] = React.useState(() => storageService.getEmergencyAlertConfig());
  const [consentChecked, setConsentChecked] = React.useState(false);

  // Active alert state
  const [alertPhase, setAlertPhase] = React.useState<'idle' | 'locating' | 'ready'>('idle');
  const [locationResult, setLocationResult] = React.useState<AlertLocationResult | null>(null);
  const [alertMessage, setAlertMessage] = React.useState('');
  const [smsItem, setSmsItem] = React.useState<HandoffItemState | null>(null);
  const [waQueue, setWaQueue] = React.useState<HandoffItemState[]>([]);
  const [skipped, setSkipped] = React.useState<SkippedContactState[]>([]);
  const [copyFeedback, setCopyFeedback] = React.useState<'idle' | 'copied' | 'error'>('idle');
  const [isOffline, setIsOffline] = React.useState(
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  const user = storageService.getUser();
  const region = getRegionConfig(regionCode);
  const latestCheckIn = React.useMemo(() => {
    const hist = storageService.getMoodHistory();
    return Array.isArray(hist) && hist.length > 0 ? hist[0] : null;
  }, [isOpen]);

  const activeAdapter = getActiveAlertAdapter(Boolean(alertConfig.previewMode));

  React.useEffect(() => {
    const syncNet = () => setIsOffline(navigator.onLine === false);
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
    return () => {
      window.removeEventListener('online', syncNet);
      window.removeEventListener('offline', syncNet);
    };
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      const nextRegion = storageService.getRegion();
      const nextContacts = panicService.getContacts();
      const nextConfig = storageService.getEmergencyAlertConfig();
      setRegionCode(nextRegion);
      setContacts(nextContacts);
      setAlertConfig(nextConfig);
      setConsentChecked(false);
      setAlertPhase('idle');
      setLocationResult(null);
      setSmsItem(null);
      setWaQueue([]);
      setSkipped([]);
      setCopyFeedback('idle');
      setAlertMessage(
        composeEmergencyAlertMessage({
          preferredName: user?.preferredName || user?.name || '',
          latestCheckIn: storageService.getMoodHistory()?.[0] || null,
          locationResult: null,
          moodLabelResolver: (id) => moodService.getMood(id).label
        })
      );
    }
  }, [isOpen]);

  function handleRegionChange(next: string) {
    setRegionCode(next);
    storageService.setRegion(next);
  }

  function handleEnableAlert() {
    if (!consentChecked) return;
    const updated = {
      ...alertConfig,
      enabled: true,
      consentAt: new Date().toISOString()
    };
    storageService.setEmergencyAlertConfig(updated);
    setAlertConfig(updated);
  }

  function handleTogglePreviewMode() {
    const next = !alertConfig.previewMode;
    storageService.setEmergencyAlertConfig({ previewMode: next });
    setAlertConfig((prev) => ({ ...prev, previewMode: next }));
  }

  function handleDisableAlert() {
    storageService.setEmergencyAlertConfig({ enabled: false, consentAt: null });
    setAlertConfig((prev) => ({ ...prev, enabled: false, consentAt: null }));
    setConsentChecked(false);
    setAlertPhase('idle');
    setSmsItem(null);
    setWaQueue([]);
    setSkipped([]);
  }

  async function handleActivateEmergencyAlert() {
    const currentContacts = panicService.getContacts();
    setContacts(currentContacts);
    setAlertPhase('locating');
    setCopyFeedback('idle');

    // 1. Single-shot location request at alert activation time only (never background).
    const loc = await activeAdapter.requestLocation();
    setLocationResult(loc);

    // 2. Compose minimal, privacy-safe alert message (NO journals, Mitra chat, age, or city).
    const hist = storageService.getMoodHistory();
    const latest = Array.isArray(hist) && hist.length > 0 ? hist[0] : null;
    const message = composeEmergencyAlertMessage({
      preferredName: user?.preferredName || user?.name || '',
      latestCheckIn: latest,
      locationResult: loc,
      moodLabelResolver: (id) => moodService.getMood(id).label
    });
    setAlertMessage(message);

    // 3. Build automatic all-contact plan (NO recipient picker).
    const plan = buildAlertPlan(currentContacts, message);
    setSkipped(plan.skippedContacts);

    const nextWaQueue: HandoffItemState[] = plan.whatsappQueue.map((item: any) => ({
      id: item.id,
      channel: 'whatsapp',
      label: item.name,
      phoneLabel: item.phone,
      url: item.url,
      status: 'queued',
      detail: item.detail
    }));

    // 4. Trigger multi-recipient SMS handoff immediately (prefilled for all SMS contacts).
    if (plan.smsGroup) {
      const smsState: HandoffItemState = {
        id: plan.smsGroup.id,
        channel: 'sms',
        label: `Group SMS (${plan.smsGroup.recipients.length} contact${plan.smsGroup.recipients.length === 1 ? '' : 's'})`,
        phoneLabel: plan.smsGroup.recipients.map((r: any) => r.name).join(', '),
        recipients: plan.smsGroup.recipients.map((r: any) => r.phone),
        url: plan.smsGroup.url,
        status: 'queued',
        detail: plan.smsGroup.detail
      };

      const smsRes = await activeAdapter.openGroupSms(
        smsState.recipients || [],
        message,
        smsState.url
      );
      setSmsItem({
        ...smsState,
        status: smsRes.status,
        detail: smsRes.detail
      });
    } else {
      setSmsItem(null);
    }

    setWaQueue(nextWaQueue);
    setAlertPhase('ready');
  }

  async function handleRunNextWhatsApp() {
    const nextIndex = waQueue.findIndex((item) => item.status === 'queued' || item.status === 'failed');
    if (nextIndex === -1) return;
    const target = waQueue[nextIndex];
    const res = await activeAdapter.openWhatsApp(target.phoneLabel, alertMessage, target.url);
    setWaQueue((prev) =>
      prev.map((item, idx) =>
        idx === nextIndex ? { ...item, status: res.status, detail: res.detail } : item
      )
    );
  }

  async function handleRetrySms() {
    if (!smsItem) return;
    const res = await activeAdapter.openGroupSms(
      smsItem.recipients || [],
      alertMessage,
      smsItem.url
    );
    setSmsItem((prev) => (prev ? { ...prev, status: res.status, detail: res.detail } : null));
  }

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(alertMessage);
      setCopyFeedback('copied');
      setTimeout(() => setCopyFeedback('idle'), 2000);
    } catch {
      setCopyFeedback('error');
    }
  }

  const remainingWaCount = waQueue.filter((item) => item.status === 'queued' || item.status === 'failed').length;
  const eligiblePreviewCount = contacts.filter((c: any) => {
    const ch = getContactChannels(c);
    return isValidPhoneNumber(c.phone) && (ch.sms || ch.whatsapp);
  }).length;

  return (
    <AriaDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Crisis Support & Emergency Alert"
      description="Emergency helplines stay available immediately while you alert your Support Circle."
      maxWidthClass="max-w-[780px]"
      headerClassName="bg-[var(--color-tertiary-wash)] border-b-[rgba(145,62,71,0.25)]"
      closeLabel="Close crisis support"
      footer={
        <div className="flex w-full items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-[var(--text-muted)]">
            MindCare is not an emergency service and cannot dispatch help or guarantee message delivery.
          </p>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Region Switcher + Immediate Emergency Calling (NEVER blocked by alert/location) */}
        <div className="rounded-2xl border border-[rgba(145,62,71,0.35)] bg-[#fef2f2] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 max-w-lg">
              <AlertTriangle className="h-6 w-6 shrink-0 text-[#991b1b] mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-base font-bold text-[#7f1d1d]">
                  {region.emergencyNumber
                    ? `${region.emergencyLabel}: ${region.emergencyNumber}`
                    : 'Emergency numbers vary by country'}
                </h3>
                <p className="text-xs text-[#7f1d1d] mt-0.5">{region.emergencyDesc}</p>
              </div>
            </div>
            {region.emergencyNumber ? (
              <a
                href={`tel:${region.emergencyNumber}`}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#991b1b] px-5 text-sm font-semibold text-white hover:bg-[#7f1d1d] no-underline"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call {region.emergencyNumber}
              </a>
            ) : (
              <a
                href="https://findahelpline.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#991b1b] px-5 text-sm font-semibold text-white hover:bg-[#7f1d1d] no-underline"
              >
                Find A Helpline
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[rgba(153,27,27,0.15)]">
            <div className="flex items-center gap-2 text-xs text-[#7f1d1d]">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <label htmlFor="crisis-region-select" className="font-semibold">
                Helpline region:
              </label>
            </div>
            <select
              id="crisis-region-select"
              value={regionCode}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="h-8 rounded-full border border-[rgba(153,27,27,0.25)] bg-white px-3 text-xs font-semibold text-[#7f1d1d]"
            >
              {REGION_LIST.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* PRIMARY FEATURE: Alert My Support Circle */}
        <section
          aria-labelledby="alert-circle-heading"
          className="rounded-2xl border-2 border-[var(--color-tertiary)] bg-[var(--bg-surface)] p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="destructive">Support Circle Alert</Badge>
                <Badge variant="outline" className="text-[11px]">
                  {activeAdapter.label}
                </Badge>
              </div>
              <h3 id="alert-circle-heading" className="text-lg font-bold text-[var(--text-main)]">
                Alert my support circle
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                Uses all eligible contacts saved in Support Circle automatically — no recipient picker needed.
              </p>
            </div>

            {alertConfig.enabled && (
              <label
                htmlFor="alert-preview-mode-toggle"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] cursor-pointer"
              >
                <input
                  id="alert-preview-mode-toggle"
                  type="checkbox"
                  checked={Boolean(alertConfig.previewMode)}
                  onChange={handleTogglePreviewMode}
                  style={{ width: 15, height: 15, accentColor: 'var(--color-primary)' }}
                />
                <span>Safe preview mode</span>
              </label>
            )}
          </div>

          {isOffline && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-3 py-2 text-xs text-[#78350f]"
            >
              <WifiOff className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You appear to be offline. SMS may still queue in your phone&apos;s SMS app if cellular signal is available; WhatsApp and map links require internet access.
              </span>
            </div>
          )}

          {/* First-Use Explicit Consent & Contact Review Gate */}
          {!alertConfig.enabled ? (
            <div className="rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] p-4 flex flex-col gap-3">
              <div className="flex items-start gap-2 text-xs text-[var(--text-main)] leading-relaxed">
                <Shield className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                <div>
                  <strong>Review before enabling:</strong> Before first use, confirm who will be included when you press <em>Alert my support circle</em>.
                </div>
              </div>

              {contacts.length === 0 ? (
                <div className="rounded-lg border border-[var(--border-light)] bg-white p-3 text-xs text-[var(--text-muted)] flex flex-wrap items-center justify-between gap-2">
                  <span>No contacts saved in Support Circle yet.</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onNavigate('contacts');
                    }}
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Add contacts
                  </Button>
                </div>
              ) : (
                <ul className="flex flex-col gap-1.5 text-xs">
                  {contacts.map((c: any) => {
                    const ch = getContactChannels(c);
                    const valid = isValidPhoneNumber(c.phone);
                    const labels = [
                      ch.sms ? 'SMS' : null,
                      ch.whatsapp ? 'WhatsApp' : null
                    ].filter(Boolean);
                    return (
                      <li
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-light)] bg-white px-3 py-2"
                      >
                        <span className="font-semibold text-[var(--text-main)]">
                          {c.name}{' '}
                          <span className="font-normal text-[var(--text-muted)]">({c.phone})</span>
                        </span>
                        <span className="flex flex-wrap gap-1">
                          {!valid ? (
                            <Badge variant="destructive" className="text-[10px]">
                              Invalid number (skipped)
                            </Badge>
                          ) : labels.length === 0 ? (
                            <Badge variant="outline" className="text-[10px]">
                              No channels enabled
                            </Badge>
                          ) : (
                            labels.map((l) => (
                              <Badge key={l} className="text-[10px]">
                                {l}
                              </Badge>
                            ))
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              <ul className="text-xs text-[var(--text-muted)] list-disc pl-5 flex flex-col gap-1 leading-relaxed">
                <li>
                  <strong className="text-[var(--text-main)]">What is shared:</strong> First/preferred name, latest mood check-in + timestamp (or &ldquo;Condition status not recorded&rdquo;), and current map link only if location succeeds right then.
                </li>
                <li>
                  <strong className="text-[var(--text-main)]">Never shared:</strong> Journal entries, Mitra conversations, age, city, email, or mood notes.
                </li>
                <li>
                  <strong className="text-[var(--text-main)]">Honest delivery:</strong> Numbers and location stay on-device unless you open an external messaging app. Android/web messaging apps may still require you to tap Send, and MindCare cannot confirm delivery or dispatch emergency services.
                </li>
              </ul>

              <label
                htmlFor="alert-consent-checkbox"
                className="flex items-start gap-2.5 text-xs font-medium text-[var(--text-main)] cursor-pointer pt-1"
              >
                <input
                  id="alert-consent-checkbox"
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  style={{ width: 17, height: 17, marginTop: 1, accentColor: 'var(--color-primary)' }}
                />
                <span>
                  I reviewed the {eligiblePreviewCount} eligible contact{eligiblePreviewCount === 1 ? '' : 's'} above and understand MindCare hands off to messaging apps rather than silently dispatching emergency services.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onNavigate('contacts');
                  }}
                >
                  Edit Support Circle
                </Button>
                <Button
                  variant="destructive"
                  disabled={!consentChecked}
                  onClick={handleEnableAlert}
                >
                  Enable Alert my support circle
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {/* Prominent Primary Action Button */}
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="destructive"
                  size="lg"
                  className="flex-1 min-w-[230px] h-12 text-base font-bold"
                  onClick={handleActivateEmergencyAlert}
                  disabled={alertPhase === 'locating'}
                >
                  {alertPhase === 'locating' ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>Getting current location...</span>
                    </>
                  ) : (
                    <>
                      <BellRing className="h-5 w-5" aria-hidden="true" />
                      <span>Alert my support circle</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onNavigate('contacts');
                  }}
                >
                  Manage contacts ({eligiblePreviewCount})
                </Button>
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                {alertConfig.previewMode
                  ? 'Safe preview mode is ON: clicking Alert simulates location and messaging handoffs without calling anyone, opening external apps, or requesting real GPS.'
                  : 'Device intents mode: clicking Alert requests your current location once, opens a prefilled group SMS (you may need to tap Send), and queues WhatsApp handoffs for each enabled contact.'}
              </p>

              {/* Progress & Accurate Outcomes */}
              <div aria-live="polite" className="flex flex-col gap-3">
                {alertPhase === 'locating' && (
                  <p className="text-xs font-semibold text-[var(--color-primary)]">
                    Requesting single-shot location. Emergency calling above remains available immediately.
                  </p>
                )}

                {alertPhase === 'ready' && (
                  <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] p-4">
                    {/* Location outcome */}
                    <div className="flex items-start gap-2 text-xs">
                      {locationResult?.success ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 text-[#92400e] mt-0.5" aria-hidden="true" />
                      )}
                      <span className="text-[var(--text-main)]">
                        {locationResult?.success
                          ? `Current location attached (${locationResult.coords?.latitude}, ${locationResult.coords?.longitude}).`
                          : `No location attached (${(locationResult?.error || 'unavailable').replace(/\.+$/, '')}). Alert continued with condition status.`}
                      </span>
                    </div>

                    {/* Group SMS Outcome */}
                    {smsItem ? (
                      <div className="rounded-lg border border-[var(--border-light)] bg-white p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[var(--text-main)]">
                            <MessageSquare className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                            <span>{smsItem.label}</span>
                            <Badge variant={smsItem.status === 'failed' ? 'destructive' : 'outline'} className="text-[10px]">
                              {smsItem.status === 'preview_simulated'
                                ? 'Simulated (not sent)'
                                : smsItem.status === 'handoff_opened'
                                ? 'Opened — tap Send in SMS app'
                                : smsItem.status === 'failed'
                                ? 'Could not open'
                                : 'Queued'}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            Recipients: {smsItem.phoneLabel} — {smsItem.detail}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRetrySms}>
                          {alertConfig.previewMode ? 'Simulate again' : 'Re-open SMS'}
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">
                        No valid SMS-enabled contacts configured.
                      </p>
                    )}

                    {/* WhatsApp Queued Handoffs */}
                    {waQueue.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--text-main)] inline-flex items-center gap-1.5">
                            <MessageCircle className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                            WhatsApp handoff queue ({waQueue.length - remainingWaCount}/{waQueue.length} handed off)
                          </span>
                          {remainingWaCount > 0 && (
                            <Button variant="secondary" size="sm" onClick={handleRunNextWhatsApp}>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              {alertConfig.previewMode
                                ? `Simulate next WhatsApp (${remainingWaCount} left)`
                                : `Open next WhatsApp (${remainingWaCount} left)`}
                            </Button>
                          )}
                        </div>
                        <ul className="flex flex-col gap-1.5">
                          {waQueue.map((item) => (
                            <li
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-light)] bg-white px-3 py-2 text-xs"
                            >
                              <div>
                                <span className="font-semibold text-[var(--text-main)]">{item.label}</span>{' '}
                                <span className="text-[var(--text-muted)]">({item.phoneLabel})</span>
                                <div className="text-[11px] text-[var(--text-muted)]">{item.detail}</div>
                              </div>
                              <Badge variant={item.status === 'failed' ? 'destructive' : 'outline'} className="text-[10px]">
                                {item.status === 'queued'
                                  ? 'Waiting'
                                  : item.status === 'preview_simulated'
                                  ? 'Simulated'
                                  : item.status === 'handoff_opened'
                                  ? 'Tap Send in WhatsApp'
                                  : 'Failed'}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Skipped Contacts */}
                    {skipped.length > 0 && (
                      <div className="rounded-lg border border-[rgba(145,62,71,0.25)] bg-[var(--color-tertiary-wash)] p-3 text-xs text-[var(--color-tertiary)]">
                        <strong>Skipped contacts ({skipped.length}):</strong>{' '}
                        {skipped.map((s) => `${s.name} (${s.message})`).join(' • ')}
                      </div>
                    )}
                  </div>
                )}

                {/* Alert message preview (always kept intact and copyable even if handoffs fail) */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="crisis-message-textarea" className="text-xs">
                      Alert message (minimal info only)
                    </Label>
                    <Button variant="ghost" size="sm" onClick={handleCopyMessage}>
                      {copyFeedback === 'copied' ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy message
                        </>
                      )}
                    </Button>
                  </div>
                  <Textarea
                    id="crisis-message-textarea"
                    value={alertMessage}
                    onChange={(e) => setAlertMessage(e.target.value)}
                    rows={3}
                    className="text-xs resize-none"
                  />
                  {copyFeedback === 'error' && (
                    <p role="alert" className="text-xs text-[var(--color-tertiary)]">
                      Could not copy automatically. Select and copy the text above manually.
                    </p>
                  )}
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Includes only preferred name, latest check-in ({latestCheckIn ? 'with timestamp' : 'none recorded'}), and optional map link. Excludes journal entries, Mitra chats, age, and other profile details.
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  variant="link"
                  size="sm"
                  className="text-xs text-[var(--text-muted)]"
                  onClick={handleDisableAlert}
                >
                  Revoke enablement / review consent
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Regional Helplines List (always accessible) */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            Helplines for {region.name}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">{region.disclaimer}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {region.resources.map((res: any) => (
              <div
                key={res.name}
                className="rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface)] p-3.5 flex flex-col justify-between gap-2"
              >
                <div>
                  <Badge variant="outline" className="mb-1.5 text-[10px]">
                    {res.badge}
                  </Badge>
                  <div className="text-sm font-bold text-[var(--text-main)]">{res.name}</div>
                  <div className="text-sm font-semibold text-[var(--color-primary)]">{res.number}</div>
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                    {res.description}
                  </p>
                </div>
                {res.telUrl && (
                  <a
                    href={res.telUrl}
                    className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-surface-container)] no-underline"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    Contact
                  </a>
                )}
                {res.externalUrl && (
                  <a
                    href={res.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-3 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-surface-container)] no-underline"
                  >
                    Open directory
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Calm Grounding Option */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface)] p-4">
          <div className="text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text-main)]">Prefer a quiet grounding exercise?</strong>{' '}
            Try stepping through 5-4-3-2-1 sensory grounding.
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onClose();
              onNavigate('breathe', { tab: 'grounding' });
            }}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Open 5-4-3-2-1
          </Button>
        </div>
      </div>
    </AriaDialog>
  );
}
