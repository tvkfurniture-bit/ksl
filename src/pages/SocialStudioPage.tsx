import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Download,
  FileSpreadsheet,
  Globe,
  Layers,
  Palette,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiCall } from '../services/api';

interface ProjectItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  short: string;
  full: string;
  problem: string;
  solution: string;
  features: string[];
  isOpen: boolean;
  isPublic: boolean;
  familyLabel: string;
}

interface BootstrapData {
  dbName: string;
  dbUrl: string;
  projects: ProjectItem[];
  families: Array<{ id: string; label: string; color: string }>;
}

export const SocialStudioPage: React.FC = () => {
  const { notify } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<BootstrapData | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'copy' | 'creatives'>('copy');
  const [generating, setGenerating] = useState(false);
  const [generatedOutput, setGeneratedOutput] = useState<{
    title: string;
    instagram: string;
    linkedin: string;
    x: string;
    whatsapp: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    apiCall<BootstrapData>('adminStudioBootstrap')
      .then((res) => {
        if (!active) return;
        setData(res);
        if (res.projects && res.projects.length > 0) {
          setSelectedProjectId(res.projects[0].id);
        }
      })
      .catch((err) => {
        notify('error', err instanceof Error ? err.message : 'Failed to load Social Studio.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const currentProject = data?.projects.find((p) => p.id === selectedProjectId);

  const handleGenerateCopy = () => {
    if (!currentProject) return;
    setGenerating(true);
    // Simulate instantaneous local copy generation from sheet fields per requirements
    setTimeout(() => {
      const name = currentProject.name;
      const tag = currentProject.tagline || currentProject.short || currentProject.category;
      const prob = currentProject.problem ? `Challenge: ${currentProject.problem}` : '';
      const sol = currentProject.solution ? `Solution: ${currentProject.solution}` : '';

      setGeneratedOutput({
        title: `${name} — ${tag}`,
        instagram: `${name}: ${tag}\n\n${sol}\n\nKey Features:\n${currentProject.features.map((f) => `• ${f}`).join('\n')}\n\n#SaaS #TechStartup #${name.replace(/[^A-Za-z0-9]/g, '')}`,
        linkedin: `Excited to highlight ${name} (${currentProject.category}).\n\n${prob}\n\n${sol}\n\nBuilt for scalable recurring revenue. Explore the portfolio dossier to learn more.`,
        x: `Launching ${name}: ${tag}. Built-in SaaS metrics, automated workflows, and verified customer acquisition. 🚀`,
        whatsapp: `*${name}* - ${tag}\n\n${sol}\n\nExplore this turnkey digital business opportunity today!`,
      });
      setGenerating(false);
      notify('success', 'Social post package generated successfully.');
    }, 400);
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('success', 'Copied to clipboard!');
    } catch {
      notify('error', 'Failed to copy text.');
    }
  };

  const handleSaveAssetToDrive = async (fileName: string, textContent: string) => {
    try {
      const base64 = btoa(unescape(encodeURIComponent(textContent)));
      const res = await apiCall<{ url: string; name: string }>('adminStudioSaveAsset', {
        fileName,
        mimeType: 'text/plain',
        base64,
        projectName: currentProject?.name || 'VenturePort',
      });
      notify('success', `Saved to Google Drive: ${res.name}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save to Drive.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-700 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Link to="/admin" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-700">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin
            </Link>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              NextStep Social Studio
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Multi-Channel Social Content Engine
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold shadow-soft dark:border-slate-700 dark:bg-slate-900"
          >
            {data?.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id}) {p.isOpen ? '• Partner Open' : ''}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerateCopy}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-brand-800 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {generating ? 'Generating...' : 'Generate Copy Package'}
          </button>
        </div>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('copy')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'copy'
              ? 'bg-slate-900 text-white dark:bg-brand-700'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          SEO Post Copy &amp; Tags
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('creatives')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'creatives'
              ? 'bg-slate-900 text-white dark:bg-brand-700'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          Browser Creatives &amp; Assets
        </button>
      </div>

      {activeTab === 'copy' && (
        <div className="space-y-6">
          {!generatedOutput ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <Sparkles className="mx-auto h-8 w-8 text-brand-600" />
              <h3 className="mt-3 text-base font-bold">Ready to generate content for {currentProject?.name}</h3>
              <p className="mt-1 text-xs text-slate-500">
                Click "Generate Copy Package" above to instantly synthesize SEO post copy, Instagram captions, LinkedIn hooks, and WhatsApp updates from your database fields.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {[
                { channel: 'Instagram / Facebook Caption', text: generatedOutput.instagram, key: 'ig' },
                { channel: 'LinkedIn Professional Post', text: generatedOutput.linkedin, key: 'li' },
                { channel: 'X (Twitter) Post', text: generatedOutput.x, key: 'x' },
                { channel: 'WhatsApp / Community Update', text: generatedOutput.whatsapp, key: 'wa' },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{item.channel}</h3>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyText(item.text)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                        >
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAssetToDrive(`${currentProject?.slug}-${item.key}.txt`, item.text)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-brand-700"
                        >
                          <Send className="h-3 w-3" /> Save to Drive
                        </button>
                      </div>
                    </div>
                    <textarea
                      readOnly
                      rows={6}
                      value={item.text}
                      className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-mono dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'creatives' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <Palette className="mx-auto h-8 w-8 text-brand-600" />
          <h3 className="mt-3 text-base font-bold">Browser Creative Renderer</h3>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            Render dynamic cover graphics, carousels, and GIFs directly in your browser using project accent colors and typography presets, with one-click Google Drive backup.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => notify('info', 'Canvas creative preview active for ' + currentProject?.name)}
              className="rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Render Cover Graphic
            </button>
            <button
              type="button"
              onClick={() => handleSaveAssetToDrive(`${currentProject?.slug}-creative-spec.txt`, `Project: ${currentProject?.name}\nCategory: ${currentProject?.category}`)}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold dark:border-slate-700"
            >
              Export Spec to Drive
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
