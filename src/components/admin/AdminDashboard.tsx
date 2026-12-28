import React, { useEffect, useMemo, useState } from 'react';
import { multiFactor, signOut, TotpMultiFactorGenerator, User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Search,
  Shield,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import {
  addAdminMember,
  subscribeAdminMembers,
  subscribeQuoteRequests,
  updateQuoteRequestPipeline,
} from '../../lib/quotesService';
import {
  AdminMemberRecord,
  INTEREST_LABELS,
  PIPELINE_STAGES,
  PipelineStage,
  PROPERTY_TYPE_LABELS,
  QUOTE_VALIDATION,
  QuoteRequestRecord,
  STAGE_META,
} from '../../types/quote';
import { BrandLogo } from '../BrandLogo';

export type AdminSection = 'overview' | 'leads' | 'detail' | 'security';

interface AdminDashboardProps {
  user: User;
  section: AdminSection;
  selectedLeadId: string | null;
  onNavigateSection: (section: AdminSection, leadId?: string) => void;
  onBackToSite: () => void;
}

function formatDate(date: Date | null): string {
  if (!date) return 'Pending';
  return new Intl.DateTimeFormat('en-JM', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function AdminDashboard({
  user,
  section,
  selectedLeadId,
  onNavigateSection,
  onBackToSite,
}: AdminDashboardProps) {
  const [leads, setLeads] = useState<QuoteRequestRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [leadsError, setLeadsError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<PipelineStage | 'all'>('all');

  // Detail editing state
  const [editStatus, setEditStatus] = useState<PipelineStage>('new');
  const [editNotes, setEditNotes] = useState('');
  const [savingDetail, setSavingDetail] = useState(false);
  const [detailSavedMsg, setDetailSavedMsg] = useState<string | null>(null);
  const [detailErrorMsg, setDetailErrorMsg] = useState<string | null>(null);

  // Team & 2FA state
  const [adminMembers, setAdminMembers] = useState<AdminMemberRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);
  const [adminActionErr, setAdminActionErr] = useState<string | null>(null);

  // TOTP 2FA enrollment helper state
  const [totpSecretKey, setTotpSecretKey] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpSecretObj, setTotpSecretObj] = useState<Awaited<
    ReturnType<typeof TotpMultiFactorGenerator.generateSecret>
  > | null>(null);

  useEffect(() => {
    setLeadsLoading(true);
    const unsubscribe = subscribeQuoteRequests(
      (items) => {
        setLeads(items);
        setLeadsLoading(false);
        setLeadsError(null);
      },
      (err) => {
        setLeadsError(err.message);
        setLeadsLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (section !== 'security') return;
    const unsubscribe = subscribeAdminMembers(
      (members) => setAdminMembers(members),
      () => {
        // Non-blocking if admins list fails
      }
    );
    return () => unsubscribe();
  }, [section]);

  const selectedLead = useMemo(
    () => leads.find((item) => item.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  useEffect(() => {
    if (selectedLead) {
      setEditStatus(selectedLead.status);
      setEditNotes(selectedLead.notes);
      setDetailSavedMsg(null);
      setDetailErrorMsg(null);
    }
  }, [selectedLead]);

  const stageCounts = useMemo(() => {
    const counts: Record<PipelineStage, number> = {
      new: 0,
      contacted: 0,
      quoted: 0,
      scheduled: 0,
      won: 0,
      lost: 0,
    };
    for (const lead of leads) {
      if (lead.status in counts) {
        counts[lead.status] += 1;
      }
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'all' && lead.status !== stageFilter) {
        return false;
      }
      if (!q) return true;
      const propLabel = PROPERTY_TYPE_LABELS[lead.propertyType].toLowerCase();
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        propLabel.includes(q)
      );
    });
  }, [leads, searchQuery, stageFilter]);

  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setSavingDetail(true);
    setDetailSavedMsg(null);
    setDetailErrorMsg(null);

    try {
      await updateQuoteRequestPipeline(selectedLead.id, {
        status: editStatus,
        notes: editNotes,
      });
      setDetailSavedMsg('Pipeline stage and notes saved.');
    } catch (err) {
      setDetailErrorMsg(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSavingDetail(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingAdmin(true);
    setAdminActionMsg(null);
    setAdminActionErr(null);
    try {
      await addAdminMember({
        uid: newAdminUid,
        email: newAdminEmail,
        displayName: newAdminName,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setAdminActionMsg('Staff admin added.');
    } catch (err) {
      setAdminActionErr(err instanceof Error ? err.message : 'Unable to add admin.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleGenerateTotp = async () => {
    setAdminActionMsg(null);
    setAdminActionErr(null);
    try {
      const session = await multiFactor(user).getSession();
      const secret = await TotpMultiFactorGenerator.generateSecret(session);
      setTotpSecretObj(secret);
      setTotpSecretKey(secret.secretKey);
    } catch (err) {
      setAdminActionErr(
        err instanceof Error
          ? err.message
          : 'Enable TOTP Multi-Factor Authentication in Firebase Console to enrol 2FA.'
      );
    }
  };

  const handleFinalizeTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpSecretObj) return;
    setAdminActionErr(null);
    setAdminActionMsg(null);
    try {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(
        totpSecretObj,
        totpCode.trim()
      );
      await multiFactor(user).enroll(assertion, 'Staff Authenticator');
      setTotpSecretKey(null);
      setTotpSecretObj(null);
      setTotpCode('');
      setAdminActionMsg('Two-factor authenticator enrolled for your account.');
    } catch (err) {
      setAdminActionErr(
        err instanceof Error ? err.message : 'Invalid verification code. Try again.'
      );
    }
  };

  const breadcrumbLabel =
    section === 'overview'
      ? 'Overview'
      : section === 'leads'
      ? 'Quote Requests'
      : section === 'detail'
      ? `Quote Requests / ${selectedLead?.name ?? 'Detail'}`
      : 'Team & Security';

  return (
    <div className="min-h-screen bg-[#FFFBEB]/50 text-[#1C1712] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E7E1D6] flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 flex items-center border-b border-[#E7E1D6]">
            <BrandLogo />
          </div>

          <nav aria-label="Staff navigation" className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => onNavigateSection('overview')}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                section === 'overview'
                  ? 'bg-[#1C1712] text-white'
                  : 'text-stone-700 hover:bg-[#FFFBEB]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('leads')}
              className={`inline-flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                section === 'leads' || section === 'detail'
                  ? 'bg-[#1C1712] text-white'
                  : 'text-stone-700 hover:bg-[#FFFBEB]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Quote requests</span>
              </span>
              <span
                className={`text-xs font-mono tabular-nums px-2 py-0.5 rounded-full ${
                  section === 'leads' || section === 'detail'
                    ? 'bg-[#FAC114] text-[#1C1712]'
                    : 'bg-[#FFFBEB] text-[#9A5A08]'
                }`}
              >
                {leads.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('security')}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                section === 'security'
                  ? 'bg-[#1C1712] text-white'
                  : 'text-stone-700 hover:bg-[#FFFBEB]'
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Team & 2FA</span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E7E1D6] space-y-2">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:bg-[#FFFBEB] transition-colors cursor-pointer"
          >
            <span>Public website</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E7E1D6] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-stone-500 whitespace-nowrap hidden sm:inline">Staff Portal</span>
            <span className="text-stone-400 hidden sm:inline">/</span>
            <span className="font-semibold text-[#1C1712] truncate">{breadcrumbLabel}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-stone-600 truncate max-w-[220px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-[#E7E1D6] px-3 py-1.5 text-xs font-semibold text-[#1C1712] cursor-pointer"
            >
              Site
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E1D6] bg-white px-4 py-2 text-xs font-semibold text-[#1C1712] hover:bg-[#FFFBEB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {leadsError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {leadsError}
            </div>
          )}

          {section === 'overview' && (
            <>
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Pipeline overview
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Quote requests submitted through the four-step website quiz.
                </p>
              </div>

              {/* Stage Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {PIPELINE_STAGES.map((stage) => (
                  <button
                    key={stage.value}
                    type="button"
                    onClick={() => {
                      setStageFilter(stage.value);
                      onNavigateSection('leads');
                    }}
                    className="bg-white border border-[#E7E1D6] rounded-2xl p-4 text-left hover:border-[#FAC114] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-stone-600">
                      <span
                        className={`w-2 h-2 rounded-full ${stage.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{stage.label}</span>
                    </div>
                    <div className="font-display text-2xl font-semibold text-[#1C1712] mt-2 tabular-nums">
                      {leadsLoading ? '—' : stageCounts[stage.value]}
                    </div>
                  </button>
                ))}
              </div>

              {/* Recent Requests */}
              <div className="bg-white border border-[#E7E1D6] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E7E1D6] flex items-center justify-between gap-4">
                  <h2 className="font-display text-base font-semibold text-[#1C1712]">
                    Recent quote requests
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setStageFilter('all');
                      onNavigateSection('leads');
                    }}
                    className="text-xs font-semibold text-[#9A5A08] hover:underline cursor-pointer"
                  >
                    View all requests
                  </button>
                </div>

                {leadsLoading ? (
                  <div className="p-8 text-center text-sm text-stone-500">
                    Loading quote requests...
                  </div>
                ) : leads.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-medium text-[#1C1712]">No quote requests yet</p>
                    <p className="text-xs text-stone-600 max-w-sm mx-auto">
                      Submissions from the public four-step quote quiz will appear here
                      automatically.
                    </p>
                    <button
                      type="button"
                      onClick={onBackToSite}
                      className="inline-flex items-center justify-center rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-2 text-xs font-semibold hover:bg-[#e5ae0c] cursor-pointer"
                    >
                      Open public quote quiz
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E7E1D6]">
                    {leads.slice(0, 6).map((lead) => {
                      const meta = STAGE_META[lead.status] ?? STAGE_META.new;
                      return (
                        <button
                          key={lead.id}
                          type="button"
                          onClick={() => onNavigateSection('detail', lead.id)}
                          className="w-full px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-[#FFFBEB]/60 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-semibold text-sm text-[#1C1712]">
                                {lead.name}
                              </span>
                              <span className="text-xs text-stone-500 tabular-nums">
                                {lead.phone}
                              </span>
                            </div>
                            <p className="text-xs text-stone-600 mt-1">
                              {PROPERTY_TYPE_LABELS[lead.propertyType]} · {lead.openings} openings ·{' '}
                              {lead.interests.map((i) => INTEREST_LABELS[i]).join(', ')}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-mono text-stone-500 tabular-nums">
                              {formatDate(lead.createdAt)}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                                aria-hidden="true"
                              />
                              {meta.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {section === 'leads' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                    Quote requests
                  </h1>
                  <p className="text-sm text-stone-600 mt-1">
                    Search and filter all incoming leads by pipeline stage.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#E7E1D6] rounded-2xl p-4 space-y-4">
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name, phone, email or property..."
                      aria-label="Search quote requests"
                      className="w-full rounded-xl border border-[#E7E1D6] pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setStageFilter('all')}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        stageFilter === 'all'
                          ? 'bg-[#1C1712] text-white border-[#1C1712]'
                          : 'bg-white text-stone-700 border-[#E7E1D6] hover:bg-[#FFFBEB]'
                      }`}
                    >
                      All ({leads.length})
                    </button>
                    {PIPELINE_STAGES.map((stage) => (
                      <button
                        key={stage.value}
                        type="button"
                        onClick={() => setStageFilter(stage.value)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          stageFilter === stage.value
                            ? 'bg-[#1C1712] text-white border-[#1C1712]'
                            : 'bg-white text-stone-700 border-[#E7E1D6] hover:bg-[#FFFBEB]'
                        }`}
                      >
                        {stage.label} ({stageCounts[stage.value]})
                      </button>
                    ))}
                  </div>
                </div>

                {leadsLoading ? (
                  <div className="p-8 text-center text-sm text-stone-500">
                    Loading quote requests...
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <div className="p-10 text-center text-sm text-stone-500">
                    No quote requests match your current search or stage filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto border-t border-[#E7E1D6] -mx-4 px-4">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E7E1D6] text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          <th className="py-3 pr-4">Contact</th>
                          <th className="py-3 pr-4">Property</th>
                          <th className="py-3 pr-4">Interests</th>
                          <th className="py-3 pr-4">Received</th>
                          <th className="py-3">Stage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E1D6] text-sm">
                        {filteredLeads.map((lead) => {
                          const meta = STAGE_META[lead.status] ?? STAGE_META.new;
                          return (
                            <tr
                              key={lead.id}
                              onClick={() => onNavigateSection('detail', lead.id)}
                              className="hover:bg-[#FFFBEB]/75 cursor-pointer transition-colors"
                            >
                              <td className="py-3.5 pr-4">
                                <div className="font-semibold text-[#1C1712]">{lead.name}</div>
                                <div className="text-xs text-stone-500 tabular-nums">
                                  {lead.phone} · {lead.email}
                                </div>
                              </td>
                              <td className="py-3.5 pr-4 whitespace-nowrap text-stone-700">
                                {PROPERTY_TYPE_LABELS[lead.propertyType]} ({lead.openings})
                              </td>
                              <td className="py-3.5 pr-4 text-xs text-stone-600 max-w-xs">
                                {lead.interests.map((i) => INTEREST_LABELS[i]).join(', ')}
                              </td>
                              <td className="py-3.5 pr-4 whitespace-nowrap text-xs font-mono text-stone-500 tabular-nums">
                                {formatDate(lead.createdAt)}
                              </td>
                              <td className="py-3.5 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                                    aria-hidden="true"
                                  />
                                  {meta.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {section === 'detail' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => onNavigateSection('leads')}
                className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-[#1C1712] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to quote requests
              </button>

              {!selectedLead ? (
                <div className="bg-white border border-[#E7E1D6] rounded-2xl p-8 text-center text-sm text-stone-600">
                  {leadsLoading ? 'Loading request...' : 'Quote request not found.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 bg-white border border-[#E7E1D6] rounded-2xl p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E7E1D6]">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9A5A08]">
                          LEAD DETAIL
                        </p>
                        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712] mt-1">
                          {selectedLead.name}
                        </h1>
                        <p className="text-xs font-mono text-stone-500 mt-1 tabular-nums">
                          Received {formatDate(selectedLead.createdAt)} · Source:{' '}
                          {selectedLead.source}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          STAGE_META[selectedLead.status].badgeClass
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            STAGE_META[selectedLead.status].dotClass
                          }`}
                          aria-hidden="true"
                        />
                        {STAGE_META[selectedLead.status].label}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={`tel:${selectedLead.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-2.5 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors tabular-nums"
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                        <span>Call {selectedLead.phone}</span>
                      </a>
                      <a
                        href={`mailto:${selectedLead.email}`}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D6] bg-white text-[#1C1712] px-5 py-2.5 text-sm font-semibold hover:bg-[#FFFBEB] transition-colors"
                      >
                        <Mail className="w-4 h-4 text-[#9A5A08]" aria-hidden="true" />
                        <span>Email {selectedLead.email}</span>
                      </a>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#E7E1D6]">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Property type
                        </dt>
                        <dd className="text-base font-medium text-[#1C1712] mt-1">
                          {PROPERTY_TYPE_LABELS[selectedLead.propertyType]}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Doors & windows
                        </dt>
                        <dd className="text-base font-medium text-[#1C1712] mt-1 tabular-nums">
                          {selectedLead.openings} openings
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                          Equipment interests
                        </dt>
                        <dd className="mt-2 flex flex-wrap gap-2">
                          {selectedLead.interests.map((interest) => (
                            <span
                              key={interest}
                              className="inline-flex items-center rounded-full bg-[#FFFBEB] border border-[#FAC114]/50 px-3 py-1 text-xs font-medium text-[#1C1712]"
                            >
                              {INTEREST_LABELS[interest]}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Pipeline Stage + Internal Notes Form */}
                  <form
                    onSubmit={handleSaveDetail}
                    className="lg:col-span-5 bg-white border border-[#E7E1D6] rounded-2xl p-6 sm:p-8 space-y-5"
                  >
                    <h2 className="font-display text-lg font-semibold text-[#1C1712]">
                      Pipeline management
                    </h2>

                    <div>
                      <label
                        htmlFor="lead-stage-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                      >
                        Pipeline stage
                      </label>
                      <select
                        id="lead-stage-select"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as PipelineStage)}
                        className="w-full rounded-xl border border-[#E7E1D6] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1712] focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                      >
                        {PIPELINE_STAGES.map((stage) => (
                          <option key={stage.value} value={stage.value}>
                            {stage.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="lead-notes"
                          className="block text-xs font-semibold uppercase tracking-wider text-stone-700"
                        >
                          Internal notes
                        </label>
                        <span className="text-[11px] font-mono text-stone-500 tabular-nums">
                          {editNotes.length}/{QUOTE_VALIDATION.NOTES_MAX_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id="lead-notes"
                        rows={5}
                        maxLength={QUOTE_VALIDATION.NOTES_MAX_LENGTH}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Add site visit notes, quoted JMD amount, or callback schedule..."
                        className="w-full rounded-xl border border-[#E7E1D6] px-4 py-3 text-sm text-[#1C1712] placeholder:text-stone-400 focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                      />
                    </div>

                    {detailSavedMsg && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{detailSavedMsg}</span>
                      </div>
                    )}

                    {detailErrorMsg && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                        {detailErrorMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={savingDetail}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1C1712] text-white px-6 py-3 text-sm font-semibold hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {savingDetail && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                      <span>{savingDetail ? 'Saving...' : 'Save changes'}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                  Staff access & two-factor authentication
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Manage admin team members and enrol TOTP two-factor security on your account.
                </p>
              </div>

              {adminActionMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  {adminActionMsg}
                </div>
              )}
              {adminActionErr && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                  {adminActionErr}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Admin Members */}
                <div className="bg-white border border-[#E7E1D6] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#9A5A08]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-semibold text-[#1C1712]">
                      Authorized staff admins
                    </h2>
                  </div>

                  <div className="divide-y divide-[#E7E1D6] border border-[#E7E1D6] rounded-xl">
                    <div className="px-4 py-3 flex items-center justify-between gap-2 text-sm">
                      <div>
                        <div className="font-semibold text-[#1C1712]">
                          {BOOTSTRAPPED_ADMIN_EMAIL}
                        </div>
                        <div className="text-xs text-stone-500">Primary Owner Admin</div>
                      </div>
                      <span className="text-xs font-semibold text-[#9A5A08]">Active</span>
                    </div>
                    {adminMembers.map((member) => (
                      <div
                        key={member.uid}
                        className="px-4 py-3 flex items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <div className="font-semibold text-[#1C1712]">{member.email}</div>
                          <div className="text-xs font-mono text-stone-500">UID: {member.uid}</div>
                        </div>
                        <span className="text-xs font-semibold text-emerald-700">Admin</span>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddAdmin} className="space-y-3 pt-2 border-t border-[#E7E1D6]">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                      Grant staff admin access
                    </h3>
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="Firebase Auth UID"
                      className="w-full rounded-xl border border-[#E7E1D6] px-3.5 py-2 text-sm font-mono"
                    />
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="Staff email"
                      className="w-full rounded-xl border border-[#E7E1D6] px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Display name (optional)"
                      className="w-full rounded-xl border border-[#E7E1D6] px-3.5 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={addingAdmin}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1C1712] text-white px-5 py-2.5 text-xs font-semibold hover:bg-stone-800 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{addingAdmin ? 'Adding...' : 'Add admin member'}</span>
                    </button>
                  </form>
                </div>

                {/* Two-Factor Authentication */}
                <div className="bg-white border border-[#E7E1D6] rounded-2xl p-6 space-y-5">
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-5 h-5 text-[#9A5A08]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-semibold text-[#1C1712]">
                      Two-factor authentication (TOTP)
                    </h2>
                  </div>

                  <p className="text-sm text-stone-600 leading-relaxed">
                    Protect your staff account with an authenticator app code on every sign-in.
                  </p>

                  <div className="rounded-xl border border-[#E7E1D6] bg-[#FFFBEB] p-4 text-sm">
                    <span className="font-semibold text-[#1C1712]">Enrolled factors: </span>
                    <span className="font-mono tabular-nums text-stone-700">
                      {multiFactor(user).enrolledFactors.length}
                    </span>
                  </div>

                  {!totpSecretKey ? (
                    <button
                      type="button"
                      onClick={handleGenerateTotp}
                      className="inline-flex items-center justify-center rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-2.5 text-sm font-semibold hover:bg-[#e5ae0c] cursor-pointer"
                    >
                      Set up authenticator 2FA
                    </button>
                  ) : (
                    <form onSubmit={handleFinalizeTotp} className="space-y-4">
                      <div className="rounded-xl border border-[#E7E1D6] bg-stone-50 p-4 text-xs space-y-2">
                        <p className="font-semibold text-[#1C1712]">
                          Add this secret key to your authenticator app:
                        </p>
                        <p className="font-mono break-all text-[#9A5A08] font-semibold">
                          {totpSecretKey}
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="enroll-totp-code"
                          className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                        >
                          Enter 6-digit code to verify
                        </label>
                        <input
                          id="enroll-totp-code"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          required
                          value={totpCode}
                          onChange={(e) => setTotpCode(e.target.value)}
                          placeholder="123456"
                          className="w-full rounded-xl border border-[#E7E1D6] px-4 py-2.5 text-sm font-mono tracking-widest"
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          className="rounded-full bg-[#1C1712] text-white px-5 py-2.5 text-xs font-semibold hover:bg-stone-800 cursor-pointer"
                        >
                          Confirm 2FA enrollment
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTotpSecretKey(null);
                            setTotpSecretObj(null);
                          }}
                          className="text-xs font-semibold text-stone-600 hover:text-[#1C1712] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
